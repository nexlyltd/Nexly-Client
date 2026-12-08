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
};