/* ==========================================================
 * komponen.js — Form, tabel (cari/urut/halaman/ekspor), grafik SVG
 * buatan sendiri, sampul series orisinal, pemutar YouTube, kwitansi PDF.
 * ========================================================== */

/* ---------- Form ---------- */
function formHtml(fields, data, kelas) {
  data = data || {};
  return '<div class="form ' + (kelas == null ? 'grid2' : kelas) + '">' + fields.map(function (f) {
    var v = data[f.k] == null ? (f.def == null ? '' : f.def) : data[f.k], id = 'f_' + f.k + '_' + Math.random().toString(36).slice(2, 6);
    var req = f.wajib ? ' required' : '', attr = f.attr || '', html = '';
    if (f.tipe === 'select') html = '<select id="' + id + '" name="' + f.k + '"' + req + ' ' + attr + '>' + (f.kosong !== false ? '<option value="">' + esc(f.kosong || '— pilih —') + '</option>' : '') + (f.opsi || []).map(function (o) { o = Array.isArray(o) ? o : [o, o]; return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>';
    else if (f.tipe === 'textarea') html = '<textarea id="' + id + '" name="' + f.k + '"' + req + ' ' + attr + ' rows="' + (f.baris || 4) + '">' + esc(v) + '</textarea>';
    else if (f.tipe === 'checkbox') return '<div class="isian ' + (f.lebar ? 'lebar' : '') + '"><label class="centang"><input type="checkbox" name="' + f.k + '"' + (v === true || v === 'Y' || v === 'YA' ? ' checked' : '') + '> ' + esc(f.label) + '</label>' + (f.bantuan ? '<span class="bantuan">' + esc(f.bantuan) + '</span>' : '') + '</div>';
    else if (f.tipe === 'multi') { var sel = Array.isArray(v) ? v : []; html = '<div class="daftar" style="max-height:260px;overflow:auto;gap:6px">' + (f.opsi || []).map(function (o) { o = Array.isArray(o) ? o : [o, o]; return '<label class="centang"><input type="checkbox" name="' + f.k + '" value="' + esc(o[0]) + '"' + (sel.indexOf(o[0]) > -1 ? ' checked' : '') + '> ' + esc(o[1]) + '</label>'; }).join('') + '</div>'; }
    else if (f.tipe === 'html') return '<div class="isian ' + (f.lebar ? 'lebar' : '') + '">' + (f.label ? '<span class="label">' + esc(f.label) + '</span>' : '') + f.html + '</div>';
    else { var t = f.tipe === 'datetime' ? 'datetime-local' : (f.tipe || 'text'); if (f.tipe === 'datetime' && v) v = String(v).replace(' ', 'T').slice(0, 16);
      html = '<input id="' + id + '" name="' + f.k + '" type="' + t + '" value="' + esc(v) + '"' + req + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (t === 'number' ? ' inputmode="decimal" step="any"' : '') + ' ' + attr + '>'; }
    return '<div class="isian ' + (f.lebar ? 'lebar' : '') + '" data-f="' + f.k + '"><label for="' + id + '">' + esc(f.label) + (f.wajib ? ' *' : '') + '</label>' + html + (f.bantuan ? '<span class="bantuan">' + esc(f.bantuan) + '</span>' : '') + '<span class="galat" hidden></span></div>';
  }).join('') + '</div>';
}
function bacaForm(root) {
  var o = {};
  $$('input[name],select[name],textarea[name]', root).forEach(function (el) {
    var k = el.name;
    if (el.type === 'checkbox') { if (el.value && el.value !== 'on') { o[k] = o[k] || []; if (el.checked) o[k].push(el.value); } else o[k] = el.checked; }
    else if (el.type === 'radio') { if (el.checked) o[k] = el.value; }
    else if (el.type === 'datetime-local') o[k] = el.value ? el.value.replace('T', ' ') : '';
    else if (el.type === 'number') o[k] = el.value === '' ? '' : Number(el.value);
    else o[k] = el.value.trim();
  });
  return o;
}
function galatForm(root, e) {
  $$('.isian.salah', root).forEach(function (x) { x.classList.remove('salah'); var g = $('.galat', x); if (g) g.hidden = true; });
  if (!e || !e.fields) return;
  Object.keys(e.fields).forEach(function (k) { var x = $('[data-f="' + k + '"]', root); if (!x) return; x.classList.add('salah'); var g = $('.galat', x); if (g) { g.textContent = e.fields[k]; g.hidden = false; } });
}
function cekWajib(root, fields) {
  var f = {}; fields.forEach(function (x) { if (!x.wajib) return; var v = bacaForm(root)[x.k]; if (v === '' || v == null || (Array.isArray(v) && !v.length)) f[x.k] = 'Wajib diisi.'; });
  if (Object.keys(f).length) { var e = new ApiError('VALIDATION', 'Lengkapi isian yang wajib.', f); galatForm(root, e); throw e; }
}
/** Modal berisi form; simpan(data, modal) mengembalikan Promise. */
function modalForm(o) {
  return Modal.buka({ judul: o.judul, lebar: o.lebar, isi: (o.atas || '') + formHtml(o.fields, o.data, o.kelas) + (o.bawah || ''), tombol: [{ label: 'Batal' }, { label: o.labelSimpan || 'Simpan', kelas: 'utama', klik: function (m, btn) {
    try { cekWajib(m.body, o.fields); } catch (e) { Toast.galat(e); return; }
    var d = bacaForm(m.body); galatForm(m.body);
    kerjakan(btn, function () { return o.simpan(d, m); }, o.sukses || 'Tersimpan').then(function (r) { if (o.tutup !== false) m.tutup(); if (o.setelah) o.setelah(r); }, function (e) { galatForm(m.body, e); });
  } }] });
}

/* ---------- Tabel ---------- */
/** kolom: [{k,label,fmt(v,row),kelas,cari:true,ekspor(v,row)}]; opsi: {id, cari, batas, aksi(row), kosong, susun} */
function tabelHtml(kolom, baris, opsi) {
  opsi = opsi || {};
  var st = hSt('tb_' + (opsi.id || 't'), { q: '', hal: 1, urut: null, arah: 1 }), q = st.q.toLowerCase();
  var data = baris;
  if (q) data = data.filter(function (r) { return kolom.some(function (c) { var v = r[c.k]; return v != null && String(v).toLowerCase().indexOf(q) > -1; }); });
  if (st.urut) { var k = st.urut; data = data.slice().sort(function (a, b) { var x = a[k], y = b[k]; if (typeof x === 'number' || typeof y === 'number') return ((+x || 0) - (+y || 0)) * st.arah; return String(x || '').localeCompare(String(y || '')) * st.arah; }); }
  var batas = opsi.batas || 50, hal = Math.min(st.hal, Math.max(1, Math.ceil(data.length / batas))), potong = data.slice((hal - 1) * batas, hal * batas);
  var kepala = (opsi.cari === false ? '' : '<div class="bar-atas"><label class="cari">' + ikon('cari') + '<input data-ketik="tb_cari" data-tb="' + (opsi.id || 't') + '" value="' + esc(st.q) + '" placeholder="' + esc(opsi.ph || 'Cari…') + '" aria-label="Cari"></label>' + (opsi.alat || '') +
    (opsi.ekspor ? '<button class="tombol kecil" data-aksi="tb_csv" data-tb="' + (opsi.id || 't') + '">' + ikon('unduh', 's') + 'Excel</button><button class="tombol kecil" data-aksi="tb_pdf" data-tb="' + (opsi.id || 't') + '">' + ikon('cetak', 's') + 'PDF</button>' : '') + '</div>');
  TABEL_DATA[opsi.id || 't'] = { kolom: kolom, baris: data, judul: opsi.ekspor };
  if (!data.length) return kepala + '<div class="kartu">' + kosong(opsi.kosong || 'Belum ada data', q ? 'Tidak ada yang cocok dengan pencarian.' : '', 'db') + '</div>';
  return kepala + '<div class="tabel-wrap"><table class="tabel' + (opsi.susun === false ? '' : ' susun') + '"><thead><tr>' + kolom.map(function (c) {
    var aktif = st.urut === c.k; return '<th class="' + (c.kelas || '') + '"' + (c.urut === false ? '' : ' style="cursor:pointer" data-aksi="tb_urut" data-tb="' + (opsi.id || 't') + '" data-k="' + c.k + '"') + '>' + esc(c.label) + (aktif ? (st.arah > 0 ? ' ▲' : ' ▼') : '') + '</th>';
  }).join('') + (opsi.aksi ? '<th class="aksi"></th>' : '') + '</tr></thead><tbody>' + potong.map(function (r) {
    return '<tr' + (opsi.barisAttr ? ' ' + opsi.barisAttr(r) : '') + '>' + kolom.map(function (c) { var v = c.fmt ? c.fmt(r[c.k], r) : esc(r[c.k] == null || r[c.k] === '' ? '–' : r[c.k]); return '<td class="' + (c.kelas || '') + '" data-l="' + esc(c.label) + '">' + v + '</td>'; }).join('') + (opsi.aksi ? '<td class="aksi">' + opsi.aksi(r) + '</td>' : '') + '</tr>';
  }).join('') + '</tbody></table></div><div class="tabel-kaki"><span>' + data.length + ' baris' + (opsi.ringkas ? ' · ' + opsi.ringkas(data) : '') + '</span>' +
    (data.length > batas ? '<span class="chips"><button class="tombol kecil" data-aksi="tb_hal" data-tb="' + (opsi.id || 't') + '" data-d="-1"' + (hal <= 1 ? ' disabled' : '') + '>‹</button><span style="align-self:center">' + hal + ' / ' + Math.ceil(data.length / batas) + '</span><button class="tombol kecil" data-aksi="tb_hal" data-tb="' + (opsi.id || 't') + '" data-d="1"' + (hal * batas >= data.length ? ' disabled' : '') + '>›</button></span>' : '') + '</div>';
}
var TABEL_DATA = {};
/** Pasang perilaku tabel pada ctx halaman (cari, urut, halaman, ekspor). */
function pasangTabel(ctx) {
  var ulang = debounce(function () { Router.tampilkan({ diam: true }); }, 220);
  ctx.aksi('tb_cari', function (el) { var st = hSt('tb_' + el.dataset.tb); st.q = el.value; st.hal = 1; ulang(); });
  ctx.aksi('tb_urut', function (el) { var st = hSt('tb_' + el.dataset.tb); if (st.urut === el.dataset.k) st.arah = -st.arah; else { st.urut = el.dataset.k; st.arah = 1; } Router.tampilkan({ diam: true }); });
  ctx.aksi('tb_hal', function (el) { var st = hSt('tb_' + el.dataset.tb); st.hal = Math.max(1, (st.hal || 1) + Number(el.dataset.d)); Router.tampilkan({ diam: true }); });
  ctx.aksi('tb_csv', function (el) { var t = TABEL_DATA[el.dataset.tb]; eksporCSV(t.judul || 'data', t.kolom, t.baris); });
  ctx.aksi('tb_pdf', function (el, ev) { var t = TABEL_DATA[el.dataset.tb]; kerjakan(el, function () { return eksporPDF(t.judul || 'Laporan', t.kolom, t.baris); }); });
}
function nilaiEkspor(c, r) { if (c.ekspor) return c.ekspor(r[c.k], r); var v = r[c.k]; if (v == null) return ''; if (typeof v === 'object') return JSON.stringify(v); return String(v); }
function eksporCSV(nama, kolom, baris) {
  kolom = kolom.filter(function (c) { return c.ekspor !== false; });
  var sel = function (s) { s = String(s == null ? '' : s); return /[;"\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  var csv = '\uFEFF' + kolom.map(function (c) { return sel(c.label); }).join(';') + '\n' + baris.map(function (r) { return kolom.map(function (c) { return sel(nilaiEkspor(c, r)); }).join(';'); }).join('\n');
  unduhTeks(nama.replace(/[^\w\-]+/g, '_') + '_' + tglIso() + '.csv', csv, 'text/csv;charset=utf-8');
  catatUnduh('Ekspor Excel', nama, baris.length + ' baris');
}
var URL_JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', URL_QR = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
function eksporPDF(judul, kolom, baris) {
  kolom = kolom.filter(function (c) { return c.ekspor !== false; });
  return muatSkrip(URL_JSPDF).then(function () {
    var doc = new window.jspdf.jsPDF({ orientation: kolom.length > 5 ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
    var W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(), x0 = 12, y = 16, lebar = (W - 24) / kolom.length;
    var kepala = function () { doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text(judul, x0, y); doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.text(namaBimbel() + ' · dicetak ' + tglIndo(tglIso()), W - 12, y, { align: 'right' }); y += 8;
      doc.setFillColor(246, 194, 62); doc.rect(x0, y - 4.5, W - 24, 7, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
      kolom.forEach(function (c, i) { doc.text(String(c.label).slice(0, 28), x0 + 1.5 + i * lebar, y); }); y += 6; doc.setFont('helvetica', 'normal'); };
    kepala();
    baris.forEach(function (r) {
      var sel = kolom.map(function (c) { return doc.splitTextToSize(nilaiEkspor(c, r), lebar - 3).slice(0, 3); }), tinggi = Math.max.apply(null, sel.map(function (s) { return s.length; })) * 3.8 + 2;
      if (y + tinggi > H - 12) { doc.addPage(); y = 16; kepala(); }
      sel.forEach(function (s, i) { doc.text(s, x0 + 1.5 + i * lebar, y); });
      y += tinggi; doc.setDrawColor(220, 210, 190); doc.line(x0, y - 3.5, W - 12, y - 3.5);
    });
    doc.save(judul.replace(/[^\w\-]+/g, '_') + '_' + tglIso() + '.pdf');
    catatUnduh('Ekspor PDF', judul, baris.length + ' baris');
  });
}
function namaBimbel() { return (Sesi.boot && Sesi.boot.setting && Sesi.boot.setting.nama_bimbel) || 'Bimbel Hub'; }

/* ---------- Grafik SVG ---------- */
function grafikGaris(titik, o) {
  o = o || {}; var W = 560, H = o.tinggi || 220, pl = 34, pr = 14, pt = 14, pb = 28;
  var ada = titik.filter(function (t) { return t.nilai != null; });
  if (!ada.length) return '<p class="muted kecil">Belum ada data nilai.</p>';
  var mn = o.min != null ? o.min : Math.max(0, Math.floor((Math.min.apply(null, ada.map(function (t) { return t.nilai; })) - 10) / 10) * 10), mx = o.max != null ? o.max : 100;
  var X = function (i) { return pl + (titik.length === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (titik.length - 1)); }, Y = function (v) { return pt + (1 - (v - mn) / (mx - mn || 1)) * (H - pt - pb); };
  var s = '<svg class="grafik" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Grafik nilai') + '">';
  for (var g = 0; g <= 4; g++) { var v = mn + (mx - mn) * g / 4, y = Y(v); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="#E2E8F0" stroke-dasharray="4 4"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + Math.round(v) + '</text>'; }
  if (o.kkm) { var yk = Y(o.kkm); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yk + '" y2="' + yk + '" stroke="#F43F5E" stroke-width="1.5" stroke-dasharray="6 4"/><text x="' + (W - pr) + '" y="' + (yk - 5) + '" text-anchor="end" style="fill:#E11D48;font-weight:600">KKM ' + o.kkm + '</text>'; }
  var path = '', area = '', awal = null, akhir = null;
  titik.forEach(function (t, i) { if (t.nilai == null) return; var x = X(i), y = Y(t.nilai); path += (path ? 'L' : 'M') + x + ' ' + y; if (awal == null) awal = x; akhir = x; });
  area = path + 'L' + akhir + ' ' + (H - pb) + 'L' + awal + ' ' + (H - pb) + 'Z';
  s += '<path d="' + area + '" fill="#EEF2FF" opacity=".9"/><path d="' + path + '" fill="none" stroke="#4F46E5" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  titik.forEach(function (t, i) {
    var x = X(i); if (t.nilai != null) s += '<circle cx="' + x + '" cy="' + Y(t.nilai) + '" r="4.5" fill="#FFFFFF" stroke="#4F46E5" stroke-width="2.5"><title>' + esc((t.judul ? t.judul + ' — ' : '') + t.label + ': ' + t.nilai) + '</title></circle>';
    if (titik.length <= 12 || i % Math.ceil(titik.length / 10) === 0) s += '<text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(t.label) + '</text>';
  });
  return s + '</svg>';
}
function grafikTumpuk(data, seri, o) {
  o = o || {}; var W = 560, H = o.tinggi || 230, pl = 8, pb = 26, pt = 8;
  var maks = Math.max.apply(null, data.map(function (d) { return seri.reduce(function (s, x) { return s + (d[x.k] || 0); }, 0); }).concat([1]));
  var lb = (W - pl * 2) / data.length, bw = Math.min(46, lb * 0.6);
  var s = '<svg class="grafik" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label || 'Grafik batang') + '"><line x1="0" x2="' + W + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '" stroke="#E2E8F0" stroke-width="1"/>';
  data.forEach(function (d, i) {
    var x = pl + i * lb + (lb - bw) / 2, y = H - pb, tot = 0;
    seri.forEach(function (sr) { var v = d[sr.k] || 0; if (!v) return; var h = v / maks * (H - pb - pt); y -= h; tot += v; s += '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '" fill="' + sr.warna + '" stroke="#FFFFFF" stroke-width="1.5" rx="4"><title>' + esc(d.label + ' · ' + sr.label + ': ' + (o.fmt ? o.fmt(v) : v)) + '</title></rect>'; });
    if (!tot) s += '<rect x="' + x + '" y="' + (H - pb - 3) + '" width="' + bw + '" height="3" fill="#E2E8F0"/>';
    s += '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(d.label) + '</text>';
  });
  return s + '</svg><div class="legenda" style="margin-top:8px">' + seri.map(function (x) { return '<span><i style="background:' + x.warna + '"></i>' + esc(x.label) + '</span>'; }).join('') + '</div>';
}
function batangH(list, kkm) {
  if (!list.length) return '<p class="muted kecil">Belum ada data topik.</p>';
  return '<div class="batang-h">' + list.map(function (t) {
    var lemah = kkm != null && t.nilai < kkm;
    return '<div class="b"><span title="' + esc(t.label) + '">' + esc(t.label) + '</span><div class="progres' + (lemah ? '' : ' mint') + '"><i style="width:' + Math.max(0, Math.min(100, t.nilai)) + '%;' + (lemah ? 'background:#F43F5E' : '') + '"></i></div><b class="angka">' + Math.round(t.nilai) + '</b></div>';
  }).join('') + '</div>';
}

/* ---------- Sampul series (ilustrasi geometris orisinal) ---------- */
var WARNA_SERI = { kuning: '#F59E0B', biru: '#6366F1', pink: '#F43F5E', mint: '#10B981', amber: '#F97316' };
var GRADASI_SERI = { kuning: ['#D97706', '#FBBF24'], biru: ['#4338CA', '#818CF8'], pink: ['#BE123C', '#FB7185'], mint: ['#047857', '#34D399'], amber: ['#C2410C', '#FB923C'] };
function warnaSeri(s) { var w = s.warna; if (WARNA_SERI[w]) return w; var k = Object.keys(WARNA_SERI), h = 0; String(s.mapel || s.nama || '').split('').forEach(function (c) { h += c.charCodeAt(0); }); return k[h % k.length]; }
function sampulSeri(s) {
  var ws = warnaSeri(s), g = GRADASI_SERI[ws], gid = 'gs' + ws, m = String(s.mapel || '').toLowerCase(), N = '#FFFFFF', P = 'rgba(255,255,255,.16)', A = 'rgba(255,255,255,.3)', d = '';
  if (/mat/.test(m)) d = '<rect x="40" y="38" width="64" height="64" rx="8" fill="' + P + '" stroke="' + N + '" stroke-width="2.5"/><path d="M56 70h32M72 54v32" stroke="' + N + '" stroke-width="5" stroke-linecap="round"/><polygon points="132,100 170,36 208,100" fill="' + A + '" stroke="' + N + '" stroke-width="2.5"/><circle cx="246" cy="66" r="28" fill="' + A + '" stroke="' + N + '" stroke-width="2.5"/><path d="M232 66h28" stroke="' + N + '" stroke-width="4"/><circle cx="246" cy="56" r="3" fill="' + N + '"/><circle cx="246" cy="76" r="3" fill="' + N + '"/>';
  else if (/ipa|fis|kim|bio/.test(m)) d = '<path d="M70 34h28M76 34v26l-22 40h60l-22-40V34" fill="' + P + '" stroke="' + N + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M62 86h44l6 14H56z" fill="' + A + '" stroke="' + N + '" stroke-width="2.5"/><circle cx="190" cy="66" r="12" fill="' + A + '" stroke="' + N + '" stroke-width="2.5"/><ellipse cx="190" cy="66" rx="48" ry="18" fill="none" stroke="' + N + '" stroke-width="2.5"/><ellipse cx="190" cy="66" rx="48" ry="18" fill="none" stroke="' + N + '" stroke-width="2.5" transform="rotate(60 190 66)"/><ellipse cx="190" cy="66" rx="48" ry="18" fill="none" stroke="' + N + '" stroke-width="2.5" transform="rotate(-60 190 66)"/>';
  else if (/ingg|bahasa|eng/.test(m)) d = '<rect x="46" y="36" width="96" height="62" rx="12" fill="' + P + '" stroke="' + N + '" stroke-width="2.5"/><path d="M70 98l-8 16 22-16" fill="' + P + '" stroke="' + N + '" stroke-width="2.5" stroke-linejoin="round"/><text x="94" y="76" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="26" fill="' + N + '">Aa</text><path d="M168 40h62a10 10 0 0 1 10 10v54h-62a10 10 0 0 0-10 10z" fill="' + A + '" stroke="' + N + '" stroke-width="2.5"/><path d="M184 60h40M184 74h40M184 88h28" stroke="' + N + '" stroke-width="2.5" stroke-linecap="round"/>';
  else d = '<path d="M60 38h70v72H60z" fill="' + P + '" stroke="' + N + '" stroke-width="2.5"/><path d="M74 56h42M74 70h42M74 84h28" stroke="' + N + '" stroke-width="2.5" stroke-linecap="round"/><path d="M170 104l40-66 14 8-40 66-18 8z" fill="' + A + '" stroke="' + N + '" stroke-width="2.5" stroke-linejoin="round"/><circle cx="252" cy="52" r="16" fill="' + A + '" stroke="' + N + '" stroke-width="2.5"/>';
  return '<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + g[0] + '"/><stop offset="1" stop-color="' + g[1] + '"/></linearGradient></defs><rect width="300" height="130" fill="url(#' + gid + ')"/><circle cx="286" cy="120" r="48" fill="#fff" opacity=".1"/><circle cx="16" cy="8" r="30" fill="#fff" opacity=".1"/>' + d + '</svg>';
}

/* ---------- Pemutar YouTube (IFrame API, dimuat saat perlu) ---------- */
function idYoutube(url) { var m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(String(url)) ? String(url) : ''); }
var Pemutar = {
  api: null,
  siapkanAPI: function () {
    if (this.api) return this.api;
    this.api = new Promise(function (ok, gagal) {
      if (window.YT && window.YT.Player) return ok(window.YT);
      var lama = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = function () { if (lama) lama(); ok(window.YT); };
      muatSkrip('https://www.youtube.com/iframe_api').catch(gagal); setTimeout(function () { gagal(new Error('timeout')); }, 8000);
    });
    return this.api;
  },
  pasang: function (wadah, url, mulai, kejadian) {
    var vid = idYoutube(url); if (!vid) { wadah.innerHTML = '<div style="display:grid;place-items:center;color:#fff">Tautan video tidak valid</div>'; return Promise.resolve(null); }
    var div = document.createElement('div'); wadah.innerHTML = ''; wadah.appendChild(div);
    return this.siapkanAPI().then(function (YT) {
      return new Promise(function (ok) {
        var p = new YT.Player(div, { videoId: vid, playerVars: { start: Math.floor(mulai || 0), rel: 0, modestbranding: 1, playsinline: 1 }, events: { onReady: function () { ok(p); }, onStateChange: function (e) { if (kejadian) kejadian(e.data, p); } } });
      });
    }).catch(function () { wadah.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + vid + '?start=' + Math.floor(mulai || 0) + '&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Video materi"></iframe>'; return null; });
  }
};
function menitDetik(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

/* ---------- Kwitansi PDF (jsPDF di browser, QR ber-HMAC dari server) ---------- */
function cetakKwitansi(k) {
  return Promise.all([muatSkrip(URL_JSPDF), muatSkrip(URL_QR)]).then(function () {
    var doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a5', orientation: 'landscape' }), W = 210, y = 16;
    doc.setFillColor(251, 241, 225); doc.rect(0, 0, W, 148, 'F');
    doc.setDrawColor(31, 42, 68); doc.setLineWidth(0.8); doc.roundedRect(8, 8, W - 16, 132, 4, 4, 'S');
    doc.setFillColor(246, 194, 62); doc.roundedRect(8, 8, W - 16, 18, 4, 4, 'F'); doc.rect(8, 18, W - 16, 8, 'F'); doc.line(8, 26, W - 8, 26);
    doc.setTextColor(31, 42, 68); doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.text(k.nama_bimbel || 'Bimbel Hub', 14, 19.5);
    doc.setFontSize(12); doc.text('KWITANSI', W - 14, 16, { align: 'right' }); doc.setFontSize(9); doc.text(k.no_kwitansi, W - 14, 21.5, { align: 'right' });
    y = 33; doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    if (k.alamat) { doc.text(String(k.alamat).slice(0, 110), 14, y); y += 5; }
    var info = [['Tanggal', tglIndo(k.tanggal)], ['Diterima dari', k.diterima_dari], ['Metode', k.metode + (k.no_referensi ? ' · Ref ' + k.no_referensi : '')]];
    info.forEach(function (r) { doc.setFont('helvetica', 'bold'); doc.text(r[0], 14, y); doc.setFont('helvetica', 'normal'); doc.text(': ' + r[1], 44, y); y += 5; });
    y += 2; doc.setFillColor(31, 42, 68); doc.rect(14, y - 4, 140, 6, 'F'); doc.setTextColor(255, 253, 248); doc.setFont('helvetica', 'bold');
    doc.text('Rincian', 16, y); doc.text('Jumlah', 152, y, { align: 'right' }); doc.setTextColor(31, 42, 68); y += 6; doc.setFont('helvetica', 'normal');
    k.items.forEach(function (it) {
      doc.text(doc.splitTextToSize(it.murid + ' — ' + it.nama_tagihan, 100)[0], 16, y); doc.text(rupiah(it.jumlah), 152, y, { align: 'right' }); y += 4.5;
      if (it.potongan) { doc.setFontSize(7.5); doc.text('  (harga ' + rupiah(it.jumlah_asal) + ', potongan ' + rupiah(it.potongan) + (it.alasan_potongan ? ' · ' + it.alasan_potongan : '') + ')', 16, y); doc.setFontSize(9); y += 4; }
    });
    doc.line(14, y - 2, 154, y - 2); doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.text('TOTAL', 16, y + 3); doc.text(rupiah(k.total), 152, y + 3, { align: 'right' });
    if (k.kelebihan) { doc.setFontSize(8); doc.setFont('helvetica', 'normal'); doc.text('Transfer ' + rupiah(k.jumlah_transfer) + ' · kelebihan ' + rupiah(k.kelebihan) + ' dicatat', 16, y + 8); }
    var qr = window.qrcode(0, 'M'); qr.addData(k.url_verifikasi || k.kode_qr); qr.make();
    var n = qr.getModuleCount(), ukuran = 40, sel = ukuran / n, qx = W - 14 - ukuran, qy = 34;
    doc.setFillColor(255, 255, 255); doc.rect(qx - 2, qy - 2, ukuran + 4, ukuran + 4, 'F'); doc.setFillColor(31, 42, 68);
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) doc.rect(qx + c * sel, qy + r * sel, sel + 0.02, sel + 0.02, 'F');
    doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.text('Pindai untuk cek keaslian', qx + ukuran / 2, qy + ukuran + 5, { align: 'center' });
    doc.setFillColor(191, 227, 208); doc.roundedRect(qx - 2, qy + ukuran + 9, ukuran + 4, 9, 4, 4, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text('LUNAS', qx + ukuran / 2, qy + ukuran + 15, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.text('Kwitansi elektronik sah tanpa tanda tangan basah. Kode: ' + k.kode_qr, 14, 134);
    doc.save(k.no_kwitansi + '.pdf');
    catatUnduh('Kwitansi PDF', k.no_kwitansi, rupiah(k.total));
  });
}
