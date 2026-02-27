#!/usr/bin/env node

const { Command } = require('commander');
const chalk = require('chalk');
const { tambahManga, getMangaById, daftarManga, cariManga, updateManga, hapusManga, daftarGenre } = require('./src/manga');
const { tampilkanMangaList, tampilkanMangaDetail } = require('./src/display');
const { seedDatabase } = require('./src/seed');
const { DB_PATH } = require('./src/database');

const program = new Command();

program
  .name('komik')
  .description('CLI untuk mengelola data manga/komik')
  .version('1.0.0');

// ── DAFTAR ─────────────────────────────────────────────────────────────────
program
  .command('daftar')
  .description('Tampilkan daftar manga')
  .option('-s, --status <status>', 'Filter berdasarkan status (Ongoing/Completed/Hiatus)')
  .option('-g, --genre <genre>', 'Filter berdasarkan genre')
  .option('--sort <kolom>', 'Urutkan berdasarkan: judul, rating, tahun_terbit, total_chapter', 'judul')
  .option('-n, --limit <jumlah>', 'Batas jumlah hasil', '20')
  .action((opts) => {
    const list = daftarManga({
      status: opts.status,
      genre: opts.genre,
      sortBy: opts.sort,
      limit: parseInt(opts.limit),
    });
    tampilkanMangaList(list);
    console.log(chalk.dim(`Total: ${list.length} manga`));
  });

// ── DETAIL ─────────────────────────────────────────────────────────────────
program
  .command('detail <id>')
  .description('Tampilkan detail manga berdasarkan ID')
  .action((id) => {
    const manga = getMangaById(parseInt(id));
    tampilkanMangaDetail(manga);
  });

// ── CARI ───────────────────────────────────────────────────────────────────
program
  .command('cari <kata>')
  .description('Cari manga berdasarkan judul, pengarang, atau sinopsis')
  .action((kata) => {
    const list = cariManga(kata);
    console.log(chalk.dim(`Hasil pencarian untuk: "${kata}"`));
    tampilkanMangaList(list);
  });

// ── TAMBAH ─────────────────────────────────────────────────────────────────
program
  .command('tambah')
  .description('Tambah manga baru')
  .requiredOption('-j, --judul <judul>', 'Judul manga')
  .requiredOption('-p, --pengarang <nama>', 'Nama pengarang')
  .option('-s, --status <status>', 'Status: Ongoing, Completed, atau Hiatus', 'Ongoing')
  .option('-c, --chapter <angka>', 'Total chapter', '0')
  .option('-r, --rating <nilai>', 'Rating (0-10)', '0')
  .option('-t, --tahun <tahun>', 'Tahun terbit')
  .option('-g, --genre <genre>', 'Genre (pisahkan dengan koma, contoh: Action,Fantasy)')
  .option('--sinopsis <teks>', 'Sinopsis singkat')
  .action((opts) => {
    const genre = opts.genre ? opts.genre.split(',') : [];
    try {
      const manga = tambahManga({
        judul: opts.judul,
        pengarang: opts.pengarang,
        status: opts.status,
        totalChapter: parseInt(opts.chapter),
        rating: parseFloat(opts.rating),
        tahunTerbit: opts.tahun ? parseInt(opts.tahun) : null,
        sinopsis: opts.sinopsis,
        genre,
      });
      console.log(chalk.green(`\nManga berhasil ditambahkan!`));
      tampilkanMangaDetail(manga);
    } catch (err) {
      console.error(chalk.red(`Gagal menambahkan manga: ${err.message}`));
    }
  });

// ── UPDATE ─────────────────────────────────────────────────────────────────
program
  .command('update <id>')
  .description('Perbarui data manga')
  .option('-j, --judul <judul>', 'Judul baru')
  .option('-p, --pengarang <nama>', 'Pengarang baru')
  .option('-s, --status <status>', 'Status baru: Ongoing, Completed, atau Hiatus')
  .option('-c, --chapter <angka>', 'Total chapter baru')
  .option('-r, --rating <nilai>', 'Rating baru (0-10)')
  .option('-t, --tahun <tahun>', 'Tahun terbit baru')
  .option('-g, --genre <genre>', 'Genre baru (pisahkan dengan koma)')
  .option('--sinopsis <teks>', 'Sinopsis baru')
  .action((id, opts) => {
    const fields = {};
    if (opts.judul)     fields.judul = opts.judul;
    if (opts.pengarang) fields.pengarang = opts.pengarang;
    if (opts.status)    fields.status = opts.status;
    if (opts.chapter)   fields.total_chapter = parseInt(opts.chapter);
    if (opts.rating)    fields.rating = parseFloat(opts.rating);
    if (opts.tahun)     fields.tahun_terbit = parseInt(opts.tahun);
    if (opts.sinopsis)  fields.sinopsis = opts.sinopsis;
    if (opts.genre)     fields.genre = opts.genre.split(',');

    if (Object.keys(fields).length === 0) {
      console.log(chalk.yellow('Tidak ada field yang diubah. Gunakan --help untuk melihat opsi.'));
      return;
    }

    const manga = updateManga(parseInt(id), fields);
    if (!manga) {
      console.log(chalk.red(`Manga dengan ID ${id} tidak ditemukan.`));
      return;
    }
    console.log(chalk.green(`\nManga berhasil diperbarui!`));
    tampilkanMangaDetail(manga);
  });

// ── HAPUS ──────────────────────────────────────────────────────────────────
program
  .command('hapus <id>')
  .description('Hapus manga berdasarkan ID')
  .option('-y, --ya', 'Konfirmasi hapus tanpa bertanya')
  .action((id, opts) => {
    const manga = getMangaById(parseInt(id));
    if (!manga) {
      console.log(chalk.red(`Manga dengan ID ${id} tidak ditemukan.`));
      return;
    }

    if (!opts.ya) {
      const readline = require('readline');
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
      rl.question(chalk.yellow(`Hapus "${manga.judul}"? (y/N) `), (jawaban) => {
        rl.close();
        if (jawaban.toLowerCase() === 'y') {
          hapusManga(parseInt(id));
          console.log(chalk.green(`"${manga.judul}" berhasil dihapus.`));
        } else {
          console.log('Dibatalkan.');
        }
      });
    } else {
      hapusManga(parseInt(id));
      console.log(chalk.green(`"${manga.judul}" berhasil dihapus.`));
    }
  });

// ── GENRE ──────────────────────────────────────────────────────────────────
program
  .command('genre')
  .description('Tampilkan semua genre yang tersedia')
  .action(() => {
    const genres = daftarGenre();
    if (genres.length === 0) {
      console.log(chalk.yellow('Belum ada genre.'));
      return;
    }
    console.log('');
    console.log(chalk.bold('Daftar Genre:'));
    for (const g of genres) {
      console.log(`  ${chalk.magenta(g.nama.padEnd(25))} ${chalk.dim(g.jumlah_manga + ' manga')}`);
    }
    console.log('');
  });

// ── SEED ───────────────────────────────────────────────────────────────────
program
  .command('seed')
  .description('Isi database dengan data contoh manga populer')
  .action(() => {
    seedDatabase();
  });

// ── INFO ───────────────────────────────────────────────────────────────────
program
  .command('info')
  .description('Informasi database')
  .action(() => {
    const { getDb } = require('./src/database');
    const db = getDb();
    const totalManga    = db.prepare('SELECT COUNT(*) AS c FROM manga').get().c;
    const totalGenre    = db.prepare('SELECT COUNT(*) AS c FROM genre').get().c;
    const totalPengarang = db.prepare('SELECT COUNT(*) AS c FROM pengarang').get().c;
    const ongoing       = db.prepare(`SELECT COUNT(*) AS c FROM manga WHERE status='Ongoing'`).get().c;
    const completed     = db.prepare(`SELECT COUNT(*) AS c FROM manga WHERE status='Completed'`).get().c;
    const hiatus        = db.prepare(`SELECT COUNT(*) AS c FROM manga WHERE status='Hiatus'`).get().c;
    const topRated      = db.prepare(`SELECT judul, rating FROM manga ORDER BY rating DESC LIMIT 1`).get();

    console.log('');
    console.log(chalk.bold.blue('  KOMIK DATA - Informasi Database'));
    console.log(chalk.blue('  ─────────────────────────────────'));
    console.log(`  Lokasi DB    : ${chalk.dim(DB_PATH)}`);
    console.log(`  Total Manga  : ${chalk.bold(totalManga)}`);
    console.log(`  Pengarang    : ${chalk.bold(totalPengarang)}`);
    console.log(`  Genre        : ${chalk.bold(totalGenre)}`);
    console.log(`  Ongoing      : ${chalk.cyan(ongoing)}`);
    console.log(`  Completed    : ${chalk.green(completed)}`);
    console.log(`  Hiatus       : ${chalk.yellow(hiatus)}`);
    if (topRated) {
      console.log(`  Rating Teratas: ${chalk.bold(topRated.judul)} (${chalk.green(topRated.rating)})`);
    }
    console.log('');
  });

program.parse(process.argv);
