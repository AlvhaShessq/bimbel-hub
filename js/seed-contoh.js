/* Bimbel Hub — pengisi data contoh (hanya MENAMBAH data, tidak menghapus).
   Semua nama berawalan "Contoh", username berawalan "contoh.", tanpa no. HP & email
   (agar tidak ada WA/email terkirim). Bisa dijalankan ulang: akun/master yang sudah ada dipakai ulang. */
var SeedContoh = (function () {
  'use strict';
  var API_URL = (window.CONFIG || {}).GAS_API_URL;
  /* Sandi akun uji dibuat acak saat dijalankan dan hanya tampil di layar admin, tidak disimpan di kode. */
  function sandiAcak() { var a = new Uint32Array(3); crypto.getRandomValues(a); return 'Uji-' + Array.from(a, function (n) { return n.toString(36); }).join('').slice(0, 10) + '#7'; }
  var SANDI = '';
  var PNG_BUKTI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  var log = function () { }, nOk = 0, nGagal = 0;

  /* Gambar bukti kecil yang berbeda tiap kali, karena backend menolak bukti yang sama dipakai dua kali. */
  function buktiUnik() { try { var c = document.createElement('canvas'); c.width = 64; c.height = 40; var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 40); g.fillStyle = '#4F46E5'; g.font = '10px sans-serif'; g.fillText('CONTOH', 4, 16); g.fillText(String(Date.now()).slice(-7) + Math.random().toString(36).slice(2, 5), 4, 32); return c.toDataURL('image/png'); } catch (e) { return PNG_BUKTI; } }
  function jeda(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function tgl(offsetHari, jam) {
    var d = new Date(); d.setDate(d.getDate() + offsetHari);
    var p = function (n) { return String(n).padStart(2, '0'); };
    var s = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    return jam ? s + ' ' + jam : s;
  }
  function bulan(offset) { var d = new Date(); d = new Date(d.getFullYear(), d.getMonth() + offset, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }

  /* ---------- API ---------- */
  function Sesi(token) { this.token = token || ''; }
  async function panggil(sesi, action, payload, coba) {
    coba = coba || 0;
    var r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: action, token: sesi ? sesi.token : '', payload: payload || {} }), redirect: 'follow' });
    var teks = await r.text(), res;
    try { res = JSON.parse(teks); } catch (e) { throw new Error('Respons server bukan JSON (HTTP ' + r.status + ')'); }
    if (res.tokenBaru && sesi) sesi.token = res.tokenBaru;
    if (!res.ok) {
      var er = res.error || {};
      if (er.code === 'SERVER_BUSY' && coba < 3) { await jeda(900 * (coba + 1)); return panggil(sesi, action, payload, coba + 1); }
      var e = new Error(er.message || 'Gagal'); e.code = er.code; e.fields = er.fields; throw e;
    }
    return res.data;
  }
  async function langkah(nama, fn) {
    try { var h = await fn(); nOk++; log('ok', '✓ ' + nama); return h; }
    catch (e) { nGagal++; log('gagal', '✗ ' + nama + ' — ' + (e.code ? e.code + ': ' : '') + e.message + (e.fields ? ' ' + JSON.stringify(e.fields) : '')); return null; }
  }
  /* respons daftar bisa berupa array atau objek berisi array */
  function daftar(x, kunci) {
    if (Array.isArray(x)) return x;
    if (!x || typeof x !== 'object') return [];
    for (var k in x) if (Array.isArray(x[k]) && (!kunci || !x[k].length || x[k][0][kunci] !== undefined)) return x[k];
    for (var k2 in x) if (Array.isArray(x[k2])) return x[k2];
    return [];
  }
  function cari(list, kolom, nilai) { return list.filter(function (o) { return o && o[kolom] === nilai; })[0] || null; }

  /* ---------- Data ---------- */
  var MURID = [
    { key: 'm1', nama: 'Contoh Murid Andi (SD)', username: 'contoh.andi', jenjang: 'SD', kondisi: 'Paket Bulanan, tagihan lunas, test lulus' },
    { key: 'm2', nama: 'Contoh Murid Bunga (SD)', username: 'contoh.bunga', jenjang: 'SD', kondisi: 'Adik Andi (ortu sama), diskon adik-kakak, bukti bayar menunggu verifikasi' },
    { key: 'm3', nama: 'Contoh Murid Citra (SMP)', username: 'contoh.citra', jenjang: 'SMP', kondisi: 'Paket 8 pertemuan, saldo diaktifkan sebelum lunas, test tidak lulus' },
    { key: 'm4', nama: 'Contoh Murid Dimas (SMP)', username: 'contoh.dimas', jenjang: 'SMP', kondisi: 'Per sesi, tagihan menunggak, bukti bayar ditolak' },
    { key: 'm5', nama: 'Contoh Murid Eka (SMA)', username: 'contoh.eka', jenjang: 'SMA', kondisi: 'Paket Bulanan, beasiswa gratis 100%, uraian menunggu dinilai' },
    { key: 'm6', nama: 'Contoh Murid Fajar (SMA)', username: 'contoh.fajar', jenjang: 'SMA', kondisi: 'Paket 8 pertemuan menunggu lunas, izin sesi' },
    { key: 'm7', nama: 'Contoh Murid Gita (SMA)', username: 'contoh.gita', jenjang: 'SMA', kondisi: 'Belum punya paket & belum punya orang tua tertaut' },
    { key: 'm8', nama: 'Contoh Murid Hana (SMP)', username: 'contoh.hana', jenjang: 'SMP', kondisi: 'Akun nonaktif (berhenti les)' }
  ];
  var ORTU = [
    { key: 'o1', nama: 'Contoh Ibu Rina', username: 'contoh.ibu.rina', kondisi: 'Orang tua Andi & Bunga (2 anak), penerima tagihan' },
    { key: 'o2', nama: 'Contoh Ayah Budi', username: 'contoh.ayah.budi', kondisi: 'Ayah Andi & Bunga, bukan penerima tagihan' },
    { key: 'o3', nama: 'Contoh Ibu Sari', username: 'contoh.ibu.sari', kondisi: 'Orang tua Citra' },
    { key: 'o4', nama: 'Contoh Wali Tono', username: 'contoh.wali.tono', kondisi: 'Wali Dimas, tagihan menunggak' },
    { key: 'o5', nama: 'Contoh Ibu Wati', username: 'contoh.ibu.wati', kondisi: 'Orang tua Eka & Fajar' },
    { key: 'o6', nama: 'Contoh Ortu Nonaktif', username: 'contoh.ortu.nonaktif', kondisi: 'Akun nonaktif, tertaut ke Hana' }
  ];
  var ADMIN = [{ key: 'a1', nama: 'Contoh Guru Lina', username: 'contoh.guru', kondisi: 'Admin/guru uji' }];
  var RELASI = [['m1', 'o1', 'Ibu', 'Y'], ['m2', 'o1', 'Ibu', 'Y'], ['m1', 'o2', 'Ayah', 'N'], ['m2', 'o2', 'Ayah', 'N'], ['m3', 'o3', 'Ibu', 'Y'], ['m4', 'o4', 'Wali', 'Y'], ['m5', 'o5', 'Ibu', 'Y'], ['m6', 'o5', 'Ibu', 'Y'], ['m8', 'o6', 'Orang Tua', 'Y']];
  var PAKET = [
    { nama: 'Contoh Bulanan Reguler', model: 'Bulanan', harga: 600000 },
    { nama: 'Contoh Paket 8 Pertemuan', model: 'Paket', harga: 1000000, jumlah_sesi: 8, masa_berlaku_hari: 60 },
    { nama: 'Contoh Per Sesi', model: 'PerSesi', tarif_per_sesi: 125000 },
    { nama: 'Contoh Paket Lama (nonaktif)', model: 'Bulanan', harga: 450000, aktif: 'N' }
  ];
  var LANGGANAN = [['m1', 'Contoh Bulanan Reguler'], ['m2', 'Contoh Bulanan Reguler'], ['m5', 'Contoh Bulanan Reguler'], ['m3', 'Contoh Paket 8 Pertemuan'], ['m6', 'Contoh Paket 8 Pertemuan'], ['m4', 'Contoh Per Sesi'], ['m8', 'Contoh Bulanan Reguler']];
  var SERIES = [
    { nama: 'Contoh Matematika SD: Pecahan', mapel: 'Matematika', jenjang: 'SD', warna: 'kuning', label: 'Unggulan', urutan: 91, deskripsi: 'Seri contoh untuk uji tampilan.' },
    { nama: 'Contoh IPA SMP: Sistem Pencernaan', mapel: 'IPA', jenjang: 'SMP', warna: 'mint', label: 'Baru', urutan: 92, deskripsi: 'Seri contoh untuk uji tampilan.' },
    { nama: 'Contoh Bahasa Inggris SMA: Tenses', mapel: 'Bahasa Inggris', jenjang: 'SMA', warna: 'biru', label: '', urutan: 93, deskripsi: 'Seri contoh untuk uji tampilan.' },
    { nama: 'Contoh Fisika SMA: Gerak Lurus', mapel: 'Fisika', jenjang: 'SMA', warna: 'pink', label: '', urutan: 94, deskripsi: 'Seri contoh tanpa murid yang ditugaskan.' }
  ];
  var VIDEO = ['https://youtu.be/CONTOH00001', 'https://youtu.be/CONTOH00002', 'https://youtu.be/CONTOH00003'];

  async function jalankan(username, sandi, logFn) {
    log = logFn || log; nOk = 0; nGagal = 0; SANDI = sandiAcak();
    if (!API_URL) throw new Error('GAS_API_URL tidak ditemukan di js/config.js');
    var adm = new Sesi(), id = {}, uname = {}, akun = [];

    log('', '— Masuk sebagai admin…');
    var lg = await panggil(adm, 'auth.login', { username: username, sandi: sandi });
    adm.token = lg.token;
    if (!lg.me || lg.me.role !== 'Admin') throw new Error('Akun ini bukan Admin.');
    log('ok', '✓ Masuk sebagai ' + (lg.me.nama || username));

    /* 1. Akun */
    log('', '— 1. Akun murid, orang tua, admin');
    var users = daftar(await panggil(adm, 'user.list', {}), 'user_id');
    var semua = MURID.map(function (x) { return Object.assign({ role: 'Murid' }, x); }).concat(ORTU.map(function (x) { return Object.assign({ role: 'Ortu' }, x); }), ADMIN.map(function (x) { return Object.assign({ role: 'Admin' }, x); }));
    for (var i = 0; i < semua.length; i++) {
      var u = semua[i], ada = cari(users, 'username', u.username) || cari(users, 'nama', u.nama);
      if (ada) {
        id[u.key] = ada.user_id;
        await langkah('Akun ' + u.username + ' sudah ada, sandi disetel ulang', async function () {
          var r = await panggil(adm, 'user.resetSandi', { user_id: ada.user_id });
          u.sandi = r.sandi;
        });
      } else {
        await langkah('Buat akun ' + u.role + ' ' + u.username, async function () {
          var d = { nama: u.nama, role: u.role, username: u.username, sandi: SANDI, catatan: 'DATA CONTOH — boleh dihapus' };
          if (u.jenjang) d.jenjang = u.jenjang;
          /* Ortu wajib punya email/HP: pakai domain example.com (cadangan RFC 2606, tidak pernah menerima surat). */
          if (u.role === 'Ortu') d.email = u.username + '@example.com';
          var r = await panggil(adm, 'user.simpan', d);
          u.sandi = (r && r.sandi_awal) || SANDI;
          if (r && r.user_id) id[u.key] = r.user_id;
        });
      }
      uname[u.key] = u;
    }
    users = daftar(await panggil(adm, 'user.list', {}), 'user_id');
    semua.forEach(function (u) { if (!id[u.key]) { var x = cari(users, 'username', u.username) || cari(users, 'nama', u.nama); if (x) id[u.key] = x.user_id; } });

    /* 2. Paket layanan */
    log('', '— 2. Paket layanan');
    var paket = daftar(await panggil(adm, 'adm.master', { tabel: 'Paket_Layanan' }), 'paket_id');
    for (i = 0; i < PAKET.length; i++) {
      var p = PAKET[i];
      if (cari(paket, 'nama', p.nama)) { log('lewat', '• Paket "' + p.nama + '" sudah ada'); continue; }
      await langkah('Paket ' + p.nama, function () { return panggil(adm, 'adm.simpan', { tabel: 'Paket_Layanan', data: p }); });
    }
    paket = daftar(await panggil(adm, 'adm.master', { tabel: 'Paket_Layanan' }), 'paket_id');
    var idPaket = function (nama) { var x = cari(paket, 'nama', nama); return x && x.paket_id; };

    /* 3. Relasi orang tua & langganan */
    log('', '— 3. Relasi orang tua & langganan paket');
    for (i = 0; i < RELASI.length; i++) {
      var rl = RELASI[i];
      if (!id[rl[0]] || !id[rl[1]]) continue;
      await langkah('Relasi ' + uname[rl[1]].username + ' → ' + uname[rl[0]].username + ' (' + rl[2] + ', tagihan ' + rl[3] + ')', function () { return panggil(adm, 'relasi.simpan', { murid_id: id[rl[0]], ortu_id: id[rl[1]], hubungan: rl[2], penerima_tagihan: rl[3] }); });
    }
    for (i = 0; i < LANGGANAN.length; i++) {
      var lgn = LANGGANAN[i];
      if (!id[lgn[0]] || !idPaket(lgn[1])) continue;
      await langkah('Langganan ' + uname[lgn[0]].username + ': ' + lgn[1], function () { return panggil(adm, 'langganan.simpan', { murid_id: id[lgn[0]], paket_id: idPaket(lgn[1]), mulai: tgl(-60) }); });
    }

    /* 4. Potongan tagihan */
    log('', '— 4. Potongan tagihan');
    var pot = daftar(await panggil(adm, 'adm.master', { tabel: 'PotonganTagihan' }));
    var POT = [
      { murid: 'm2', tipe: 'Persen', nilai: 10, berlaku: 'Semua', alasan: 'Contoh: diskon adik-kakak' },
      { murid: 'm5', tipe: 'Gratis', nilai: 100, berlaku: 'Bulanan', alasan: 'Contoh: beasiswa prestasi' },
      { murid: 'm4', tipe: 'Nominal', nilai: 25000, berlaku: 'PerSesi', alasan: 'Contoh: potongan promo' },
      { murid: 'm3', tipe: 'Persen', nilai: 15, berlaku: 'Paket', alasan: 'Contoh: promo lama (sudah berakhir)', mulai: tgl(-120), sampai: tgl(-90) }
    ];
    for (i = 0; i < POT.length; i++) {
      var pt = POT[i];
      if (!id[pt.murid]) continue;
      if (pot.some(function (x) { return x.murid_id === id[pt.murid] && x.alasan === pt.alasan; })) { log('lewat', '• Potongan "' + pt.alasan + '" sudah ada'); continue; }
      await langkah('Potongan ' + pt.tipe + ' untuk ' + uname[pt.murid].username, function () {
        return panggil(adm, 'adm.simpan', { tabel: 'PotonganTagihan', data: { murid_id: id[pt.murid], tipe: pt.tipe, nilai: pt.nilai, berlaku: pt.berlaku, mulai: pt.mulai || tgl(-90), sampai: pt.sampai || tgl(365), alasan: pt.alasan } });
      });
    }

    /* 5. Materi: series, topik, episode, penugasan */
    log('', '— 5. Series, episode, topik & penugasan');
    var seri = daftar(await panggil(adm, 'materi.series', { arsip: true }), 'series_id');
    for (i = 0; i < SERIES.length; i++) {
      var s = SERIES[i];
      if (cari(seri, 'nama', s.nama)) { log('lewat', '• Series "' + s.nama + '" sudah ada'); continue; }
      await langkah('Series ' + s.nama, function () { return panggil(adm, 'adm.simpan', { tabel: 'Series', data: s }); });
    }
    seri = daftar(await panggil(adm, 'materi.series', { arsip: true }), 'series_id');
    var idSeri = {};
    SERIES.forEach(function (s, k) { var x = cari(seri, 'nama', s.nama); if (x) idSeri[k] = x.series_id; });
    var topikMaster = daftar(await panggil(adm, 'adm.master', { tabel: 'Topik' }), 'topik_id');
    for (i = 0; i < SERIES.length; i++) {
      if (!idSeri[i]) continue;
      var sid = idSeri[i];
      var det = await langkah('Baca detail ' + SERIES[i].nama, function () { return panggil(adm, 'materi.detail', { series_id: sid, arsip: true }); });
      var eps = daftar(det && (det.episode || det.episodes || det), 'episode_id');
      var jmlEps = i === 3 ? 1 : 3;
      for (var e = eps.length; e < jmlEps; e++) {
        await langkah('Episode ' + (e + 1) + ' ' + SERIES[i].mapel, function () {
          return panggil(adm, 'adm.simpan', { tabel: 'Episode', data: { series_id: sid, judul: 'Contoh Episode ' + (e + 1) + ' — ' + SERIES[i].mapel, video_url: VIDEO[e], durasi: ['08:30', '12:45', '15:10'][e], urutan: e + 1, deskripsi: 'Video contoh (tautan tidak asli).' } });
        });
      }
      ['Dasar', 'Latihan'].forEach(function () { });
      var tpNama = ['Contoh Topik Dasar ' + SERIES[i].mapel, 'Contoh Topik Lanjutan ' + SERIES[i].mapel];
      for (var t = 0; t < tpNama.length; t++) {
        if (topikMaster.some(function (x) { return x.series_id === sid && x.nama_topik === tpNama[t]; })) continue;
        await langkah('Topik ' + tpNama[t], function () { return panggil(adm, 'adm.simpan', { tabel: 'Topik', data: { series_id: sid, nama_topik: tpNama[t] } }); });
      }
    }
    var tugas = [[0, ['m1', 'm2']], [1, ['m3', 'm4', 'm8']], [2, ['m5', 'm6', 'm7']]];
    for (i = 0; i < tugas.length; i++) {
      var tg = tugas[i], mids = tg[1].map(function (k) { return id[k]; }).filter(Boolean);
      if (!idSeri[tg[0]] || !mids.length) continue;
      await langkah('Tugaskan ' + SERIES[tg[0]].nama + ' ke ' + mids.length + ' murid', function () { return panggil(adm, 'materi.tugaskan', { series_id: idSeri[tg[0]], murid_ids: mids }); });
    }

    /* 6. Bank soal & test */
    log('', '— 6. Bank soal & test');
    topikMaster = daftar(await panggil(adm, 'adm.master', { tabel: 'Topik' }), 'topik_id');
    var soalAda = daftar(await panggil(adm, 'soal.list', {}), 'soal_id');
    var BANK = [
      [0, [{ tipe: 'PG', pertanyaan: 'Contoh: 1/2 + 1/4 = …', opsi: ['3/4', '2/6', '1/8', '2/4'], kunci: 'A', bobot: 1, pembahasan: 'Samakan penyebut: 2/4 + 1/4 = 3/4.' },
        { tipe: 'Isian', pertanyaan: 'Contoh: Sederhanakan 6/8', kunci: '3/4|0,75', bobot: 1, pembahasan: '6/8 dibagi 2 = 3/4.' },
        { tipe: 'Uraian', pertanyaan: 'Contoh: Jelaskan cara membandingkan 2/3 dan 3/5.', kunci: 'Samakan penyebut (10/15 dan 9/15), lalu bandingkan pembilang.', bobot: 2, pembahasan: '' }]],
      [1, [{ tipe: 'PG', pertanyaan: 'Contoh: Organ tempat penyerapan sari makanan adalah …', opsi: ['Lambung', 'Usus halus', 'Usus besar', 'Kerongkongan'], kunci: 'B', bobot: 1, pembahasan: 'Vili usus halus menyerap sari makanan.' },
        { tipe: 'PG', pertanyaan: 'Contoh: Enzim di mulut adalah …', opsi: ['Pepsin', 'Lipase', 'Ptialin', 'Tripsin'], kunci: 'C', bobot: 1, pembahasan: 'Ptialin (amilase ludah).' },
        { tipe: 'Isian', pertanyaan: 'Contoh: Gerak meremas di lambung disebut gerak …', kunci: 'peristaltik', bobot: 1, pembahasan: '' }]],
      [2, [{ tipe: 'PG', pertanyaan: 'Contoh: She ___ to school every day.', opsi: ['go', 'goes', 'going', 'gone'], kunci: 'B', bobot: 1, pembahasan: 'Simple present, subjek orang ketiga tunggal.' },
        { tipe: 'Isian', pertanyaan: 'Contoh: Past tense dari "write" adalah …', kunci: 'wrote', bobot: 1, pembahasan: '' },
        { tipe: 'Uraian', pertanyaan: 'Contoh: Tulis 3 kalimat present perfect tentang liburanmu.', kunci: 'Pola have/has + V3, tiga kalimat benar.', bobot: 3, pembahasan: '' }]]
    ];
    for (i = 0; i < BANK.length; i++) {
      var sidB = idSeri[BANK[i][0]];
      var tp = topikMaster.filter(function (x) { return x.series_id === sidB; })[0];
      if (!tp) { log('lewat', '• Lewati soal series ' + (i + 1) + ': topik belum ada'); continue; }
      for (var q = 0; q < BANK[i][1].length; q++) {
        var sq = BANK[i][1][q];
        if (cari(soalAda, 'pertanyaan', sq.pertanyaan)) continue;
        await langkah('Soal ' + sq.tipe + ': ' + sq.pertanyaan.slice(0, 40), function () { return panggil(adm, 'soal.simpan', Object.assign({ topik_id: tp.topik_id }, sq)); });
      }
    }
    soalAda = daftar(await panggil(adm, 'soal.list', {}), 'soal_id');
    var soalSeri = function (k) { var tps = topikMaster.filter(function (x) { return x.series_id === idSeri[k]; }).map(function (x) { return x.topik_id; }); return soalAda.filter(function (x) { return tps.indexOf(x.topik_id) > -1 && /^Contoh:/.test(x.pertanyaan); }); };
    var TEST = [
      { judul: 'Contoh Test Pecahan (Aktif)', seri: 0, status: 'Aktif', kkm: 70, durasi_menit: 30, max_percobaan: 2, tenggat: tgl(14) },
      { judul: 'Contoh Test Pencernaan (Aktif, tenggat lewat)', seri: 1, status: 'Aktif', kkm: 75, durasi_menit: 20, max_percobaan: 1, tenggat: tgl(-3) },
      { judul: 'Contoh Test Tenses (Aktif, ada uraian)', seri: 2, status: 'Aktif', kkm: 70, durasi_menit: 40, max_percobaan: 3, tenggat: tgl(30) },
      { judul: 'Contoh Test Pencernaan Ulangan (Aktif)', seri: 1, status: 'Aktif', kkm: 75, durasi_menit: 20, max_percobaan: 2, tenggat: tgl(21) },
      { judul: 'Contoh Test Draf', seri: 0, status: 'Draf', kkm: 70, durasi_menit: 15, max_percobaan: 1 },
      { judul: 'Contoh Test Arsip', seri: 1, status: 'Arsip', kkm: 60, durasi_menit: 15, max_percobaan: 1 }
    ];
    var testAda = daftar(await panggil(adm, 'test.list', {}), 'test_id');
    for (i = 0; i < TEST.length; i++) {
      var ts = TEST[i], ids = soalSeri(ts.seri).map(function (x) { return x.soal_id; });
      if (cari(testAda, 'judul', ts.judul)) { log('lewat', '• Test "' + ts.judul + '" sudah ada'); continue; }
      if (!idSeri[ts.seri] || !ids.length) continue;
      await langkah('Test ' + ts.judul, function () { return panggil(adm, 'test.simpan', { judul: ts.judul, series_id: idSeri[ts.seri], status: ts.status, kkm: ts.kkm, durasi_menit: ts.durasi_menit, max_percobaan: ts.max_percobaan, tenggat: ts.tenggat || '', soal_ids: ids }); });
    }
    testAda = daftar(await panggil(adm, 'test.list', {}), 'test_id');

    /* 7. Jadwal & absensi */
    log('', '— 7. Jadwal privat & absensi');
    var JADWAL = [
      ['m1', 'Matematika — pecahan', -14, '16:00', 'Hadir'], ['m1', 'Matematika — desimal', -7, '16:00', 'Hadir'], ['m1', 'Matematika — persen', 2, '16:00', null],
      ['m2', 'Matematika — penjumlahan', -10, '15:00', 'TidakHadir'], ['m2', 'Matematika — pengurangan', 3, '15:00', null],
      ['m3', 'IPA — pencernaan', -12, '17:00', 'Hadir'], ['m3', 'IPA — pernapasan', -5, '17:00', 'Izin:tepat'], ['m3', 'IPA — peredaran darah', 4, '17:00', null],
      ['m4', 'IPA — sel', -20, '18:00', 'Hadir'], ['m4', 'IPA — jaringan', -13, '18:00', 'Hadir'], ['m4', 'IPA — organ', -6, '18:00', 'Izin:mendadak'], ['m4', 'IPA — sistem gerak', -2, '18:00', 'Batal'],
      ['m5', 'Bahasa Inggris — tenses', -9, '19:00', 'Hadir'], ['m5', 'Bahasa Inggris — passive', -4, '19:00', 'Reschedule'], ['m5', 'Bahasa Inggris — reported speech', 5, '19:00', null],
      ['m6', 'Fisika — GLB', -8, '16:30', 'Izin:kecualikan'], ['m6', 'Fisika — GLBB', 1, '16:30', 'IzinMurid'], ['m6', 'Fisika — gerak parabola', 8, '16:30', null],
      ['m7', 'Bahasa Inggris — perkenalan', 0, '20:00', null]
    ];
    var jadwalAda = daftar(await panggil(adm, 'jadwal.list', {}), 'jadwal_id');
    for (i = 0; i < JADWAL.length; i++) {
      var jd = JADWAL[i], mid = id[jd[0]];
      if (!mid) continue;
      var mapel = 'Contoh ' + jd[1], waktu = tgl(jd[2], jd[3]);
      if (jadwalAda.some(function (x) { return x.murid_id === mid && x.mapel === mapel; })) continue;
      await langkah('Jadwal ' + uname[jd[0]].username + ' ' + waktu, async function () {
        var d = { murid_id: mid, mapel: mapel, tanggal_jam: waktu, durasi: 90, ulang_kali: 1, ulang_hari: 7, catatan: 'Jadwal contoh' };
        if (jd[0] === 'm6' || jd[0] === 'm3') d.link_kelas = 'https://meet.google.com/contoh-uji-123';
        try { return await panggil(adm, 'jadwal.simpan', d); }
        catch (e) { if (e.code === 'KONFIRMASI') { d.setujui_tunggakan = true; return panggil(adm, 'jadwal.simpan', d); } throw e; }
      });
    }
    jadwalAda = daftar(await panggil(adm, 'jadwal.list', {}), 'jadwal_id');
    var jadwalId = function (k, teks) { var x = jadwalAda.filter(function (j) { return j.murid_id === id[k] && j.mapel === 'Contoh ' + teks; })[0]; return x; };
    for (i = 0; i < JADWAL.length; i++) {
      jd = JADWAL[i];
      var st = jd[4], j = jadwalId(jd[0], jd[1]);
      if (!st || !j || st === 'IzinMurid' || (j.status && j.status !== 'Terjadwal')) continue;
      var d = { jadwal_id: j.jadwal_id };
      if (st === 'Izin:tepat') { d.status = 'Izin'; d.izin_tepat = true; }
      else if (st === 'Izin:mendadak') { d.status = 'Izin'; d.izin_tepat = false; }
      else if (st === 'Izin:kecualikan') { d.status = 'Izin'; d.izin_tepat = false; d.kecualikan = true; d.alasan_pengecualian = 'Contoh: murid sakit, ada surat dokter'; }
      else if (st === 'Reschedule') { d.status = 'Reschedule'; d.tanggal_baru = tgl(6, '19:00'); }
      else d.status = st;
      await langkah('Status ' + d.status + ' untuk ' + uname[jd[0]].username + ' (' + jd[1] + ')', function () { return panggil(adm, 'jadwal.status', d); });
    }
    var CATATAN = [['m1', 'Matematika — pecahan', { topik_dibahas: 'Contoh: penjumlahan pecahan beda penyebut', pr: 'LKS hal. 12 no. 1–10', kendala: 'Masih sering lupa menyamakan penyebut', rencana_berikutnya: 'Pecahan campuran', ringkasan_murid: 'Kamu sudah bisa menjumlah pecahan, latih lagi ya!' }],
      ['m3', 'IPA — pencernaan', { topik_dibahas: 'Contoh: organ pencernaan dan enzim', pr: 'Rangkum fungsi enzim', kendala: '', rencana_berikutnya: 'Sistem pernapasan', ringkasan_murid: '' }],
      ['m5', 'Bahasa Inggris — tenses', { topik_dibahas: 'Contoh: simple past vs present perfect', pr: 'Tulis 5 kalimat', kendala: 'Kurang percaya diri berbicara', rencana_berikutnya: 'Passive voice', ringkasan_murid: 'Good job! Perhatikan penggunaan have/has.' }]];
    for (i = 0; i < CATATAN.length; i++) {
      var ct = CATATAN[i], jj = jadwalId(ct[0], ct[1]);
      if (!jj || jj.ada_catatan) continue;
      await langkah('Catatan sesi ' + uname[ct[0]].username, function () { return panggil(adm, 'sesi.simpan', Object.assign({ murid_id: id[ct[0]], jadwal_id: jj.jadwal_id, tanggal: String(jj.tanggal_jam).slice(0, 10) }, ct[2])); });
    }
    if (id.m7) await langkah('Catatan sesi tanpa jadwal untuk contoh.gita', function () { return panggil(adm, 'sesi.simpan', { murid_id: id.m7, tanggal: tgl(-1), topik_dibahas: 'Contoh: sesi perkenalan & tes penempatan', pr: '', kendala: '', rencana_berikutnya: 'Tentukan paket', ringkasan_murid: '' }); });

    /* 8. Tagihan */
    log('', '— 8. Tagihan (Bulanan, Paket, Per sesi, Sekali bayar)');
    var muridBulanan = ['m1', 'm2', 'm5'].map(function (k) { return id[k]; }).filter(Boolean);
    var muridPaket = ['m3', 'm6'].map(function (k) { return id[k]; }).filter(Boolean);
    var TERBIT = [
      { nama: 'Bulanan ' + bulan(-1) + ' & ' + bulan(0), p: { jenis: 'Bulanan', periode: [bulan(-1), bulan(0)], paket_id: idPaket('Contoh Bulanan Reguler'), murid_ids: muridBulanan, keterangan: 'Tagihan contoh' } },
      { nama: 'Paket 8 pertemuan', p: { jenis: 'Paket', paket_id: idPaket('Contoh Paket 8 Pertemuan'), murid_ids: muridPaket, keterangan: 'Tagihan contoh' } },
      { nama: 'Per sesi ' + bulan(-1), p: { jenis: 'PerSesi', periode: [bulan(-1)], murid_ids: [id.m4].filter(Boolean), keterangan: 'Tagihan contoh' } },
      { nama: 'Per sesi ' + bulan(0), p: { jenis: 'PerSesi', periode: [bulan(0)], murid_ids: [id.m4].filter(Boolean), keterangan: 'Tagihan contoh' } },
      { nama: 'Sekali bayar: pendaftaran (jatuh tempo lewat)', p: { jenis: 'Sekali', kode: 'CONTOH-DAFTAR', nama: 'Contoh Uang Pendaftaran', nominal: 150000, jatuh_tempo: tgl(-20), murid_ids: ['m4', 'm6', 'm7'].map(function (k) { return id[k]; }).filter(Boolean), keterangan: 'Tagihan contoh' } },
      { nama: 'Sekali bayar: modul (belum jatuh tempo)', p: { jenis: 'Sekali', kode: 'CONTOH-MODUL', nama: 'Contoh Modul Latihan', nominal: 85000, jatuh_tempo: tgl(10), murid_ids: ['m1', 'm3', 'm5'].map(function (k) { return id[k]; }).filter(Boolean), keterangan: 'Tagihan contoh' } }
    ];
    for (i = 0; i < TERBIT.length; i++) {
      var tb = TERBIT[i];
      if (!tb.p.murid_ids.length) continue;
      await langkah('Terbit tagihan ' + tb.nama, async function () {
        var pv = await panggil(adm, 'tagihan.pratinjau', tb.p);
        var baris = daftar(pv && (pv.baris || pv), 'murid_id').filter(function (r) { return !r.lewati; });
        if (!baris.length) { log('lewat', '  (tidak ada baris baru — mungkin sudah terbit)'); return; }
        return panggil(adm, 'tagihan.terbit', Object.assign({ hanya: baris.map(function (r) { return r.murid_id + '|' + r.kode_tagihan; }) }, tb.p));
      });
    }
    var tagihan = daftar(await panggil(adm, 'tagihan.list', {}), 'tagihan_id');
    var tagMurid = function (k, sts) { return tagihan.filter(function (t) { return t.murid_id === id[k] && (!sts || sts.indexOf(t.status) > -1); }); };
    var belum = ['Belum Bayar', 'BelumBayar', 'Jatuh Tempo', 'Terlambat', 'Menunggak'];
    var tMod = tagMurid('m3', belum).filter(function (t) { return /MODUL/i.test(t.kode_tagihan || t.nama_tagihan); })[0];
    if (tMod) await langkah('Koreksi nominal tagihan modul contoh.citra', function () { return panggil(adm, 'tagihan.ubahNominal', { tagihan_id: tMod.tagihan_id, jumlah: 70000, alasan: 'Contoh: modul bekas kakak kelas' }); });
    var tBatal = tagMurid('m7', belum)[0];
    if (tBatal) await langkah('Batalkan tagihan pendaftaran contoh.gita', function () { return panggil(adm, 'tagihan.batal', { tagihan_id: tBatal.tagihan_id, alasan: 'Contoh: batal mendaftar' }); });

    /* 9. Pembayaran oleh orang tua + verifikasi */
    log('', '— 9. Pembayaran orang tua & verifikasi admin');
    tagihan = daftar(await panggil(adm, 'tagihan.list', {}), 'tagihan_id');
    var sesiOrtu = {};
    async function masuk(k) {
      if (sesiOrtu[k]) return sesiOrtu[k];
      var u = uname[k]; if (!u || !u.sandi) throw new Error('Sandi ' + k + ' tidak diketahui');
      var r = await panggil(null, 'auth.login', { username: u.username, sandi: u.sandi });
      sesiOrtu[k] = new Sesi(r.token); return sesiOrtu[k];
    }
    async function bayar(ortuKey, muridKeys, filter, catatan) {
      var so = await masuk(ortuKey);
      var saya = await panggil(so, 'tagihan.saya', {});
      var list = daftar(saya && (saya.tagihan_aktif || saya.belum || saya), 'tagihan_id').filter(function (t) { return muridKeys.some(function (m) { return t.murid_id === id[m]; }) && belum.indexOf(t.status) > -1 && (!filter || filter(t)); });
      if (!list.length) throw new Error('Tidak ada tagihan belum bayar');
      var total = list.reduce(function (s, t) { return s + Number(t.jumlah || 0); }, 0);
      await panggil(so, 'bayar.kirim', { tagihan_ids: list.map(function (t) { return t.tagihan_id; }), file: buktiUnik(), jumlah_transfer: total, metode: 'Transfer Bank', tgl_bayar: tgl(-1), no_referensi: 'CONTOH-' + Date.now().toString().slice(-6), catatan: catatan });
      return list.length;
    }
    await langkah('Ibu Rina bayar tagihan bulan lalu Andi (akan disetujui)', function () { return bayar('o1', ['m1'], function (t) { return String(t.kode_tagihan || t.periode || '').indexOf(bulan(-1)) > -1 || /lalu/i.test(t.nama_tagihan || ''); }, 'Contoh: transfer BCA'); });
    await langkah('Ibu Rina kirim bukti untuk Bunga (dibiarkan menunggu)', function () { return bayar('o1', ['m2'], null, 'Contoh: menunggu verifikasi'); });
    await langkah('Wali Tono kirim bukti untuk Dimas (akan ditolak)', function () { return bayar('o4', ['m4'], function (t) { return /DAFTAR/i.test(t.kode_tagihan || ''); }, 'Contoh: bukti buram'); });
    await langkah('Ibu Wati bayar paket & bulanan Eka/Fajar (akan disetujui)', function () { return bayar('o5', ['m5', 'm6'], function (t) { return !/DAFTAR|MODUL/i.test(t.kode_tagihan || ''); }, 'Contoh: QRIS'); });

    var antre = daftar(await panggil(adm, 'bayar.antrean', {}), 'grup_bayar');
    var grupDari = function (k) { return antre.filter(function (g) { return g.status === 'Menunggu' && (g.tagihan || []).some(function (t) { return t.murid_id === id[k] || t.nama_murid === uname[k].nama; }); })[0]; };
    var gA = grupDari('m1'); if (gA) await langkah('Setujui pembayaran Andi (lunas + kwitansi)', function () { return panggil(adm, 'bayar.verifikasi', { grup_bayar: gA.grup_bayar, setuju: true }); });
    var gD = grupDari('m4'); if (gD) await langkah('Tolak bukti Dimas', function () { return panggil(adm, 'bayar.verifikasi', { grup_bayar: gD.grup_bayar, setuju: false, alasan: 'Bukti tidak terbaca / buram — Contoh' }); });
    var gE = grupDari('m5') || grupDari('m6'); if (gE) await langkah('Setujui pembayaran Eka/Fajar', function () { return panggil(adm, 'bayar.verifikasi', { grup_bayar: gE.grup_bayar, setuju: true }); });

    /* 10. Saldo paket */
    log('', '— 10. Saldo paket pertemuan');
    if (id.m3) {
      var lgC = await langkah('Baca langganan contoh.citra', function () { return panggil(adm, 'langganan.list', { murid_id: id.m3 }); });
      var saldoC = daftar(lgC && (lgC.saldo || lgC), 'saldo_id').filter(function (s) { return s.status === 'Menunggu Lunas'; })[0];
      if (saldoC) await langkah('Aktifkan saldo Citra sebelum lunas', function () { return panggil(adm, 'saldo.aktifkan', { saldo_id: saldoC.saldo_id, alasan: 'Contoh: orang tua janji bayar akhir bulan' }); });
    }

    /* 11. Aktivitas murid */
    log('', '— 11. Aktivitas murid (video, test, izin)');
    async function masukMurid(k) { return masuk(k); }
    testAda = daftar(await panggil(adm, 'test.list', {}), 'test_id');
    var idTest = function (judul) { var x = cari(testAda, 'judul', judul); return x && x.test_id; };
    async function kerjakanTest(k, judul, benar) {
      var sm = await masukMurid(k), tid = idTest(judul); if (!tid) throw new Error('Test tidak ditemukan');
      var d = await panggil(sm, 'test.mulai', { test_id: tid }), jwb = {};
      (d.soal || []).forEach(function (s) {
        var asli = soalAda.filter(function (x) { return x.soal_id === s.soal_id; })[0] || {};
        if (s.tipe === 'PG') jwb[s.soal_id] = benar ? (asli.kunci || 'A') : (asli.kunci === 'D' ? 'A' : 'D');
        else if (s.tipe === 'Isian') jwb[s.soal_id] = benar ? String(asli.kunci || '').split('|')[0] : 'tidak tahu';
        else jwb[s.soal_id] = 'Contoh jawaban uraian: ' + (benar ? 'saya samakan penyebutnya dulu lalu bandingkan.' : 'belum paham.');
      });
      return panggil(sm, 'test.kirim', { hasil_id: d.hasil_id, jawaban: jwb, foto: null });
    }
    await langkah('Andi mengerjakan test pecahan (lulus, uraian menunggu nilai)', function () { return kerjakanTest('m1', 'Contoh Test Pecahan (Aktif)', true); });
    await langkah('Bunga mengerjakan test pecahan (nilai rendah)', function () { return kerjakanTest('m2', 'Contoh Test Pecahan (Aktif)', false); });
    await langkah('Citra mengerjakan test pencernaan (tidak lulus)', function () { return kerjakanTest('m3', 'Contoh Test Pencernaan Ulangan (Aktif)', false); });
    await langkah('Dimas mengerjakan test pencernaan (lulus)', function () { return kerjakanTest('m4', 'Contoh Test Pencernaan Ulangan (Aktif)', true); });
    await langkah('Eka mengerjakan test tenses (uraian menunggu dinilai)', function () { return kerjakanTest('m5', 'Contoh Test Tenses (Aktif, ada uraian)', true); });
    await langkah('Fajar mengerjakan test tenses (akan dinilai guru)', function () { return kerjakanTest('m6', 'Contoh Test Tenses (Aktif, ada uraian)', true); });
    var nilai = daftar(await panggil(adm, 'test.penilaian', {}), 'hasil_id');
    function skorUraian(n, f) { var o = {}; (n.soal || []).filter(function (x) { return x.tipe === 'Uraian'; }).forEach(function (x) { o[x.soal_id] = Math.round(Number(x.bobot || 1) * f * 2) / 2; }); return o; }
    var hasilFajar = nilai.filter(function (n) { return n.nama_murid === uname.m6.nama; })[0];
    if (hasilFajar) await langkah('Guru menilai uraian Fajar', function () { return panggil(adm, 'test.nilai', { hasil_id: hasilFajar.hasil_id, nilai: skorUraian(hasilFajar, 0.85), catatan: 'Contoh: kalimat sudah tepat, perhatikan ejaan.' }); });
    var hasilAndi = nilai.filter(function (n) { return n.nama_murid === uname.m1.nama; })[0];
    if (hasilAndi) await langkah('Guru menilai uraian Andi', function () { return panggil(adm, 'test.nilai', { hasil_id: hasilAndi.hasil_id, nilai: skorUraian(hasilAndi, 0.9), catatan: 'Contoh: penjelasan runtut.' }); });

    var NONTON = [['m1', 0, [true, true, false]], ['m2', 0, [true, false, false]], ['m3', 1, [true, true, true]], ['m4', 1, [false, false, false]], ['m5', 2, [true, true, false]], ['m6', 2, [true, false, false]]];
    for (i = 0; i < NONTON.length; i++) {
      var nt = NONTON[i];
      if (!idSeri[nt[1]] || !id[nt[0]]) continue;
      await langkah('Progres video ' + uname[nt[0]].username, async function () {
        var sm = await masukMurid(nt[0]);
        var dt = await panggil(sm, 'materi.detail', { series_id: idSeri[nt[1]] });
        var ep = daftar(dt && (dt.episode || dt.episodes || dt), 'episode_id');
        for (var x = 0; x < ep.length && x < 3; x++) {
          if (nt[2][x]) await panggil(sm, 'materi.progress', { episode_id: ep[x].episode_id, last_timestamp: 600, selesai: true });
          else if (x === nt[2].indexOf(false)) await panggil(sm, 'materi.progress', { episode_id: ep[x].episode_id, last_timestamp: 185 });
        }
      });
    }
    var jIzin = jadwalId('m6', 'Fisika — GLBB');
    if (jIzin && (!jIzin.status || jIzin.status === 'Terjadwal')) await langkah('Ibu Wati mengajukan izin sesi Fajar', async function () { var sm = await masuk('o5'); return panggil(sm, 'jadwal.izin', { jadwal_id: jIzin.jadwal_id, alasan: 'Contoh: ada lomba di sekolah' }); });

    /* 11b. Dokumen episode & kontak CRM */
    log('', '— 11b. Dokumen pendukung & kontak CRM');
    for (i = 0; i < SERIES.length; i++) {
      if (!idSeri[i]) continue;
      var dtD = await langkah('Baca episode ' + SERIES[i].nama, function () { return panggil(adm, 'materi.detail', { series_id: idSeri[i], arsip: true }); });
      var epD = daftar(dtD && (dtD.episode || dtD.episodes || dtD), 'episode_id')[0];
      if (!epD || (epD.dokumen && epD.dokumen.length)) continue;
      await langkah('Dokumen contoh untuk ' + epD.judul, function () { return panggil(adm, 'materi.unggahDok', { episode_id: epD.episode_id, nama: 'Contoh Modul ' + SERIES[i].mapel + ' (PDF)', url: 'https://example.com/contoh-modul-' + (i + 1) + '.pdf' }); });
    }
    await langkah('Sinkron kontak CRM dari akun', function () { return panggil(adm, 'crm.sync', {}); });
    var kontak = daftar(await langkah('Baca kontak CRM', function () { return panggil(adm, 'crm.list', {}); }), 'kontak_id');
    var kontakContoh = kontak.filter(function (k) { return /^Contoh/.test(k.nama || ''); });
    for (i = 0; i < kontakContoh.length; i++) {
      var kc = kontakContoh[i];
      await langkah('Tag & tolak blast untuk kontak ' + kc.nama, function () { return panggil(adm, 'crm.simpan', { kontak_id: kc.kontak_id, tag: 'contoh, uji', catatan: 'Kontak contoh, jangan dikirimi pesan', opt_out: 'YA' }); });
    }

    /* 12. Status akun nonaktif (terakhir, agar tidak menghalangi langkah lain) */
    log('', '— 12. Akun nonaktif');
    if (id.m8) await langkah('Nonaktifkan contoh.hana', function () { return panggil(adm, 'user.status', { user_id: id.m8, status: 'Nonaktif' }); });
    if (id.o6) await langkah('Nonaktifkan contoh.ortu.nonaktif', function () { return panggil(adm, 'user.status', { user_id: id.o6, status: 'Nonaktif' }); });

    for (var kk in sesiOrtu) { try { await panggil(sesiOrtu[kk], 'auth.logout', {}); } catch (e) { } }
    semua.forEach(function (u) { akun.push({ role: u.role, nama: u.nama, username: u.username, kondisi: u.kondisi + (u.sandi && u.sandi !== SANDI ? ' · sandi: ' + u.sandi : '') }); });
    log('', '— Selesai: ' + nOk + ' berhasil, ' + nGagal + ' gagal.');
    return { ok: nOk, gagal: nGagal, sandi: SANDI, akun: akun };
  }

  return { jalankan: jalankan };
})();
