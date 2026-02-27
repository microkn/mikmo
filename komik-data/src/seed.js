const { tambahManga } = require('./manga');
const { getDb } = require('./database');

const DATA_SEED = [
  {
    judul: 'One Piece',
    pengarang: 'Eiichiro Oda',
    status: 'Ongoing',
    totalChapter: 1110,
    rating: 9.2,
    tahunTerbit: 1997,
    genre: ['Action', 'Adventure', 'Fantasy', 'Shounen'],
    sinopsis: 'Monkey D. Luffy berlayar menuju Grand Line untuk mencari harta karun legendaris One Piece dan menjadi Raja Bajak Laut.',
  },
  {
    judul: 'Naruto',
    pengarang: 'Masashi Kishimoto',
    status: 'Completed',
    totalChapter: 700,
    rating: 8.9,
    tahunTerbit: 1999,
    genre: ['Action', 'Adventure', 'Ninja', 'Shounen'],
    sinopsis: 'Naruto Uzumaki, ninja muda dengan ambisi menjadi Hokage, berjuang melewati berbagai rintangan untuk diakui desanya.',
  },
  {
    judul: 'Attack on Titan',
    pengarang: 'Hajime Isayama',
    status: 'Completed',
    totalChapter: 139,
    rating: 9.1,
    tahunTerbit: 2009,
    genre: ['Action', 'Dark Fantasy', 'Horror', 'Drama'],
    sinopsis: 'Di dunia di mana manusia hidup di balik tembok raksasa untuk melindungi diri dari Titan pemangsa manusia.',
  },
  {
    judul: 'Demon Slayer',
    pengarang: 'Koyoharu Gotouge',
    status: 'Completed',
    totalChapter: 205,
    rating: 8.7,
    tahunTerbit: 2016,
    genre: ['Action', 'Supernatural', 'Historical', 'Shounen'],
    sinopsis: 'Tanjiro Kamado memulai perjalanan sebagai pembasmi iblis setelah keluarganya dibunuh dan adiknya berubah menjadi iblis.',
  },
  {
    judul: 'Fullmetal Alchemist',
    pengarang: 'Hiromu Arakawa',
    status: 'Completed',
    totalChapter: 108,
    rating: 9.0,
    tahunTerbit: 2001,
    genre: ['Action', 'Adventure', 'Fantasy', 'Drama', 'Shounen'],
    sinopsis: 'Dua bersaudara, Edward dan Alphonse Elric, mencari Batu Bertuah untuk memulihkan tubuh mereka setelah ritual alkimia yang gagal.',
  },
  {
    judul: 'Death Note',
    pengarang: 'Tsugumi Ohba',
    status: 'Completed',
    totalChapter: 108,
    rating: 9.0,
    tahunTerbit: 2003,
    genre: ['Thriller', 'Supernatural', 'Mystery', 'Psychological'],
    sinopsis: 'Light Yagami menemukan buku catatan maut yang dapat membunuh siapa pun yang namanya dituliskan, dan menggunakannya untuk menciptakan dunia ideal.',
  },
  {
    judul: 'Bleach',
    pengarang: 'Tite Kubo',
    status: 'Completed',
    totalChapter: 686,
    rating: 8.2,
    tahunTerbit: 2001,
    genre: ['Action', 'Supernatural', 'Adventure', 'Shounen'],
    sinopsis: 'Ichigo Kurosaki secara tidak sengaja mendapatkan kekuatan Shinigami dan harus melindungi manusia dari roh jahat.',
  },
  {
    judul: 'Dragon Ball',
    pengarang: 'Akira Toriyama',
    status: 'Completed',
    totalChapter: 519,
    rating: 8.8,
    tahunTerbit: 1984,
    genre: ['Action', 'Adventure', 'Comedy', 'Martial Arts', 'Shounen'],
    sinopsis: 'Son Goku bertualang untuk mengumpulkan tujuh bola naga yang dapat mengabulkan segala keinginan, sambil menjadi petarung terkuat di alam semesta.',
  },
  {
    judul: 'Jujutsu Kaisen',
    pengarang: 'Gege Akutami',
    status: 'Ongoing',
    totalChapter: 260,
    rating: 8.8,
    tahunTerbit: 2018,
    genre: ['Action', 'Supernatural', 'Dark Fantasy', 'Shounen'],
    sinopsis: 'Yuji Itadori bergabung dengan sekolah jujutsu untuk melawan kutukan setelah ia menelan jari Ryomen Sukuna, raja kutukan.',
  },
  {
    judul: 'Hunter x Hunter',
    pengarang: 'Yoshihiro Togashi',
    status: 'Hiatus',
    totalChapter: 400,
    rating: 9.1,
    tahunTerbit: 1998,
    genre: ['Action', 'Adventure', 'Fantasy', 'Shounen'],
    sinopsis: 'Gon Freecss bercita-cita menjadi Hunter seperti ayahnya yang misterius, dan memulai petualangan berbahaya di dunia penuh makhluk dan harta karun.',
  },
];

function seedDatabase() {
  const db = getDb();
  const count = db.prepare('SELECT COUNT(*) as c FROM manga').get().c;
  if (count > 0) {
    console.log('Database sudah berisi data. Lewati seed.');
    return;
  }

  console.log('Menambahkan data contoh manga...');
  for (const data of DATA_SEED) {
    tambahManga(data);
    process.stdout.write('.');
  }
  console.log(`\nBerhasil menambahkan ${DATA_SEED.length} manga.`);
}

module.exports = { seedDatabase };
