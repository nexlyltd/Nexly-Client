const { MongoClient } = require("mongodb");
const { mongoUri, mongoDbName } = require("./config");

let client = null;
let database = null;
let connecting = null;

async function connect() {
  if (database) return database;
  if (!mongoUri) {
    throw new Error("MONGODB_URI is not set. Add your MongoDB Atlas connection string in Railway Variables.");
  }

  if (!connecting) {
    const activeClient = new MongoClient(mongoUri, {
      serverSelectionTimeoutMS: 10000
    });
    client = activeClient;

    connecting = (async () => {
      await activeClient.connect();
      const db = activeClient.db(mongoDbName);

      // Index failures are logged individually. A pre-existing duplicate record
      // must not prevent the whole bot from connecting to Discord or MongoDB.
      const indexes = [
        ["warnings", { guild_id: 1, user_id: 1, id: -1 }, {}],
        ["settings", { guild_id: 1, key: 1 }, { unique: true }],
        ["tickets", { guild_id: 1, user_id: 1 }, {
          unique: true,
          partialFilterExpression: { closed_at: null }
        }],
        ["tickets", { channel_id: 1 }, { unique: true }],
        ["suggestion_votes", { suggestion_id: 1, user_id: 1 }, { unique: true }],
        ["session_attendees", { session_id: 1, user_id: 1 }, { unique: true }],
        ["giveaway_entries", { giveaway_id: 1, user_id: 1 }, { unique: true }],
        ["giveaways", { status: 1, ends_at: 1 }, {}],\n        ["staff_activity", { guild_id: 1, staff_id: 1, created_at: -1 }, {}]
      ];

      for (const [collectionName, keys, options] of indexes) {
        try {
          await db.collection(collectionName).createIndex(keys, options);
        } catch (error) {
          console.warn(
            "MongoDB index setup warning for " + collectionName + ":",
            error.message || error
          );
        }
      }

      database = db;
      return database;
    })().catch(async (error) => {
      if (client === activeClient) client = null;
      database = null;
      connecting = null;
      await activeClient.close().catch(() => {});
      throw error;
    });
  }

  return connecting;
}

async function collection(name) {
  const db = await connect();
  return db.collection(name);
}

async function nextId(name) {
  const counters = await collection("counters");
  const result = await counters.findOneAndUpdate(
    { _id: name },
    { $inc: { value: 1 } },
    { upsert: true, returnDocument: "after" }
  );

  if (!result || typeof result.value !== "number") {
    throw new Error("Could not generate an ID for " + name);
  }

  return result.value;
}

const now = () => new Date().toISOString();

async function close() {
  if (client) {
    const activeClient = client;
    client = null;
    database = null;
    connecting = null;
    await activeClient.close();
  }
}

module.exports = {
  connect,
  close,
  addWarning: async (g, u, m, r) => {
    const id = await nextId("warnings");
    await (await collection("warnings")).insertOne({
      id, guild_id: g, user_id: u, moderator_id: m, reason: r, created_at: now()
    });
    return id;
  },
  getWarnings: async (g, u) =>
    (await collection("warnings")).find({ guild_id: g, user_id: u })
      .sort({ id: -1 }).limit(15).toArray(),
  clearWarnings: async (g, u) =>
    (await collection("warnings")).deleteMany({ guild_id: g, user_id: u })
      .then((r) => r.deletedCount),
  getSetting: async (g, k) =>
    (await collection("settings")).findOne({ guild_id: g, key: k })
      .then((x) => x?.value ?? null),
  setSetting: async (g, k, v) =>
    (await collection("settings")).updateOne(
      { guild_id: g, key: k }, { $set: { value: String(v) } }, { upsert: true }
    ),
  getTicket: async (g, u) =>
    (await collection("tickets")).findOne({ guild_id: g, user_id: u, closed_at: null }),
  getTicketByChannel: async (g, c) =>
    (await collection("tickets")).findOne({ guild_id: g, channel_id: c, closed_at: null }),
  openTicket: async (g, u, c) =>
    (await collection("tickets")).insertOne({
      guild_id: g, user_id: u, channel_id: c, opened_at: now(), closed_at: null
    }),
  closeTicket: async (c, closedBy) => {
    const tickets=await collection("tickets"), ticket=await tickets.findOne({channel_id:c,closed_at:null});
    const result=await tickets.updateOne({channel_id:c,closed_at:null},{$set:{closed_at:now(),closed_by:closedBy||null}});
    if(result.modifiedCount && ticket && closedBy) await module.exports.addStaffActivity(ticket.guild_id,closedBy,"Closed support ticket",ticket.user_id,null,"ticket");
    return result.modifiedCount;
  },
  getStaffStats: async (guildId, userId) => {
    const [warnings, tickets] = await Promise.all([
      (await collection("warnings")).countDocuments({ guild_id: guildId, moderator_id: userId }),
      (await collection("tickets")).countDocuments({ guild_id: guildId, closed_by: userId })
    ]);
    return { warnings, tickets };
  },

  addStaffActivity: async (guildId, staffId, action, target=null, reason=null, category="general") =>
    (await collection("staff_activity")).insertOne({guild_id:guildId,staff_id:staffId,action,target:target?String(target).slice(0,180):null,reason:reason?String(reason).slice(0,500):null,category,created_at:now()}),
  getStaffActivity: async (guildId, staffId, limit=10) =>
    (await collection("staff_activity")).find({guild_id:guildId,staff_id:staffId}).sort({created_at:-1}).limit(Math.min(20,Math.max(1,limit))).toArray(),
  getStaffProfile: async (guildId, staffId) => {
    const rows=await (await collection("staff_activity")).find({guild_id:guildId,staff_id:staffId}).toArray();
    const stats={total:rows.length,tickets:0,moderation:0,applications:0,sessions:0,last_activity:rows.reduce((latest,r)=>!latest||r.created_at>latest?r.created_at:latest,null)};
    for(const row of rows) { if(row.category==="ticket")stats.tickets++; if(row.category==="moderation")stats.moderation++; if(row.category==="application")stats.applications++; if(row.category==="session")stats.sessions++; }
    return stats;
  },
  getStaffLeaderboard: async (guildId, days=7) => {
    const query={guild_id:guildId}; if(days) query.created_at={$gte:new Date(Date.now()-days*86400000).toISOString()};
    return (await collection("staff_activity")).aggregate([
      {$match:query},
      {$group:{_id:"$staff_id",total:{$sum:1},tickets:{$sum:{$cond:[{$eq:["$category","ticket"]},1,0]}},moderation:{$sum:{$cond:[{$eq:["$category","moderation"]},1,0]}},applications:{$sum:{$cond:[{$eq:["$category","application"]},1,0]}},sessions:{$sum:{$cond:[{$eq:["$category","session"]},1,0]}}}},
      {$project:{_id:0,staff_id:"$_id",total:1,tickets:1,moderation:1,applications:1,sessions:1}},{$sort:{total:-1}}
    ]).toArray();
  },
  addSuggestion: async (g, u, idea) => {
    const id = await nextId("suggestions");
    await (await collection("suggestions")).insertOne({
      id, guild_id: g, user_id: u, idea, message_id: null, created_at: now()
    });
    return id;
  },
  setSuggestionMessage: async (id, messageId) =>
    (await collection("suggestions")).updateOne({ id }, { $set: { message_id: messageId } }),
  voteSuggestion: async (id, userId, vote) => {
    try {
      await (await collection("suggestion_votes")).insertOne({
        suggestion_id: id, user_id: userId, vote
      });
      return true;
    } catch (error) {
      if (error.code === 11000) return false;
      throw error;
    }
  },
  addApplication: async (g, u, age, experience, why) => {
    const id = await nextId("applications");
    await (await collection("applications")).insertOne({
      id, guild_id: g, user_id: u, age, experience, why,
      status: "pending", reviewed_by: null, created_at: now()
    });
    return id;
  },
  reviewApplication: async (id, guildId, status, reviewer) => {
    const result = await (await collection("applications")).findOneAndUpdate(
      { id, guild_id: guildId, status: "pending" },
      { $set: { status, reviewed_by: reviewer, reviewed_at: now() } },
      { returnDocument: "before" }
    );
    if(result && reviewer) await module.exports.addStaffActivity(guildId,reviewer,"Reviewed staff application",result.user_id,status,"application");
    return result || null;
  },
  addSession: async (g, c, host, title, startTime, details) => {
    const id = await nextId("sessions");
    await (await collection("sessions")).insertOne({
      id, guild_id: g, channel_id: c, host_id: host, title,
      start_time: startTime, details, message_id: null, status: "open"
    });
    return id;
  },
  setSessionMessage: async (id, messageId) =>
    (await collection("sessions")).updateOne({ id }, { $set: { message_id: messageId } }),
  getSession: async (id) => (await collection("sessions")).findOne({ id }),
  joinSession: async (id, userId) => {
    try {
      await (await collection("session_attendees")).insertOne({
        session_id: id, user_id: userId
      });
      return true;
    } catch (error) {
      if (error.code === 11000) return false;
      throw error;
    }
  },
  endSession: async (id, endedBy=null) => {
    const sessions=await collection("sessions"), session=await sessions.findOne({id,status:"open"});
    const result=await sessions.updateOne({id,status:"open"},{$set:{status:"ended",ended_at:now(),ended_by:endedBy}});
    if(result.modifiedCount && endedBy && session) await module.exports.addStaffActivity(session.guild_id,endedBy,"Ended hosted session",session.title,null,"session");
    return result.modifiedCount;
  },
  addGiveaway: async (g, c, host, prize, endsAt, winnerCount) => {
    const id = await nextId("giveaways");
    await (await collection("giveaways")).insertOne({
      id, guild_id: g, channel_id: c, message_id: null, host_id: host,
      prize, ends_at: endsAt, winner_count: winnerCount, status: "open"
    });
    return id;
  },
  setGiveawayMessage: async (id, messageId) =>
    (await collection("giveaways")).updateOne({ id }, { $set: { message_id: messageId } }),
  getGiveaway: async (id) => (await collection("giveaways")).findOne({ id }),
  joinGiveaway: async (id, userId) => {
    try {
      await (await collection("giveaway_entries")).insertOne({
        giveaway_id: id, user_id: userId
      });
      return true;
    } catch (error) {
      if (error.code === 11000) return false;
      throw error;
    }
  },
  getGiveawayEntries: async (id) =>
    (await collection("giveaway_entries")).find({ giveaway_id: id })
      .project({ _id: 0, user_id: 1 }).toArray().then((rows) => rows.map((row) => row.user_id)),
  getExpiredGiveaways: async (timestamp) =>
    (await collection("giveaways")).find({
      status: "open", ends_at: { $lte: timestamp }
    }).toArray(),
  endGiveaway: async (id) =>
    (await collection("giveaways")).updateOne(
      { id, status: "open" }, { $set: { status: "ended" } }
    ).then((r) => r.modifiedCount)
};
