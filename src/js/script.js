/* cadangan bila config.json tidak terbaca */
var BAWAAN = {
  "namaMasjid": "Masjid At-Taqwa",
  "alamat": "Komplek De Green Residen, Rancaekek",
  "kota": "Rancaekek, Kab. Bandung",
  "lintang": -6.963306,
  "bujur": 107.768515,
  "zonaWaktu": 7,
  "ketinggianMeter": 800,
  "ihtiyatMenit": 2,
  "sudutSubuh": 20,
  "sudutIsya": 18,
  "koreksiMenit": {
    "imsak": 0,
    "subuh": 1,
    "syuruk": 0,
    "dzuhur": 1,
    "ashar": 1,
    "maghrib": 2,
    "isya": 1
  },
  "koreksiHijriah": 0,
  "hijriahGantiSaatMaghrib": true,
  "adzanMenit": 4,
  "iqamahMenit": {
    "subuh": 12,
    "dzuhur": 10,
    "ashar": 10,
    "maghrib": 7,
    "isya": 10
  },
  "lamaSholatMenit": 12,
  "jumatMenit": 45,
  "pesanSholat": "Luruskan shaf kalian, karena lurusnya shaf termasuk bagian dari menegakkan salat",
  "latarSholat": "src/background/sholat-berjamaah.jpg",
  "redupSholat": 35,
  "suara": true,
  "detikPerSlide": 15,
  "latar": "hijau",
  "latarPekat": 55,
  "teksBerjalan": [
    "Maghrib Mengaji ba'da Maghrib",
    "Mohon nonaktifkan nada dering HP selama berada di dalam masjid"
  ],
  "petugasJumat": {
    "khatib": "",
    "imam": "",
    "muadzin": ""
  },
  "kas": {
    "saldo": "",
    "pemasukan": "",
    "pengeluaran": "",
    "perTanggal": ""
  },
  "pengumuman": [
    {
      "judul": "Maghrib Mengaji",
      "isi": "Ba'da Maghrib di masjid."
    }
  ],
  "gambar": [],
  "ayat": [
    {
      "arab": "إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَوْقُوتًا",
      "arti": "Sholat adalah kewajiban bagi orang-orang beriman yang waktunya telah ditentukan.",
      "sumber": "Makna QS An-Nisa: 103"
    },
    {
      "arab": "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
      "arti": "Dengan mengingat Allah, hati menjadi tenteram.",
      "sumber": "Makna QS Ar-Ra'd: 28"
    },
    {
      "arab": "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
      "arti": "Bersama kesulitan ada kemudahan.",
      "sumber": "Makna QS Al-Insyirah: 6"
    },
    {
      "arab": "إِنَّ الصَّلَاةَ تَنْهَىٰ عَنِ الْفَحْشَاءِ وَالْمُنْكَرِ",
      "arti": "Sholat mencegah dari perbuatan keji dan mungkar.",
      "sumber": "Makna QS Al-Ankabut: 45"
    },
    {
      "arab": "",
      "arti": "Sholat berjamaah lebih utama dua puluh tujuh derajat daripada sholat sendirian.",
      "sumber": "Makna hadis riwayat Bukhari dan Muslim"
    }
  ]
};
/* Perhitungan waktu sholat: Subuh 20 derajat, Isya 18 derajat, Ashar bayangan 1x (kriteria yang dipakai Kemenag) */
var D = Math.PI / 180;
function matahari(jd) {
  var d = jd - 2451545, g = (357.529 + 0.98560028 * d) * D, q = 280.459 + 0.98564736 * d;
  var L = (q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * D, e = (23.439 - 0.00000036 * d) * D;
  var ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / D / 15;
  var eq = q / 15 - ra; eq = eq - 24 * Math.round(eq / 24);
  return { dek: Math.asin(Math.sin(e) * Math.sin(L)), eq: eq };
}
/* y,m,d tanggal lokal; hasil: menit sejak 00.00 waktu setempat */
function hitungJadwal(y, m, d, c) {
  var jd0 = Date.UTC(y, m - 1, d) / 864e5 + 2440587.5, lat = c.lintang * D;
  function cari(jam, arah, tinggi) {
    var t = jam;
    for (var i = 0; i < 4; i++) {
      var s = matahari(jd0 + (t - c.zonaWaktu) / 24), siang = 12 + c.zonaWaktu - c.bujur / 15 - s.eq;
      if (!arah) { t = siang; continue; }
      var a = tinggi(s.dek);
      var x = (Math.sin(a) - Math.sin(lat) * Math.sin(s.dek)) / (Math.cos(lat) * Math.cos(s.dek));
      t = siang + arah * Math.acos(Math.max(-1, Math.min(1, x))) / D / 15;
    }
    return t * 60;
  }
  function tetap(a) { return function () { return a * D; }; }
  var k = c.koreksiMenit || {}, i = c.ihtiyatMenit;
  function j(n, v, plus) { return Math.ceil(v + plus - 1e-6) + (Number(k[n]) || 0); }
  /* di dataran tinggi ufuk tampak lebih rendah: matahari terbit lebih awal dan terbenam lebih lambat */
  var ufuk = 0.0293 * Math.sqrt(Math.max(0, Number(c.ketinggianMeter) || 0));
  var h = {};
  h.subuh = j('subuh', cari(5, -1, tetap(-c.sudutSubuh)), i);
  h.imsak = h.subuh - 10 + (Number(k.imsak) || 0);
  h.syuruk = Math.floor(cari(6, -1, tetap(-0.8333 - ufuk)) - i) + (Number(k.syuruk) || 0);
  h.dzuhur = j('dzuhur', cari(12, 0), i + 1);
  h.ashar = j('ashar', cari(15, 1, function (dek) { return Math.atan(1 / (1 + Math.tan(Math.abs(lat - dek)))); }), i);
  h.maghrib = j('maghrib', cari(18, 1, tetap(-0.92 - ufuk)), i);
  h.isya = j('isya', cari(19, 1, tetap(-c.sudutIsya)), i);
  return h;
}
var SHOLAT = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
var SEMUA = ['imsak', 'subuh', 'syuruk', 'dzuhur', 'ashar', 'maghrib', 'isya'];
var NAMA = { imsak: 'Imsak', subuh: 'Subuh', syuruk: 'Syuruk', dzuhur: 'Dzuhur', ashar: 'Ashar', maghrib: 'Maghrib', isya: 'Isya' };
var HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
var BULANH = ['Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir', 'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban", 'Ramadhan', 'Syawal', 'Dzulqa\'dah', 'Dzulhijjah'];
var KOTA = { 'Jakarta': [-6.1754, 106.8272, 7], 'Bogor': [-6.595, 106.8166, 7], 'Depok': [-6.4025, 106.7942, 7], 'Tangerang': [-6.1783, 106.6319, 7], 'Tangerang Selatan': [-6.2886, 106.7179, 7], 'Bekasi': [-6.2383, 106.9756, 7], 'Karawang': [-6.3227, 107.3376, 7], 'Bandung': [-6.9175, 107.6191, 7], 'Cirebon': [-6.732, 108.5523, 7], 'Semarang': [-6.9667, 110.4167, 7], 'Yogyakarta': [-7.7956, 110.3695, 7], 'Surakarta': [-7.5755, 110.8243, 7], 'Surabaya': [-7.2575, 112.7521, 7], 'Malang': [-7.9666, 112.6326, 7], 'Medan': [3.5952, 98.6722, 7], 'Padang': [-0.9471, 100.4172, 7], 'Pekanbaru': [0.5071, 101.4478, 7], 'Batam': [1.1301, 104.0529, 7], 'Palembang': [-2.9761, 104.7754, 7], 'Bandar Lampung': [-5.3971, 105.2668, 7], 'Pontianak': [-0.0263, 109.3425, 7], 'Banjarmasin': [-3.3186, 114.5944, 8], 'Balikpapan': [-1.2379, 116.8529, 8], 'Samarinda': [-0.5022, 117.1536, 8], 'Makassar': [-5.1477, 119.4327, 8], 'Manado': [1.4748, 124.8421, 8], 'Denpasar': [-8.6705, 115.2126, 8], 'Mataram': [-8.5833, 116.1167, 8], 'Kupang': [-10.1772, 123.607, 8], 'Ambon': [-3.6954, 128.1814, 9], 'Jayapura': [-2.5337, 140.7181, 9] };
var KUNCI = 'jadwal-masjid-lokal';
function $(id) { return document.getElementById(id); }
function el(tag, kelas, teks) { var e = document.createElement(tag); if (kelas) e.className = kelas; if (teks != null) e.textContent = teks; return e; }
function dua(n) { return (n < 10 ? '0' : '') + n; }
function jamMenit(m) { return dua(Math.floor(m / 60)) + ':' + dua(m % 60); }
function salin(o) { return JSON.parse(JSON.stringify(o)); }
function gabung(dasar, baru) {
  var h = salin(dasar), k;
  for (k in baru) h[k] = (baru[k] && typeof baru[k] === 'object' && !Array.isArray(baru[k]) && h[k]) ? gabung(h[k], baru[k]) : baru[k];
  return h;
}
function lokal() { try { return JSON.parse(localStorage.getItem(KUNCI)); } catch (e) { return null; } }

var dariServer = salin(BAWAAN), C, geserUji = 0, memo = {};
function terapkan() {
  C = gabung(BAWAAN, dariServer); var l = lokal(); if (l) C = gabung(C, l);
  memo = {}; gagal = {}; nomorSlide = -1; tandaDeret = ''; tandaPenuh = '';
  $('nama').innerHTML = ''; $('nama').appendChild(el('b', '', C.namaMasjid)); $('nama').appendChild(el('span', '', C.alamat));
  document.title = 'Jadwal sholat ' + C.namaMasjid;
  susunLatar(); susunTeks(); gantiSlide(); detak();
}

/* waktu selalu dihitung dari zona di pengaturan, bukan zona di perangkat TV */
function kini() { return new Date(Date.now() + geserUji + C.zonaWaktu * 36e5); }
function jadwal(t) {
  var k = t.toISOString().slice(0, 10);
  return memo[k] || (memo[k] = hitungJadwal(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), C));
}
function namaSholat(s, t) { return s === 'dzuhur' && t.getUTCDay() === 5 ? 'Jumat' : NAMA[s]; }
function hijriah(t) {
  var x = new Date(t.getTime() + (Number(C.koreksiHijriah) || 0) * 864e5), y, m, d;
  try {
    var p = {}, f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' });
    if (f.resolvedOptions().calendar !== 'islamic-umalqura') throw 0;
    f.formatToParts(x).forEach(function (b) { p[b.type] = parseInt(b.value, 10); }); y = p.year; m = p.month; d = p.day;
  } catch (e) { /* TV lama: kalender hisab urfi */
    var l = Math.floor(x.getTime() / 864e5) + 2440588 - 1948440 + 10632, n = Math.floor((l - 1) / 10631); l = l - 10631 * n + 354;
    var j = Math.floor((10985 - l) / 5316) * Math.floor(50 * l / 17719) + Math.floor(l / 5670) * Math.floor(43 * l / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) - Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29;
    m = Math.floor(24 * l / 709); d = l - Math.floor(709 * m / 24); y = 30 * n + j - 30;
  }
  return d + ' ' + BULANH[m - 1] + ' ' + y + ' H';
}

function keadaan(t) {
  var h = jadwal(t), dtk = t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds(), i, s, m, iq;
  for (i = 0; i < 5; i++) {
    s = SHOLAT[i]; m = dtk - h[s] * 60; if (m < 0) break;
    var jumat = s === 'dzuhur' && t.getUTCDay() === 5;
    if (m < C.adzanMenit * 60) return { mode: 'adzan', s: s };
    if (jumat) { if (m < C.jumatMenit * 60) return { mode: 'jumat', s: s }; continue; }
    iq = Math.max(C.iqamahMenit[s], C.adzanMenit) * 60;
    if (m < iq) return { mode: 'iqamah', s: s, sisa: iq - m };
    if (m < iq + C.lamaSholatMenit * 60) return { mode: 'sholat', s: s };
  }
  for (i = 0; i < 5; i++) if (h[SHOLAT[i]] * 60 > dtk) return { mode: 'biasa', s: SHOLAT[i], sisa: h[SHOLAT[i]] * 60 - dtk, t: t };
  var b = new Date(t.getTime() + 864e5);
  return { mode: 'biasa', s: 'subuh', sisa: jadwal(b).subuh * 60 + 86400 - dtk, t: b, besok: true };
}

/* bunyi */
var AC = window.AudioContext || window.webkitAudioContext, suara = null;
function bunyi(kali, nada, lama) {
  if (!C.suara || !AC) return;
  try {
    suara = suara || new AC(); if (suara.state === 'suspended') suara.resume();
    for (var i = 0; i < kali; i++) {
      var o = suara.createOscillator(), g = suara.createGain(), a = suara.currentTime + i * (lama + .25);
      o.frequency.value = nada; o.connect(g); g.connect(suara.destination);
      g.gain.setValueAtTime(0.0001, a); g.gain.exponentialRampToValueAtTime(.5, a + .02); g.gain.exponentialRampToValueAtTime(0.0001, a + lama);
      o.start(a); o.stop(a + lama + .05);
    }
  } catch (e) { }
}

/* latar: 'hijau' atau nama berkas video/gambar */
var latarKini = null, videoLatar = null;
function motif() { /* bintang delapan dan salib, pola ubin klasik */
  var a = [], b = [], i, r, s;
  for (i = 0; i < 16; i++) { r = i % 2 ? 38.3 : 50; s = i * Math.PI / 8; a.push((50 + r * Math.cos(s)).toFixed(1) + ',' + (50 + r * Math.sin(s)).toFixed(1)); r *= .62; b.push((50 + r * Math.cos(s)).toFixed(1) + ',' + (50 + r * Math.sin(s)).toFixed(1)); }
  return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200"><g fill="none" stroke="#d9f5c8" stroke-width="1.5"><polygon points="' + a.join(' ') + '"/><polygon points="' + b.join(' ') + '"/></g></svg>') + '")';
}
function susunLatar() {
  var n = C.latar || 'hijau', w = $('latar'), pekat = Math.max(0, Math.min(90, Number(C.latarPekat))) / 100;
  if (isNaN(pekat)) pekat = .55;
  if (n + pekat === latarKini) return;
  latarKini = n + pekat; w.innerHTML = ''; videoLatar = null; $('layar').className = n === 'hijau' ? '' : 'berlatar';
  function hijau() { w.innerHTML = ''; videoLatar = null; var m = el('div', 'motif'); m.style.backgroundImage = motif(); w.appendChild(m); $('layar').className = ''; }
  if (n === 'hijau') return hijau();
  if (/\.(mp4|webm|m4v)$/i.test(n)) {
    var v = videoLatar = el('video'); v.muted = true; v.loop = true; v.autoplay = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); w.appendChild(v);
    var pasang = function (u) { if (videoLatar !== v) return; v.onerror = hijau; v.src = u; var p = v.play(); if (p) p.catch(function () { }); };
    /* unduh utuh sekali supaya tidak memakan kuota tiap putaran dan tetap ada saat internet mati */
    if (window.fetch && location.protocol.indexOf('http') === 0) fetch(n).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { pasang(URL.createObjectURL(b)); }).catch(function () { if (videoLatar === v) hijau(); });
    else pasang(n);
  } else { var g = el('img'); g.alt = ''; g.onerror = hijau; g.src = n; w.appendChild(g); }
  var t = el('div', 'tirai'); t.style.opacity = pekat; w.appendChild(t);
}

var DOA = 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ';
var tandaPenuh = '', tandaDeret = '', detikLalu = -1;
function layarPenuh(k, t) {
  var p = $('penuh'), tanda = k.mode + k.s;
  if (k.mode === 'biasa') { p.hidden = true; tandaPenuh = ''; return; }
  if (tanda !== tandaPenuh) {
    tandaPenuh = tanda; p.hidden = false; p.innerHTML = '';
    p.className = k.mode === 'jumat' ? 'sholat' : k.mode === 'adzan' ? k.s : k.mode === 'sholat' ? 'sholat bergambar' : k.mode;
    var n = namaSholat(k.s, t);
    if (k.mode === 'adzan') {
      p.appendChild(el('h1', '', 'Waktu ' + n + ' telah masuk'));
      p.appendChild(el('div', 'besar', jamMenit(jadwal(t)[k.s])));
      p.appendChild(el('p', '', 'Mari dengarkan dan jawab adzan.'));
    } else if (k.mode === 'iqamah') {
      p.appendChild(el('h1', '', 'Iqamah ' + n));
      p.appendChild(el('div', 'besar sisa'));
      p.appendChild(el('div', 'arab', DOA));
      p.appendChild(el('p', 'kecil2', 'Doa setelah adzan'));
    } else if (k.mode === 'jumat') {
      p.appendChild(el('h1', '', 'Khutbah dan sholat Jumat'));
      p.appendChild(el('p', '', 'Mohon simak khutbah dengan tenang dan nonaktifkan HP.'));
      var j = C.petugasJumat, b = [];
      if (j.khatib) b.push('Khatib: ' + j.khatib); if (j.imam) b.push('Imam: ' + j.imam);
      if (b.length) p.appendChild(el('p', '', b.join(', ')));
    } else { /* selama sholat: gambar diam yang diredupkan dan satu pesan, tanpa jam atau gerakan */
      if (C.latarSholat) { var g = el('img', 'fotoSholat'); g.alt = ''; g.onerror = function () { g.remove(); }; g.src = C.latarSholat; p.appendChild(g); var r = el('div', 'redup'); r.style.opacity = Math.max(0, Math.min(90, Number(C.redupSholat) || 0)) / 100; p.appendChild(r); }
      p.appendChild(el('h1', '', C.pesanSholat));
    }
  }
  var sisa = p.querySelector('.sisa'); if (sisa) sisa.textContent = dua(Math.floor(k.sisa / 60)) + ':' + dua(k.sisa % 60);
}
function sisaTeks(d) {
  if (d < 600) return dua(Math.floor(d / 60)) + ':' + dua(d % 60) + ' lagi';
  var m = Math.ceil(d / 60), j = Math.floor(m / 60); m = m % 60;
  return (j ? j + ' jam ' : '') + (m ? m + ' menit ' : '') + 'lagi';
}
function detak() {
  var t = kini(), k = keadaan(t), h = jadwal(t), menit = t.getUTCHours() * 60 + t.getUTCMinutes();
  var jm = $('jam'); jm.firstChild.nodeValue = jamMenit(menit); jm.lastChild.textContent = dua(t.getUTCSeconds());
  $('masehi').textContent = HARI[t.getUTCDay()] + ', ' + t.getUTCDate() + ' ' + BULAN[t.getUTCMonth()] + ' ' + t.getUTCFullYear();
  $('hijriah').textContent = hijriah(C.hijriahGantiSaatMaghrib && menit >= h.maghrib ? new Date(t.getTime() + 864e5) : t);
  layarPenuh(k, t);
  if (videoLatar && videoLatar.src) { if (k.mode !== 'biasa') { if (!videoLatar.paused) videoLatar.pause(); } else if (videoLatar.paused) { var pv = videoLatar.play(); if (pv) pv.catch(function () { }); } }
  if (k.mode === 'biasa') {
    var mj = $('menuju'); mj.innerHTML = '';
    mj.appendChild(el('b', '', namaSholat(k.s, k.t) + (k.besok ? ' besok' : ''))); mj.appendChild(document.createTextNode(' ' + sisaTeks(k.sisa)));
    var tanda = k.t.getUTCDate() + k.s + menit;
    if (tanda !== tandaDeret) { tandaDeret = tanda; susunDeret(k, menit); }
  }
  var dtk = Math.floor(t.getTime() / 1000);
  if (dtk !== detikLalu) {
    if (dtk === detikLalu + 1) {
      if (k.mode === 'adzan' && t.getUTCSeconds() === 0 && menit === h[k.s]) bunyi(3, 880, .7);
      if (k.mode === 'iqamah' && k.sisa <= 5) bunyi(1, k.sisa === 1 ? 1175 : 880, k.sisa === 1 ? 1 : .2);
    }
    detikLalu = dtk;
  }
}
function lengkungan() { /* lengkung mihrab runcing */
  var a = ['0% 100%', '0% 42%'], n = 12, c = .62, puncak = Math.sqrt(c * c - Math.pow(c - .5, 2)), i, x, y, kanan = [];
  var akhir = Math.acos((c - .5) / c); /* titik dibagi menurut sudut supaya lengkungnya halus */
  for (i = 1; i <= n; i++) { x = c - c * Math.cos(akhir * i / n); y = c * Math.sin(akhir * i / n) / puncak; a.push((x * 100).toFixed(1) + '% ' + (42 - 42 * y).toFixed(1) + '%'); if (i < n) kanan.unshift((100 - x * 100).toFixed(1) + '% ' + (42 - 42 * y).toFixed(1) + '%'); }
  return 'polygon(' + a.concat(kanan, ['100% 42%', '100% 100%']).join(',') + ')';
}
var BENTUK = lengkungan();
function susunDeret(k, menit) {
  var h = jadwal(k.t), d = $('deret'); d.innerHTML = '';
  SEMUA.forEach(function (s) {
    var e = el('div', 'lengkung' + (s === 'imsak' || s === 'syuruk' ? ' kecil' : '') + (s === k.s ? ' nanti' : !k.besok && h[s] <= menit ? ' lewat' : ''));
    var b = el('div', 'bingkai'), l = el('div', 'langit ' + s);
    b.style.webkitClipPath = b.style.clipPath = l.style.webkitClipPath = l.style.clipPath = BENTUK;
    l.appendChild(el('span', '', namaSholat(s, k.t))); l.appendChild(el('b', '', jamMenit(h[s])));
    e.appendChild(b); e.appendChild(l); d.appendChild(e);
  });
}

/* papan isi bergantian */
var nomorSlide = -1, pewaktuSlide, gagal = {};
function daftarSlide() {
  var a = [], j = C.petugasJumat, s = C.kas, hari = kini().getUTCDay(), info = [];
  /* pengumuman dan flyer berselang-seling supaya flyer tidak menunggu di urutan terakhir */
  var um = (C.pengumuman || []).filter(function (p) { return p.judul || p.isi; }), fl = (C.gambar || []).filter(function (g) { return g && !gagal[g]; });
  for (var q = 0; q < Math.max(um.length, fl.length); q++) { if (fl[q]) info.push({ j: 'gambar', d: fl[q] }); if (um[q]) info.push({ j: 'umum', d: um[q] }); }
  if ((hari === 4 || hari === 5) && (j.khatib || j.imam || j.muadzin)) info.push({ j: 'tabel', judul: 'Petugas sholat Jumat', b: [['Khatib', j.khatib], ['Imam', j.imam], ['Muadzin', j.muadzin]] });
  if (s.saldo) info.push({ j: 'tabel', judul: 'Kas masjid' + (s.perTanggal ? ' per ' + s.perTanggal : ''), b: [['Pemasukan', s.pemasukan], ['Pengeluaran', s.pengeluaran], ['Saldo', s.saldo]] });
  var ay = C.ayat || [], n = Math.max(ay.length, info.length);
  for (var i = 0; i < n; i++) { if (ay.length) a.push({ j: 'ayat', d: ay[i % ay.length] }); if (info.length) a.push(info[i % info.length]); }
  return a;
}
function gantiSlide() {
  clearTimeout(pewaktuSlide); pewaktuSlide = setTimeout(gantiSlide, Math.max(5, C.detikPerSlide) * 1000);
  var a = daftarSlide(), isi = $('isi'); if (!a.length) { isi.innerHTML = ''; return; }
  nomorSlide = (nomorSlide + 1) % a.length; var s = a[nomorSlide];
  isi.style.opacity = 0;
  setTimeout(function () {
    isi.innerHTML = ''; $('papan').className = s.j === 'gambar' ? 'flyer' : ''; $('layar').classList.remove('sorot');
    if (s.j === 'ayat') { if (s.d.arab) isi.appendChild(el('div', 'arab', s.d.arab)); isi.appendChild(el('p', 'arti', s.d.arti)); isi.appendChild(el('small', '', s.d.sumber)); }
    else if (s.j === 'umum') { isi.appendChild(el('h2', '', s.d.judul)); s.d.isi.split('\n').forEach(function (x) { isi.appendChild(el('p', '', x)); }); }
    else if (s.j === 'gambar') { var g = el('img'); g.alt = ''; g.onload = function () { /* flyer tegak ditampilkan setinggi layar */ if (g.parentNode && g.naturalHeight > g.naturalWidth) $('layar').classList.add('sorot'); }; g.onerror = function () { gagal[s.d] = 1; if (window.console) console.warn('Gambar tidak ditemukan: ' + s.d + '. Periksa nama berkas di config.json, termasuk huruf besar dan kecil.'); nomorSlide--; gantiSlide(); }; g.src = s.d; isi.appendChild(g); }
    else { isi.appendChild(el('h2', '', s.judul)); var tb = el('table'); s.b.forEach(function (r) { if (!r[1]) return; var tr = el('tr'); tr.appendChild(el('td', '', r[0])); tr.appendChild(el('td', '', r[1])); tb.appendChild(tr); }); isi.appendChild(tb); }
    /* kecilkan isi yang terlalu panjang agar muat */
    isi.style.transform = ''; var muat = $('papan').clientHeight * .9, tinggi = isi.scrollHeight;
    if (s.j !== 'gambar' && tinggi > muat) isi.style.transform = 'scale(' + (muat / tinggi) + ')';
    isi.style.opacity = 1;
  }, 500);
}
var pewaktuTeks;
function susunTeks() {
  var w = $('berjalan'), a = (C.teksBerjalan || []).filter(Boolean); clearInterval(pewaktuTeks);
  w.innerHTML = ''; w.hidden = !a.length; if (!a.length) return;
  var d = el('div'); w.appendChild(d);
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var i = 0; d.style.left = '2.6rem'; d.textContent = a[0]; pewaktuTeks = setInterval(function () { i = (i + 1) % a.length; d.textContent = a[i]; }, 8000); return;
  }
  a.forEach(function (x) { d.appendChild(el('span', '', x)); });
  var lebar = d.offsetWidth, W = window.innerWidth;
  d.style.transform = 'translate3d(' + W + 'px,0,0)'; d.style.setProperty('--tujuan', -lebar + 'px');
  d.style.animation = 'jalan ' + ((lebar + W) / (W / 14)).toFixed(1) + 's linear infinite';
}
function ukur() {
  var w = window.innerWidth, h = window.innerHeight, tegak = h > w;
  document.documentElement.className = tegak ? 'tegak' : '';
  document.documentElement.style.fontSize = (tegak ? Math.min(w / 46, h / 86) : Math.min(w / 100, h / 56.25)) + 'px';
}

/* pengaturan */
var F;
function isian(induk, label, jalur, jenis, bantuan) {
  var l = el('label', '', label), i = el(jenis === 'teks' ? 'textarea' : 'input'), o = F, p = jalur.split('.'), a = p.pop();
  p.forEach(function (x) { o = o[x]; });
  if (bantuan) l.appendChild(el('small', '', bantuan));
  if (jenis === 'cek') { i.type = 'checkbox'; i.checked = !!o[a]; i.onchange = function () { o[a] = i.checked; }; l.insertBefore(i, l.firstChild); }
  else {
    if (jenis === 'angka') { i.type = 'number'; i.step = 'any'; }
    i.value = Array.isArray(o[a]) ? o[a].join('\n') : o[a];
    i.oninput = function () { o[a] = jenis === 'angka' ? Number(i.value) || 0 : Array.isArray(o[a]) ? i.value.split('\n') : i.value; };
    i.setAttribute('data-jalur', jalur); l.appendChild(i);
  }
  induk.appendChild(l); return i;
}
function tombol(induk, teks, aksi, utama) { var b = el('button', utama ? 'utama' : '', teks); b.type = 'button'; b.onclick = aksi; induk.appendChild(b); return b; }
function bagian(f, judul, teks) { f.appendChild(el('h2', '', judul)); if (teks) f.appendChild(el('p', '', teks)); var g = el('div', 'grid'); return g; }
function bukaAtur() { F = salin(C); gambarAtur(); $('atur').hidden = false; $('atur').scrollTop = 0; }
function tutupAtur() { $('atur').hidden = true; if (location.hash) history.replaceState(null, '', location.pathname + location.search); }
function gambarAtur() {
  var r = $('atur'), gulir = r.scrollTop; r.innerHTML = ''; var f = el('form'), g; f.onsubmit = function (e) { e.preventDefault(); }; r.appendChild(f);
  f.appendChild(el('h1', '', 'Pengaturan'));
  f.appendChild(el('p', '', lokal() ? 'Perangkat ini memakai pengaturannya sendiri. Perubahan config.json di server tidak tampil di sini sampai pengaturan perangkat dihapus.' : 'Perangkat ini mengikuti config.json di server.'));
  if (lokal()) tombol(f, 'Hapus pengaturan perangkat', function () { try { localStorage.removeItem(KUNCI); } catch (e) { } terapkan(); bukaAtur(); });

  bagian(f, 'Masjid dan lokasi'); isian(f, 'Nama masjid', 'namaMasjid'); isian(f, 'Alamat singkat', 'alamat');
  var l = el('label', '', 'Kota terdekat'), s = el('select'); s.appendChild(el('option', '', 'Pilih untuk mengisi koordinat'));
  Object.keys(KOTA).sort().forEach(function (k) { var o = el('option', '', k); o.value = k; if (k === F.kota) o.selected = true; s.appendChild(o); });
  s.onchange = function () { var k = KOTA[s.value]; if (k) { F.kota = s.value; F.lintang = k[0]; F.bujur = k[1]; F.zonaWaktu = k[2]; gambarAtur(); } }; l.appendChild(s); f.appendChild(l);
  tombol(f, 'Pakai lokasi HP ini', function () {
    if (!navigator.geolocation) return pesan('Perangkat ini tidak bisa membaca lokasi. Isi koordinat dari Google Maps.');
    navigator.geolocation.getCurrentPosition(function (p) { F.lintang = +p.coords.latitude.toFixed(4); F.bujur = +p.coords.longitude.toFixed(4); F.kota = 'Lokasi masjid'; gambarAtur(); pesan('Koordinat terisi. Periksa zona waktunya.'); }, function () { pesan('Lokasi tidak terbaca. Izinkan akses lokasi atau isi koordinat manual.'); });
  });
  g = el('div', 'grid'); f.appendChild(g); isian(g, 'Lintang', 'lintang', 'angka'); isian(g, 'Bujur', 'bujur', 'angka'); isian(g, 'Zona waktu (7, 8, 9)', 'zonaWaktu', 'angka'); isian(g, 'Ketinggian (meter)', 'ketinggianMeter', 'angka');

  g = bagian(f, 'Koreksi waktu', 'Dalam menit. Cocokkan dengan jadwal resmi daerah Anda, lalu isi selisihnya, misalnya 1 atau -1.'); f.appendChild(g);
  SEMUA.forEach(function (n) { isian(g, NAMA[n], 'koreksiMenit.' + n, 'angka'); });
  isian(f, 'Koreksi tanggal Hijriah (hari)', 'koreksiHijriah', 'angka', 'Ubah setelah sidang isbat bila berbeda.');
  isian(f, 'Ganti tanggal Hijriah saat Maghrib', 'hijriahGantiSaatMaghrib', 'cek');

  g = bagian(f, 'Adzan, iqamah, dan sholat', 'Jarak iqamah dihitung dari masuknya waktu, dalam menit.'); f.appendChild(g);
  SHOLAT.forEach(function (n) { isian(g, 'Iqamah ' + NAMA[n], 'iqamahMenit.' + n, 'angka'); });
  isian(g, 'Lama adzan', 'adzanMenit', 'angka'); isian(g, 'Lama layar sholat', 'lamaSholatMenit', 'angka'); isian(g, 'Lama sholat Jumat', 'jumatMenit', 'angka');
  isian(f, 'Bunyi penanda adzan dan iqamah', 'suara', 'cek');

  bagian(f, 'Layar saat sholat');
  isian(f, 'Pesan', 'pesanSholat', 'teks'); isian(f, 'Gambar latar', 'latarSholat', '', 'Jalur berkas gambar di server. Kosongkan untuk layar hitam.');
  isian(f, 'Tingkat redup (0 sampai 90)', 'redupSholat', 'angka', 'Makin besar, makin gelap.');

  bagian(f, 'Latar layar');
  var ll = el('label', '', 'Jenis latar'), ls = el('select'), bawaan = F.latar === 'hijau' || !F.latar;
  [['hijau', 'Hijau bermotif'], ['berkas', 'Video atau gambar sendiri']].forEach(function (x) { var o = el('option', '', x[1]); o.value = x[0]; if (x[0] === (bawaan ? F.latar || 'hijau' : 'berkas')) o.selected = true; ls.appendChild(o); });
  ls.id = 'pilihLatar'; ls.onchange = function () { F.latar = ls.value === 'berkas' ? 'latar.mp4' : ls.value; gambarAtur(); }; ll.appendChild(ls); f.appendChild(ll);
  if (!bawaan) isian(f, 'Nama berkas latar', 'latar', '', 'Berkas MP4, GIF, JPG, atau PNG yang sudah diunggah ke server. MP4 lebih ringan daripada GIF.');
  if (F.latar && F.latar !== 'hijau') isian(f, 'Kepekatan lapisan hijau (0 sampai 90)', 'latarPekat', 'angka', 'Makin besar, latar makin redup dan tulisan makin mudah dibaca.');

  bagian(f, 'Pengumuman');
  F.pengumuman.forEach(function (p, i) { var b = el('div', 'butir'); isian(b, 'Judul', 'pengumuman.' + i + '.judul'); isian(b, 'Isi', 'pengumuman.' + i + '.isi', 'teks'); tombol(b, 'Hapus pengumuman ini', function () { F.pengumuman.splice(i, 1); gambarAtur(); }); f.appendChild(b); });
  tombol(f, 'Tambah pengumuman', function () { F.pengumuman.push({ judul: '', isi: '' }); gambarAtur(); });
  isian(f, 'Teks berjalan', 'teksBerjalan', 'teks', 'Satu baris untuk satu pesan.');
  isian(f, 'Gambar atau poster', 'gambar', 'teks', 'Nama berkas yang sudah diunggah ke server, satu per baris. Contoh: poster-kajian.jpg');
  isian(f, 'Lama tiap tampilan (detik)', 'detikPerSlide', 'angka');

  g = bagian(f, 'Petugas Jumat', 'Tampil setiap Kamis dan Jumat bila diisi.'); f.appendChild(g);
  ['khatib', 'imam', 'muadzin'].forEach(function (n) { isian(g, n.charAt(0).toUpperCase() + n.slice(1), 'petugasJumat.' + n); });
  g = bagian(f, 'Kas masjid', 'Tampil bila saldo diisi. Contoh: Rp 12.500.000'); f.appendChild(g);
  isian(g, 'Saldo', 'kas.saldo'); isian(g, 'Pemasukan', 'kas.pemasukan'); isian(g, 'Pengeluaran', 'kas.pengeluaran'); isian(g, 'Per tanggal', 'kas.perTanggal');

  bagian(f, 'Coba tampilan', 'Jam digeser sementara untuk melihat tiap layar. Simpan dulu bila ada perubahan.');
  [['Menjelang Maghrib', -1.2, 'maghrib'], ['Adzan', 0, 'maghrib'], ['Iqamah', 'iq', 'maghrib'], ['Sholat', 'sh', 'maghrib']].forEach(function (x) {
    tombol(f, x[0], function () { coba(x[2], x[1] === 'iq' ? C.adzanMenit : x[1] === 'sh' ? Math.max(C.iqamahMenit.maghrib, C.adzanMenit) : x[1]); tutupAtur(); });
  });
  tombol(f, 'Kembali ke jam asli', function () { geserUji = 0; $('info').hidden = true; detak(); tutupAtur(); });

  var b = el('div'); b.id = 'bawah'; b.appendChild(el('div')).id = 'pesan'; r.appendChild(b);
  tombol(b, 'Unduh config.json', unduh, true);
  tombol(b, 'Simpan di perangkat ini', function () { rapikan(); try { localStorage.setItem(KUNCI, JSON.stringify(F)); terapkan(); gambarAtur(); pesan('Tersimpan di perangkat ini.'); } catch (e) { pesan('Perangkat ini tidak mengizinkan penyimpanan. Pakai Unduh config.json.'); } });
  tombol(b, 'Tutup', tutupAtur);
  r.scrollTop = gulir;
}
function pesan(t) { $('pesan').textContent = t; }
function rapikan() { ['teksBerjalan', 'gambar'].forEach(function (k) { F[k] = F[k].map(function (x) { return x.trim(); }).filter(Boolean); }); }
function unduh() {
  rapikan(); var a = el('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(F, null, 2)], { type: 'application/json' })); a.download = 'config.json';
  document.body.appendChild(a); a.click(); a.remove(); pesan('config.json terunduh. Unggah ke repositori untuk memperbarui TV.');
}
function coba(s, menit) {
  geserUji = 0; var t = kini(), d = t.getUTCHours() * 3600 + t.getUTCMinutes() * 60 + t.getUTCSeconds();
  geserUji = Math.round((jadwal(t)[s] + menit) * 60 - d) * 1000 - 1000;
  var i = $('info'); i.textContent = 'Mode coba. Tekan untuk kembali ke jam asli.'; i.hidden = false; i.onclick = function () { geserUji = 0; i.hidden = true; detak(); }; detak();
}

/* ambil config.json terbaru tiap 5 menit; bila internet mati, data terakhir tetap dipakai */
function ambil() {
  if (!window.fetch || location.protocol.indexOf('http') !== 0) { if (window.console) console.warn('Halaman dibuka langsung dari berkas, jadi config.json tidak dibaca. Pakai Live Server atau GitHub Pages.'); return; }
  fetch('config.json?t=' + Date.now()).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
    if (!j || !j.namaMasjid) return;
    if (JSON.stringify(j) !== JSON.stringify(dariServer)) { dariServer = j; terapkan(); }
  }).catch(function () { });
}
function jagaLayar() { if (navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').catch(function () { }); }

ukur(); terapkan(); ambil();
setInterval(detak, 250); setInterval(ambil, 3e5);
setInterval(function () { var t = kini(); if (navigator.onLine && !geserUji && $('atur').hidden && t.getUTCHours() === 1 && t.getUTCMinutes() === 30) location.reload(); }, 6e4);
window.addEventListener('resize', function () { ukur(); susunTeks(); });
document.addEventListener('visibilitychange', jagaLayar); jagaLayar();
document.addEventListener('click', function () { if (AC && C.suara) { suara = suara || new AC(); if (suara.state === 'suspended') suara.resume(); } });
$('nama').onclick = bukaAtur;
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('atur').hidden) tutupAtur(); });
if (location.hash === '#atur') bukaAtur();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(susunTeks);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });
