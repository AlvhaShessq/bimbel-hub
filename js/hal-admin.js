/* ==========================================================
 * hal-admin.js — Dashboard admin, Video & Materi, Bank Soal & Test
 * (+ penilaian uraian), Data Murid & Analisa, detail murid, Jadwal Privat.
 * ========================================================== */
var AD = ['Admin'];
function opsiMurid(users) { return users.filter(function (u) { return u.role === 'Murid' && u.status === 'Aktif'; }).map(function (u) { return [u.user_id, u.nama + (u.jenjang ? ' (' + u.jenjang + ')' : '')]; }); }
function tampilSandi(judul, nama, sandi) { Modal.buka({ judul: judul, isi: '<p>Sandi untuk <b>' + esc(nama) + '</b>. Salin & berikan ke pengguna — sandi ini hanya tampil sekali.</p><div class="pesan-pratinjau" style="font:700 20px/1.3 monospace;text-align:center;user-select:all">' + esc(sandi) + '</div>', tombol: [{ label: ikon('centang', 's') + 'Salin', kelas: 'utama', klik: function (m) { (navigator.clipboard ? navigator.clipboard.writeText(sandi) : Promise.reject()).then(function () { Toast.tampil('Sandi disalin', 'sukses'); }, function () { }); m.tutup(); } }] }); }
/* Reset sandi: sandi bawaan (Pengaturan → Login & Keamanan) atau acak; opsional kirim ke email akun */
function dialogReset(u) {
  var adaEmail = !!(u.email && /^\S+@\S+\.\S+$/.test(u.email));
  Modal.buka({ judul: 'Reset sandi', isi: '<p>Reset sandi <b>' + esc(u.nama) + '</b>. Sesi login lamanya akan berakhir.</p>' +
    '<div style="display:grid;gap:10px;margin:12px 0"><label class="centang"><input type="radio" name="rmode" value="default" checked> Sandi bawaan <span class="muted kecil">(diatur di Pengaturan → Login &amp; Keamanan)</span></label>' +
    '<label class="centang"><input type="radio" name="rmode" value="acak"> Sandi acak baru</label>' +
    '<label class="centang"' + (adaEmail ? '' : ' style="opacity:.55"') + '><input type="checkbox" name="rmail"' + (adaEmail ? ' checked' : ' disabled') + '> Kirim ke email <b>' + esc(adaEmail ? u.email : 'belum ada email di akun ini') + '</b></label></div>' +
    '<p class="kecil muted">Sandi sementara tetap ditampilkan di layar. Minta pengguna menggantinya di menu Akun.</p>',
    tombol: [{ label: 'Batal' }, { label: 'Reset', kelas: 'utama', klik: function (m, btn) {
      var mode = m.body.querySelector('input[name=rmode]:checked').value, kirim = !!m.body.querySelector('input[name=rmail]:checked');
      kerjakan(btn, function () { return T('user.resetSandi', { user_id: u.user_id, mode: mode, kirim_email: kirim }); }).then(function (r) {
        m.tutup(); tampilSandi('Sandi baru', u.nama, r.sandi);
        var info = { antre: 'Email berisi sandi masuk antrean pengiriman.', tanpa_email: 'Akun ini belum punya email, sandi tidak dikirim.', email_nonaktif: 'Kanal email dimatikan di Pengaturan → WhatsApp & Email, sandi tidak dikirim.', gagal: 'Email tidak dapat diantrekan.' }[r.email];
        if (info) Toast.tampil(info, r.email === 'antre' ? 'sukses' : undefined);
      }, function (e) { Toast.galat(e); });
    } }] });
}
function judulHal(sub, judul, kanan) { return '<div class="hal-h"><div>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '<h1>' + judul + '</h1></div>' + (kanan ? '<div class="chips">' + kanan + '</div>' : '') + '</div>'; }

/* ---------- Dashboard ---------- */
Router.daftar('dashboard', { judul: 'Dashboard', peran: AD,
  muat: function () { return [['dash.admin', {}]]; },
  render: function (ctx) {
    return Q('dash.admin', {}).then(function (d) {
      if (ctx.basi()) return;
      var k = d.kpi, me = Sesi.me || {};
      ctx.el.innerHTML = '<div class="bar-atas"><label class="cari">' + ikon('cari') + '<input id="cariGlobal" placeholder="Cari murid, lalu tekan Enter…" aria-label="Cari murid"></label><div class="chips gulir"><a class="filter" href="#/tagihan-admin">Tagihan</a><a class="filter" href="#/jadwal-admin">Jadwal</a><a class="filter" href="#/soal?tab=penilaian">Nilai</a></div></div>' +
        judulHal('Selamat datang, ' + esc(String(me.nama || '').split(' ')[0]), 'Dashboard') +
        '<div class="grid-kpi"><a class="kartu kpi klik" href="#/murid" style="text-decoration:none"><span class="lbl">Murid aktif ' + ikon('topi') + '</span><span class="nilai">' + k.murid_aktif + '</span><span class="ket">+' + k.murid_baru + ' bulan ini</span></a>' +
        '<div class="kartu kpi"><span class="lbl">Rata-rata skor ' + ikon('grafik') + '</span><span class="nilai">' + angka(k.rata_skor) + '</span><span class="ket">' + (k.selisih_skor == null ? 'bulan ini' : (k.selisih_skor >= 0 ? '+' : '') + angka(k.selisih_skor) + ' dari bulan lalu') + '</span></div>' +
        '<a class="kartu kpi klik" href="#/tagihan-admin" style="text-decoration:none"><span class="lbl">Tagihan lunas ' + ikon('uang') + '</span><span class="nilai">' + (k.persen_lunas == null ? '–' : k.persen_lunas + '%') + '</span><div class="progres"><i style="width:' + (k.persen_lunas || 0) + '%"></i></div><span class="ket">' + k.lunas_bulan_ini + '/' + k.tagihan_bulan_ini + ' bulan ini</span></a>' +
        '<a class="kartu kpi klik pink" href="#/tunggakan" style="text-decoration:none"><span class="lbl">Total tunggakan ' + ikon('peringatan') + '</span><span class="nilai" style="font-size:20px">' + rupiah(k.total_tunggakan) + '</span><span class="ket">' + k.murid_menunggak + ' murid menunggak</span></a>' +
        '<a class="kartu kpi klik kuning" href="#/verifikasi" style="text-decoration:none"><span class="lbl">Antrean verifikasi ' + ikon('perisai') + '</span><span class="nilai">' + k.antrean_verifikasi + '</span><span class="ket">bukti transfer unik</span></a></div>' +
        '<div class="dua-kolom bagian"><div class="kartu"><div class="kartu-h"><div><h2>Tren Nilai</h2><p class="kecil muted">Rata-rata test 6 bulan terakhir</p></div></div>' + grafikGaris(d.tren.map(function (t) { return { label: t.label, nilai: t.rata }; }), { label: 'Tren nilai' }) + '</div>' +
        '<div class="kartu"><div class="kartu-h"><div><h2>Rekap Tagihan per Bulan</h2><p class="kecil muted">Nominal berdasarkan status</p></div></div>' + grafikTumpuk(d.rekap_tagihan.map(function (r) { return { label: r.label, lunas: r.lunas, menunggu: r.menunggu, tunggakan: r.tunggakan }; }), [{ k: 'lunas', label: 'Lunas', warna: '#10B981' }, { k: 'menunggu', label: 'Menunggu', warna: '#F59E0B' }, { k: 'tunggakan', label: 'Tunggakan', warna: '#F43F5E' }], { fmt: rupiah }) + '</div>' +
        '<div class="kartu lebar"><div class="kartu-h"><h2 style="display:flex;gap:10px;align-items:center"><span class="avatar" style="width:34px;height:34px;background:#FEF3C7;color:#B45309">!</span>Perlu Tindakan</h2><span class="kecil muted">' + d.tindakan.length + ' item</span></div>' + (d.tindakan.length ? '<div class="pisah">' + d.tindakan.map(function (t) { return '<div style="display:flex;align-items:center;gap:10px"><span style="width:12px;height:12px;border-radius:50%;border:2px solid var(--navy);background:' + (t.penting ? 'var(--coral)' : 'var(--kuning)') + ';flex-shrink:0"></span><span style="flex:1">' + esc(t.teks) + '</span><a class="tombol kecil ' + (t.penting ? 'utama' : '') + '" href="' + t.tujuan + '">Lihat</a></div>'; }).join('') + '</div>' : '<p class="muted">Semua beres. 🎉</p>') + '</div></div>';
      ctx.panel('<div class="kartu" style="display:flex;gap:12px;align-items:center"><span class="avatar l">' + esc(inisial(me.nama)) + '</span><div><h3>' + esc(me.nama) + '</h3><span class="chip mint" style="margin-top:6px">Online</span></div></div>' +
        '<div class="kartu"><div class="kartu-h"><h2>Sesi Hari Ini</h2>' + ikon('kalender') + '</div>' + (d.sesi_hari_ini.length ? '<div class="daftar">' + d.sesi_hari_ini.map(function (s) { return '<div class="baris-item" style="padding:10px 12px"><div class="isi"><b>' + esc(s.mapel) + '</b><span class="kecil muted">' + esc(s.nama_murid) + '</span></div><span class="chip ' + (s.status === 'Hadir' ? 'mint' : 'kuning') + '">' + esc(s.jam) + '</span></div>'; }).join('') + '</div>' : '<p class="muted kecil">Tidak ada sesi hari ini.</p>') + '<a class="tombol kecil penuh" style="margin-top:12px" href="#/jadwal-admin">Kelola jadwal</a></div>' +
        '<div class="kartu"><div class="kartu-h"><h2>Antrean Notifikasi</h2>' + ikon('kirim') + '</div><p class="kecil muted">Pengingat tagihan, hasil test & jadwal</p><div class="chips" style="margin-top:10px"><span class="chip mint">Terkirim: ' + d.notif.Terkirim + '</span><span class="chip amber">Antri: ' + d.notif.Antri + '</span><a class="chip pink" href="#/pengaturan/log" style="text-decoration:none">Gagal: ' + d.notif.Gagal + '</a></div></div>');
      ctx.nanti(function () { var c = $('#cariGlobal'); if (c) c.onkeydown = function (e) { if (e.key === 'Enter') { hSt('tb_murid').q = c.value; hSt('tb_murid').hal = 1; location.hash = '#/murid'; } }; });
    });
  } });

/* ---------- Video & Materi ---------- */
var F_SERIES = [{ k: 'nama', label: 'Nama series', wajib: 1, lebar: 1 }, { k: 'mapel', label: 'Mapel', wajib: 1, ph: 'Matematika / IPA / Bahasa Inggris' }, { k: 'jenjang', label: 'Jenjang', tipe: 'select', opsi: ['SD', 'SMP', 'SMA', 'Umum'] },
  { k: 'warna', label: 'Warna sampul', tipe: 'select', opsi: [['kuning', 'Kuning'], ['biru', 'Biru muda'], ['pink', 'Merah muda'], ['mint', 'Hijau mint'], ['amber', 'Krem']] }, { k: 'label', label: 'Label', tipe: 'select', opsi: [['', '—'], ['Unggulan', 'Unggulan'], ['Baru', 'Baru']], kosong: false }, { k: 'urutan', label: 'Urutan', tipe: 'number' }, { k: 'deskripsi', label: 'Deskripsi singkat', tipe: 'textarea', baris: 2, lebar: 1 }];
Router.daftar('materi', { judul: 'Video & Materi', peran: AD,
  muat: function () { return [['materi.series', {}]]; },
  render: function (ctx) {
    var st = hSt('materi', { arsip: false });
    return Q('materi.series', st.arsip ? { arsip: true } : {}).then(function (list) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = judulHal(list.length + ' series', 'Video & Materi', '<label class="centang kecil"><input type="checkbox" data-ubah="arsip"' + (st.arsip ? ' checked' : '') + '> Tampilkan arsip</label><button class="tombol utama" data-aksi="baru">' + ikon('plus', 's') + 'Series baru</button>') +
        (list.length ? '<div class="grid-kartu">' + list.map(function (s) { var x = Object.assign({}, s, { selesai: null, persen: null }); return kartuSeries(x, '#/materi-detail/' + encodeURIComponent(s.series_id)).replace('</h3>', '</h3><div class="chips"><span class="chip">' + ikon('pengguna', 's') + (s.murid || []).length + ' murid</span>' + (s.status === 'Arsip' ? '<span class="chip abu">Arsip</span>' : '') + '</div>'); }).join('') + '</div>' : '<div class="kartu">' + kosong('Belum ada series', 'Buat series pertama, lalu tambahkan episode video YouTube Unlisted.', 'video', '<button class="tombol utama" data-aksi="baru">Buat series</button>') + '</div>');
      ctx.aksi('arsip', function (el) { st.arsip = el.checked; Router.tampilkan({ redup: true }); });
      ctx.aksi('baru', function () { modalForm({ judul: 'Series baru', fields: F_SERIES, data: { warna: 'kuning', jenjang: 'SMA' }, simpan: function (d) { return T('adm.simpan', { tabel: 'Series', data: d }); }, setelah: function (r) { location.hash = '#/materi-detail/' + encodeURIComponent(r.id); } }); });
    });
  } });

Router.daftar('materi-detail', { judul: 'Kelola Series', peran: AD,
  muat: function (q, arg) { return arg ? [['materi.detail', { series_id: arg, arsip: true }], ['adm.master', { tabel: 'Dokumen' }], ['user.list', { role: 'Murid' }]] : []; },
  render: function (ctx) {
    var sid = ctx.arg;
    return Promise.all([Q('materi.detail', { series_id: sid, arsip: true }), Q('user.list', { role: 'Murid' })]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], murid = h[1], s = d.series, tugas = d.murid || [];
      var F_EPS = [{ k: 'judul', label: 'Judul episode', wajib: 1, lebar: 1 }, { k: 'video_url', label: 'Tautan YouTube (Unlisted)', wajib: 1, lebar: 1, ph: 'https://youtu.be/…' }, { k: 'durasi', label: 'Durasi', ph: '12:30' }, { k: 'urutan', label: 'Urutan', tipe: 'number' }, { k: 'deskripsi', label: 'Deskripsi', tipe: 'textarea', baris: 2, lebar: 1 }];
      ctx.el.innerHTML = '<div class="bar-atas"><a class="tombol kecil ikon-saja" href="#/materi" aria-label="Kembali">' + ikon('kembali') + '</a><div style="flex:1;min-width:0"><div class="kecil muted tebal">' + esc(s.mapel + ' · ' + (s.jenjang || '')) + '</div><h1 style="font-size:22px">' + esc(s.nama) + '</h1></div><button class="tombol kecil" data-aksi="ubahSeri">' + ikon('edit', 's') + 'Ubah</button><button class="tombol kecil" data-aksi="arsipSeri">' + (s.status === 'Arsip' ? 'Pulihkan' : 'Arsipkan') + '</button></div>' +
        '<div class="dua-kolom"><div class="kartu lebar"><div class="kartu-h"><h2>Episode (' + d.episode.length + ')</h2><button class="tombol kecil utama" data-aksi="eps">' + ikon('plus', 's') + 'Episode</button></div>' + (d.episode.length ? '<div class="daftar">' + d.episode.map(function (e) {
          return '<div class="baris-item" style="flex-wrap:wrap' + (e.status === 'Arsip' ? ';opacity:.55' : '') + '"><span class="avatar" style="border-radius:10px;background:var(--amber)">' + e.urutan + '</span><div class="isi"><b>' + esc(e.judul) + '</b><span class="kecil muted">' + esc(e.durasi || '') + (idYoutube(e.video_url) ? ' · youtu.be/' + idYoutube(e.video_url) : ' · ⚠ tautan tidak valid') + ' · ' + e.dokumen.length + ' dokumen' + (e.status === 'Arsip' ? ' · arsip' : '') + '</span></div><div class="chips"><button class="tombol kecil" data-aksi="dok" data-id="' + esc(e.episode_id) + '">' + ikon('dok', 's') + 'Dokumen</button><button class="tombol kecil ikon-saja" data-aksi="ubahEps" data-id="' + esc(e.episode_id) + '" aria-label="Ubah">' + ikon('edit', 's') + '</button><button class="tombol kecil ikon-saja" data-aksi="arsipEps" data-id="' + esc(e.episode_id) + '" aria-label="Arsip">' + ikon(e.status === 'Arsip' ? 'segar' : 'hapus', 's') + '</button></div></div>';
        }).join('') + '</div>' : '<p class="muted">Belum ada episode.</p>') + '</div>' +
        '<div class="kartu"><div class="kartu-h"><h2>Topik</h2><button class="tombol kecil" data-aksi="topik">' + ikon('plus', 's') + 'Topik</button></div><p class="kecil muted" style="margin-bottom:10px">Topik dipakai untuk memetakan soal & grafik penguasaan.</p>' + (d.topik.length ? '<div class="chips">' + d.topik.map(function (t) { return '<span class="chip biru">' + esc(t.nama_topik) + ' <button class="tautan" data-aksi="hapusTopik" data-id="' + esc(t.topik_id) + '" aria-label="Hapus topik">✕</button></span>'; }).join('') + '</div>' : '<p class="muted kecil">Belum ada topik.</p>') + '</div>' +
        '<div class="kartu"><div class="kartu-h"><h2>Ditugaskan ke murid</h2><span class="chip">' + tugas.length + ' murid</span></div><div id="dafTugas" class="daftar" style="max-height:300px;overflow:auto;gap:6px">' + opsiMurid(murid).map(function (o) { return '<label class="centang"><input type="checkbox" value="' + esc(o[0]) + '"' + (tugas.indexOf(o[0]) > -1 ? ' checked' : '') + '> ' + esc(o[1]) + '</label>'; }).join('') + '</div><button class="tombol utama kecil" style="margin-top:12px" data-aksi="tugaskan">Simpan penugasan</button></div></div>';
      var eps = function (id) { return d.episode.filter(function (x) { return x.episode_id === id; })[0]; };
      var simpanEps = function (data) { return T('adm.simpan', { tabel: 'Episode', data: Object.assign({ series_id: sid }, data) }); };
      ctx.aksi('ubahSeri', function () { modalForm({ judul: 'Ubah series', fields: F_SERIES, data: s, simpan: function (x) { x.series_id = sid; return T('adm.simpan', { tabel: 'Series', data: x }); }, setelah: ctx.muatUlang }); });
      ctx.aksi('arsipSeri', function (b) { kerjakan(b, function () { return T('adm.hapus', { tabel: 'Series', id: sid, pulihkan: s.status === 'Arsip' }); }, 'Tersimpan').then(ctx.muatUlang); });
      ctx.aksi('eps', function () { modalForm({ judul: 'Episode baru', fields: F_EPS, simpan: simpanEps, setelah: ctx.muatUlang }); });
      ctx.aksi('ubahEps', function (b) { var e = eps(b.dataset.id); modalForm({ judul: 'Ubah episode', fields: F_EPS, data: e, simpan: function (x) { x.episode_id = e.episode_id; return simpanEps(x); }, setelah: ctx.muatUlang }); });
      ctx.aksi('arsipEps', function (b) { var e = eps(b.dataset.id); kerjakan(b, function () { return T('adm.hapus', { tabel: 'Episode', id: e.episode_id, pulihkan: e.status === 'Arsip' }); }).then(ctx.muatUlang); });
      ctx.aksi('topik', function () { modalForm({ judul: 'Topik baru', kelas: '', fields: [{ k: 'nama_topik', label: 'Nama topik', wajib: 1 }], simpan: function (x) { return T('adm.simpan', { tabel: 'Topik', data: { series_id: sid, nama_topik: x.nama_topik } }); }, setelah: ctx.muatUlang }); });
      ctx.aksi('hapusTopik', function (b) { konfirmasi('Hapus topik', 'Hapus topik ini?', 'Hapus', 'bahaya').then(function (y) { if (y) kerjakan(null, function () { return T('adm.hapus', { tabel: 'Topik', id: b.dataset.id }); }, 'Topik dihapus').then(ctx.muatUlang); }); });
      ctx.aksi('tugaskan', function (b) { var ids = $$('#dafTugas input:checked').map(function (i) { return i.value; }); kerjakan(b, function () { return T('materi.tugaskan', { series_id: sid, murid_ids: ids }); }, 'Penugasan disimpan').then(ctx.muatUlang); });
      ctx.aksi('dok', function (b) {
        var e = eps(b.dataset.id), berkas = null;
        var m = Modal.buka({ judul: 'Dokumen — ' + e.judul, isi: (e.dokumen.length ? '<div class="daftar">' + e.dokumen.map(function (x) { return '<div class="baris-item">' + ikon('dok') + '<div class="isi"><b>' + esc(x.nama) + '</b><a class="kecil" href="' + esc(x.url) + '" target="_blank" rel="noopener">buka</a></div><button class="tombol kecil ikon-saja" data-hapus="' + esc(x.doc_id) + '" aria-label="Hapus">' + ikon('hapus', 's') + '</button></div>'; }).join('') + '</div>' : '<p class="muted kecil">Belum ada dokumen.</p>') +
          '<h3>Tambah dokumen</h3>' + formHtml([{ k: 'nama', label: 'Nama dokumen', wajib: 1, lebar: 1, ph: 'Ringkasan materi.pdf' }, { k: 'url', label: 'Tautan (Google Drive/dll.) — atau unggah berkas di bawah', lebar: 1 }]) + '<label class="unggah" id="zDok">' + ikon('unggah') + '<b>Unggah PDF/slide (maks. 20 MB)</b><input type="file" hidden id="inDok"></label>',
          tombol: [{ label: 'Tutup' }, { label: 'Tambah dokumen', kelas: 'utama', klik: function (mm, btn) {
            var f = bacaForm(mm.body); if (!f.nama) return Toast.tampil('Isi nama dokumen.', 'galat'); if (!f.url && !berkas) return Toast.tampil('Isi tautan atau pilih berkas.', 'galat');
            kerjakan(btn, function () { return T('materi.unggahDok', { episode_id: e.episode_id, nama: f.nama, url: f.url, file: berkas && berkas.data, nama_file: berkas && berkas.nama }, { batasMs: 120000 }); }, 'Dokumen ditambahkan').then(function () { mm.tutup(); ctx.muatUlang(); });
          } }] });
        $('#inDok', m.el).onchange = function () { var file = this.files[0]; if (file.size > 20 * 1024 * 1024) return Toast.tampil('Berkas melebihi 20 MB.', 'galat'); var r = new FileReader(); r.onload = function () { berkas = { data: r.result, nama: file.name }; $('#zDok', m.el).classList.add('ada'); $('#zDok b', m.el).textContent = file.name; var n = $('input[name=nama]', m.el); if (!n.value) n.value = file.name; }; r.readAsDataURL(file); };
        $$('[data-hapus]', m.el).forEach(function (x) { x.onclick = function () { kerjakan(x, function () { return T('adm.hapus', { tabel: 'Dokumen', id: x.dataset.hapus }); }, 'Dokumen dihapus').then(function () { m.tutup(); ctx.muatUlang(); }); }; });
      });
    });
  } });

/* ---------- Bank Soal & Test (+ penilaian) ---------- */
Router.daftar('penilaian', { judul: 'Penilaian', peran: AD, render: function () { location.replace('#/soal?tab=penilaian'); } });
Router.daftar('soal', { judul: 'Bank Soal & Test', peran: AD, kerangka: 'tabel',
  muat: function () { return [['soal.list', {}], ['test.list', {}], ['materi.series', {}], ['adm.master', { tabel: 'Topik' }], ['test.penilaian', {}]]; },
  render: function (ctx) {
    var st = hSt('soal', { tab: 'soal', series: '' }); if (ctx.q.tab) st.tab = ctx.q.tab;
    return Promise.all([Q('soal.list', {}), Q('test.list', {}), Q('materi.series', {}), Q('adm.master', { tabel: 'Topik' }), Q('test.penilaian', {})]).then(function (h) {
      if (ctx.basi()) return;
      var soal = h[0], tests = h[1], series = h[2], topik = h[3], nilai = h[4];
      var opsiSeri = series.map(function (s) { return [s.series_id, s.nama]; }), namaSeri = {}; series.forEach(function (s) { namaSeri[s.series_id] = s.nama; });
      var opsiTopik = function (sid) { return topik.filter(function (t) { return !sid || t.series_id === sid; }).map(function (t) { return [t.topik_id, t.nama_topik + ' — ' + (namaSeri[t.series_id] || '')]; }); };
      pasangTabel(ctx);
      var tab = '<div class="tab-bar">' + [['soal', 'Bank Soal (' + soal.length + ')'], ['test', 'Test (' + tests.length + ')'], ['penilaian', 'Penilaian uraian (' + nilai.length + ')']].map(function (x) { return '<button class="filter ' + (st.tab === x[0] ? 'aktif' : '') + '" data-aksi="tab" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      var isi = '';
      if (st.tab === 'soal') {
        var fs = soal.filter(function (s) { return !st.series || s.series_id === st.series; });
        isi = '<div class="bar-atas"><select class="masukan" style="max-width:280px" data-ubah="fSeri"><option value="">Semua series</option>' + opsiSeri.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (st.series === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select><button class="tombol utama" data-aksi="soalBaru">' + ikon('plus', 's') + 'Soal baru</button></div>' +
          tabelHtml([{ k: 'pertanyaan', label: 'Pertanyaan', fmt: function (v) { return esc(String(v).slice(0, 90)) + (String(v).length > 90 ? '…' : ''); } }, { k: 'tipe', label: 'Tipe', fmt: function (v) { return '<span class="chip ' + ({ PG: 'biru', Isian: 'mint', Uraian: 'amber' }[v]) + '">' + v + '</span>'; } }, { k: 'nama_topik', label: 'Topik' }, { k: 'kunci', label: 'Kunci', fmt: function (v, r) { return r.tipe === 'Uraian' ? '<span class="muted">rubrik</span>' : esc(v); } }, { k: 'bobot', label: 'Bobot', kelas: 'kanan' }],
            fs, { id: 'soal', ph: 'Cari soal…', ekspor: 'Bank Soal', aksi: function (r) { return '<button class="tombol kecil ikon-saja" data-aksi="soalUbah" data-id="' + esc(r.soal_id) + '" aria-label="Ubah">' + ikon('edit', 's') + '</button><button class="tombol kecil ikon-saja" data-aksi="soalHapus" data-id="' + esc(r.soal_id) + '" aria-label="Arsip">' + ikon('hapus', 's') + '</button>'; } });
      } else if (st.tab === 'test') {
        isi = '<div class="bar-atas"><button class="tombol utama" data-aksi="testBaru">' + ikon('plus', 's') + 'Test baru</button></div>' +
          tabelHtml([{ k: 'judul', label: 'Judul', fmt: function (v) { return '<b>' + esc(v) + '</b>'; } }, { k: 'nama_series', label: 'Series' }, { k: 'jumlah_soal', label: 'Soal', kelas: 'kanan' }, { k: 'kkm', label: 'KKM', kelas: 'kanan' }, { k: 'durasi_menit', label: 'Menit', kelas: 'kanan' }, { k: 'dikerjakan', label: 'Dikerjakan', kelas: 'kanan' }, { k: 'rata', label: 'Rata-rata', kelas: 'kanan', fmt: function (v) { return angka(v); } }, { k: 'status', label: 'Status', fmt: function (v) { return '<span class="chip ' + (v === 'Aktif' ? 'mint' : 'abu') + '">' + esc(v) + '</span>'; } }],
            tests, { id: 'test', ph: 'Cari test…', ekspor: 'Daftar Test', aksi: function (r) { return '<button class="tombol kecil" data-aksi="testUbah" data-id="' + esc(r.test_id) + '">' + ikon('edit', 's') + 'Ubah</button>'; } });
      } else {
        isi = nilai.length ? '<div class="daftar">' + nilai.map(function (n) { return '<div class="baris-item" style="flex-wrap:wrap"><span class="avatar">' + esc(inisial(n.nama_murid)) + '</span><div class="isi"><b>' + esc(n.nama_murid) + ' — ' + esc(n.judul) + '</b><span class="kecil muted">dikirim ' + tglIndo(n.waktu, 'jam') + ' · skor objektif ' + angka(n.skor_objektif) + (n.ada_foto ? ' · ada foto coretan' : '') + '</span></div>' + (n.terlambat ? '<span class="chip pink">' + n.umur_hari + ' hari</span>' : '<span class="chip amber">' + n.umur_hari + ' hari</span>') + '<button class="tombol kecil utama" data-aksi="nilai" data-id="' + esc(n.hasil_id) + '">Nilai</button></div>'; }).join('') + '</div>' : '<div class="kartu">' + kosong('Tidak ada uraian menunggu', 'Semua jawaban uraian sudah dinilai.', 'oklingkar') + '</div>';
      }
      ctx.el.innerHTML = judulHal('Penilaian otomatis di server', 'Bank Soal & Test') + tab + isi;
      ctx.aksi('tab', function (b) { st.tab = b.dataset.t; history.replaceState(null, '', '#/soal?tab=' + st.tab); Router.tampilkan({ diam: true }); });
      ctx.aksi('fSeri', function (el) { st.series = el.value; Router.tampilkan({ diam: true }); });
      var formSoal = function (s) {
        s = s || { tipe: 'PG', bobot: 1 };
        var m = modalForm({ judul: s.soal_id ? 'Ubah soal' : 'Soal baru', lebar: true, data: Object.assign({}, s, { opsi_teks: (s.opsi || []).join('\n') }),
          fields: [{ k: 'topik_id', label: 'Topik', tipe: 'select', wajib: 1, opsi: opsiTopik(st.series), bantuan: topik.length ? '' : 'Buat topik dulu di halaman series.' }, { k: 'tipe', label: 'Tipe', tipe: 'select', kosong: false, opsi: [['PG', 'Pilihan ganda'], ['Isian', 'Isian singkat'], ['Uraian', 'Uraian (dinilai guru)']], attr: 'data-tipe' },
            { k: 'pertanyaan', label: 'Pertanyaan', tipe: 'textarea', wajib: 1, lebar: 1 }, { k: 'opsi_teks', label: 'Pilihan jawaban (satu per baris: A, B, C, …)', tipe: 'textarea', lebar: 1, baris: 4 },
            { k: 'kunci', label: 'Kunci', bantuan: 'PG: huruf (A/B/…). Isian: jawaban benar, pisahkan alternatif dengan | . Uraian: rubrik untuk guru.' }, { k: 'bobot', label: 'Bobot', tipe: 'number' }, { k: 'pembahasan', label: 'Pembahasan (tampil setelah submit)', tipe: 'textarea', lebar: 1, baris: 3 }],
          simpan: function (d) { d.opsi = String(d.opsi_teks || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); delete d.opsi_teks; if (s.soal_id) d.soal_id = s.soal_id; return T('soal.simpan', d); }, setelah: ctx.muatUlang });
        var sel = $('[data-tipe]', m.el), atur = function () { $('[data-f="opsi_teks"]', m.el).hidden = sel.value !== 'PG'; }; sel.onchange = atur; atur();
      };
      ctx.aksi('soalBaru', function () { formSoal(); });
      ctx.aksi('soalUbah', function (b) { formSoal(soal.filter(function (x) { return x.soal_id === b.dataset.id; })[0]); });
      ctx.aksi('soalHapus', function (b) { konfirmasi('Arsipkan soal', 'Soal diarsipkan dan tidak bisa dipilih untuk test baru. Test lama tetap utuh.', 'Arsipkan', 'bahaya').then(function (y) { if (y) kerjakan(null, function () { return T('soal.hapus', { soal_id: b.dataset.id }); }, 'Soal diarsipkan').then(ctx.muatUlang); }); });
      var formTest = function (t) {
        var dipilih = (t && t.soal_ids) || [];
        var daftarSoal = function (sid) { var tp = {}; topik.forEach(function (x) { if (x.series_id === sid) tp[x.topik_id] = 1; }); return soal.filter(function (s) { return tp[s.topik_id]; }); };
        var m = modalForm({ judul: t ? 'Ubah test' : 'Test baru', lebar: true, data: t || { status: 'Aktif', durasi_menit: 30, kkm: (Sesi.boot.setting || {}).kkm_default, max_percobaan: (Sesi.boot.setting || {}).max_percobaan_test },
          fields: [{ k: 'judul', label: 'Judul test', wajib: 1, lebar: 1 }, { k: 'series_id', label: 'Series', tipe: 'select', wajib: 1, opsi: opsiSeri, attr: 'data-sr' }, { k: 'status', label: 'Status', tipe: 'select', kosong: false, opsi: ['Aktif', 'Draf', 'Arsip'] },
            { k: 'kkm', label: 'KKM', tipe: 'number' }, { k: 'durasi_menit', label: 'Durasi (menit)', tipe: 'number' }, { k: 'max_percobaan', label: 'Maks. percobaan', tipe: 'number' }, { k: 'tenggat', label: 'Tenggat (opsional)', tipe: 'date' },
            { k: 'pilih', label: 'Soal (urut sesuai centang)', tipe: 'html', lebar: 1, html: '<div id="pilihSoal" class="daftar" style="max-height:300px;overflow:auto;gap:6px"></div>' }],
          simpan: function (d) { d.soal_ids = urut; if (t) d.test_id = t.test_id; return T('test.simpan', d); }, setelah: ctx.muatUlang });
        var urut = dipilih.slice(), sr = $('[data-sr]', m.el);
        var gambar = function () { var l = daftarSoal(sr.value); $('#pilihSoal', m.el).innerHTML = l.length ? l.map(function (s) { var i = urut.indexOf(s.soal_id); return '<label class="centang" style="align-items:flex-start"><input type="checkbox" value="' + esc(s.soal_id) + '"' + (i > -1 ? ' checked' : '') + '><span><span class="chip">' + (i > -1 ? '#' + (i + 1) + ' ' : '') + s.tipe + '</span> ' + esc(String(s.pertanyaan).slice(0, 110)) + ' <span class="kecil muted">(' + esc(s.nama_topik) + ')</span></span></label>'; }).join('') : '<p class="muted kecil">Pilih series dulu / belum ada soal untuk topik series ini.</p>';
          $$('#pilihSoal input', m.el).forEach(function (c) { c.onchange = function () { if (c.checked) urut.push(c.value); else urut = urut.filter(function (x) { return x !== c.value; }); gambar(); }; }); };
        sr.onchange = function () { urut = []; gambar(); }; gambar();
      };
      ctx.aksi('testBaru', function () { formTest(null); });
      ctx.aksi('testUbah', function (b) { kerjakan(b, function () { return Q('test.detailAdmin', { test_id: b.dataset.id }, { paksa: true }); }).then(formTest); });
      ctx.aksi('nilai', function (b) {
        var n = nilai.filter(function (x) { return x.hasil_id === b.dataset.id; })[0], ur = n.soal.filter(function (s) { return s.tipe === 'Uraian'; });
        var m = Modal.buka({ judul: 'Nilai — ' + n.nama_murid, lebar: true, isi: '<p class="muted">' + esc(n.judul) + ' · skor objektif ' + angka(n.skor_objektif) + '</p>' + (n.ada_foto ? '<button class="tombol kecil" data-foto>' + ikon('kamera', 's') + 'Lihat foto coretan</button>' : '') +
          ur.map(function (s) { return '<div class="kartu datar" style="display:grid;gap:8px"><b class="isi-teks">' + s.no + '. ' + esc(s.pertanyaan) + '</b>' + (s.rubrik ? '<div class="kecil"><b>Rubrik:</b> <span class="isi-teks">' + esc(s.rubrik) + '</span></div>' : '') + '<div class="pesan-pratinjau">' + esc(s.jawaban || '(tidak dijawab)') + '</div><div class="isian" style="max-width:220px"><label>Nilai (0–' + s.bobot + ')</label><input type="number" min="0" max="' + s.bobot + '" step="0.5" data-nilai="' + esc(s.soal_id) + '"></div></div>'; }).join('') +
          formHtml([{ k: 'catatan', label: 'Catatan untuk murid & orang tua (masuk ke email hasil)', tipe: 'textarea', baris: 3, lebar: 1 }], {}, ''),
          tombol: [{ label: 'Batal' }, { label: 'Simpan nilai & kirim hasil', kelas: 'utama', klik: function (mm, btn) {
            var nl = {}, kurang = false; $$('[data-nilai]', mm.el).forEach(function (i) { if (i.value === '') kurang = true; nl[i.dataset.nilai] = Number(i.value); });
            if (kurang) return Toast.tampil('Isi nilai semua soal uraian.', 'galat');
            kerjakan(btn, function () { return T('test.nilai', { hasil_id: n.hasil_id, nilai: nl, catatan: bacaForm(mm.body).catatan }); }, 'Nilai disimpan, hasil dikirim ke murid & orang tua').then(function () { mm.tutup(); ctx.muatUlang(); });
          } }] });
        var bf = $('[data-foto]', m.el); if (bf) bf.onclick = function () { lihatBerkas(bf, { jenis: 'coretan', file_id: n.foto_id }); };
      });
    });
  } });
/* Pratinjau berkas privat (bukti / coretan) — dirender di body, di luar modal bertingkat. */
function lihatBerkas(tombol, p) {
  kerjakan(tombol, function () { return Q('file.lihat', p, { ttl: 600000 }); }).then(function (f) {
    var w = document.createElement('div'); w.className = 'pratinjau-bukti';
    w.innerHTML = (/^image\//.test(f.tipe) ? '<img src="' + f.data + '" alt="Berkas">' : '<iframe src="' + f.data + '" title="Berkas"></iframe>') + '<button class="tombol tutup ikon-saja" aria-label="Tutup">' + ikon('x') + '</button>';
    w.onclick = function (e) { if (e.target === w || e.target.closest('.tutup')) w.remove(); };
    document.body.appendChild(w);
  });
}

/* ---------- Data Murid & Analisa ---------- */
var F_USER = [{ k: 'nama', label: 'Nama lengkap', wajib: 1, lebar: 1 }, { k: 'role', label: 'Peran', tipe: 'select', wajib: 1, kosong: false, opsi: [['Murid', 'Murid'], ['Ortu', 'Orang Tua'], ['Admin', 'Admin/Guru']] }, { k: 'jenjang', label: 'Jenjang (murid)', tipe: 'select', opsi: ['SD', 'SMP', 'SMA'] },
  { k: 'username', label: 'Username', ph: 'tanpa spasi' }, { k: 'email', label: 'Email', tipe: 'email' }, { k: 'no_hp', label: 'No. HP / WhatsApp', tipe: 'tel', ph: '08…' }, { k: 'sandi', label: 'Sandi awal (kosongkan = dibuat acak)', tipe: 'text', bantuan: 'Minimal 8 karakter' }, { k: 'catatan', label: 'Catatan', tipe: 'textarea', baris: 2, lebar: 1 }];
Router.daftar('murid', { judul: 'Data Murid & Analisa', peran: AD, kerangka: 'tabel',
  muat: function () { return [['analisa.murid', {}], ['user.list', {}]]; },
  render: function (ctx) {
    var st = hSt('murid', { tab: 'Murid' });
    return Promise.all([Q('analisa.murid', {}), Q('user.list', {})]).then(function (h) {
      if (ctx.basi()) return;
      var an = h[0], users = h[1]; pasangTabel(ctx);
      var tab = '<div class="tab-bar">' + [['Murid', 'Murid (' + an.length + ')'], ['Ortu', 'Orang Tua (' + users.filter(function (u) { return u.role === 'Ortu'; }).length + ')'], ['Admin', 'Admin/Guru'], ['Nonaktif', 'Nonaktif']].map(function (x) { return '<button class="filter ' + (st.tab === x[0] ? 'aktif' : '') + '" data-aksi="tab" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      var aksiUser = function (r) { return '<button class="tombol kecil ikon-saja" data-aksi="ubah" data-id="' + esc(r.user_id) + '" aria-label="Ubah">' + ikon('edit', 's') + '</button><button class="tombol kecil ikon-saja" data-aksi="sandi" data-id="' + esc(r.user_id) + '" aria-label="Reset sandi">' + ikon('gembok', 's') + '</button><button class="tombol kecil ikon-saja" data-aksi="status" data-id="' + esc(r.user_id) + '" aria-label="Aktif/nonaktif">' + ikon(r.status === 'Aktif' ? 'x' : 'segar', 's') + '</button>'; };
      var isi;
      if (st.tab === 'Murid') isi = tabelHtml([{ k: 'nama', label: 'Nama', fmt: function (v, r) { return '<a href="#/murid-detail/' + encodeURIComponent(r.user_id) + '"><b>' + esc(v) + '</b></a>' + (r.ditandai ? ' <span class="chip pink">⚑ tunggakan</span>' : ''); } }, { k: 'jenjang', label: 'Jenjang' }, { k: 'paket', label: 'Paket', fmt: function (v, r) { return esc(v || '–') + (r.sisa_sesi != null ? ' <span class="chip mint">' + r.sisa_sesi + ' sesi</span>' : ''); } },
        { k: 'rata', label: 'Rata-rata', kelas: 'kanan', fmt: function (v) { return v == null ? '–' : '<b>' + angka(v) + '</b>'; } }, { k: 'skor_terakhir', label: 'Terakhir', kelas: 'kanan', fmt: function (v) { return angka(v); } }, { k: 'topik_lemah', label: 'Topik lemah', fmt: function (v) { return v.length ? v.slice(0, 2).map(function (t) { return '<span class="chip pink">' + esc(t) + '</span>'; }).join(' ') + (v.length > 2 ? ' +' + (v.length - 2) : '') : '<span class="muted">–</span>'; }, ekspor: function (v) { return v.join(', '); } },
        { k: 'hadir_persen', label: 'Hadir', kelas: 'kanan', fmt: function (v) { return v == null ? '–' : v + '%'; } }, { k: 'tunggakan', label: 'Tunggakan', kelas: 'kanan', fmt: function (v, r) { return v ? '<span style="color:#B42318;font-weight:700">' + rupiah(v) + '</span><div class="kecil muted">' + r.telat_hari + ' hari</div>' : '–'; } }],
        an, { id: 'murid', ph: 'Cari murid…', ekspor: 'Analisa Murid', aksi: aksiUser });
      else {
        var f = users.filter(function (u) { return st.tab === 'Nonaktif' ? u.status !== 'Aktif' : u.role === st.tab && u.status === 'Aktif'; });
        isi = tabelHtml([{ k: 'nama', label: 'Nama', fmt: function (v) { return '<b>' + esc(v) + '</b>'; } }, { k: 'role', label: 'Peran' }, { k: 'email', label: 'Email' }, { k: 'no_hp', label: 'No. HP' }, { k: 'username', label: 'Username' },
          { k: 'anak', label: 'Anak', fmt: function (v) { return (v || []).map(function (a) { return '<span class="chip biru">' + esc(a.nama) + '</span>'; }).join(' ') || '–'; }, ekspor: function (v) { return (v || []).map(function (a) { return a.nama; }).join(', '); } }, { k: 'login_terakhir', label: 'Login terakhir', fmt: function (v) { return v ? tglIndo(v, 'jam') : '–'; } }],
          f, { id: 'user_' + st.tab, ph: 'Cari…', ekspor: 'Akun ' + st.tab, aksi: aksiUser });
      }
      ctx.el.innerHTML = judulHal('Akun, relasi orang tua–murid & analisa', 'Data Murid & Analisa', '<button class="tombol utama" data-aksi="baru">' + ikon('plus', 's') + 'Akun baru</button>') + tab + isi;
      var cari = function (id) { return users.filter(function (u) { return u.user_id === id; })[0]; };
      ctx.aksi('tab', function (b) { st.tab = b.dataset.t; Router.tampilkan({ diam: true }); });
      ctx.aksi('baru', function () { var nama = ''; modalForm({ judul: 'Akun baru', fields: F_USER, data: { role: st.tab === 'Ortu' || st.tab === 'Admin' ? st.tab : 'Murid' }, simpan: function (d) { nama = d.nama; return T('user.simpan', d); }, sukses: 'Akun dibuat', setelah: function (r) { if (r.sandi_awal) tampilSandi('Akun dibuat', nama, r.sandi_awal); ctx.muatUlang(); } }); });
      ctx.aksi('ubah', function (b) { var u = cari(b.dataset.id); modalForm({ judul: 'Ubah akun', fields: F_USER.filter(function (f) { return f.k !== 'sandi'; }), data: u, simpan: function (d) { d.user_id = u.user_id; return T('user.simpan', d); }, setelah: ctx.muatUlang }); });
      ctx.aksi('sandi', function (b) { dialogReset(cari(b.dataset.id)); });
      ctx.aksi('status', function (b) { var u = cari(b.dataset.id), aktif = u.status === 'Aktif'; konfirmasi(aktif ? 'Nonaktifkan akun' : 'Aktifkan akun', (aktif ? 'Nonaktifkan' : 'Aktifkan') + ' akun <b>' + esc(u.nama) + '</b>?', aktif ? 'Nonaktifkan' : 'Aktifkan', aktif ? 'bahaya' : 'utama').then(function (y) { if (y) kerjakan(null, function () { return T('user.status', { user_id: u.user_id, status: aktif ? 'Nonaktif' : 'Aktif' }); }, 'Status diubah').then(ctx.muatUlang); }); });
    });
  } });

Router.daftar('murid-detail', { judul: 'Detail Murid', peran: AD,
  muat: function (q, arg) { return arg ? [['progres.murid', { murid_id: arg }], ['user.list', {}], ['langganan.list', { murid_id: arg }], ['adm.master', { tabel: 'Paket_Layanan' }]] : []; },
  render: function (ctx) {
    var mid = ctx.arg;
    return Promise.all([Q('progres.murid', { murid_id: mid }), Q('user.list', {}), Q('langganan.list', { murid_id: mid }), Q('adm.master', { tabel: 'Paket_Layanan' })]).then(function (h) {
      if (ctx.basi()) return;
      var d = h[0], users = h[1], lg = h[2], paket = h[3], m = users.filter(function (u) { return u.user_id === mid; })[0] || d.murid;
      var aktif = lg.filter(function (l) { return l.status === 'Aktif'; })[0], saldo = aktif ? aktif.saldo : [];
      ctx.el.innerHTML = '<div class="bar-atas"><a class="tombol kecil ikon-saja" href="#/murid" aria-label="Kembali">' + ikon('kembali') + '</a><span class="avatar">' + esc(inisial(m.nama)) + '</span><div style="flex:1;min-width:0"><h1 style="font-size:22px">' + esc(m.nama) + '</h1><div class="kecil muted">' + esc([m.jenjang, m.username && '@' + m.username, m.email].filter(Boolean).join(' · ')) + '</div></div><button class="tombol kecil" data-aksi="sesi">' + ikon('pensilkertas', 's') + 'Catatan sesi</button><button class="tombol kecil" data-aksi="anonim">Hapus data pribadi</button></div>' +
        '<div class="dua-kolom" style="margin-bottom:18px"><div class="kartu"><div class="kartu-h"><h3>Orang tua terhubung</h3><button class="tombol kecil" data-aksi="relasi">' + ikon('plus', 's') + 'Hubungkan</button></div>' + ((m.ortu || []).length ? '<div class="daftar">' + m.ortu.map(function (o) { return '<div class="baris-item" style="padding:10px"><div class="isi"><b>' + esc(o.nama) + '</b><span class="kecil muted">' + esc(o.hubungan) + ' · ' + (o.penerima_tagihan === 'N' ? 'tidak menerima tagihan' : 'penerima tagihan') + '</span></div><button class="tombol kecil ikon-saja" data-aksi="putus" data-id="' + esc(o.relasi_id) + '" aria-label="Putuskan">' + ikon('x', 's') + '</button></div>'; }).join('') + '</div>' : '<p class="muted kecil">Belum ada orang tua terhubung — notifikasi tagihan tidak akan terkirim.</p>') + '</div>' +
        '<div class="kartu"><div class="kartu-h"><h3>Langganan & saldo</h3><button class="tombol kecil" data-aksi="langganan">' + (aktif ? 'Ganti paket' : 'Atur paket') + '</button></div>' + (aktif ? '<p><b>' + esc(aktif.nama_paket) + '</b> <span class="chip">' + esc(aktif.model) + '</span><br><span class="kecil muted">sejak ' + tglIndo(aktif.mulai) + '</span></p>' : '<p class="muted kecil">Belum berlangganan paket.</p>') +
        (saldo.length ? '<div class="daftar" style="margin-top:10px">' + saldo.map(function (s) { return '<div class="baris-item" style="padding:10px;flex-wrap:wrap"><div class="isi"><b>' + s.sisa + '/' + s.kuota + ' sesi</b><span class="kecil muted">' + esc(s.status) + (s.berlaku_sampai ? ' · s.d. ' + tglIndo(s.berlaku_sampai) : '') + (s.tenggang_sampai ? ' · tenggang ' + tglIndo(s.tenggang_sampai) : '') + '</span></div>' + (s.status === 'Menunggu Lunas' ? '<button class="tombol kecil" data-aksi="aktifSaldo" data-id="' + esc(s.saldo_id) + '">Aktifkan</button>' : '') + (s.status === 'Aktif' || s.status === 'Hangus' ? '<button class="tombol kecil" data-aksi="tenggang" data-id="' + esc(s.saldo_id) + '">Masa tenggang</button>' : '') + '</div>'; }).join('') + '</div>' : '') + '</div></div>' +
        htmlPerkembangan(d) + '<div class="bagian"><div class="kartu-h"><h2>Catatan sesi privat</h2></div>' + (d.sesi.length ? '<div class="daftar">' + d.sesi.map(function (s) { return '<div class="kartu datar"><div class="kecil muted tebal">' + tglIndo(s.tanggal) + '</div><b>' + esc(s.topik_dibahas) + '</b>' + [['PR', s.pr], ['Kendala', s.kendala], ['Rencana', s.rencana_berikutnya]].filter(function (x) { return x[1]; }).map(function (x) { return '<div class="kecil"><b>' + x[0] + ':</b> ' + esc(x[1]) + '</div>'; }).join('') + '</div>'; }).join('') + '</div>' : '<p class="muted">Belum ada catatan sesi.</p>') + '</div>';
      ctx.aksi('relasi', function () { modalForm({ judul: 'Hubungkan orang tua', fields: [{ k: 'ortu_id', label: 'Akun orang tua', tipe: 'select', wajib: 1, opsi: users.filter(function (u) { return u.role === 'Ortu' && u.status === 'Aktif'; }).map(function (u) { return [u.user_id, u.nama + (u.no_hp ? ' · ' + u.no_hp : '')]; }) }, { k: 'hubungan', label: 'Hubungan', tipe: 'select', kosong: false, opsi: ['Ibu', 'Ayah', 'Wali', 'Orang Tua'] }, { k: 'penerima_tagihan', label: 'Penerima tagihan', tipe: 'select', kosong: false, opsi: [['Y', 'Ya'], ['N', 'Tidak']] }], simpan: function (x) { x.murid_id = mid; return T('relasi.simpan', x); }, setelah: ctx.muatUlang }); });
      ctx.aksi('putus', function (b) { konfirmasi('Putuskan relasi', 'Orang tua tidak lagi dapat melihat data murid ini.', 'Putuskan', 'bahaya').then(function (y) { if (y) kerjakan(null, function () { return T('relasi.hapus', { relasi_id: b.dataset.id }); }, 'Relasi diputus').then(ctx.muatUlang); }); });
      ctx.aksi('langganan', function () { modalForm({ judul: 'Atur paket langganan', atas: '<p class="kecil muted">Satu murid satu langganan aktif. Pergantian di tengah periode tidak prorata — buat tagihan koreksi bila perlu.</p>', fields: [{ k: 'paket_id', label: 'Paket', tipe: 'select', wajib: 1, opsi: paket.filter(function (p) { return p.aktif !== 'N'; }).map(function (p) { return [p.paket_id, p.nama + ' — ' + p.model + ' ' + rupiah(p.harga || p.tarif_per_sesi)]; }) }, { k: 'mulai', label: 'Mulai', tipe: 'date', def: tglIso() }], simpan: function (x) { x.murid_id = mid; return T('langganan.simpan', x); }, setelah: ctx.muatUlang }); });
      ctx.aksi('aktifSaldo', function (b) { modalForm({ judul: 'Aktifkan saldo sebelum lunas', fields: [{ k: 'alasan', label: 'Alasan (tercatat di audit)', tipe: 'textarea', wajib: 1, lebar: 1 }], simpan: function (x) { return T('saldo.aktifkan', { saldo_id: b.dataset.id, alasan: x.alasan }); }, setelah: ctx.muatUlang }); });
      ctx.aksi('tenggang', function (b) { konfirmasi('Masa tenggang', 'Beri masa tenggang ' + ((Sesi.boot.setting || {}).paket_tenggang_hari || 14) + ' hari setelah masa berlaku?', 'Beri tenggang').then(function (y) { if (y) kerjakan(null, function () { return T('saldo.tenggang', { saldo_id: b.dataset.id }); }, 'Masa tenggang aktif').then(ctx.muatUlang); }); });
      ctx.aksi('sesi', function () { modalSesi(mid, null, ctx.muatUlang); });
      ctx.aksi('anonim', function () { konfirmasi('Hapus data pribadi', 'Nama, email, dan nomor HP <b>' + esc(m.nama) + '</b> akan dianonimkan dan akun dinonaktifkan. Riwayat nilai & tagihan tetap untuk audit. Tindakan ini tidak dapat dibatalkan.', 'Anonimkan', 'bahaya').then(function (y) { if (y) kerjakan(null, function () { return T('user.anonim', { user_id: mid }); }, 'Data dianonimkan').then(function () { location.hash = '#/murid'; }); }); });
    });
  } });
function modalSesi(mid, jadwal, setelah) {
  modalForm({ judul: 'Catatan sesi privat', lebar: true, data: { tanggal: jadwal ? String(jadwal.tanggal_jam).slice(0, 10) : tglIso() },
    fields: [{ k: 'tanggal', label: 'Tanggal', tipe: 'date', wajib: 1 }, { k: 'topik_dibahas', label: 'Topik dibahas', wajib: 1 }, { k: 'pr', label: 'PR', tipe: 'textarea', baris: 2 }, { k: 'kendala', label: 'Kendala (hanya guru & ortu)', tipe: 'textarea', baris: 2 }, { k: 'rencana_berikutnya', label: 'Rencana sesi berikutnya', tipe: 'textarea', baris: 2 }, { k: 'ringkasan_murid', label: 'Ringkasan untuk murid (opsional)', tipe: 'textarea', baris: 2 }],
    simpan: function (x) { x.murid_id = mid; if (jadwal) x.jadwal_id = jadwal.jadwal_id; return T('sesi.simpan', x); }, sukses: 'Catatan sesi disimpan', setelah: setelah });
}

/* ---------- Jadwal Privat ---------- */
Router.daftar('jadwal-admin', { judul: 'Jadwal Privat', peran: AD, kerangka: 'tabel',
  muat: function () { return [['jadwal.list', {}], ['user.list', { role: 'Murid' }]]; },
  render: function (ctx) {
    var st = hSt('jadwal', { f: 'mendatang' });
    return Promise.all([Q('jadwal.list', {}), Q('user.list', { role: 'Murid' })]).then(function (h) {
      if (ctx.basi()) return;
      var list = h[0], murid = h[1], hari = tglIso(), skr = hari + ' ' + new Date().toTimeString().slice(0, 5);
      pasangTabel(ctx);
      var perluAbsen = list.filter(function (j) { return j.status === 'Terjadwal' && j.tanggal_jam < skr; });
      var f = { hari: list.filter(function (j) { return j.tanggal_jam.slice(0, 10) === hari; }), mendatang: list.filter(function (j) { return j.tanggal_jam >= hari; }), absen: perluAbsen, semua: list.slice().reverse() }[st.f];
      ctx.el.innerHTML = judulHal('Sesi, absensi & kebijakan K-01', 'Jadwal Privat', '<button class="tombol utama" data-aksi="baru">' + ikon('plus', 's') + 'Jadwal baru</button>') +
        '<div class="tab-bar">' + [['hari', 'Hari ini'], ['mendatang', 'Mendatang'], ['absen', 'Perlu absensi (' + perluAbsen.length + ')'], ['semua', 'Semua']].map(function (x) { return '<button class="filter ' + (st.f === x[0] ? 'aktif' : '') + '" data-aksi="f" data-f="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        tabelHtml([{ k: 'tanggal_jam', label: 'Waktu', fmt: function (v) { return '<b>' + tglIndo(v, 'hari') + '</b>'; } }, { k: 'nama_murid', label: 'Murid' }, { k: 'mapel', label: 'Mapel' }, { k: 'durasi', label: 'Menit', kelas: 'kanan' }, { k: 'status', label: 'Status', fmt: function (v, r) { return chipJadwal(v) + (r.dihitung === 'Y' ? ' <span class="chip">dihitung</span>' : '') + (r.jumlah_reschedule > 0 ? ' <span class="kecil muted">resch ' + r.jumlah_reschedule + '×</span>' : ''); } }, { k: 'catatan', label: 'Catatan', fmt: function (v) { return '<span class="kecil">' + esc(String(v || '').slice(0, 60)) + '</span>'; } }],
          f, { id: 'jadwal', ph: 'Cari murid/mapel…', ekspor: 'Jadwal', aksi: function (r) { return '<button class="tombol kecil" data-aksi="status" data-id="' + esc(r.jadwal_id) + '">Status</button><button class="tombol kecil ikon-saja" data-aksi="catat" data-id="' + esc(r.jadwal_id) + '" aria-label="Catatan sesi">' + ikon(r.ada_catatan ? 'centang' : 'pensilkertas', 's') + '</button><button class="tombol kecil ikon-saja" data-aksi="ubah" data-id="' + esc(r.jadwal_id) + '" aria-label="Ubah">' + ikon('edit', 's') + '</button>'; } });
      var cari = function (id) { return list.filter(function (j) { return j.jadwal_id === id; })[0]; };
      var F_J = [{ k: 'murid_id', label: 'Murid', tipe: 'select', wajib: 1, opsi: opsiMurid(murid) }, { k: 'mapel', label: 'Mapel / topik', wajib: 1 }, { k: 'tanggal_jam', label: 'Tanggal & jam', tipe: 'datetime', wajib: 1 }, { k: 'durasi', label: 'Durasi (menit)', tipe: 'number', def: 90 }, { k: 'link_kelas', label: 'Link kelas online (opsional)', lebar: 1 }];
      ctx.aksi('f', function (b) { st.f = b.dataset.f; Router.tampilkan({ diam: true }); });
      ctx.aksi('baru', function () {
        var kirim = function (d, setuju) { if (setuju) d.setujui_tunggakan = true; return T('jadwal.simpan', d).catch(function (e) { if (e.code === 'KONFIRMASI') return konfirmasi('Persetujuan admin (K-04)', esc(e.message), 'Setujui & jadwalkan').then(function (y) { if (!y) throw new ApiError('BATAL', 'Dibatalkan.'); return kirim(d, true); }); throw e; }); };
        modalForm({ judul: 'Jadwal baru', fields: F_J.concat([{ k: 'ulang_kali', label: 'Ulangi berapa kali', tipe: 'number', def: 1, bantuan: '1 = sesi tunggal. Mis. 8 untuk 8 minggu.' }, { k: 'ulang_hari', label: 'Jarak ulang (hari)', tipe: 'number', def: 7 }, { k: 'catatan', label: 'Catatan', lebar: 1 }]), simpan: function (d) { return kirim(d, false); }, sukses: 'Jadwal dibuat', setelah: ctx.muatUlang });
      });
      ctx.aksi('ubah', function (b) { var j = cari(b.dataset.id); modalForm({ judul: 'Ubah jadwal', fields: F_J.concat([{ k: 'catatan', label: 'Catatan', lebar: 1 }]), data: j, simpan: function (d) { d.jadwal_id = j.jadwal_id; return T('jadwal.simpan', d); }, setelah: ctx.muatUlang }); });
      ctx.aksi('catat', function (b) { var j = cari(b.dataset.id); modalSesi(j.murid_id, j, ctx.muatUlang); });
      ctx.aksi('status', function (b) {
        var j = cari(b.dataset.id), batas = (Sesi.boot.setting || {}).izin_batas_jam || 3;
        var m = modalForm({ judul: 'Status sesi — ' + j.nama_murid, atas: '<div class="kartu datar biru kecil"><b>Aturan K-01:</b> Hadir & Tidak hadir dihitung. Izin ≥ ' + batas + ' jam, Batal oleh guru, dan Reschedule (maks. ' + ((Sesi.boot.setting || {}).reschedule_maks || 2) + '×) tidak dihitung. Izin < ' + batas + ' jam dihitung kecuali dikecualikan dengan alasan.</div>', data: j,
          fields: [{ k: 'status', label: 'Status', tipe: 'select', kosong: false, opsi: [['Hadir', 'Hadir'], ['TidakHadir', 'Tidak hadir tanpa kabar'], ['Izin', 'Izin'], ['Batal', 'Dibatalkan guru'], ['Reschedule', 'Reschedule (pindah jadwal)'], ['Terjadwal', 'Kembalikan ke Terjadwal']], attr: 'data-st' },
            { k: 'tanggal_baru', label: 'Tanggal & jam pengganti', tipe: 'datetime' }, { k: 'izin_tepat', label: 'Izin disampaikan ≥ ' + batas + ' jam sebelumnya (bila izin dicatat admin)', tipe: 'checkbox', lebar: 1 }, { k: 'kecualikan', label: 'Kecualikan (tidak dihitung) — wajib alasan', tipe: 'checkbox', lebar: 1 }, { k: 'alasan_pengecualian', label: 'Alasan pengecualian', lebar: 1 }],
          simpan: function (d) { d.jadwal_id = j.jadwal_id; return T('jadwal.status', d); }, setelah: function (r) { if (r && r.saldo && r.saldo.sisa != null) Toast.tampil('Sisa saldo paket: ' + r.saldo.sisa + ' sesi'); ctx.muatUlang(); } });
        var s = $('[data-st]', m.el), atur = function () { $('[data-f="tanggal_baru"]', m.el).hidden = s.value !== 'Reschedule'; ['izin_tepat', 'kecualikan', 'alasan_pengecualian'].forEach(function (k) { var x = $('[name=' + k + ']', m.el).closest('.isian'); x.hidden = s.value !== 'Izin'; }); }; s.onchange = atur; atur();
      });
    });
  } });
