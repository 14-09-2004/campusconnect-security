// db.js - creates the SQLite database and one test student
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, '..', 'campus.db'));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            username  TEXT UNIQUE NOT NULL,
            password  TEXT NOT NULL,
            full_name TEXT NOT NULL
          )`);
  // Test data (demo only - real systems must store HASHED passwords)
  db.run(`INSERT OR IGNORE INTO users (username, password, full_name)
          VALUES ('student1', 'Pass@123', 'Ali Khan')`);
  db.run(`INSERT OR IGNORE INTO users (username, password, full_name)
          VALUES ('admin', 'Adm!n#2024', 'Portal Administrator')`);
});

module.exports = db;
