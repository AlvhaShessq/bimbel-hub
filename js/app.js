/* ==========================================================
 * app.js — Kerangka (sidebar / bottom nav / panel kanan), menu per peran,
 * boot 1 panggilan, login 1 panggilan, F5 tanpa menunggu, prefetch niat,
 * polling adaptif, halaman publik verifikasi kwitansi, akun, PWA.
 * ========================================================== */
var MENU = {
  Admin: [
    { id: 'dashboard', label: 'Dashboard', ik: 'rumah', bawah: 1 },
    { grup: 'Belajar' },
    { id: 'materi', label: 'Video & Materi', ik: 'video' },
    { id: 'soal', label: 'Bank Soal & Test', ik: 'tes', badge: 'uraian' },
    { id: 'murid', label: 'Data Murid & Analisa', pendek: 'Murid', ik: 'pengguna', bawah: 1 },
    { id: 'jadwal-admin', label: 'Jadwal Privat', ik: 'kalender' },
    { grup: 'Keuangan' },
    { id: 'tagihan-admin', label: 'Tagihan', ik: 'struk', bawah: 1 },
    { id: 'verifikasi', label: 'Verifikasi Bayar', pendek: 'Verifikasi', ik: 'perisai', badge: 'verifikasi', bawah: 1 },
    { id: 'tunggakan', label: 'Tunggakan & Reminder', ik: 'peringatan' },
    { id: 'potongan', label: 'Potongan & Paket', ik: 'persen' },
    { grup: 'Sistem' },
    { id: 'pengaturan', label: 'Pengaturan', ik: 'gear', badge: 'notifGagal' }
  ],
  Murid: [
    { id: 'beranda', label: 'Beranda', ik: 'rumah', bawah: 1 },
    { id: 'kelas', label: 'Kelas Saya', pendek: 'Kelas', ik: 'buku', bawah: 1 },
    { id: 'test', label: 'Test & Latihan', pendek: 'Test', ik: 'tes', bawah: 1 },
    { id: 'perkembangan', label: 'Perkembangan Saya', pendek: 'Progres', ik: 'grafik', bawah: 1 },
    { id: 'jadwal', label: 'Jadwal Les', pendek: 'Jadwal', ik: 'kalender', bawah: 1 }
  ],
  Ortu: [
    { id: 'ringkasan', label: 'Ringkasan Anak', pendek: 'Ringkasan', ik: 'rumah', bawah: 1 },
    { id: 'hasil-test', label: 'Hasil Test', pendek: 'Hasil', ik: 'tes', bawah: 1 },
    { id: 'catatan', label: 'Catatan Sesi', ik: 'pensilkertas' },
    { id: 'jadwal', label: 'Jadwal', ik: 'kalender', bawah: 1 },
    { id: 'tagihan', label: 'Tagihan Saya', pendek: 'Tagihan', ik: 'struk', badge: 'tagihan', bawah: 1 },
    { id: 'riwayat', label: 'Riwayat & Kwitansi', ik: 'struk' }
  ]
};
var MENU_AWAL = { Admin: 'dashboard', Murid: 'beranda', Ortu: 'ringkasan' };
var LABEL_PERAN = { Admin: 'Portal Admin', Murid: 'LMS Belajar', Ortu: 'Portal Orang Tua' };

var Shell = {
  pasang: function () {
    var r = $('#app'), peran = Sesi.peran();
    r.innerHTML = '<aside class="sidebar" aria-label="Menu utama"></aside><div><header class="topbar"></header><div class="utama" id="utama"><main class="konten" id="isi" tabindex="-1"></main><aside class="panel-kanan" id="panelKanan"></aside></div></div><nav class="botnav" aria-label="Menu bawah"></nav>';
    r.className = 'app';
    this.gambarMenu();
  },
  logo: function () { var s = (Sesi.boot && Sesi.boot.setting) || {}; return '<a class="logo" href="#/' + MENU_AWAL[Sesi.peran()] + '"><span class="lambang">' + ikon('topi') + '</span><span><b>' + esc(s.nama_bimbel || 'Bimbel Hub') + '</b><small>' + esc(LABEL_PERAN[Sesi.peran()] || '') + '</small></span></a>'; },
  badge: function (m) { var b = (Sesi.boot && Sesi.boot.badge) || {}, n = m.badge ? b[m.badge] : 0; return n ? '<span class="lencana' + (m.badge === 'notifGagal' ? ' merah' : '') + '">' + n + '</span>' : ''; },
  gambarMenu: function () {
    var peran = Sesi.peran(), menu = MENU[peran] || [], me = Sesi.me || {}, self = this;
    var sb = $('.sidebar'); if (!sb) return;
    sb.innerHTML = this.logo() + '<nav class="menu">' + menu.map(function (m) { return m.grup ? '<div class="grup">' + esc(m.grup) + '</div>' : '<a href="#/' + m.id + '" data-menu="' + m.id + '">' + ikon(m.ik) + '<span>' + esc(m.label) + '</span>' + self.badge(m) + '</a>'; }).join('') + '</nav>' +
      '<div class="bawah"><a class="kartu datar biru" href="#/akun" style="display:flex;gap:10px;align-items:center;text-decoration:none;padding:10px"><span class="avatar">' + esc(inisial(me.nama)) + '</span><span style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(me.nama || '') + '</b><small class="muted">Akun & sandi</small></span></a><nav class="menu"><a href="#" data-keluar>' + ikon('keluar') + '<span>Keluar</span></a></nav></div>';
    $('.topbar').innerHTML = this.logo() + '<a class="tombol kecil ikon-saja" href="#/akun" aria-label="Akun">' + ikon('user') + '</a>';
    var bawah = menu.filter(function (m) { return m.bawah; }), lain = menu.filter(function (m) { return m.id && !m.bawah; });
    $('.botnav').innerHTML = bawah.map(function (m) { return '<a href="#/' + m.id + '" data-menu="' + m.id + '">' + ikon(m.ik) + '<span>' + esc(m.pendek || m.label) + '</span>' + self.badge(m) + '</a>'; }).join('') +
      (lain.length ? '<button type="button" data-lainnya>' + ikon('lainnya') + '<span>Lainnya</span>' + (lain.some(function (m) { return self.badge(m); }) ? '<span class="lencana" style="min-width:12px;height:12px;padding:0"></span>' : '') + '</button>' : '');
    $$('[data-keluar]').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); App.keluar(); }; });
    var bl = $('[data-lainnya]'); if (bl) bl.onclick = function () {
      var m = Modal.buka({ judul: 'Menu lainnya', isi: '<nav class="menu">' + lain.map(function (x) { return '<a href="#/' + x.id + '">' + ikon(x.ik) + '<span>' + esc(x.label) + '</span>' + self.badge(x) + '</a>'; }).join('') + '<a href="#/akun">' + ikon('user') + '<span>Akun & sandi</span></a><a href="#" data-keluar2>' + ikon('keluar') + '<span>Keluar</span></a></nav>' });
      $$('a', m.body).forEach(function (a) { a.addEventListener('click', function (e) { if (a.hasAttribute('data-keluar2')) { e.preventDefault(); m.tutup(); App.keluar(); } else m.tutup(); }); });
    };
    if (Router.kini) this.tandaiMenu(Router.kini.id);
  },
  tandaiMenu: function (id) {
    var induk = { series: 'kelas', kerjakan: 'test', hasil: Sesi.peran() === 'Ortu' ? 'hasil-test' : 'test', 'materi-detail': 'materi', 'murid-detail': 'murid', penilaian: 'soal', terbit: 'tagihan-admin' }[id] || id;
    $$('[data-menu]').forEach(function (a) { var on = a.getAttribute('data-menu') === induk; a.classList.toggle('aktif', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
};

var App = {
  mulai: function () {
    if (location.hash.indexOf('#/kwitansi/') === 0) return Publik.kwitansi(Router.urai().arg);
    if (!CFG.GAS_API_URL || /XXXX/.test(CFG.GAS_API_URL)) return this.belumKonfig();
    API.hangatkan('buka');
    if (!Sesi.muat()) return this.layarMasuk();
    var bootLama = Sesi.bootTersimpan();
    if (bootLama) {                                                   // F5 tanpa menunggu
      Sesi.terapkanBoot(bootLama); Data.pulihkanSesi(); Shell.pasang(); this.jalan();
      API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (hashData(b) !== hashData(bootLama)) { Sesi.terapkanBoot(b); Shell.gambarMenu(); } }).catch(function (er) { if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message); });
      return;
    }
    Shell.pasang(); $('#isi').innerHTML = tulang();
    Q('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); Shell.gambarMenu(); App.jalan(); }).catch(function (e) { if (e.code !== 'AUTH_REQUIRED') { $('#isi').innerHTML = '<div class="kartu">' + kosong('Tidak dapat memuat aplikasi', e.message, 'peringatan', '<button class="tombol utama" onclick="location.reload()">Muat ulang</button>') + '</div>'; } });
  },
  jalan: function () {
    var r = Router.urai(), peran = Sesi.peran();
    if (!r.id || r.id === 'masuk' || !Halaman[r.id]) location.replace('#/' + MENU_AWAL[peran]);
    Router.tampilkan();
    this.prefetchPeran(); this.mulaiPolling();
  },
  prefetchPeran: function () {
    var semua = (MENU[Sesi.peran()] || []).filter(function (m) { return m.id; }), menu = semua.filter(function (m) { return m.bawah; }).concat(semua.filter(function (m) { return !m.bawah; })).slice(0, 7), daftar = [];
    menu.forEach(function (m) { var d = Halaman[m.id]; if (d && d.muat) daftar = daftar.concat(d.muat({})); });
    Data.prefetch(daftar);
  },
  mulaiPolling: function () {
    if (this._poll) return; var aktifTerakhir = Date.now(), self = this;
    ['click', 'keydown', 'touchstart'].forEach(function (ev) { document.addEventListener(ev, function () { aktifTerakhir = Date.now(); }, { passive: true }); });
    var cek = function () {
      var jeda = Date.now() - aktifTerakhir > 120000 ? 180000 : 60000;
      self._poll = setTimeout(function () {
        if (Sesi.uid && document.visibilityState === 'visible') API.panggil('auth.boot', {}, { diam: true }).then(function (b) { var lama = JSON.stringify((Sesi.boot || {}).badge); Sesi.terapkanBoot(b); if (JSON.stringify(b.badge) !== lama) Shell.gambarMenu(); }).catch(function () { });
        cek();
      }, jeda);
    };
    cek();
  },
  keluar: function () {
    konfirmasi('Keluar', 'Keluar dari aplikasi di perangkat ini?', 'Keluar').then(function (ya) {
      if (!ya) return; T('auth.logout', {}, { diam: true }).catch(function () { }); Sesi.hapus(); location.hash = '#/masuk'; App.layarMasuk();
    });
  },
  belumKonfig: function () {
    $('#app').className = ''; $('#app').innerHTML = '<div class="verif"><div class="kartu" style="display:grid;gap:12px"><h1>Konfigurasi belum lengkap</h1><p>Isi alamat backend di berkas <code>js/config.js</code>:</p><pre class="pesan-pratinjau">window.CONFIG = { GAS_API_URL: \'https://script.google.com/macros/s/…/exec\' };</pre><p class="muted kecil">Lihat Panduan Instalasi langkah B2.</p></div></div>';
  },
  layarMasuk: function () {
    var app = $('#app'); app.className = '';
    var peranDipilih = 'Murid';
    app.innerHTML = '<div class="layar-login"><div class="kotak-login"><div class="kiri"><a class="logo"><span class="lambang">' + ikon('topi') + '</span><span><b>Bimbel Hub</b><small>Portal Belajar & Penagihan</small></span></a>' + ilustrasiLogin() +
      '<div class="kartu datar"><b>Belajar jadi lebih seru!</b><p class="muted">Materi, kuis, perkembangan, jadwal les, dan tagihan dalam satu tempat.</p></div></div>' +
      '<form class="kanan" id="fMasuk" novalidate><span class="chip amber" style="justify-self:start">Masuk ke akunmu</span><div><h1 style="font-size:30px">Masuk ke Bimbel Hub</h1><p class="muted" style="margin-top:6px">Pilih peran, lalu masukkan akun yang diberikan admin bimbel.</p></div>' +
      '<div class="peran-pilih" role="radiogroup" aria-label="Peran">' + [['Murid', 'topi', 'Murid'], ['Ortu', 'pengguna', 'Orang Tua'], ['Admin', 'gear', 'Admin/Guru']].map(function (p) { return '<button type="button" role="radio" data-peran="' + p[0] + '" class="' + (p[0] === peranDipilih ? 'aktif' : '') + '" aria-checked="' + (p[0] === peranDipilih) + '">' + ikon(p[1]) + p[2] + '</button>'; }).join('') + '</div>' +
      '<div class="isian" data-f="username"><label for="inUser" id="lblUser">Email / Username</label><div class="masuk-ikon">' + ikon('surat') + '<input id="inUser" name="username" autocomplete="username" autocapitalize="off" spellcheck="false" required placeholder="mis. rafi atau nama@email.com"></div><span class="galat" hidden></span></div>' +
      '<div class="isian" data-f="sandi"><label for="inSandi">Kata Sandi</label><div class="masuk-ikon">' + ikon('gembok') + '<input id="inSandi" name="sandi" type="password" autocomplete="current-password" required placeholder="Masukkan kata sandi"><button type="button" class="mata" aria-label="Tampilkan sandi">' + ikon('mata') + '</button></div><span class="galat" hidden></span></div>' +
      '<button class="tombol utama penuh" type="submit" style="min-height:52px;font-size:16px">Masuk ' + ikon('panah') + '</button><hr style="border:0;border-top:2px solid var(--krem-2);width:100%"><p class="kecil muted" style="text-align:center">Lupa sandi? Hubungi admin bimbel untuk reset.</p></form></div></div><span class="deko a"></span><span class="deko b"></span>';
    var f = $('#fMasuk'), lbl = { Murid: ['Email / Username', 'mis. rafi atau nama@email.com'], Ortu: ['Email / No. HP', 'mis. 0812… atau nama@email.com'], Admin: ['Email / Username', 'admin'] };
    $$('[data-peran]', f).forEach(function (b) { b.onclick = function () { peranDipilih = b.dataset.peran; $$('[data-peran]', f).forEach(function (x) { x.classList.toggle('aktif', x === b); x.setAttribute('aria-checked', x === b); }); $('#lblUser').textContent = lbl[peranDipilih][0]; $('#inUser').placeholder = lbl[peranDipilih][1]; }; });
    $('.mata', f).onclick = function () { var i = $('#inSandi'); i.type = i.type === 'password' ? 'text' : 'password'; this.innerHTML = ikon(i.type === 'password' ? 'mata' : 'matatutup'); };
    f.onsubmit = function (e) {
      e.preventDefault(); var d = bacaForm(f), btn = $('button[type=submit]', f);
      var fl = {}; if (!d.username) fl.username = 'Isi email, username, atau nomor HP.'; if (!d.sandi) fl.sandi = 'Isi kata sandi.';
      if (Object.keys(fl).length) return galatForm(f, { fields: fl }); galatForm(f);
      Data.hapusSemua();
      var sesudah = [['auth.boot', {}], ['dash.admin', {}], ['dash.murid', {}], ['dash.ortu', {}]];   // halaman awal tiap peran — server menolak yang bukan perannya
      kerjakan(btn, function () {
        return T('auth.login', { username: d.username, sandi: d.sandi }, { lengkap: true, sesudah: sesudah }).then(function (res) {
          Sesi.simpan(res.data.token, res.data.me);
          var boot = res.sesudah && res.sesudah[0];
          return (boot && boot.ok ? Promise.resolve(boot.data) : Q('auth.boot', {})).then(function (b) {
            Sesi.terapkanBoot(b); Shell.pasang(); location.hash = '#/' + MENU_AWAL[Sesi.peran()]; App.jalan();
          });
        });
      }).catch(function (e) { if (e.code === 'AUTH_FAILED' || e.code === 'LOCKED') galatForm(f, { fields: { sandi: e.message } }); });
    };
    if (matchMedia('(hover:hover)').matches) setTimeout(function () { $('#inUser').focus(); }, 50);
  }
};
function ilustrasiLogin() {
  return '<svg viewBox="0 0 320 240" style="width:100%;max-width:340px;justify-self:center;border:2.5px solid #1F2A44;border-radius:18px;background:#FFFDF8;box-shadow:4px 4px 0 #1F2A44" aria-hidden="true">' +
    '<rect x="0" y="170" width="320" height="70" fill="#FBE3A0"/><circle cx="268" cy="54" r="30" fill="#F6C23E" stroke="#1F2A44" stroke-width="3"/>' +
    '<rect x="40" y="96" width="120" height="78" rx="8" fill="#A9B8F5" stroke="#1F2A44" stroke-width="3"/><rect x="52" y="108" width="96" height="52" rx="4" fill="#FFFDF8" stroke="#1F2A44" stroke-width="2.5"/><path d="M64 146l18-18 14 12 22-22 18 16" fill="none" stroke="#1F2A44" stroke-width="3" stroke-linejoin="round"/>' +
    '<rect x="186" y="118" width="80" height="56" rx="6" fill="#F4B6C2" stroke="#1F2A44" stroke-width="3"/><path d="M196 134h60M196 146h60M196 158h36" stroke="#1F2A44" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M208 92l40-44 12 10-40 44-16 6z" fill="#FBE3A0" stroke="#1F2A44" stroke-width="3" stroke-linejoin="round"/><circle cx="96" cy="48" r="16" fill="#BFE3D0" stroke="#1F2A44" stroke-width="3"/><path d="M90 48l5 5 9-10" fill="none" stroke="#1F2A44" stroke-width="3"/></svg>';
}

/* ---------- Halaman publik: verifikasi kwitansi (tanpa login) ---------- */
var Publik = {
  kwitansi: function (kode) {
    var app = $('#app'); app.className = '';
    app.innerHTML = '<div class="verif"><div class="kartu" style="display:grid;gap:16px;text-align:center"><div class="cap" style="background:var(--amber)">' + ikon('qr', 'l') + '</div><h1>Verifikasi Kwitansi</h1><p class="muted">Memeriksa keaslian…</p></div></div><span class="deko a"></span>';
    var kirim = CFG.GAS_API_URL ? fetch(CFG.GAS_API_URL + '?kwitansi=' + encodeURIComponent(kode)).then(function (r) { return r.json(); }) : Promise.reject(new Error('Konfigurasi belum lengkap'));
    kirim.then(function (res) {
      var d = res.data || {}, ok = res.ok && d.valid;
      $('.verif .kartu').innerHTML = '<div class="cap" style="background:' + (ok ? 'var(--mint)' : 'var(--pink)') + '">' + ikon(ok ? 'perisai' : 'peringatan', 'l') + '</div><h1>' + (ok ? 'Kwitansi Asli' : 'Tidak Valid') + '</h1><p>' + esc(d.pesan || (res.error && res.error.message) || '') + '</p>' +
        (d.no_kwitansi ? '<div class="pisah" style="text-align:left"><div style="display:flex;justify-content:space-between"><span class="muted">Nomor</span><b>' + esc(d.no_kwitansi) + '</b></div><div style="display:flex;justify-content:space-between"><span class="muted">Tanggal lunas</span><b>' + tglIndo(d.tanggal) + '</b></div><div style="display:flex;justify-content:space-between"><span class="muted">Murid</span><b>' + esc((d.murid || []).join(', ')) + '</b></div><div style="display:flex;justify-content:space-between"><span class="muted">Total</span><b>' + rupiah(d.total) + '</b></div><div style="display:flex;justify-content:space-between"><span class="muted">Penerbit</span><b>' + esc(d.nama_bimbel || '') + '</b></div></div>' : '') +
        '<p class="kecil muted">Nama disamarkan untuk melindungi data pribadi.</p><a class="tombol" href="#/masuk" onclick="setTimeout(function(){App.mulai()},0)">Masuk ke aplikasi</a>';
    }).catch(function (e) { $('.verif .kartu').innerHTML = kosong('Tidak dapat memeriksa', e.message, 'peringatan'); });
  }
};

/* ---------- Akun (semua peran) ---------- */
Router.daftar('akun', { judul: 'Akun', render: function (ctx) {
  var me = Sesi.me || {};
  ctx.el.innerHTML = '<div class="hal-h"><div><div class="sub">Pengaturan pribadi</div><h1>Akun Saya</h1></div></div><div class="dua-kolom"><div class="kartu" style="display:grid;gap:12px;justify-items:start"><span class="avatar l">' + esc(inisial(me.nama)) + '</span><h2>' + esc(me.nama) + '</h2><div class="chips"><span class="chip amber">' + esc({ Ortu: 'Orang Tua', Admin: 'Admin/Guru', Murid: 'Murid' }[me.role]) + '</span>' + (me.jenjang ? '<span class="chip biru">' + esc(me.jenjang) + '</span>' : '') + '</div><p class="muted">' + esc([me.email, me.no_hp, me.username && '@' + me.username].filter(Boolean).join(' · ')) + '</p><button class="tombol" data-aksi="keluar">' + ikon('keluar') + 'Keluar</button></div>' +
    '<div class="kartu"><h2 style="margin-bottom:12px">Ganti kata sandi</h2><form id="fSandi">' + formHtml([{ k: 'lama', label: 'Sandi lama', tipe: 'password', wajib: 1, attr: 'autocomplete="current-password"' }, { k: 'baru', label: 'Sandi baru (min. 8 karakter)', tipe: 'password', wajib: 1, attr: 'autocomplete="new-password" minlength="8"' }], {}, '') + '<button class="tombol utama" style="margin-top:14px" data-aksi="ganti">Simpan sandi</button></form></div>' +
    '<div class="kartu lebar"><h3>Pasang aplikasi di HP</h3><p class="muted" style="margin:6px 0 12px">Android (Chrome): menu ⋮ → <b>Instal aplikasi</b>. iPhone (Safari): tombol Bagikan → <b>Tambahkan ke Layar Utama</b>.</p><button class="tombol" data-aksi="pasang" id="btnPasang"' + (window._promptPasang ? '' : ' hidden') + '>' + ikon('unduh') + 'Pasang sekarang</button><p class="kecil muted" style="margin-top:10px">Versi aplikasi ' + esc(CFG.VERSI || '') + (API.versiServer ? ' · server ' + esc(API.versiServer) : '') + (API.lastMs ? ' · respons terakhir ' + API.lastMs + ' ms' : '') + '</p></div></div>';
  ctx.aksi('keluar', function () { App.keluar(); });
  ctx.aksi('ganti', function (b) { var f = $('#fSandi'); try { cekWajib(f, [{ k: 'lama', wajib: 1 }, { k: 'baru', wajib: 1 }]); } catch (e) { return; } kerjakan(b, function () { return T('auth.gantiSandi', bacaForm(f)); }, 'Kata sandi diganti').then(function () { f.reset(); }, function (e) { galatForm(f, e); }); });
  ctx.aksi('pasang', function () { if (window._promptPasang) { window._promptPasang.prompt(); window._promptPasang = null; } });
} });

/* ---------- prefetch saat kursor/jari mendekati menu ---------- */
(function () {
  var niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || !Sesi.uid) return;
      var r = a.getAttribute('href').slice(2).split('?')[0].split('/'), d = Halaman[r[0]];
      if (!d || !d.muat || Date.now() - (niat[r.join('/')] || 0) < 30000) return;
      niat[r.join('/')] = Date.now(); Data.prefetch(d.muat({}, r.slice(1).join('/')), true);
    }, { passive: true });
  });
})();

window.addEventListener('hashchange', function () { if (location.hash.indexOf('#/kwitansi/') === 0) return Publik.kwitansi(Router.urai().arg); if (Sesi.uid && $('#isi')) Router.tampilkan(); else if (Sesi.uid) App.mulai(); });
window.addEventListener('online', function () { API.setPutus(false); });
window.addEventListener('offline', function () { API.setPutus(true); });
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window._promptPasang = e; var b = $('#btnPasang'); if (b) b.hidden = false; });
if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () { }); });
document.addEventListener('DOMContentLoaded', function () { App.mulai(); });
