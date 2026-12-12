/* ==========================================================
 * hal-ortu.js — Ringkasan Anak (pemilih anak), Hasil Test, Catatan Sesi,
 * Tagihan Saya (multi-pilih + 1 bukti untuk banyak tagihan), Riwayat & Kwitansi.
 * ========================================================== */
function anakParam() { var a = Sesi.anak(), semua = (Sesi.boot && Sesi.boot.anak) || []; return !a || (semua[0] && a.user_id === semua[0].user_id) ? {} : { murid_id: a.user_id }; }
function anakAktifId() { var a = Sesi.anak(); return a ? a.user_id : ''; }
function pemilihAnak() {
  var semua = (Sesi.boot && Sesi.boot.anak) || [], kini = anakAktifId();
  if (semua.length < 2) return '';
  return '<div class="pilih-anak" role="tablist" aria-label="Pilih anak">' + semua.map(function (a) { return '<button role="tab" aria-selected="' + (a.user_id === kini) + '" class="' + (a.user_id === kini ? 'aktif' : '') + '" data-aksi="pilihAnak" data-id="' + esc(a.user_id) + '"><span class="avatar">' + esc(inisial(a.nama)) + '</span>' + esc(a.nama.split(' ')[0]) + '</button>'; }).join('') + '</div>';
}
function pasangPemilih(ctx) { ctx.aksi('pilihAnak', function (b) { Sesi.pilihAnak(b.dataset.id); Router.tampilkan({ redup: true }); }); }
function tanpaAnak(ctx) { ctx.el.innerHTML = '<div class="kartu">' + kosong('Belum ada anak terhubung', 'Minta admin bimbel menghubungkan akun Anda dengan akun anak.', 'pengguna') + '</div>'; }

Router.daftar('ringkasan', { judul: 'Ringkasan Anak', peran: ['Ortu'],
  muat: function () { return [['dash.ortu', anakParam()]]; },
  render: function (ctx) {
    if (!((Sesi.boot && Sesi.boot.anak) || []).length) return tanpaAnak(ctx);
    return Q('dash.ortu', anakParam()).then(function (d) {
      if (ctx.basi()) return;
      pasangPemilih(ctx);
      var m = d.murid || {}, kkm = Number((Sesi.boot.setting || {}).kkm_default) || 70;
      var tren = d.tren.map(function (t) { var x = keTgl(t.tanggal); return { label: x ? x.getDate() + ' ' + BLN[x.getMonth()] : '', nilai: t.skor, judul: t.judul }; });
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">Portal Orang Tua</div><h1>Ringkasan Anak</h1></div><span class="chip biru">' + ikon('pengguna', 's') + ((Sesi.boot.anak || []).length) + ' anak terdaftar</span></div>' + pemilihAnak() +
        '<div class="kartu" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:18px"><span class="avatar l">' + esc(inisial(m.nama)) + '</span><div style="flex:1;min-width:180px"><h2>' + esc(m.nama) + '</h2><div class="chips" style="margin-top:6px">' + (m.jenjang ? '<span class="chip amber">' + esc(m.jenjang) + '</span>' : '') + d.series.slice(0, 3).map(function (s) { return '<span class="chip ' + warnaSeri(s) + '">' + esc(s.mapel) + '</span>'; }).join('') + '</div></div>' +
        (d.saldo ? '<div class="kartu datar mint" style="padding:10px 14px"><b>' + d.saldo.sisa + '/' + d.saldo.kuota + ' sesi</b><div class="kecil">berlaku s.d. ' + tglIndo(d.saldo.berlaku_sampai) + '</div></div>' : '') + '</div>' +
        '<div class="grid-kpi" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="kartu kpi kuning"><span class="lbl">Rata-rata nilai ' + ikon('grafik') + '</span><span class="nilai">' + angka(d.rata) + '</span><span class="ket">' + d.tuntas + '/' + d.jumlah_test + ' test tuntas</span></div>' +
        '<div class="kartu kpi"><span class="lbl">Nilai terbaru ' + ikon('tes') + '</span><span class="nilai">' + (d.hasil_terbaru[0] ? angka(d.hasil_terbaru[0].skor) : '–') + '</span><span class="ket">' + (d.hasil_terbaru[0] ? esc(d.hasil_terbaru[0].judul) : 'belum ada test') + '</span></div>' +
        '<div class="kartu kpi"><span class="lbl">Kehadiran ' + ikon('kalender') + '</span><span class="nilai">' + (d.kehadiran.persen_hadir == null ? '–' : d.kehadiran.persen_hadir + '%') + '</span><span class="ket">' + d.kehadiran.Hadir + ' sesi hadir</span></div>' +
        '<a class="kartu kpi klik ' + (d.total_belum ? 'pink' : 'mint') + '" href="#/tagihan" style="text-decoration:none"><span class="lbl">Tagihan aktif ' + ikon('struk') + '</span><span class="nilai" style="font-size:21px">' + (d.total_belum ? rupiah(d.total_belum) : 'Lunas') + '</span><span class="ket">' + d.tagihan_aktif.length + ' tagihan</span></a></div>' +
        '<div class="dua-kolom bagian"><div class="kartu lebar"><div class="kartu-h"><h2>Grafik nilai</h2><a class="kecil tebal" href="#/hasil-test">Semua hasil</a></div>' + grafikGaris(tren, { kkm: kkm }) + '</div>' +
        '<div class="kartu"><h2 style="margin-bottom:12px">Penguasaan topik</h2>' + batangH(d.topik.map(function (t) { return { label: t.nama_topik, nilai: t.skor }; }), kkm) + (d.perlu_diperkuat.length ? '<p class="kecil" style="margin-top:12px">⚠ Perlu diperkuat: <b>' + d.perlu_diperkuat.map(function (t) { return esc(t.nama_topik); }).join(', ') + '</b></p>' : '') + '</div>' +
        '<div class="kartu"><div class="kartu-h"><h2>Catatan sesi terakhir</h2><a class="kecil tebal" href="#/catatan">Semua</a></div>' + (d.sesi.length ? '<div class="daftar">' + d.sesi.map(function (s) { return '<div class="kartu datar" style="padding:12px"><div class="kecil muted tebal">' + tglIndo(s.tanggal) + '</div><b>' + esc(s.topik_dibahas) + '</b>' + (s.pr ? '<div class="kecil">PR: ' + esc(s.pr) + '</div>' : '') + '</div>'; }).join('') + '</div>' : '<p class="muted kecil">Belum ada catatan sesi.</p>') + '</div></div>';
      ctx.panel(panelJadwal(d.jadwal, 'Jadwal Les Berikutnya') +
        (d.tagihan_aktif.length ? '<div class="kartu"><h3 style="margin-bottom:10px">Tagihan aktif</h3><div class="daftar">' + d.tagihan_aktif.slice(0, 4).map(function (t) { return '<div class="baris-item" style="padding:10px"><div class="isi"><b class="kecil">' + esc(t.nama_tagihan) + '</b><span class="kecil muted">jt ' + tglIndo(t.jatuh_tempo) + '</span></div><div style="text-align:right"><b class="kecil">' + rupiah(t.jumlah) + '</b><br>' + chipStatus(t.status) + '</div></div>'; }).join('') + '</div><a class="tombol utama penuh" style="margin-top:12px" href="#/tagihan">Bayar tagihan</a></div>' : '') +
        (d.hasil_terbaru.length ? '<div class="kartu"><h3 style="margin-bottom:10px">Hasil test terbaru</h3><div class="daftar">' + d.hasil_terbaru.map(function (h) { return '<a class="baris-item klik" style="text-decoration:none;padding:10px" href="#/hasil/' + encodeURIComponent(h.hasil_id) + '"><div class="isi"><b class="kecil">' + esc(h.judul) + '</b><span class="kecil muted">' + tglIndo(h.waktu) + '</span></div><span class="chip ' + (h.skor >= h.kkm ? 'mint' : 'pink') + '">' + angka(h.skor) + '</span></a>'; }).join('') + '</div></div>' : ''));
    });
  } });

Router.daftar('hasil-test', { judul: 'Hasil Test', peran: ['Ortu'],
  muat: function () { return [['test.list', anakParam()], ['progres.murid', anakParam()]]; },
  render: function (ctx) {
    if (!((Sesi.boot && Sesi.boot.anak) || []).length) return tanpaAnak(ctx);
    return Promise.all([Q('test.list', anakParam()), Q('progres.murid', anakParam())]).then(function (h) {
      if (ctx.basi()) return;
      pasangPemilih(ctx);
      var tests = h[0], riwayat = [];
      tests.forEach(function (t) { t.riwayat.forEach(function (r) { riwayat.push(Object.assign({ judul: t.judul, mapel: t.mapel, kkm: t.kkm }, r)); }); });
      riwayat.sort(function (a, b) { return String(b.waktu).localeCompare(String(a.waktu)); });
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">' + esc((Sesi.anak() || {}).nama) + '</div><h1>Hasil Test</h1></div></div>' + pemilihAnak() + htmlPerkembangan(h[1]) +
        '<div class="bagian"><h2 style="margin-bottom:12px">Semua hasil</h2>' + (riwayat.length ? '<div class="daftar">' + riwayat.map(function (r) { return '<a class="baris-item klik" style="text-decoration:none" href="#/hasil/' + encodeURIComponent(r.hasil_id) + '"><span class="avatar" style="border-radius:12px;background:var(--amber)">' + ikon('tes') + '</span><div class="isi"><b>' + esc(r.judul) + '</b><span class="kecil muted">' + tglIndo(r.waktu, 'jam') + ' · percobaan ' + r.percobaan + '</span></div>' + (r.status_nilai === 'Menunggu Nilai' ? '<span class="chip amber">Menunggu nilai</span>' : '<span class="chip ' + (r.skor >= r.kkm ? 'mint' : 'pink') + '">' + angka(r.skor) + '</span>') + '</a>'; }).join('') + '</div>' : '<div class="kartu datar"><p class="muted">Belum ada test yang dikerjakan.</p></div>') + '</div>';
    });
  } });

Router.daftar('catatan', { judul: 'Catatan Sesi', peran: ['Ortu'],
  muat: function () { return [['sesi.list', anakParam()]]; },
  render: function (ctx) {
    if (!((Sesi.boot && Sesi.boot.anak) || []).length) return tanpaAnak(ctx);
    return Q('sesi.list', anakParam()).then(function (list) {
      if (ctx.basi()) return;
      pasangPemilih(ctx);
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">' + esc((Sesi.anak() || {}).nama) + '</div><h1>Catatan Sesi Privat</h1></div></div>' + pemilihAnak() +
        (list.length ? '<div class="daftar">' + list.map(function (s) {
          return '<div class="kartu" style="display:grid;gap:8px"><div class="kartu-h" style="margin:0"><span class="chip amber">' + ikon('kalender', 's') + tglIndo(s.tanggal) + '</span></div><h3>' + esc(s.topik_dibahas) + '</h3>' +
            [['PR', s.pr], ['Kendala', s.kendala], ['Rencana berikutnya', s.rencana_berikutnya]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><span class="kecil tebal muted">' + x[0] + '</span><p class="isi-teks">' + esc(x[1]) + '</p></div>'; }).join('') + '</div>';
        }).join('') + '</div>' : '<div class="kartu">' + kosong('Belum ada catatan sesi', 'Catatan dari guru setelah setiap sesi privat akan tampil di sini.', 'pensilkertas') + '</div>');
    });
  } });

/* ---------- Tagihan Saya ---------- */
Router.daftar('tagihan', { judul: 'Tagihan Saya', peran: ['Ortu'],
  muat: function () { return [['tagihan.saya', {}]]; },
  render: function (ctx) {
    return Q('tagihan.saya', {}).then(function (d) {
      if (ctx.basi()) return;
      var st = hSt('tagihan', { tab: 'belum', pilih: {} });
      var belum = d.aktif.filter(function (t) { return t.status === 'Belum Bayar' || t.status === 'Terlambat'; }), tunggu = d.aktif.filter(function (t) { return t.status === 'Menunggu Verifikasi'; });
      Object.keys(st.pilih).forEach(function (k) { if (!belum.some(function (t) { return t.tagihan_id === k; })) delete st.pilih[k]; });
      var daftar = st.tab === 'belum' ? belum : st.tab === 'tunggu' ? tunggu : d.selesai;
      var kartu = function (t) {
        var bisa = st.tab === 'belum', on = !!st.pilih[t.tagihan_id], ditolak = t.bukti && t.bukti.status === 'Ditolak';
        return '<div class="kartu tagihan ' + (on ? 'terpilih' : '') + '"' + (bisa ? ' data-aksi="pilih" data-id="' + esc(t.tagihan_id) + '" style="cursor:pointer"' : ' style="grid-template-columns:minmax(0,1fr)"') + '>' + (bisa ? '<label class="centang" style="pointer-events:none"><input type="checkbox"' + (on ? ' checked' : '') + ' aria-label="Pilih ' + esc(t.nama_tagihan) + '"></label>' : '') +
          '<div style="min-width:0"><div class="chips" style="margin-bottom:6px">' + (t.potongan ? '<span class="chip amber">' + esc(t.alasan_potongan || 'Potongan') + '</span>' : '') + '<span class="chip">' + esc(t.jenis) + '</span></div><h3>' + esc(t.nama_tagihan) + '</h3><div class="meta" style="margin-top:6px"><span>' + ikon('user', 's') + ' ' + esc(t.nama_murid) + '</span><span' + (t.status === 'Terlambat' ? ' style="color:#B42318;font-weight:700"' : '') + '>' + ikon('kalender', 's') + ' ' + tglIndo(t.jatuh_tempo || t.tgl_lunas) + '</span></div>' +
          (ditolak && bisa ? '<div class="kartu datar pink" style="padding:8px 12px;margin-top:10px"><b class="kecil">Bukti sebelumnya ditolak</b><div class="kecil">' + esc(String(t.bukti.catatan || '').split('Ditolak:').pop()) + '</div></div>' : '') +
          '<div class="bawah"><div>' + (t.potongan ? '<div class="coret">' + rupiah(t.jumlah_asal) + '</div>' : '') + '<div class="nominal">' + rupiah(t.jumlah) + '</div></div>' + chipStatus(t.status) + '</div></div></div>';
      };
      var dipilih = belum.filter(function (t) { return st.pilih[t.tagihan_id]; }), total = dipilih.reduce(function (s, t) { return s + t.jumlah; }, 0);
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">Portal Orang Tua</div><h1>Tagihan Saya</h1></div><span class="chip biru">' + ikon('pengguna', 's') + ((Sesi.boot.anak || []).length) + ' anak terdaftar</span></div>' +
        (d.saldo.length ? '<div class="chips" style="margin-bottom:14px">' + d.saldo.map(function (s) { var a = (Sesi.boot.anak || []).filter(function (x) { return x.user_id === s.murid_id; })[0] || {}; return '<span class="chip mint">' + esc(a.nama || '') + ': sisa ' + s.sisa + '/' + s.kuota + ' sesi</span>'; }).join('') + '</div>' : '') +
        '<div class="tab-bar">' + [['belum', 'Belum Dibayar (' + belum.length + ')'], ['tunggu', 'Menunggu Verifikasi (' + tunggu.length + ')'], ['lunas', 'Lunas']].map(function (x) { return '<button class="filter ' + (st.tab === x[0] ? 'aktif' : '') + '" data-aksi="tab" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        (daftar.length ? '<div class="daftar">' + daftar.map(kartu).join('') + '</div>' : '<div class="kartu">' + kosong(st.tab === 'belum' ? 'Tidak ada tagihan yang perlu dibayar' : st.tab === 'tunggu' ? 'Tidak ada pembayaran yang menunggu' : 'Belum ada tagihan lunas', st.tab === 'belum' ? 'Terima kasih, semua tagihan sudah beres.' : '', 'oklingkar') + '</div>') +
        (st.tab === 'belum' && belum.length ? '<div class="kartu bilah-aksi"><div><b>' + dipilih.length + ' tagihan dipilih</b><div class="kecil muted">' + (dipilih.length ? 'Total ' + rupiah(total) : 'Ketuk kartu untuk memilih') + '</div></div><div class="chips"><button class="tombol kecil" data-aksi="semua">Pilih semua</button><button class="tombol utama" data-aksi="unggah"' + (dipilih.length ? '' : ' disabled') + '>' + ikon('unggah', 's') + 'Unggah Bukti Transfer</button></div></div>' : '') +
        (st.tab !== 'belum' ? '<p class="kecil muted" style="margin-top:14px">Kwitansi tersedia di menu <a href="#/riwayat">Riwayat & Kwitansi</a> setelah pembayaran diverifikasi.</p>' : '');
      ctx.aksi('tab', function (b) { st.tab = b.dataset.t; Router.tampilkan({ diam: true }); });
      ctx.aksi('pilih', function (b) { var id = b.dataset.id; if (st.pilih[id]) delete st.pilih[id]; else st.pilih[id] = 1; Router.tampilkan({ diam: true }); });
      ctx.aksi('semua', function () { var semua = belum.every(function (t) { return st.pilih[t.tagihan_id]; }); st.pilih = {}; if (!semua) belum.forEach(function (t) { st.pilih[t.tagihan_id] = 1; }); Router.tampilkan({ diam: true }); });
      ctx.aksi('unggah', function () { modalBukti(dipilih, total, d); });
    });
  } });
function modalBukti(dipilih, total, d) {
  var berkas = null;
  var m = Modal.buka({ judul: 'Unggah bukti transfer', isi: '<div class="kartu datar amber" style="display:grid;gap:6px"><div style="display:flex;justify-content:space-between"><span>' + dipilih.length + ' tagihan</span><b>' + rupiah(total) + '</b></div><div class="kecil">' + dipilih.map(function (t) { return '• ' + esc(t.nama_murid) + ' — ' + esc(t.nama_tagihan); }).join('<br>') + '</div><div class="kecil"><b>Transfer ke:</b> ' + esc(d.rekening || '-') + '</div></div>' +
    '<label class="unggah" id="zonaBukti">' + ikon('unggah', 'l') + '<b>Pilih foto / PDF bukti transfer</b><span class="kecil muted">Maks. ' + (d.bukti_maks_mb || 5) + ' MB · satu bukti untuk semua tagihan terpilih</span><input type="file" accept="image/*,application/pdf" hidden id="inBukti"></label><div id="pratBukti"></div>' +
    formHtml([{ k: 'jumlah_transfer', label: 'Jumlah yang ditransfer', tipe: 'number', wajib: 1, def: total }, { k: 'metode', label: 'Metode', tipe: 'select', kosong: false, opsi: ['Transfer Bank', 'QRIS', 'Tunai di tempat'], def: 'Transfer Bank' }, { k: 'tgl_bayar', label: 'Tanggal bayar', tipe: 'date', def: tglIso() }, { k: 'no_referensi', label: 'No. referensi (opsional)' }, { k: 'catatan', label: 'Catatan (opsional)', tipe: 'textarea', baris: 2, lebar: 1 }]),
    tombol: [{ label: 'Batal' }, { label: ikon('kirim', 's') + 'Kirim bukti', kelas: 'utama', klik: function (mm, btn) {
      if (!berkas) return Toast.tampil('Pilih berkas bukti transfer dulu.', 'galat');
      var f = bacaForm(mm.body); if (Number(f.jumlah_transfer) < total) return Toast.tampil('Jumlah transfer kurang dari total tagihan terpilih.', 'galat');
      kerjakan(btn, function () { return T('bayar.kirim', Object.assign(f, { tagihan_ids: dipilih.map(function (t) { return t.tagihan_id; }), file: berkas.data }), { sesudah: [['tagihan.saya', {}]], batasMs: 90000 }); }, 'Bukti terkirim. Admin akan memverifikasi maks. 1×24 jam.')
        .then(function () { mm.tutup(); hSt('tagihan').pilih = {}; hSt('tagihan').tab = 'tunggu'; Router.tampilkan({ redup: true }); }, function (e) { galatForm(mm.body, e); });
    } }] });
  $('#inBukti', m.el).onchange = function () {
    var file = this.files[0];
    bacaBerkas(file, d.bukti_maks_mb || 5).then(function (b) {
      berkas = b; $('#zonaBukti', m.el).classList.add('ada'); $('#zonaBukti b', m.el).textContent = 'Berkas siap: ' + (file.name || 'bukti');
      $('#pratBukti', m.el).innerHTML = /^data:image/.test(b.data) ? '<img src="' + b.data + '" alt="Pratinjau bukti" style="max-height:220px;border:1px solid var(--garis-c);border-radius:12px;justify-self:center">' : '<span class="chip">' + ikon('dok', 's') + 'PDF ' + Math.round(b.ukuran / 1024) + ' KB</span>';
    }, Toast.galat.bind(Toast));
  };
}

Router.daftar('riwayat', { judul: 'Riwayat & Kwitansi', peran: ['Ortu'],
  muat: function () { return [['tagihan.riwayat', {}]]; },
  render: function (ctx) {
    return Q('tagihan.riwayat', {}).then(function (list) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">Semua pembayaran</div><h1>Riwayat & Kwitansi</h1></div></div>' + (list.length ? '<div class="daftar">' + list.map(function (g) {
        return '<div class="kartu" style="display:grid;gap:10px"><div class="kartu-h" style="margin:0"><div><b>' + rupiah(g.jumlah_transfer) + '</b><div class="kecil muted">' + esc(g.metode || '') + ' · dikirim ' + tglIndo(g.diunggah_pada, 'jam') + '</div></div>' + chipStatus(g.status) + '</div><div class="kecil">' + g.tagihan.map(function (t) { return '• ' + esc(t.nama_murid) + ' — ' + esc(t.nama_tagihan) + ' (' + rupiah(t.jumlah) + ')'; }).join('<br>') + '</div>' +
          (g.status === 'Ditolak' ? '<div class="kartu datar pink" style="padding:8px 12px"><span class="kecil">' + esc(String(g.catatan || '').split('Ditolak:').pop()) + '</span></div>' : '') +
          (g.no_kwitansi ? '<div class="chips"><span class="chip mint">' + ikon('struk', 's') + esc(g.no_kwitansi) + '</span><button class="tombol kecil utama" data-aksi="kw" data-g="' + esc(g.grup_bayar) + '">' + ikon('unduh', 's') + 'Unduh kwitansi PDF</button></div>' : '') + '</div>';
      }).join('') + '</div>' : '<div class="kartu">' + kosong('Belum ada pembayaran', 'Riwayat pembayaran dan kwitansi akan tampil di sini.', 'struk') + '</div>');
      ctx.aksi('kw', function (b) { kerjakan(b, function () { return Q('tagihan.kwitansi', { grup_bayar: b.dataset.g }).then(cetakKwitansi); }, 'Kwitansi diunduh'); });
    });
  } });
