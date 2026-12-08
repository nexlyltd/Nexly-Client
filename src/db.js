const { MongoClient } = require("mongodb");
const { mongoUri, mongoDbName } = require("./config");

const client = new MongoClient(mongoUri);
let database;
let connecting;

async function connect() {
  if (database) return database;
  if (!connecting) connecting = client.connect().then(() => {
    database = client.db(mongoDbName);
    return Promise.all([
      database.collection("warnings").createIndex({ guild_id: 1, user_id: 1, id: -1 }),
      database.collection("settings").createIndex({ guild_id: 1, key: 1 }, { unique: true }),
      database.collection("tickets").createIndex({ guild_id: 1, user_id: 1 }, { unique: true, partialFilterExpression: { closed_at: null } }),
      database.collection("tickets").createIndex({ channel_id: 1 }, { unique: true }),
      database.collection("suggestion_votes").createIndex({ suggestion_id: 1, user_id: 1 }, { unique: true }),
      database.collection("session_attendees").createIndex({ session_id: 1, user_id: 1 }, { unique: true }),
      database.collection("giveaway_entries").createIndex({ giveaway_id: 1, user_id: 1 }, { unique: true }),
      database.collection("giveaways").createIndex({ status: 1, ends_at: 1 })
    ]).then(() => database);
  }).catch(error => {
    connecting = null;
    database = null;
    throw error;
  });
  return connecting;
}

async function collection(name) {
  const db = await connect();
  return db.collection(name);
}

async function nextId(name) {
  const counters = await collection("counters");
  // MongoDB Node driver v6 returns the document directly by default.
  const result = await counters.findOneAndUpdate(
    { _id: name },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: "after" }
  );
  if (!result || typeof result.value !== "number") {
    throw new Error("Could not generate an ID for "+name);
  }
  return result.value;
}

const now = () => new Date().toISOString();

module.exports = {
  connect,
  addWarning: async (g,u,m,r) => {
    const id = await nextId("warnings");
    await (await collection("warnings")).insertOne({ id, guild_id:g, user_id:u, moderator_id:m, reason:r, created_at:now() });
    return id;
  },
  getWarnings: async (g,u) => (await collection("warnings")).find({ guild_id:g, user_id:u }).sort({ id:-1 }).limit(15).toArray(),
  clearWarnings: async (g,u) => (await collection("warnings")).deleteMany({ guild_id:g, user_id:u }).then(r=>r.deletedCount),
  getSetting: async (g,k) => (await collection("settings")).findOne({ guild_id:g, key:k }).then(x=>x?.value ?? null),
  setSetting: async (g,k,v) => (await collection("settings")).updateOne({ guild_id:g, key:k }, { $set:{ value:String(v) } }, { upsert:true }),
  getTicket: async (g,u) => (await collection("tickets")).findOne({ guild_id:g, user_id:u, closed_at:null }),
  getTicketByChannel: async (g,c) => (await collection("tickets")).findOne({ guild_id:g, channel_id:c, closed_at:null }),
  openTicket: async (g,u,c) => (await collection("tickets")).insertOne({ guild_id:g, user_id:u, channel_id:c, opened_at:now(), closed_at:null }),
  closeTicket: async c => (await collection("tickets")).updateOne({ channel_id:c, closed_at:null }, { $set:{ closed_at:now() } }).then(r=>r.modifiedCount),
  addSuggestion: async (g,u,i) => {
    const id = await nextId("suggestions");
    await (await collection("suggestions")).insertOne({ id, guild_id:g, user_id:u, idea:i, message_id:null, created_at:now() });
    return id;
  },
  setSuggestionMessage: async (id,m) => (await collection("suggestions")).updateOne({ id }, { $set:{ message_id:m } }),
  voteSuggestion: async (id,u,v) => {
    try { await (await collection("suggestion_votes")).insertOne({ suggestion_id:id, user_id:u, vote:v }); return true; }
    catch (error) { if (error.code === 11000) return false; throw error; }
  },
  addApplication: async (g,u,a,e,w) => {
    const id = await nextId("applications");
    await (await collection("applications")).insertOne({ id, guild_id:g, user_id:u, age:a, experience:e, why:w, status:"pending", reviewed_by:null, created_at:now() });
    return id;
  },
  reviewApplication: async (id,status,reviewer) => {
    const result = await (await collection("applications")).findOneAndUpdate(
      { id, status:"pending" }, { $set:{ status, reviewed_by:reviewer } }, { returnDocument:"before" }
    );
    return result || null;
  },
  addSession: async (g,c,h,t,s,d) => {
    const id = await nextId("sessions");
    await (await collection("sessions")).insertOne({ id, guild_id:g, channel_id:c, host_id:h, title:t, start_time:s, details:d, message_id:null, status:"open" });
    return id;
  },
  setSessionMessage: async (id,m) => (await collection("sessions")).updateOne({ id }, { $set:{ message_id:m } }),
  getSession: async id => (await collection("sessions")).findOne({ id }),
  joinSession: async (id,u) => {
    try { await (await collection("session_attendees")).insertOne({ session_id:id, user_id:u }); return true; }
    catch (error) { if (error.code === 11000) return false; throw error; }
  },
  endSession: async id => (await collection("sessions")).updateOne({ id, status:"open" }, { $set:{ status:"ended" } }).then(r=>r.modifiedCount),
  addGiveaway: async (g,c,h,p,e,w) => {
    const id = await nextId("giveaways");
    await (await collection("giveaways")).insertOne({ id, guild_id:g, channel_id:c, message_id:null, host_id:h, prize:p, ends_at:e, winner_count:w, status:"open" });
    return id;
  },
  setGiveawayMessage: async (id,m) => (await collection("giveaways")).updateOne({ id }, { $set:{ message_id:m } }),
  getGiveaway: async id => (await collection("giveaways")).findOne({ id }),
  joinGiveaway: async (id,u) => {
    try { await (await collection("giveaway_entries")).insertOne({ giveaway_id:id, user_id:u }); return true; }
    catch (error) { if (error.code === 11000) return false; throw error; }
  },
  getGiveawayEntries: async id => (await collection("giveaway_entries")).find({ giveaway_id:id }).project({ _id:0, user_id:1 }).toArray().then(rows=>rows.map(x=>x.user_id)),
  getExpiredGiveaways: async timestamp => (await collection("giveaways")).find({ status:"open", ends_at:{ $lte:timestamp } }).toArray(),
  endGiveaway: async id => (await collection("giveaways")).updateOne({ id, status:"open" }, { $set:{ status:"ended" } }).then(r=>r.modifiedCount)
};

process.on("SIGINT", async () => { await client.close(); process.exit(0); });
process.on("SIGTERM", async () => { await client.close(); process.exit(0); });
