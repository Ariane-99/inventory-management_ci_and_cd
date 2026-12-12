
const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH ||
    path.join(__dirname, '../../inventory.db');

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

db.exec(`
    CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        quantity INTEGER NOT NULL DEFAULT 0,
        price REAL NOT NULL DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log(`SQLite database connected successfully: ${dbPath}`);

module.exports = db;
