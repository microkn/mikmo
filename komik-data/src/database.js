const Database = require('better-sqlite3');
const path = require('path');
const os = require('os');
const fs = require('fs');

const DATA_DIR = path.join(os.homedir(), '.komik-data');
const DB_PATH = path.join(DATA_DIR, 'komik.db');

function getDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS genre (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS pengarang (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      negara TEXT DEFAULT 'Jepang'
    );

    CREATE TABLE IF NOT EXISTS manga (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      judul TEXT NOT NULL,
      pengarang_id INTEGER,
      status TEXT CHECK(status IN ('Ongoing', 'Completed', 'Hiatus')) DEFAULT 'Ongoing',
      total_chapter INTEGER DEFAULT 0,
      rating REAL CHECK(rating >= 0 AND rating <= 10) DEFAULT 0,
      tahun_terbit INTEGER,
      sinopsis TEXT,
      dibuat_pada TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (pengarang_id) REFERENCES pengarang(id)
    );

    CREATE TABLE IF NOT EXISTS manga_genre (
      manga_id INTEGER,
      genre_id INTEGER,
      PRIMARY KEY (manga_id, genre_id),
      FOREIGN KEY (manga_id) REFERENCES manga(id) ON DELETE CASCADE,
      FOREIGN KEY (genre_id) REFERENCES genre(id) ON DELETE CASCADE
    );
  `);

  return db;
}

module.exports = { getDb, DB_PATH };
