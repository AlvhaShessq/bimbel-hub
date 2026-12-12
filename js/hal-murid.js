/* ==========================================================
 * hal-murid.js — Beranda, Kelas Saya, halaman Episode (video + dokumen
 * + catatan menit), Test & Latihan, pengerjaan ber-timer, Hasil +
 * pembahasan, Perkembangan, Jadwal (dipakai murid & orang tua).
 * ========================================================== */
function kartuSeries(s, href) {
  var lbl = s.label ? '<span class="chip ' + (s.label === 'Baru' ? 'mint' : 'pink') + ' label-pojok">' + esc(s.label) + '</span>' : '';
  return '<a class="kartu series klik" href="' + href + '"><div class="sampul">' + sampulSeri(s) + lbl + '</div><div class="isi"><span class="chip ' + warnaSeri(s) + '" style="justify-self:start">' + esc(s.mapel) + (s.jenjang ? ' ' + esc(s.jenjang) : '') + '</span><h3>' + esc(s.nama) + '</h3>' +
    (s.jumlah_episode != null ? '<div class="kecil muted" style="display:flex;justify-content:space-between"><span>' + (s.selesai != null ? s.selesai + '/' : '') + s.jumlah_episode + ' episode</span>' + (s.persen != null ? '<b>' + s.persen + '%</b>' : '') + '</div>' + (s.persen != null ? '<div class="progres"><i style="width:' + s.persen + '%"></i></div>' : '') : '') + '</div></a>';
}
function panelJadwal(js, judul) {
  if (!js || !js.length) return '<div class="kartu amber"><h3>' + esc(judul || 'Jadwal Les Berikutnya') + '</h3><p class="muted" style="margin-top:8px">Belum ada jadwal.</p></div>';
  var j = js[0];
  return '<div class="kartu amber" style="display:grid;gap:12px"><div class="kartu-h" style="margin:0"><h3>' + esc(judul || 'Jadwal Les Berikutnya') + '</h3>' + ikon('video') + '</div><div class="kartu datar" style="padding:12px"><b>' + esc(j.mapel) + '</b>' + (j.nama_murid && Sesi.peran() !== 'Murid' ? '<div class="kecil">' + esc(j.nama_murid) + '</div>' : '') + '<div class="kecil muted" style="margin-top:4px">' + ikon('kalender', 's') + ' ' + tglIndo(j.tanggal_jam, 'hari') + ' WIB</div></div>' +
    (j.link_kelas ? '<a class="tombol utama penuh" href="' + esc(j.link_kelas) + '" target="_blank" rel="noopener">Gabung Kelas</a>' : '<a class="tombol penuh" href="#/jadwal">Lihat jadwal</a>') +
    (js.length > 1 ? '<div class="kecil">Berikutnya: ' + js.slice(1).map(function (x) { return esc(x.mapel) + ' — ' + tglIndo(x.tanggal_jam, 'jam'); }).join('<br>') + '</div>' : '') + '</div>';
}

/* ---------- Beranda murid ---------- */
Router.daftar('beranda', { judul: 'Beranda', peran: ['Murid'],
  muat: function () { return [['dash.murid', {}]]; },
  render: function (ctx) {
    return Q('dash.murid', {}).then(function (d) {
      if (ctx.basi()) return;
      var me = Sesi.me || {}, mapel = d.series.map(function (s) { return s.mapel; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
      var l = d.lanjut, h = '<div class="bar-atas"><label class="cari">' + ikon('cari') + '<input data-ketik="cari" placeholder="Cari materi atau test…" aria-label="Cari"></label><div class="chips gulir">' + mapel.map(function (m) { return '<a class="filter" href="#/kelas?mapel=' + encodeURIComponent(m) + '">' + esc(m) + '</a>'; }).join('') + '</div></div>';
      h += '<div class="hal-h"><h1>Lanjutkan Belajar</h1><span class="kecil tebal">Halo, ' + esc(String(me.nama || '').split(' ')[0]) + '!</span></div>';
      h += l ? '<div class="kartu lanjut"><div style="display:grid;gap:10px"><div class="chips">' + (l.label ? '<span class="chip pink">' + esc(l.label) + '</span>' : '') + '<span class="chip biru">' + esc(l.mapel + (l.jenjang ? ' ' + l.jenjang : '')) + '</span></div><h2>' + esc(l.nama) + '</h2>' + (l.deskripsi ? '<p class="muted">' + esc(l.deskripsi) + '</p>' : '') +
        '<div class="kecil" style="display:flex;justify-content:space-between"><b>Episode ' + l.selesai + ' dari ' + l.jumlah_episode + ' selesai</b><b>' + l.persen + '%</b></div><div class="progres"><i style="width:' + l.persen + '%"></i></div><a class="tombol utama" style="justify-self:start" href="#/series/' + encodeURIComponent(l.series_id) + (l.lanjut_episode ? '?e=' + encodeURIComponent(l.lanjut_episode) : '') + '">Lanjutkan ' + ikon('putar', 's') + '</a></div><div class="sampul">' + sampulSeri(l) + '</div></div>'
        : '<div class="kartu">' + kosong('Belum ada series', 'Admin bimbel akan menugaskan materi untukmu.', 'buku') + '</div>';
      h += '<div class="bagian"><div class="kartu-h"><h2>Series Saya</h2><a class="kecil tebal" href="#/kelas">Lihat Semua</a></div><div class="grid-kartu" id="gridSeri">' + d.series.slice(0, 6).map(function (s) { return kartuSeries(s, '#/series/' + encodeURIComponent(s.series_id)); }).join('') + '</div></div>';
      h += '<div class="bagian"><div class="kartu-h"><h2>Test Mendatang</h2><a class="kecil tebal" href="#/test">Semua test</a></div>' + (d.test_mendatang.length ? '<div class="dua-kolom">' + d.test_mendatang.map(function (t) {
        return '<div class="baris-item" style="box-shadow:var(--bayang)"><span class="avatar" style="border-radius:12px;background:var(--amber)">' + ikon('tes') + '</span><div class="isi"><b>' + esc(t.judul) + '</b><span class="kecil muted">' + (t.tenggat ? 'Tenggat: ' + tglIndo(t.tenggat) : t.jumlah_soal + ' soal · ' + t.durasi_menit + ' menit') + '</span></div><a class="tombol kecil utama" href="#/kerjakan/' + encodeURIComponent(t.test_id) + '">Kerjakan</a></div>';
      }).join('') + '</div>' : '<div class="kartu datar"><p class="muted">Tidak ada test yang menunggu. Mantap! 🎉</p></div>') + '</div>';
      ctx.el.innerHTML = h;
      ctx.panel('<div class="kartu" style="text-align:center;display:grid;gap:8px;justify-items:center"><span class="avatar l">' + esc(inisial(me.nama)) + '</span><h3>' + esc(me.nama) + '</h3><p class="muted kecil">' + (d.rata != null ? 'Rata-rata nilai: <b>' + angka(d.rata) + '</b>' : '"Semangat terus, selangkah lagi menuju target belajarmu!"') + '</p></div>' +
        (d.terakhir.length ? '<div><h3 style="margin-bottom:10px">Terakhir Dipelajari</h3><div class="daftar">' + d.terakhir.map(function (x) { return '<a class="baris-item klik" style="text-decoration:none" href="#/series/' + encodeURIComponent(x.series_id) + '?e=' + encodeURIComponent(x.episode_id) + '"><span class="avatar warna-' + warnaSeri(x) + '" style="border-radius:10px">' + ikon('putar', 's') + '</span><div class="isi"><b>' + esc(x.judul) + '</b><span class="kecil muted">' + esc(x.nama_series) + '</span><div class="progres" style="height:9px;margin-top:4px"><i style="width:' + x.persen + '%"></i></div></div></a>'; }).join('') + '</div></div>' : '') +
        panelJadwal(d.jadwal) +
        (d.topik_lemah.length ? '<div class="kartu pink"><h3>Perlu diperkuat</h3><p class="kecil" style="margin:4px 0 8px">Topik dengan nilai di bawah KKM — fokus di sesi berikutnya.</p><div class="chips">' + d.topik_lemah.map(function (t) { return '<span class="chip">' + esc(t.nama_topik) + ' · ' + t.skor + '</span>'; }).join('') + '</div></div>' : ''));
      ctx.aksi('cari', debounce(function (el) {
        var q = el.value.toLowerCase(), g = $('#gridSeri'); if (!g) return;
        g.innerHTML = d.series.filter(function (s) { return !q || (s.nama + ' ' + s.mapel).toLowerCase().indexOf(q) > -1; }).map(function (s) { return kartuSeries(s, '#/series/' + encodeURIComponent(s.series_id)); }).join('') || '<p class="muted">Tidak ada series yang cocok.</p>';
      }, 150));
    });
  } });

/* ---------- Kelas saya ---------- */
Router.daftar('kelas', { judul: 'Kelas Saya', peran: ['Murid'],
  muat: function () { return [['materi.series', {}]]; },
  render: function (ctx) {
    return Q('materi.series', {}).then(function (list) {
      if (ctx.basi()) return;
      var st = hSt('kelas', { mapel: ctx.q.mapel || '', q: '' }); if (ctx.q.mapel) st.mapel = ctx.q.mapel;
      var mapel = list.map(function (s) { return s.mapel; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; });
      var gambar = function () {
        var f = list.filter(function (s) { return (!st.mapel || s.mapel === st.mapel) && (!st.q || (s.nama + ' ' + s.mapel).toLowerCase().indexOf(st.q.toLowerCase()) > -1); });
        $('#gridKelas', ctx.el).innerHTML = f.length ? f.map(function (s) { return kartuSeries(s, '#/series/' + encodeURIComponent(s.series_id)); }).join('') : '<div class="kartu" style="grid-column:1/-1">' + kosong('Tidak ada series', st.q || st.mapel ? 'Coba ubah pencarian/filter.' : 'Belum ada series yang ditugaskan.', 'buku') + '</div>';
        $$('[data-aksi="mapel"]', ctx.el).forEach(function (b) { b.classList.toggle('aktif', b.dataset.m === st.mapel); });
      };
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">' + list.length + ' series ditugaskan</div><h1>Kelas Saya</h1></div></div><div class="bar-atas"><label class="cari">' + ikon('cari') + '<input data-ketik="q" value="' + esc(st.q) + '" placeholder="Cari series…" aria-label="Cari series"></label></div><div class="chips gulir" style="margin-bottom:16px"><button class="filter" data-aksi="mapel" data-m="">Semua</button>' + mapel.map(function (m) { return '<button class="filter" data-aksi="mapel" data-m="' + esc(m) + '">' + esc(m) + '</button>'; }).join('') + '</div><div class="grid-kartu" id="gridKelas"></div>';
      ctx.aksi('mapel', function (b) { st.mapel = b.dataset.m; gambar(); });
      ctx.aksi('q', debounce(function (el) { st.q = el.value; gambar(); }, 150));
      ctx.nanti(gambar);
    });
  } });

/* ---------- Halaman episode (pemutar + daftar + dokumen + catatan) ---------- */
Router.daftar('series', { judul: 'Materi', peran: ['Murid'], tanpaSegar: true,
  muat: function (q, arg) { return arg ? [['materi.detail', { series_id: arg }]] : []; },
  render: function (ctx) {
    return Q('materi.detail', { series_id: ctx.arg }).then(function (d) {
      if (ctx.basi()) return;
      var eps = d.episode; if (!eps.length) { ctx.el.innerHTML = '<a class="tombol kecil" href="#/kelas">' + ikon('kembali', 's') + 'Kembali</a><div class="kartu" style="margin-top:14px">' + kosong('Belum ada episode', 'Episode untuk series ini belum diunggah.', 'video') + '</div>'; return; }
      var e = eps.filter(function (x) { return x.episode_id === ctx.q.e; })[0] || eps.filter(function (x) { return !x.selesai; })[0] || eps[0], idx = eps.indexOf(e);
      var player = null, tSimpan = null, terakhirSimpan = e.last_timestamp || 0;
      var simpanPosisi = function (selesai) {
        var t = player && player.getCurrentTime ? player.getCurrentTime() : 0;
        if (selesai === undefined && Math.abs(t - terakhirSimpan) < 15) return;
        terakhirSimpan = t;
        var p = { episode_id: e.episode_id, last_timestamp: Math.round(t) }; if (selesai !== undefined) p.selesai = selesai;
        return T('materi.progress', p, { diam: true }).catch(function () { });
      };
      var link = function (x) { return '#/series/' + encodeURIComponent(ctx.arg) + '?e=' + encodeURIComponent(x.episode_id); };
      var semuaDok = []; eps.forEach(function (x, i) { (x.dokumen || []).forEach(function (dk) { semuaDok.push({ dk: dk, ep: x, no: i + 1 }); }); });
      var prev = eps[idx - 1], next = eps[idx + 1], ringkas = d.series.deskripsi || e.deskripsi;
      ctx.el.innerHTML = '<div class="kelas-atas"><div class="remah"><a href="#/beranda">Portal Belajar</a>' + ikon('kanan', 's') + '<a href="#/kelas">Kelas Saya</a>' + ikon('kanan', 's') + '<b>' + esc(d.series.nama) + '</b></div>' +
        '<div class="chips"><span class="chip mint">' + ikon('perisai', 's') + 'Akses Aktif</span><span class="chip">' + ikon('video', 's') + 'Episode ' + (idx + 1) + ' / ' + eps.length + '</span></div>' +
        '<a class="tombol kecil kembali-kelas" href="#/kelas">' + ikon('kembali', 's') + 'Kembali</a></div>' +
        '<div class="pemutar" id="pemutar"></div>' +
        '<div class="kartu info-ep"><div class="info-ep-baris"><div style="min-width:0"><div class="kecil"><span class="chip merah">EPISODE ' + (idx + 1) + ' / ' + eps.length + '</span>' + (e.durasi ? ' <span class="muted">· Durasi ' + esc(e.durasi) + '</span>' : '') + '</div>' +
        '<h1 class="judul-ep">' + esc(e.judul) + '</h1><div class="muted">' + esc(d.series.nama) + '</div></div>' +
        '<div class="navigasi-ep">' + (prev ? '<a class="tombol" href="' + link(prev) + '">' + ikon('kiri', 's') + 'Sebelumnya</a>' : '<span class="tombol mati">' + ikon('kiri', 's') + 'Sebelumnya</span>') +
        (next ? '<a class="tombol utama" href="' + link(next) + '">Selanjutnya ' + ikon('kanan', 's') + '</a>' : '<span class="tombol mati">Selanjutnya ' + ikon('kanan', 's') + '</span>') + '</div></div>' +
        '<button class="tombol kecil ' + (e.selesai ? 'hijau' : '') + '" data-aksi="selesai" style="margin-top:12px">' + ikon('centang', 's') + (e.selesai ? 'Sudah selesai' : 'Tandai selesai') + '</button></div>' +
        '<div class="kartu tab-ep"><div class="tab-ep-bar" role="tablist"><button class="aktif" data-aksi="tabEp" data-t="ringkas" role="tab">' + ikon('dok', 's') + 'Ringkasan Kelas</button><button data-aksi="tabEp" data-t="materi" role="tab">' + ikon('folder', 's') + 'Materi &amp; File (' + semuaDok.length + ')</button><button data-aksi="tabEp" data-t="catatan" role="tab">' + ikon('pensil', 's') + 'Catatan (<span id="nCatatan">' + e.catatan.length + '</span>)</button></div>' +
        '<div class="tab-ep-isi" data-p="ringkas">' + (ringkas ? '<p style="margin:0">' + esc(ringkas) + '</p>' : '<p class="muted kecil" style="margin:0">Belum ada ringkasan untuk kelas ini.</p>') + (e.deskripsi && e.deskripsi !== ringkas ? '<p class="muted" style="margin:10px 0 0">' + esc(e.deskripsi) + '</p>' : '') + '</div>' +
        '<div class="tab-ep-isi" data-p="materi" hidden>' + (semuaDok.length ? '<div class="daftar">' + semuaDok.map(function (x) { return '<a class="baris-item klik" style="text-decoration:none" href="' + esc(x.dk.url) + '" target="_blank" rel="noopener" data-aksi-dok="' + esc(x.dk.nama) + '" data-ep="' + esc(x.ep.judul) + '">' + ikon('dok') + '<div class="isi"><b>' + esc(x.dk.nama) + '</b><span class="kecil muted">Episode ' + x.no + ' · ' + esc(x.ep.judul) + '</span></div>' + ikon('unduh') + '</a>'; }).join('') + '</div>' : '<p class="muted kecil" style="margin:0">Belum ada materi atau file pada kelas ini.</p>') + '</div>' +
        '<div class="tab-ep-isi" data-p="catatan" hidden><div class="kartu-h"><h3>Catatan per menit</h3><span class="kecil muted">Klik waktu untuk lompat</span></div><div id="dafCatatan"></div><div style="display:flex;gap:8px;margin-top:12px;align-items:flex-start"><span class="chip kuning waktu-chip" id="menitKini">0:00</span><textarea class="masukan" id="inCatatan" rows="2" placeholder="Tulis catatan di menit ini…" style="min-height:46px"></textarea><button class="tombol utama ikon-saja" data-aksi="tambahCatatan" aria-label="Simpan catatan">' + ikon('plus') + '</button></div></div></div>';
      var gambarCatatan = function (list) {
        $('#dafCatatan', ctx.el).innerHTML = list.length ? list.map(function (c) { return '<div class="catatan-item"><button class="chip amber waktu-chip" data-aksi="lompat" data-t="' + c.menit * 60 + '">' + menitDetik(c.menit * 60) + '</button><div class="isi-teks" style="flex:1">' + esc(c.catatan) + '</div><button class="tombol kecil ikon-saja" data-aksi="hapusCatatan" data-id="' + esc(c.catatan_id) + '" aria-label="Hapus catatan">' + ikon('hapus', 's') + '</button></div>'; }).join('') : '<p class="muted kecil">Belum ada catatan. Jeda video lalu tulis poin penting.</p>';
      };
      gambarCatatan(e.catatan);
      ctx.aksi('tabEp', function (b) { $$('.tab-ep-bar button', ctx.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); $$('.tab-ep-isi', ctx.el).forEach(function (x) { x.hidden = x.dataset.p !== b.dataset.t; }); });
      $$('[data-aksi-dok]', ctx.el).forEach(function (l) { l.addEventListener('click', function () { catatUnduh('Dokumen Materi', l.getAttribute('data-aksi-dok'), l.getAttribute('data-ep') || e.judul); }); });
      ctx.panel('<div class="kartu daftar-ep"><div class="kartu-h" style="margin:0"><h3>Daftar Episode</h3><span class="kecil muted">' + eps.length + ' materi</span></div><div class="kecil muted" style="margin:2px 0 12px">' + esc(d.series.nama) + '</div>' +
        '<div class="posisi"><div class="kecil tebal" style="display:flex;justify-content:space-between"><span>Posisi Anda</span><span>' + (idx + 1) + ' / ' + eps.length + '</span></div><div class="progres"><i style="width:' + Math.round((idx + 1) / eps.length * 100) + '%"></i></div></div>' +
        '<nav class="episode-daftar">' + eps.map(function (x, i) { var aktif = x === e; return '<a href="' + link(x) + '" class="' + (aktif ? 'aktif ' : '') + (x.selesai ? 'selesai' : '') + '"><span class="no">' + (aktif ? ikon('main', 's') : x.selesai ? '✓' : i + 1) + '</span><span style="flex:1;min-width:0"><b class="kecil" style="display:block">' + esc(x.judul) + '</b><span class="kecil muted">' + (x.durasi ? esc(x.durasi) : '') + (aktif ? (x.durasi ? ' • ' : '') + 'Sedang diputar' : '') + '</span></span></a>'; }).join('') + '</nav></div>' +
        '<div class="kartu bantuan-ep"><h3>' + ikon('tanya', 's') + 'Butuh Bantuan?</h3><p class="kecil" style="margin:6px 0 0">Video tidak tampil atau materi tidak bisa dibuka? Hubungi admin bimbel.</p></div>');
      ctx.nanti(function () {
        Pemutar.pasang($('#pemutar'), e.video_url, e.last_timestamp, function (state, p) {
          if (state === 1) { clearInterval(tSimpan); tSimpan = setInterval(function () { if (ctx.basi()) return clearInterval(tSimpan); simpanPosisi(); var m = $('#menitKini'); if (m) m.textContent = menitDetik(p.getCurrentTime()); }, 5000); }
          if (state === 2) { clearInterval(tSimpan); simpanPosisi(); }
          if (state === 0) { clearInterval(tSimpan); if (!e.selesai) { e.selesai = true; simpanPosisi(true); Toast.tampil('Episode selesai ditonton ✓', 'sukses'); var b = $('[data-aksi="selesai"]'); if (b) { b.classList.add('hijau'); b.innerHTML = ikon('centang', 's') + 'Sudah selesai'; } } }
        }).then(function (p) { player = p; });
        window.addEventListener('hashchange', function lepas() { clearInterval(tSimpan); if (player) simpanPosisi(); window.removeEventListener('hashchange', lepas); });
        var upd = setInterval(function () { if (ctx.basi()) return clearInterval(upd); var m = $('#menitKini'); if (m && player && player.getCurrentTime) m.textContent = menitDetik(player.getCurrentTime()); }, 1000);
      });
      ctx.aksi('selesai', function (b) { e.selesai = !e.selesai; kerjakan(b, function () { return simpanPosisi(e.selesai); }).then(function () { b.classList.toggle('hijau', e.selesai); b.innerHTML = ikon('centang', 's') + (e.selesai ? 'Sudah selesai' : 'Tandai selesai'); }); });
      ctx.aksi('lompat', function (b) { if (player && player.seekTo) { player.seekTo(Number(b.dataset.t), true); player.playVideo(); } });
      ctx.aksi('tambahCatatan', function (b) {
        var teks = $('#inCatatan').value.trim(); if (!teks) return Toast.tampil('Tulis catatan dulu.');
        var menit = Math.floor((player && player.getCurrentTime ? player.getCurrentTime() : 0) / 60);
        kerjakan(b, function () { return T('materi.catatan.simpan', { episode_id: e.episode_id, menit: menit, catatan: teks }, { sesudah: [['materi.detail', { series_id: ctx.arg }]], lengkap: true }); }, 'Catatan disimpan').then(function (r) {
          $('#inCatatan').value = ''; var dd = r.sesudah && r.sesudah[0] && r.sesudah[0].data; var ee = dd && dd.episode.filter(function (x) { return x.episode_id === e.episode_id; })[0];
          e.catatan = ee ? ee.catatan : e.catatan.concat([{ catatan_id: r.data.catatan_id, menit: menit, catatan: teks }]); gambarCatatan(e.catatan);
        });
      });
      ctx.aksi('hapusCatatan', function (b) { kerjakan(b, function () { return T('materi.catatan.hapus', { catatan_id: b.dataset.id }); }).then(function () { e.catatan = e.catatan.filter(function (c) { return c.catatan_id !== b.dataset.id; }); gambarCatatan(e.catatan); }); });
    });
  } });

/* ---------- Test & latihan ---------- */
Router.daftar('test', { judul: 'Test & Latihan', peran: ['Murid'], kerangka: 'tabel',
  muat: function () { return [['test.list', {}]]; },
  render: function (ctx) {
    return Q('test.list', {}).then(function (list) {
      if (ctx.basi()) return;
      var st = hSt('test', { f: 'semua' });
      var f = list.filter(function (t) { return st.f === 'semua' || (st.f === 'belum' && t.skor_terbaik == null && !t.menunggu_nilai) || (st.f === 'selesai' && (t.skor_terbaik != null || t.menunggu_nilai)); });
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">' + list.length + ' test tersedia</div><h1>Test & Latihan</h1></div></div><div class="chips gulir" style="margin-bottom:16px">' + [['semua', 'Semua'], ['belum', 'Belum dikerjakan'], ['selesai', 'Sudah dikerjakan']].map(function (x) { return '<button class="filter ' + (st.f === x[0] ? 'aktif' : '') + '" data-aksi="f" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        (f.length ? '<div class="grid-kartu">' + f.map(function (t) {
          var status = t.menunggu_nilai ? '<span class="chip amber">' + ikon('jam', 's') + 'Menunggu nilai guru</span>' : t.skor_terbaik != null ? '<span class="chip ' + (t.lulus ? 'mint' : 'pink') + '">' + (t.lulus ? 'Tuntas' : 'Belum tuntas') + ' · ' + angka(t.skor_terbaik) + '</span>' : '<span class="chip biru">Belum dikerjakan</span>';
          var tombol = t.berjalan ? '<a class="tombol utama kecil" href="#/kerjakan/' + encodeURIComponent(t.test_id) + '">Lanjutkan</a>' : t.sisa > 0 ? '<a class="tombol ' + (t.skor_terbaik == null ? 'utama' : '') + ' kecil" href="#/kerjakan/' + encodeURIComponent(t.test_id) + '">' + (t.skor_terbaik == null && !t.menunggu_nilai ? 'Kerjakan' : 'Coba lagi') + '</a>' : '';
          var akhir = t.riwayat.length ? t.riwayat[t.riwayat.length - 1] : null;
          return '<div class="kartu" style="display:grid;gap:10px;align-content:start"><div class="chips"><span class="chip ' + warnaSeri(t) + '">' + esc(t.mapel || t.nama_series) + '</span>' + status + '</div><h3>' + esc(t.judul) + '</h3><div class="kecil muted">' + t.jumlah_soal + ' soal · ' + t.durasi_menit + ' menit · KKM ' + t.kkm + '<br>Percobaan ' + t.percobaan + '/' + t.max_percobaan + (t.tenggat ? ' · tenggat ' + tglIndo(t.tenggat) : '') + '</div><div class="chips">' + tombol + (akhir ? '<a class="tombol kecil" href="#/hasil/' + encodeURIComponent(akhir.hasil_id) + '">Lihat hasil</a>' : '') + '</div></div>';
        }).join('') + '</div>' : '<div class="kartu">' + kosong('Tidak ada test', 'Belum ada test di kategori ini.', 'tes') + '</div>');
      ctx.aksi('f', function (b) { st.f = b.dataset.f; Router.tampilkan({ diam: true }); });
    });
  } });

Router.daftar('kerjakan', { judul: 'Mengerjakan Test', peran: ['Murid'], tanpaSegar: true,
  render: function (ctx) {
    return T('test.mulai', { test_id: ctx.arg }).then(function (d) {
      if (ctx.basi()) return;
      var kunciSimpan = 'jwb_' + d.hasil_id, jwb = {}; try { jwb = JSON.parse(sessionStorage.getItem(kunciSimpan) || '{}'); } catch (e) { }
      var i = 0, akhir = Date.now() + d.sisa_detik * 1000, foto = null, terkirim = false, adaUraian = d.soal.some(function (s) { return s.tipe === 'Uraian'; });
      var simpan = function () { try { sessionStorage.setItem(kunciSimpan, JSON.stringify(jwb)); } catch (e) { } };
      ctx.el.innerHTML = '<div class="kartu" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px;position:sticky;top:8px;z-index:5"><div style="min-width:0"><div class="kecil muted tebal">Percobaan ke-' + d.percobaan + ' · KKM ' + d.kkm + '</div><h2 style="font-size:18px">' + esc(d.judul) + '</h2></div><div style="display:flex;gap:10px;align-items:center"><span class="chip amber">' + ikon('jam', 's') + '<span class="timer" id="timer">--:--</span></span><button class="tombol utama kecil" data-aksi="kirim">Kirim jawaban</button></div></div>' +
        '<div class="nav-soal" id="navSoal" style="margin-bottom:16px"></div><div class="kartu soal" id="soal"></div><div class="bar-atas" style="margin-top:16px;justify-content:space-between"><button class="tombol" data-aksi="prev">' + ikon('kembali', 's') + 'Sebelumnya</button><button class="tombol utama" data-aksi="next">Berikutnya' + ikon('kanan', 's') + '</button></div>';
      var gambar = function () {
        var s = d.soal[i], v = jwb[s.soal_id] || '';
        $('#navSoal').innerHTML = d.soal.map(function (x, k) { return '<button class="' + (k === i ? 'kini ' : '') + (jwb[x.soal_id] ? 'terisi' : '') + '" data-aksi="ke" data-i="' + k + '" aria-label="Soal ' + (k + 1) + '">' + (k + 1) + '</button>'; }).join('');
        var isi = '<div class="kecil muted tebal">Soal ' + (i + 1) + ' dari ' + d.soal.length + ' · ' + ({ PG: 'Pilihan ganda', Isian: 'Isian singkat', Uraian: 'Uraian' })[s.tipe] + ' · bobot ' + s.bobot + '</div><div class="isi-teks" style="font-size:17px;font-weight:600">' + esc(s.pertanyaan) + '</div>';
        if (s.tipe === 'PG') isi += s.opsi.map(function (o, k) { var h = String.fromCharCode(65 + k); return '<button class="opsi ' + (v === h ? 'dipilih' : '') + '" data-aksi="pilih" data-v="' + h + '"><span class="huruf">' + h + '</span><span>' + esc(o) + '</span></button>'; }).join('');
        else if (s.tipe === 'Isian') isi += '<input class="masukan" data-ketik="isi" value="' + esc(v) + '" placeholder="Ketik jawaban singkat" autocomplete="off">';
        else isi += '<textarea class="masukan" data-ketik="isi" rows="6" placeholder="Tulis jawaban uraian…">' + esc(v) + '</textarea><label class="unggah' + (foto ? ' ada' : '') + '" id="lblFoto">' + ikon('kamera', 'l') + '<b>' + (foto ? 'Foto coretan siap dikirim ✓' : 'Unggah foto coretan (opsional)') + '</b><span class="kecil muted">Satu foto untuk semua soal uraian, maks. 5 MB</span><input type="file" accept="image/*" capture="environment" data-ubah="foto" hidden></label>';
        $('#soal').innerHTML = isi;
        $('[data-aksi="prev"]').disabled = i === 0; $('[data-aksi="next"]').hidden = i === d.soal.length - 1;
      };
      var kirim = function (otomatis) {
        if (terkirim) return; terkirim = true; clearInterval(tm);
        return T('test.kirim', { hasil_id: d.hasil_id, jawaban: jwb, foto: foto }, { lengkap: true, sesudah: [['test.hasil', { hasil_id: d.hasil_id }], ['test.list', {}]] }).then(function () {
          sessionStorage.removeItem(kunciSimpan); Toast.tampil(otomatis ? 'Waktu habis — jawaban terkirim otomatis.' : 'Jawaban terkirim!', 'sukses'); location.replace('#/hasil/' + encodeURIComponent(d.hasil_id));
        }, function (e) { terkirim = false; Toast.galat(e); });
      };
      var tm = setInterval(function () {
        if (ctx.basi()) return clearInterval(tm);
        var s = Math.max(0, Math.round((akhir - Date.now()) / 1000)), el = $('#timer'); if (el) { el.textContent = menitDetik(s); el.classList.toggle('genting', s <= 60); }
        if (s <= 0) kirim(true);
      }, 1000);
      ctx.nanti(gambar);
      ctx.aksi('ke', function (b) { i = Number(b.dataset.i); gambar(); });
      ctx.aksi('prev', function () { if (i > 0) { i--; gambar(); } });
      ctx.aksi('next', function () { if (i < d.soal.length - 1) { i++; gambar(); window.scrollTo(0, 0); } });
      ctx.aksi('pilih', function (b) { jwb[d.soal[i].soal_id] = b.dataset.v; simpan(); gambar(); });
      ctx.aksi('isi', function (el) { jwb[d.soal[i].soal_id] = el.value; simpan(); var nb = $('#navSoal button.kini'); if (nb) nb.classList.toggle('terisi', !!el.value); });
      ctx.aksi('foto', function (el) { bacaBerkas(el.files[0], 5).then(function (f) { foto = f.data; gambar(); Toast.tampil('Foto siap dikirim', 'sukses'); }, Toast.galat.bind(Toast)); });
      ctx.aksi('kirim', function (b) {
        var kosongN = d.soal.filter(function (s) { return !String(jwb[s.soal_id] || '').trim(); }).length;
        konfirmasi('Kirim jawaban?', (kosongN ? '<b>' + kosongN + ' soal belum dijawab.</b> ' : '') + 'Jawaban tidak dapat diubah setelah dikirim.' + (adaUraian && !foto ? '<br>Foto coretan belum diunggah (opsional).' : ''), 'Kirim').then(function (ya) { if (ya) kerjakan(b, function () { return kirim(false); }); });
      });
    }).catch(function (e) { if (ctx.basi()) return; ctx.el.innerHTML = '<div class="kartu">' + kosong('Test tidak dapat dimulai', e.message, 'tes', '<a class="tombol" href="#/test">Kembali ke daftar test</a>') + '</div>'; });
  } });

/* ---------- Hasil + pembahasan (murid, ortu, admin) ---------- */
Router.daftar('hasil', { judul: 'Hasil Test',
  muat: function (q, arg) { return arg ? [['test.hasil', { hasil_id: arg }]] : []; },
  render: function (ctx) {
    return Q('test.hasil', { hasil_id: ctx.arg }).then(function (h) {
      if (ctx.basi()) return;
      var menunggu = h.status_nilai === 'Menunggu Nilai', skor = menunggu ? h.skor_objektif : h.skor;
      var kembali = { Murid: '#/test', Ortu: '#/hasil-test', Admin: '#/soal?tab=penilaian' }[Sesi.peran()];
      ctx.el.innerHTML = '<div class="bar-atas"><a class="tombol kecil ikon-saja" href="' + kembali + '" aria-label="Kembali">' + ikon('kembali') + '</a><div><div class="kecil muted tebal">' + esc(h.nama_murid || '') + ' · percobaan ke-' + h.percobaan + ' · ' + tglIndo(h.waktu, 'jam') + '</div><h1 style="font-size:22px">' + esc(h.judul) + '</h1></div></div>' +
        '<div class="kartu" style="display:flex;gap:22px;align-items:center;flex-wrap:wrap"><div class="skor-besar" style="background:' + (menunggu ? 'var(--amber)' : h.lulus ? 'var(--mint)' : 'var(--pink)') + '"><div><b>' + (skor == null ? '–' : angka(skor)) + '</b><span class="kecil tebal">' + (menunggu ? 'skor sementara' : 'skor akhir') + '</span></div></div><div style="display:grid;gap:8px;flex:1;min-width:220px"><div class="chips">' + (menunggu ? '<span class="chip amber">' + ikon('jam', 's') + 'Menunggu nilai uraian dari guru</span>' : '<span class="chip ' + (h.lulus ? 'mint' : 'pink') + '">' + (h.lulus ? ikon('oklingkar', 's') + 'Tuntas' : ikon('peringatan', 's') + 'Belum tuntas') + '</span>') + '<span class="chip">KKM ' + h.kkm + '</span></div>' +
        (menunggu ? '<p class="muted kecil">Skor sementara hanya dari soal pilihan ganda & isian. Skor akhir keluar setelah guru menilai uraian.</p>' : '') + (h.catatan_guru ? '<div class="kartu datar amber" style="padding:10px 12px"><b class="kecil">Catatan guru</b><p class="isi-teks">' + esc(h.catatan_guru) + '</p></div>' : '') + '</div></div>' +
        '<div class="dua-kolom bagian"><div class="kartu"><h3 style="margin-bottom:12px">Nilai per topik</h3>' + batangH(h.topik.map(function (t) { return { label: t.nama_topik, nilai: t.skor }; }), h.kkm) + '</div><div class="kartu"><h3 style="margin-bottom:6px">Ringkasan</h3><div class="pisah">' + [['Benar', h.soal.filter(function (s) { return s.benar === true; }).length], ['Salah', h.soal.filter(function (s) { return s.benar === false; }).length], ['Menunggu dinilai', h.soal.filter(function (s) { return s.benar === null; }).length]].map(function (r) { return '<div style="display:flex;justify-content:space-between"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; }).join('') + '</div></div></div>' +
        '<div class="bagian"><h2 style="margin-bottom:12px">Pembahasan</h2><div class="daftar">' + h.soal.map(function (s) {
          var opsi = s.tipe === 'PG' ? s.opsi.map(function (o, k) { var hh = String.fromCharCode(65 + k), kls = hh === s.kunci ? 'benar' : hh === s.jawaban ? 'salah' : ''; return '<div class="opsi ' + kls + '" style="cursor:default"><span class="huruf">' + hh + '</span><span>' + esc(o) + '</span>' + (hh === s.jawaban ? '<span class="chip" style="margin-left:auto">jawabanmu</span>' : '') + '</div>'; }).join('') :
            '<div class="kartu datar ' + (s.benar === true ? 'mint' : s.benar === false ? 'pink' : 'amber') + '" style="padding:10px 12px"><span class="kecil tebal">Jawaban:</span> <span class="isi-teks">' + esc(s.jawaban || '(kosong)') + '</span>' + (s.tipe === 'Isian' ? '<br><span class="kecil tebal">Kunci:</span> ' + esc(String(s.kunci).split('|')[0]) : '') + '</div>';
          return '<div class="kartu soal"><div class="chips"><span class="chip">' + s.no + '</span><span class="chip ' + (s.benar === true ? 'mint' : s.benar === false ? 'pink' : 'amber') + '">' + (s.benar === true ? 'Benar' : s.benar === false ? 'Salah' : s.tipe === 'Uraian' && s.dapat != null && !menunggu ? 'Nilai ' + s.dapat + '/' + s.bobot : 'Menunggu') + '</span>' + (s.nama_topik ? '<span class="chip biru">' + esc(s.nama_topik) + '</span>' : '') + '</div><div class="isi-teks tebal">' + esc(s.pertanyaan) + '</div>' + opsi + (s.pembahasan ? '<details class="lipat"><summary>Pembahasan</summary><p class="isi-teks" style="margin-top:8px">' + esc(s.pembahasan) + '</p></details>' : '') + '</div>';
        }).join('') + '</div></div>';
    });
  } });

/* ---------- Perkembangan ---------- */
function htmlPerkembangan(d) {
  var tren = d.tren.map(function (t) { var x = keTgl(t.tanggal); return { label: x ? x.getDate() + ' ' + BLN[x.getMonth()] : t.tanggal, nilai: t.skor, judul: t.judul }; }), kkm = (Sesi.boot && Sesi.boot.setting && Number(Sesi.boot.setting.kkm_default)) || 70, kh = d.kehadiran || {};
  return '<div class="grid-kpi" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">' +
    '<div class="kartu kpi kuning"><span class="lbl">Rata-rata nilai ' + ikon('grafik') + '</span><span class="nilai">' + angka(d.rata) + '</span><span class="ket">nilai terbaik per test</span></div>' +
    '<div class="kartu kpi"><span class="lbl">Test tuntas ' + ikon('oklingkar') + '</span><span class="nilai">' + d.tuntas + '/' + d.jumlah_test + '</span><span class="ket">' + (d.menunggu_nilai ? d.menunggu_nilai + ' menunggu nilai' : 'mencapai KKM') + '</span></div>' +
    '<div class="kartu kpi"><span class="lbl">Kehadiran ' + ikon('kalender') + '</span><span class="nilai">' + (kh.persen_hadir == null ? '–' : kh.persen_hadir + '%') + '</span><span class="ket">' + (kh.Hadir || 0) + ' hadir · ' + (kh.Izin || 0) + ' izin · ' + (kh.TidakHadir || 0) + ' absen</span></div>' +
    '<div class="kartu kpi ' + (d.perlu_diperkuat.length ? 'pink' : 'mint') + '"><span class="lbl">Perlu diperkuat ' + ikon('peringatan') + '</span><span class="nilai">' + d.perlu_diperkuat.length + '</span><span class="ket">topik di bawah KKM</span></div></div>' +
    '<div class="dua-kolom bagian"><div class="kartu lebar"><div class="kartu-h"><div><h2>Nilai dari waktu ke waktu</h2><p class="kecil muted">Setiap titik = satu test yang sudah dinilai</p></div></div>' + grafikGaris(tren, { kkm: kkm, label: 'Tren nilai' }) + '</div>' +
    '<div class="kartu"><h2 style="margin-bottom:12px">Penguasaan per topik</h2>' + batangH(d.topik.map(function (t) { return { label: t.nama_topik, nilai: t.skor }; }), kkm) + '</div>' +
    '<div class="kartu"><h2 style="margin-bottom:12px">Progres series</h2>' + (d.series.length ? '<div class="daftar">' + d.series.map(function (s) { return '<div><div class="kecil" style="display:flex;justify-content:space-between"><b>' + esc(s.nama) + '</b><span>' + s.persen + '%</span></div><div class="progres" style="margin-top:4px"><i style="width:' + s.persen + '%"></i></div></div>'; }).join('') + '</div>' : '<p class="muted kecil">Belum ada series.</p>') + '</div>' +
    (d.perlu_diperkuat.length ? '<div class="kartu pink lebar"><h3>Rekomendasi fokus sesi berikutnya</h3><p class="kecil" style="margin:4px 0 10px">Topik dengan nilai di bawah KKM ' + kkm + ':</p><div class="chips">' + d.perlu_diperkuat.map(function (t) { return '<span class="chip">' + esc(t.nama_topik) + ' · ' + t.skor + '</span>'; }).join('') + '</div></div>' : '') + '</div>';
}
Router.daftar('perkembangan', { judul: 'Perkembangan Saya', peran: ['Murid'],
  muat: function () { return [['progres.murid', {}]]; },
  render: function (ctx) {
    return Q('progres.murid', {}).then(function (d) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">Pantau kemajuan belajarmu</div><h1>Perkembangan Saya</h1></div></div>' + htmlPerkembangan(d) +
        (d.sesi.length ? '<div class="bagian"><h2 style="margin-bottom:12px">Ringkasan sesi privat</h2><div class="daftar">' + d.sesi.map(function (s) { return '<div class="kartu datar"><div class="kecil muted tebal">' + tglIndo(s.tanggal) + '</div><b>' + esc(s.topik_dibahas) + '</b>' + (s.pr ? '<p class="kecil">PR: ' + esc(s.pr) + '</p>' : '') + (s.ringkasan_murid ? '<p class="kecil isi-teks">' + esc(s.ringkasan_murid) + '</p>' : '') + '</div>'; }).join('') + '</div></div>' : '');
    });
  } });

/* ---------- Jadwal (murid & orang tua) ---------- */
var LABEL_JDW = { Terjadwal: ['Terjadwal', 'biru'], Hadir: ['Hadir', 'mint'], TidakHadir: ['Tidak hadir', 'pink'], Izin: ['Izin', 'amber'], Batal: ['Dibatalkan guru', 'abu'], Reschedule: ['Dijadwal ulang', 'amber'] };
function chipJadwal(s) { var l = LABEL_JDW[s] || [s, '']; return '<span class="chip ' + l[1] + '">' + esc(l[0]) + '</span>'; }
Router.daftar('jadwal', { judul: 'Jadwal', peran: ['Murid', 'Ortu'],
  muat: function () { return [['jadwal.list', {}]]; },
  render: function (ctx) {
    return Q('jadwal.list', {}).then(function (list) {
      if (ctx.basi()) return;
      var ortu = Sesi.peran() === 'Ortu', skr = tglIso() + ' 00:00', batas = Number((Sesi.boot.setting || {}).izin_batas_jam) || 3;
      var depan = list.filter(function (j) { return j.tanggal_jam >= skr && j.status === 'Terjadwal'; }), lalu = list.filter(function (j) { return !(j.tanggal_jam >= skr && j.status === 'Terjadwal'); }).reverse();
      var kartu = function (j) {
        return '<div class="baris-item" style="align-items:flex-start;flex-wrap:wrap"><span class="avatar" style="border-radius:12px;background:var(--amber);flex-direction:column;line-height:1"><b style="font-size:16px">' + keTgl(j.tanggal_jam).getDate() + '</b><small style="font-size:10px">' + BLN[keTgl(j.tanggal_jam).getMonth()] + '</small></span><div class="isi"><b>' + esc(j.mapel) + '</b><span class="kecil muted">' + tglIndo(j.tanggal_jam, 'hari') + ' WIB · ' + (j.durasi || 60) + ' menit' + (ortu ? ' · ' + esc(j.nama_murid) : '') + '</span>' + (j.catatan ? '<div class="kecil muted">' + esc(j.catatan) + '</div>' : '') + '</div><div class="chips" style="justify-content:flex-end">' + chipJadwal(j.status) +
          (j.status === 'Terjadwal' && j.link_kelas ? '<a class="tombol kecil utama" href="' + esc(j.link_kelas) + '" target="_blank" rel="noopener">Gabung</a>' : '') + (ortu && j.bisa_izin ? '<button class="tombol kecil" data-aksi="izin" data-id="' + esc(j.jadwal_id) + '">Ajukan izin</button>' : '') + '</div></div>';
      };
      ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">' + (ortu ? 'Semua anak' : 'Sesi privatmu') + '</div><h1>Jadwal Les</h1></div></div>' +
        (ortu ? '<div class="kartu biru datar" style="margin-bottom:16px;display:flex;gap:10px">' + ikon('info') + '<p class="kecil">Izin diajukan <b>minimal ' + batas + ' jam</b> sebelum sesi agar tidak dihitung dan dapat dijadwalkan ulang. Izin kurang dari ' + batas + ' jam tetap dihitung (memotong saldo paket / ditagih).</p></div>' : '') +
        '<h2 style="margin-bottom:12px">Akan datang</h2>' + (depan.length ? '<div class="daftar">' + depan.map(kartu).join('') + '</div>' : '<div class="kartu datar"><p class="muted">Belum ada jadwal mendatang.</p></div>') +
        '<div class="bagian"><h2 style="margin-bottom:12px">Riwayat</h2>' + (lalu.length ? '<div class="daftar">' + lalu.slice(0, 40).map(kartu).join('') + '</div>' : '<p class="muted">Belum ada riwayat.</p>') + '</div>';
      ctx.aksi('izin', function (b) {
        var j = list.filter(function (x) { return x.jadwal_id === b.dataset.id; })[0];
        modalForm({ judul: 'Ajukan izin', labelSimpan: 'Kirim izin', atas: '<div class="kartu datar ' + (j.izin_tepat_waktu ? 'mint' : 'pink') + '"><b>' + esc(j.mapel) + ' — ' + tglIndo(j.tanggal_jam, 'hari') + '</b><p class="kecil">' + (j.izin_tepat_waktu ? 'Diajukan ≥ ' + batas + ' jam sebelum sesi: sesi <b>tidak dihitung</b>. Admin akan menghubungi untuk jadwal pengganti.' : '⚠ Kurang dari ' + batas + ' jam sebelum sesi: sesi <b>tetap dihitung</b> seperti tidak hadir.') + '</p></div>',
          fields: [{ k: 'alasan', label: 'Alasan izin', tipe: 'textarea', wajib: 1, baris: 3, lebar: 1 }], simpan: function (d) { return T('jadwal.izin', { jadwal_id: j.jadwal_id, alasan: d.alasan }); }, sukses: 'Izin terkirim', setelah: function () { Router.muatUlang(); } });
      });
    });
  } });
