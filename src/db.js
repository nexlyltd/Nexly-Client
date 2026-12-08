const fs=require("node:fs"),path=require("node:path"),Database=require("better-sqlite3");
const {databasePath}=require("./config");const absolute=path.resolve(databasePath);fs.mkdirSync(path.dirname(absolute),{recursive:true});
const db=new Database(absolute);db.pragma("journal_mode = WAL");
db.exec("CREATE TABLE IF NOT EXISTS warnings(id INTEGER PRIMARY KEY AUTOINCREMENT,guild_id TEXT NOT NULL,user_id TEXT NOT NULL,moderator_id TEXT NOT NULL,reason TEXT NOT NULL,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);"+
"CREATE TABLE IF NOT EXISTS settings(guild_id TEXT NOT NULL,key TEXT NOT NULL,value TEXT NOT NULL,PRIMARY KEY(guild_id,key));"+
"CREATE TABLE IF NOT EXISTS tickets(guild_id TEXT NOT NULL,user_id TEXT NOT NULL,channel_id TEXT NOT NULL UNIQUE,opened_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,closed_at TEXT,PRIMARY KEY(guild_id,user_id,channel_id));"+
"CREATE UNIQUE INDEX IF NOT EXISTS one_open_ticket_per_user ON tickets(guild_id,user_id) WHERE closed_at IS NULL;"+
"CREATE TABLE IF NOT EXISTS suggestions(id INTEGER PRIMARY KEY AUTOINCREMENT,guild_id TEXT NOT NULL,user_id TEXT NOT NULL,idea TEXT NOT NULL,message_id TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);"+
"CREATE TABLE IF NOT EXISTS suggestion_votes(suggestion_id INTEGER NOT NULL,user_id TEXT NOT NULL,vote TEXT NOT NULL,PRIMARY KEY(suggestion_id,user_id));"+
"CREATE TABLE IF NOT EXISTS applications(id INTEGER PRIMARY KEY AUTOINCREMENT,guild_id TEXT NOT NULL,user_id TEXT NOT NULL,age TEXT NOT NULL,experience TEXT NOT NULL,why TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending',reviewed_by TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);");
db.exec("CREATE TABLE IF NOT EXISTS sessions(id INTEGER PRIMARY KEY AUTOINCREMENT,guild_id TEXT NOT NULL,channel_id TEXT NOT NULL,host_id TEXT NOT NULL,title TEXT NOT NULL,start_time TEXT NOT NULL,details TEXT NOT NULL,message_id TEXT,status TEXT NOT NULL DEFAULT 'open');"+
"CREATE TABLE IF NOT EXISTS session_attendees(session_id INTEGER NOT NULL,user_id TEXT NOT NULL,PRIMARY KEY(session_id,user_id));"+
"CREATE TABLE IF NOT EXISTS giveaways(id INTEGER PRIMARY KEY AUTOINCREMENT,guild_id TEXT NOT NULL,channel_id TEXT NOT NULL,message_id TEXT,host_id TEXT NOT NULL,prize TEXT NOT NULL,ends_at INTEGER NOT NULL,winner_count INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'open');"+
"CREATE TABLE IF NOT EXISTS giveaway_entries(giveaway_id INTEGER NOT NULL,user_id TEXT NOT NULL,PRIMARY KEY(giveaway_id,user_id));");
module.exports={
addWarning:(g,u,m,r)=>db.prepare("INSERT INTO warnings(guild_id,user_id,moderator_id,reason) VALUES(?,?,?,?)").run(g,u,m,r).lastInsertRowid,
getWarnings:(g,u)=>db.prepare("SELECT * FROM warnings WHERE guild_id=? AND user_id=? ORDER BY id DESC LIMIT 15").all(g,u),
clearWarnings:(g,u)=>db.prepare("DELETE FROM warnings WHERE guild_id=? AND user_id=?").run(g,u).changes,
getSetting:(g,k)=>db.prepare("SELECT value FROM settings WHERE guild_id=? AND key=?").get(g,k)?.value||null,
setSetting:(g,k,v)=>db.prepare("INSERT INTO settings(guild_id,key,value) VALUES(?,?,?) ON CONFLICT(guild_id,key) DO UPDATE SET value=excluded.value").run(g,k,String(v)),
getTicket:(g,u)=>db.prepare("SELECT * FROM tickets WHERE guild_id=? AND user_id=? AND closed_at IS NULL").get(g,u),
getTicketByChannel:(g,c)=>db.prepare("SELECT * FROM tickets WHERE guild_id=? AND channel_id=? AND closed_at IS NULL").get(g,c),
openTicket:(g,u,c)=>db.prepare("INSERT INTO tickets(guild_id,user_id,channel_id) VALUES(?,?,?)").run(g,u,c),
closeTicket:c=>db.prepare("UPDATE tickets SET closed_at=CURRENT_TIMESTAMP WHERE channel_id=? AND closed_at IS NULL").run(c).changes,
addSuggestion:(g,u,i)=>db.prepare("INSERT INTO suggestions(guild_id,user_id,idea) VALUES(?,?,?)").run(g,u,i).lastInsertRowid,
setSuggestionMessage:(id,m)=>db.prepare("UPDATE suggestions SET message_id=? WHERE id=?").run(m,id),
voteSuggestion:(id,u,v)=>{try{db.prepare("INSERT INTO suggestion_votes(suggestion_id,user_id,vote) VALUES(?,?,?)").run(id,u,v);return true;}catch{return false;}},
addApplication:(g,u,a,e,w)=>db.prepare("INSERT INTO applications(guild_id,user_id,age,experience,why) VALUES(?,?,?,?,?)").run(g,u,a,e,w).lastInsertRowid,
reviewApplication:(id,status,reviewer)=>{const row=db.prepare("SELECT * FROM applications WHERE id=? AND status='pending'").get(id);if(!row)return null;db.prepare("UPDATE applications SET status=?,reviewed_by=? WHERE id=?").run(status,reviewer,id);return row;}
,
addSession:(g,c,h,t,s,d)=>db.prepare("INSERT INTO sessions(guild_id,channel_id,host_id,title,start_time,details) VALUES(?,?,?,?,?,?)").run(g,c,h,t,s,d).lastInsertRowid,
setSessionMessage:(id,m)=>db.prepare("UPDATE sessions SET message_id=? WHERE id=?").run(m,id),
getSession:id=>db.prepare("SELECT * FROM sessions WHERE id=?").get(id),
joinSession:(id,u)=>{try{db.prepare("INSERT INTO session_attendees(session_id,user_id) VALUES(?,?)").run(id,u);return true;}catch{return false;}},
endSession:id=>db.prepare("UPDATE sessions SET status='ended' WHERE id=? AND status='open'").run(id).changes,
addGiveaway:(g,c,h,p,e,w)=>db.prepare("INSERT INTO giveaways(guild_id,channel_id,host_id,prize,ends_at,winner_count) VALUES(?,?,?,?,?,?)").run(g,c,h,p,e,w).lastInsertRowid,
setGiveawayMessage:(id,m)=>db.prepare("UPDATE giveaways SET message_id=? WHERE id=?").run(m,id),
getGiveaway:id=>db.prepare("SELECT * FROM giveaways WHERE id=?").get(id),
joinGiveaway:(id,u)=>{try{db.prepare("INSERT INTO giveaway_entries(giveaway_id,user_id) VALUES(?,?)").run(id,u);return true;}catch{return false;}},
getGiveawayEntries:id=>db.prepare("SELECT user_id FROM giveaway_entries WHERE giveaway_id=?").all(id).map(x=>x.user_id),
getExpiredGiveaways:now=>db.prepare("SELECT * FROM giveaways WHERE status='open' AND ends_at<=?").all(now),
endGiveaway:id=>db.prepare("UPDATE giveaways SET status='ended' WHERE id=? AND status='open'").run(id).changes
};