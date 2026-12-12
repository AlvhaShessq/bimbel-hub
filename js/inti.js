/* ==========================================================
 * inti.js — Mesin aplikasi (gas-scale-turbo2 §4):
 * API (POST text/plain, ulang otomatis baca, token diperbarui),
 * Data (SWR 30 dtk, dedupe, epoch tulis, batch per tik, prefetch,
 * simpan per sesi), Sesi, Router instan, Toast, Modal, util.
 * ========================================================== */
var CFG = window.CONFIG || {};

/* ---------- util ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function rupiah(n) { n = Math.round(Number(n) || 0); return 'Rp ' + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.').replace(/^/, n < 0 ? '-' : ''); }
function angka(n, d) { if (n == null || n === '') return '–'; return Number(n).toLocaleString('id-ID', { maximumFractionDigits: d == null ? 1 : d }); }
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], BLN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
function keTgl(s) { if (!s) return null; var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/); return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null; }
function tglIndo(s, opsi) { var d = keTgl(s); if (!d) return s || '–'; var t = d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); if (opsi === 'hari') t = HARI[d.getDay()] + ', ' + t; if (opsi === 'jam' || (opsi === 'hari' && /\d{2}:\d{2}/.test(s))) t += ' • ' + String(s).slice(11, 16); return t; }
function periodeIndo(p) { var m = String(p || '').match(/^(\d{4})-(\d{2})$/); return m ? BLN_P[+m[2] - 1] + ' ' + m[1] : (p || '–'); }
function tglIso(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function inisial(n) { return String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
function kelasStatus(s) { return 'st-' + String(s || '').toLowerCase().replace(/\s+/g, '-'); }
function chipStatus(s) {
  var ik = { 'Lunas': 'oklingkar', 'Gratis': 'oklingkar', 'Menunggu Verifikasi': 'jam', 'Belum Bayar': 'uang', 'Terlambat': 'peringatan', 'Batal': 'x', 'Menunggu': 'jam', 'Terverifikasi': 'oklingkar', 'Ditolak': 'x' }[s];
  var kls = { Menunggu: 'st-menunggu-verifikasi', Terverifikasi: 'st-lunas', Ditolak: 'st-terlambat' }[s] || kelasStatus(s);
  return '<span class="chip ' + kls + '">' + (ik ? ikon(ik, 's') : '') + esc(s) + '</span>';
}
function muatSkrip(url) {
  muatSkrip._c = muatSkrip._c || {};
  return muatSkrip._c[url] = muatSkrip._c[url] || new Promise(function (ok, gagal) { var s = document.createElement('script'); s.src = url; s.async = true; s.onload = ok; s.onerror = function () { delete muatSkrip._c[url]; gagal(new Error('Gagal memuat ' + url)); }; document.head.appendChild(s); });
}
/* Berkas → data URL; gambar diperkecil (maks 1600 px, JPEG 0,82) agar unggah cepat di jaringan seluler. */
function bacaBerkas(file, maksMb) {
  return new Promise(function (ok, gagal) {
    if (!file) return gagal(new Error('Pilih berkas.'));
    var batas = (maksMb || 5) * 1024 * 1024;
    var baca = function (blob) { var r = new FileReader(); r.onload = function () { ok({ data: r.result, nama: file.name, ukuran: blob.size, tipe: blob.type }); }; r.onerror = function () { gagal(new Error('Berkas tidak terbaca.')); }; r.readAsDataURL(blob); };
    if (!/^image\/(jpe?g|png|webp)$/.test(file.type)) { if (file.size > batas) return gagal(new Error('Ukuran berkas melebihi ' + (maksMb || 5) + ' MB.')); return baca(file); }
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob(function (b) { if (!b) return baca(file); if (b.size > batas) return gagal(new Error('Ukuran berkas melebihi ' + (maksMb || 5) + ' MB.')); baca(b); }, 'image/jpeg', 0.82);
    };
    img.onerror = function () { URL.revokeObjectURL(url); file.size > batas ? gagal(new Error('Ukuran berkas melebihi batas.')) : baca(file); };
    img.src = url;
  });
}
function unduhTeks(nama, isi, tipe) { var b = new Blob([isi], { type: tipe || 'text/plain' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); }

/* ---------- bilah muat ---------- */
var Muat = { n: 0, el: null, mulai: function () { this.n++; this.el = this.el || $('#bilahMuat'); if (this.el) { this.el.classList.add('jalan'); this.el.style.width = '30%'; var e = this.el; clearTimeout(this.t); this.t = setTimeout(function () { e.style.width = '75%'; }, 400); } }, selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n && this.el) { var e = this.el; e.style.width = '100%'; setTimeout(function () { if (!Muat.n) { e.classList.remove('jalan'); e.style.width = '0'; } }, 250); } } };

/* ---------- API ---------- */
var BACA = {};
function aksiBaca(daftar) { daftar.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('auth.boot dash.admin dash.murid dash.ortu materi.series materi.detail test.list test.hasil test.penilaian test.detailAdmin progres.murid sesi.list analisa.murid jadwal.list ' +
  'tagihan.list tagihan.saya tagihan.pratinjau tagihan.tunggakan tagihan.riwayat tagihan.kwitansi kwitansi.verifikasi bayar.antrean reminder.pratinjau langganan.list ' +
  'adm.master soal.list user.list notif.log notif.pengaturan crm.list file.lihat sistem.status sistem.audit migrasi.pindai ' +
  'auth.config keamanan.info audit.list unduh.list');
var TANPA_SEGAR = { 'notif.kuras': 1, 'unduh.catat': 1 };   // tulis ringan yang tidak membuat cache halaman basi
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);
var API = {
  token: '', putus: false, lastMs: 0, versiServer: '',
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: this.token, payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!CFG.GAS_API_URL || /XXXX/.test(CFG.GAS_API_URL)) return Promise.reject(new ApiError('KONFIG', 'Konfigurasi belum lengkap: isi GAS_API_URL di js/config.js.'));
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
      if (res.ms != null) self.lastMs = res.ms;
      if (res.v) self.versiServer = res.v;
      if (res.nq > 0) kurasNotif();
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch' && !TANPA_SEGAR[action]) Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this, ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server bukan JSON. Periksa URL /exec dan akses "Siapa saja".'); } })
      .then(function (res) {
        self.setPutus(false);
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.setPutus(true);                                 // TULIS tidak pernah diulang saat jaringan putus
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa internet Anda.');
      });
  },
  setPutus: function (v) { if (this.putus === v) return; this.putus = v; var b = $('#offline'); if (b) b.hidden = !v; },
  hangatkan: function (lingkup) {
    try { if (!CFG.GAS_API_URL) return; var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + lingkup, { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
  }
};
/* Log Unduhan: catat diam-diam setiap data keluar dari aplikasi (kwitansi, ekspor, dokumen). */
function catatUnduh(jenis, ref, ket) {
  if (!Sesi.uid) return;
  var ua = navigator.userAgent, perangkat = (/Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'Mac' : 'Lainnya') + (/Edg\//.test(ua) ? ' · Edge' : /Chrome/.test(ua) ? ' · Chrome' : /Safari/.test(ua) ? ' · Safari' : /Firefox/.test(ua) ? ' · Firefox' : '');
  API.panggil('unduh.catat', { jenis: jenis, ref: ref || '', keterangan: ket || '', perangkat: perangkat }, { diam: true }).catch(function () { });
}
var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);

/* ---------- Data: SWR + dedupe + epoch + batch + prefetch ---------- */
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: h };
      self.simpanSesi();
      if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) })
          .then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.dipakai = {}; this.epoch++; try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { try { if (!Sesi.uid) return; var o = {}; Object.keys(Data.c).filter(function (k) { return k.indexOf('file.lihat') !== 0; }).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

/* ---------- Sesi ---------- */
var Sesi = {
  uid: '', me: null, boot: null,
  muat: function () { try { API.token = localStorage.getItem('bh_token') || ''; this.me = JSON.parse(localStorage.getItem('bh_me') || 'null'); this.uid = this.me ? this.me.user_id : ''; } catch (e) { } return !!(API.token && this.me); },
  simpan: function (token, me) { API.token = token; this.me = me; this.uid = me.user_id; try { localStorage.setItem('bh_token', token); localStorage.setItem('bh_me', JSON.stringify(me)); } catch (e) { } },
  simpanToken: function (t) { try { localStorage.setItem('bh_token', t); } catch (e) { } },
  terapkanBoot: function (b) { this.boot = b; if (b && b.me) { this.me = b.me; try { localStorage.setItem('bh_me', JSON.stringify(b.me)); sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) { } } },
  bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (e) { return null; } },
  hapus: function () { Data.hapusSemua(); try { localStorage.removeItem('bh_token'); localStorage.removeItem('bh_me'); sessionStorage.removeItem('boot_' + this.uid); } catch (e) { } API.token = ''; this.me = null; this.uid = ''; this.boot = null; HST = {}; },
  berakhir: function (pesan) { if (!this.uid) return; this.hapus(); Toast.tampil(pesan || 'Sesi berakhir. Silakan masuk kembali.', 'galat'); location.hash = '#/masuk'; App.mulai(); },
  peran: function () { return this.me ? this.me.role : ''; },
  anak: function () { var a = (this.boot && this.boot.anak) || [], id = ''; try { id = localStorage.getItem('bh_anak_' + this.uid) || ''; } catch (e) { } return a.filter(function (x) { return x.user_id === id; })[0] || a[0] || null; },
  pilihAnak: function (id) { try { localStorage.setItem('bh_anak_' + this.uid, id); } catch (e) { } }
};
var HST = {};   // state filter per halaman

/* ---------- Toast & konfirmasi & modal ---------- */
var Toast = {
  tampil: function (pesan, jenis, ms) {
    var a = $('#toastArea'); if (!a) return; var t = document.createElement('div'); t.className = 'toast ' + (jenis || ''); t.setAttribute('role', 'status'); t.textContent = pesan; a.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(function () { t.remove(); }, 320); }, ms || 3200);
  },
  galat: function (e) { this.tampil(e && e.message ? e.message : String(e), 'galat', 4800); }
};
var Modal = {
  buka: function (o) {
    var latar = document.createElement('div'); latar.className = 'latar';
    latar.innerHTML = '<div class="modal' + (o.lebar ? ' lebar' : '') + '" role="dialog" aria-modal="true"><div class="modal-h"><h2></h2><button class="tombol kecil ikon-saja" data-tutup aria-label="Tutup">' + ikon('x') + '</button></div><div class="modal-b"></div>' + (o.kaki === false ? '' : '<div class="modal-k"></div>') + '</div>';
    $('h2', latar).textContent = o.judul || '';
    $('.modal-b', latar).innerHTML = o.isi || '';
    var kaki = $('.modal-k', latar);
    (o.tombol || []).forEach(function (b) { var el = document.createElement('button'); el.className = 'tombol ' + (b.kelas || ''); el.type = 'button'; el.innerHTML = b.label; el.onclick = function () { b.klik ? b.klik(m, el) : m.tutup(); }; kaki.appendChild(el); });
    if (kaki && !(o.tombol || []).length) kaki.remove();
    var m = { el: latar, body: $('.modal-b', latar), tutup: function () { latar.remove(); document.removeEventListener('keydown', esc_); if (o.saatTutup) o.saatTutup(); } };
    var esc_ = function (e) { if (e.key === 'Escape') m.tutup(); };
    latar.addEventListener('click', function (e) { if (e.target === latar || e.target.closest('[data-tutup]')) m.tutup(); });
    document.addEventListener('keydown', esc_);
    document.body.appendChild(latar);
    var f = $('input:not([type=hidden]),select,textarea', latar); if (f && o.fokus !== false && matchMedia('(hover:hover)').matches) setTimeout(function () { f.focus(); }, 50);
    return m;
  }
};
function konfirmasi(judul, pesan, label, kelas) {
  return new Promise(function (ok) {
    var jawab = false;
    Modal.buka({ judul: judul, isi: '<p>' + pesan + '</p>', saatTutup: function () { ok(jawab); }, tombol: [{ label: 'Batal' }, { label: label || 'Ya, lanjutkan', kelas: kelas || 'utama', klik: function (m) { jawab = true; m.tutup(); } }] });
  });
}
/* Jalankan aksi tulis dengan tombol sibuk + toast + galat field. */
function kerjakan(tombol, fn, pesanSukses) {
  if (tombol) tombol.classList.add('sibuk');
  return Promise.resolve().then(fn).then(function (r) { if (pesanSukses) Toast.tampil(pesanSukses, 'sukses'); return r; }, function (e) { Toast.galat(e); throw e; })
    .finally(function () { if (tombol) tombol.classList.remove('sibuk'); });
}

/* ---------- Router ---------- */
var Halaman = {};
var Router = {
  seq: 0, kini: null,
  daftar: function (id, def) { Halaman[id] = def; },
  urai: function () {
    var h = location.hash.replace(/^#\/?/, ''), q = {}, bag = h.split('?');
    (bag[1] || '').split('&').forEach(function (kv) { if (!kv) return; var x = kv.split('='); q[decodeURIComponent(x[0])] = decodeURIComponent(x[1] || ''); });
    var seg = bag[0].split('/');
    return { id: seg[0] || '', arg: seg.slice(1).map(decodeURIComponent).join('/'), q: q };
  },
  ke: function (hash) { if (location.hash === hash) this.tampilkan(); else location.hash = hash; },
  tampilkan: function (opsi) {
    opsi = opsi || {};
    var r = this.urai(), self = this, peran = Sesi.peran();
    if (r.id === 'kwitansi') return Publik.kwitansi(r.arg);
    if (!peran) return App.layarMasuk();
    var def = Halaman[r.id];
    if (!def || (def.peran && def.peran.indexOf(peran) < 0)) { location.replace('#/' + MENU_AWAL[peran]); return; }
    var seq = ++this.seq, isi = $('#isi'), panel = $('#panelKanan'), utama = $('#utama');
    this.kini = r;
    Shell.tandaiMenu(r.id);
    document.title = (def.judul || 'Bimbel Hub') + ' · ' + ((Sesi.boot && Sesi.boot.setting && Sesi.boot.setting.nama_bimbel) || 'Bimbel Hub');
    var el = document.createElement('div'); el.className = 'isi-hal';
    var panelHtml = null, aksi = {};
    var ctx = { id: r.id, arg: r.arg, q: r.q, el: el, seq: seq, def: def,
      basi: function () { return seq !== self.seq; },
      panel: function (html) { panelHtml = html; },
      aksi: function (nama, fn) { aksi[nama] = fn; },
      nanti: function (fn) { ctx._nanti = (ctx._nanti || []).concat(fn); },
      muatUlang: function () { self.muatUlang(); } };
    var tTulang = null;
    if (!opsi.diam && !opsi.redup) tTulang = setTimeout(function () { if (seq === self.seq) { isi.innerHTML = tulang(def.kerangka); } }, 90);
    if (opsi.redup) { var lama = $('.isi-hal', isi); if (lama) lama.classList.add('meredup'); }
    var gulir = opsi.diam || opsi.redup ? window.scrollY : 0;
    Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
      clearTimeout(tTulang);
      if (ctx.basi()) return;
      el.addEventListener('click', function (e) {
        var t = e.target.closest('[data-aksi]'); if (!t || !el.contains(t)) return;
        var f = aksi[t.getAttribute('data-aksi')]; if (f) { e.preventDefault(); f(t, e); }
      });
      el.addEventListener('change', function (e) { var t = e.target.closest('[data-ubah]'); if (t && aksi[t.getAttribute('data-ubah')]) aksi[t.getAttribute('data-ubah')](t, e); });
      el.addEventListener('input', function (e) { var t = e.target.closest('[data-ketik]'); if (t && aksi[t.getAttribute('data-ketik')]) aksi[t.getAttribute('data-ketik')](t, e); });
      if (opsi.diam || opsi.redup) el.style.animation = 'none';
      isi.innerHTML = ''; isi.appendChild(el);
      panel.innerHTML = panelHtml || ''; utama.classList.toggle('berpanel', !!panelHtml);
      if (panelHtml) $$('[data-aksi]', panel).forEach(function (t) { t.addEventListener('click', function (e) { var f = aksi[t.getAttribute('data-aksi')]; if (f) { e.preventDefault(); f(t, e); } }); });
      (ctx._nanti || []).forEach(function (f) { try { f(); } catch (e) { console.error(e); } });
      window.scrollTo(0, gulir);
    }).catch(function (e) {
      clearTimeout(tTulang);
      if (ctx.basi()) return;
      isi.innerHTML = '<div class="kartu kosong"><div class="gambar">' + ikon('peringatan', 'l') + '</div><h3>Halaman gagal dimuat</h3><p>' + esc(/tidak dikenal/i.test(String(e.message || e)) ? 'Server (Apps Script) belum diperbarui ke versi terbaru. Tempel berkas backend terbaru lalu Deploy → Kelola deployment → Versi baru.' : (e.message || e)) + '</p><button class="tombol utama" onclick="Router.muatUlang()">' + ikon('segar') + 'Coba lagi</button></div>';
      panel.innerHTML = ''; utama.classList.remove('berpanel');
      console.error(e);
    });
  },
  segarkanDiam: debounce(function () { var d = Router.kini && Halaman[Router.kini.id]; if (Sesi.uid && !$('.latar') && !(d && d.tanpaSegar)) Router.tampilkan({ diam: true }); }, 120),
  muatUlang: function () { this.tampilkan({ redup: true }); }
};
function tulang(jenis) {
  var b = function (h, w) { return '<div class="tulang" style="height:' + h + 'px;' + (w ? 'width:' + w : '') + '"></div>'; };
  if (jenis === 'tabel') return '<div class="skeleton">' + b(34, '40%') + b(46) + b(320) + '</div>';
  return '<div class="skeleton">' + b(34, '45%') + '<div class="grid-kartu">' + b(150) + b(150) + b(150) + '</div>' + b(200) + '</div>';
}
function kosong(judul, teks, ik, tombol) { return '<div class="kosong"><div class="gambar">' + ikon(ik || 'buku', 'l') + '</div><h3>' + esc(judul) + '</h3>' + (teks ? '<p>' + esc(teks) + '</p>' : '') + (tombol || '') + '</div>'; }
function hSt(id, def) { return HST[id] = HST[id] || def || {}; }
