const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");
const { databasePath } = require("./config");

const absolute = path.resolve(databasePath);
fs.mkdirSync(path.dirname(absolute), { recursive: true });
const db = new Database(absolute);
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    moderator_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = {
  addWarning(guildId, userId, moderatorId, reason) {
    return db.prepare("INSERT INTO warnings (guild_id, user_id, moderator_id, reason) VALUES (?, ?, ?, ?)")
      .run(guildId, userId, moderatorId, reason).lastInsertRowid;
  },
  getWarnings(guildId, userId) {
    return db.prepare("SELECT * FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY id DESC LIMIT 15")
      .all(guildId, userId);
  },
  clearWarnings(guildId, userId) {
    return db.prepare("DELETE FROM warnings WHERE guild_id = ? AND user_id = ?")
      .run(guildId, userId).changes;
  }
};