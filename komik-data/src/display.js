const chalk = require('chalk');

function formatRating(r) {
  const val = parseFloat(r) || 0;
  if (val >= 8) return chalk.green(`★ ${val.toFixed(1)}`);
  if (val >= 6) return chalk.yellow(`★ ${val.toFixed(1)}`);
  return chalk.red(`★ ${val.toFixed(1)}`);
}

function formatStatus(s) {
  switch (s) {
    case 'Ongoing':   return chalk.cyan(s);
    case 'Completed': return chalk.green(s);
    case 'Hiatus':    return chalk.yellow(s);
    default:          return chalk.gray(s);
  }
}

function tampilkanMangaList(list) {
  if (list.length === 0) {
    console.log(chalk.yellow('Tidak ada manga ditemukan.'));
    return;
  }

  console.log('');
  console.log(chalk.bold(`${'ID'.padEnd(4)} ${'Judul'.padEnd(35)} ${'Pengarang'.padEnd(20)} ${'Status'.padEnd(11)} ${'Ch'.padEnd(6)} ${'Rating'.padEnd(8)} Genre`));
  console.log(chalk.gray('─'.repeat(110)));

  for (const m of list) {
    const id    = String(m.id).padEnd(4);
    const judul = (m.judul || '').substring(0, 33).padEnd(35);
    const pg    = (m.pengarang || '-').substring(0, 18).padEnd(20);
    const stat  = formatStatus(m.status).padEnd(20);
    const ch    = String(m.total_chapter || 0).padEnd(6);
    const rat   = formatRating(m.rating).padEnd(17);
    const genre = (m.genre || []).join(', ') || '-';

    console.log(`${chalk.dim(id)} ${chalk.bold(judul)} ${chalk.blue(pg)} ${stat} ${ch} ${rat} ${chalk.magenta(genre)}`);
  }

  console.log('');
}

function tampilkanMangaDetail(m) {
  if (!m) {
    console.log(chalk.red('Manga tidak ditemukan.'));
    return;
  }

  console.log('');
  console.log(chalk.bold.blue('═══════════════════════════════════════════'));
  console.log(chalk.bold(`  ${m.judul}`));
  console.log(chalk.bold.blue('═══════════════════════════════════════════'));
  console.log(`  ${chalk.dim('ID:')}           ${m.id}`);
  console.log(`  ${chalk.dim('Pengarang:')}    ${chalk.blue(m.pengarang || '-')}`);
  console.log(`  ${chalk.dim('Status:')}       ${formatStatus(m.status)}`);
  console.log(`  ${chalk.dim('Total Chapter:')} ${m.total_chapter || 0}`);
  console.log(`  ${chalk.dim('Rating:')}       ${formatRating(m.rating)}`);
  console.log(`  ${chalk.dim('Tahun Terbit:')} ${m.tahun_terbit || '-'}`);
  console.log(`  ${chalk.dim('Genre:')}        ${chalk.magenta((m.genre || []).join(', ') || '-')}`);
  if (m.sinopsis) {
    console.log(`  ${chalk.dim('Sinopsis:')}`);
    const words = m.sinopsis.split(' ');
    let line = '    ';
    for (const word of words) {
      if (line.length + word.length > 70) {
        console.log(line);
        line = '    ';
      }
      line += word + ' ';
    }
    if (line.trim()) console.log(line);
  }
  console.log(chalk.bold.blue('═══════════════════════════════════════════'));
  console.log('');
}

module.exports = { tampilkanMangaList, tampilkanMangaDetail };
