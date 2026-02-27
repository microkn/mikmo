const { getDb } = require('./database');

function tambahManga({ judul, pengarang, status, totalChapter, rating, tahunTerbit, sinopsis, genre }) {
  const db = getDb();

  // Upsert pengarang
  db.prepare(`INSERT OR IGNORE INTO pengarang (nama) VALUES (?)`).run(pengarang);
  const pengarangRow = db.prepare(`SELECT id FROM pengarang WHERE nama = ?`).get(pengarang);

  // Insert manga
  const result = db.prepare(`
    INSERT INTO manga (judul, pengarang_id, status, total_chapter, rating, tahun_terbit, sinopsis)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(judul, pengarangRow.id, status || 'Ongoing', totalChapter || 0, rating || 0, tahunTerbit || null, sinopsis || null);

  const mangaId = result.lastInsertRowid;

  // Handle genres
  if (genre && genre.length > 0) {
    for (const g of genre) {
      db.prepare(`INSERT OR IGNORE INTO genre (nama) VALUES (?)`).run(g.trim());
      const genreRow = db.prepare(`SELECT id FROM genre WHERE nama = ?`).get(g.trim());
      db.prepare(`INSERT OR IGNORE INTO manga_genre (manga_id, genre_id) VALUES (?, ?)`).run(mangaId, genreRow.id);
    }
  }

  return getMangaById(mangaId);
}

function getMangaById(id) {
  const db = getDb();
  const manga = db.prepare(`
    SELECT m.*, p.nama AS pengarang
    FROM manga m
    LEFT JOIN pengarang p ON m.pengarang_id = p.id
    WHERE m.id = ?
  `).get(id);

  if (!manga) return null;

  manga.genre = db.prepare(`
    SELECT g.nama FROM genre g
    JOIN manga_genre mg ON g.id = mg.genre_id
    WHERE mg.manga_id = ?
  `).all(id).map(r => r.nama);

  return manga;
}

function daftarManga({ status, genre, sortBy = 'judul', limit = 20 } = {}) {
  const db = getDb();

  let query = `
    SELECT m.id, m.judul, p.nama AS pengarang, m.status, m.total_chapter, m.rating, m.tahun_terbit
    FROM manga m
    LEFT JOIN pengarang p ON m.pengarang_id = p.id
  `;

  const conditions = [];
  const params = [];

  if (status) {
    conditions.push(`m.status = ?`);
    params.push(status);
  }

  if (genre) {
    query += ` JOIN manga_genre mg ON m.id = mg.manga_id JOIN genre g ON mg.genre_id = g.id`;
    conditions.push(`g.nama LIKE ?`);
    params.push(`%${genre}%`);
  }

  if (conditions.length > 0) {
    query += ` WHERE ` + conditions.join(' AND ');
  }

  const validSort = ['judul', 'rating', 'tahun_terbit', 'total_chapter'];
  const sortCol = validSort.includes(sortBy) ? sortBy : 'judul';
  const order = sortBy === 'rating' || sortBy === 'total_chapter' ? 'DESC' : 'ASC';

  query += ` ORDER BY m.${sortCol} ${order} LIMIT ?`;
  params.push(limit);

  const rows = db.prepare(query).all(...params);

  for (const row of rows) {
    row.genre = db.prepare(`
      SELECT g.nama FROM genre g
      JOIN manga_genre mg ON g.id = mg.genre_id
      WHERE mg.manga_id = ?
    `).all(row.id).map(r => r.nama);
  }

  return rows;
}

function cariManga(kata) {
  const db = getDb();
  const like = `%${kata}%`;

  const rows = db.prepare(`
    SELECT m.id, m.judul, p.nama AS pengarang, m.status, m.total_chapter, m.rating, m.tahun_terbit
    FROM manga m
    LEFT JOIN pengarang p ON m.pengarang_id = p.id
    WHERE m.judul LIKE ? OR p.nama LIKE ? OR m.sinopsis LIKE ?
    ORDER BY m.rating DESC
    LIMIT 20
  `).all(like, like, like);

  for (const row of rows) {
    row.genre = db.prepare(`
      SELECT g.nama FROM genre g
      JOIN manga_genre mg ON g.id = mg.genre_id
      WHERE mg.manga_id = ?
    `).all(row.id).map(r => r.nama);
  }

  return rows;
}

function updateManga(id, fields) {
  const db = getDb();
  const existing = getMangaById(id);
  if (!existing) return null;

  const allowed = ['judul', 'status', 'total_chapter', 'rating', 'tahun_terbit', 'sinopsis'];
  const updates = [];
  const params = [];

  for (const key of allowed) {
    if (fields[key] !== undefined) {
      updates.push(`${key} = ?`);
      params.push(fields[key]);
    }
  }

  if (fields.pengarang) {
    db.prepare(`INSERT OR IGNORE INTO pengarang (nama) VALUES (?)`).run(fields.pengarang);
    const p = db.prepare(`SELECT id FROM pengarang WHERE nama = ?`).get(fields.pengarang);
    updates.push(`pengarang_id = ?`);
    params.push(p.id);
  }

  if (updates.length > 0) {
    params.push(id);
    db.prepare(`UPDATE manga SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  }

  if (fields.genre) {
    db.prepare(`DELETE FROM manga_genre WHERE manga_id = ?`).run(id);
    for (const g of fields.genre) {
      db.prepare(`INSERT OR IGNORE INTO genre (nama) VALUES (?)`).run(g.trim());
      const genreRow = db.prepare(`SELECT id FROM genre WHERE nama = ?`).get(g.trim());
      db.prepare(`INSERT OR IGNORE INTO manga_genre (manga_id, genre_id) VALUES (?, ?)`).run(id, genreRow.id);
    }
  }

  return getMangaById(id);
}

function hapusManga(id) {
  const db = getDb();
  const existing = getMangaById(id);
  if (!existing) return null;
  db.prepare(`DELETE FROM manga_genre WHERE manga_id = ?`).run(id);
  db.prepare(`DELETE FROM manga WHERE id = ?`).run(id);
  return existing;
}

function daftarGenre() {
  const db = getDb();
  return db.prepare(`
    SELECT g.nama, COUNT(mg.manga_id) AS jumlah_manga
    FROM genre g
    LEFT JOIN manga_genre mg ON g.id = mg.genre_id
    GROUP BY g.id
    ORDER BY jumlah_manga DESC
  `).all();
}

module.exports = { tambahManga, getMangaById, daftarManga, cariManga, updateManga, hapusManga, daftarGenre };
