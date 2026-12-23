/* Tủ sách: đọc slide, đề cương, đề cũ ngay trong web. Ảnh từng trang nằm ở docs/<mã>/<số trang>.webp, dựng bằng máy từ PDF gốc.
   Sách Võ Bá Tầm có bản quyền, KHÔNG nằm trên web: người đọc tự mở file trên máy mình, trình duyệt cất giúp, không gửi đi đâu. */
(function () {
'use strict';
const SLIDE = 'Slide môn CI2139, ThS. Trần Tiến Đắc';
const BO = [
  ['Slide bài giảng', [['c1', 'C1. Giới thiệu môn học', 16], ['c2', 'C2. Tính năng cơ lý của vật liệu', 46], ['c3', 'C3. Yêu cầu và phương pháp thiết kế', 37], ['c4', 'C4. Cấu kiện chịu uốn', 80], ['c5', 'C5. Chịu cắt và xoắn', 58], ['c6', 'C6. Cấu kiện chịu nén', 37], ['c7', 'C7. Cấu kiện chịu kéo', 14], ['c8', 'C8. Nứt và võng', 61]]],
  ['Bài tập CEAC, có lời giải', [['ceac1', 'CEAC chương 1', 13], ['ceac2', 'CEAC chương 2', 27], ['ceac3', 'CEAC chương 3', 69], ['ceac4', 'CEAC chương 4. Chịu uốn', 71], ['ceac5', 'CEAC chương 5. Cắt và xoắn', 44], ['ceac6', 'CEAC chương 6. Chịu nén', 52], ['ceac7', 'CEAC chương 7. Chịu kéo', 27], ['ceac8', 'CEAC chương 8. Nứt và võng', 30]]],
  ['Đề thi và bảng tra', [['de1225', 'Đề cuối kỳ 22/12/2025', 1], ['de0525', 'Đề cuối kỳ 23/5/2025', 1], ['bangthep', 'Bảng tra tiết diện cốt thép', 3], ['dcmh', 'Đề cương môn học CI2139', 7]]]
];
const SACH = Object.fromEntries(BO.flatMap(x => x[1]).map(([id, ten, n]) => [id, { id, ten, n }])), DS = Object.keys(SACH);
const nguon = id => /^ceac/.test(id) ? 'Tài liệu bài tập của CEAC - Học thuật Xây dựng Bách khoa, Ban Học thuật, 2026' : /^c\d$/.test(id) ? SLIDE : id === 'bangthep' ? 'Người soạn: ThS. Trần Tiến Đắc' : id === 'dcmh' ? 'Khoa Kỹ thuật Xây dựng, ĐH Bách khoa TP.HCM' : 'Ảnh chụp đề của Khoa Kỹ thuật Xây dựng, ĐH Bách khoa TP.HCM';
/* sách Võ Bá Tầm: trang PDF = trang in trừ 2 */
const VBT = [['Uốn, chữ nhật', 61], ['Bài tập chữ nhật', 70], ['Chữ T', 88], ['Lực cắt', 120], ['Bài tập cắt', 133], ['Nén đúng tâm', 161], ['Nén lệch tâm', 171], ['Biểu đồ tương tác', 209], ['Kéo', 223], ['Nứt, võng', 237], ['Uốn xoắn', 264]];
const kd = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(), html = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let goc = '', ngoai = '', co = 100, tim = '', quanSat = null, rongCu = innerWidth, xoay = () => {};
addEventListener('resize', () => { if (innerWidth !== rongCu) { rongCu = innerWidth; xoay(); } });
const lk = (id, n) => `${ngoai}#tai-lieu-${id}${n ? '-' + n : ''}"${ngoai ? ' target="_blank" rel="noopener' + '"' : ''}`; // kèm luôn dấu đóng của href
const A = (id, n, ruot, lop = 'lk') => `<a class="${lop}" href="${lk(id, n)}>${ruot}</a>`;

/* tải chữ để tìm và cỡ trang, chỉ khi cần */
let doi = null; const napChu = () => window.CHU_SACH ? Promise.resolve() : doi = doi || new Promise((ok, hong) => { const s = document.createElement('script'); s.src = goc + 'docs/chu.js'; s.onload = ok; s.onerror = () => { doi = null; hong(); }; document.head.append(s); });

/* kệ riêng: file trên máy người đọc, cất trong IndexedDB của trình duyệt */
const kho = (che, viec) => new Promise((ok, hong) => { const r = indexedDB.open('btct_sach', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onerror = () => hong(r.error); r.onsuccess = () => { const g = r.result.transaction('f', che), k = viec(g.objectStore('f')); g.oncomplete = () => { r.result.close(); ok(k.result); }; g.onerror = g.onabort = () => hong(g.error); }; });
async function veKe() {
  const o = document.querySelector('#ke-rieng'); if (!o) return;
  let ten = []; try { ten = await kho('readonly', s => s.getAllKeys()); } catch (e) { o.innerHTML = '<p class="mo">Trình duyệt này không cho cất file (thường do chế độ ẩn danh).</p>'; return; }
  o.innerHTML = ten.map(t => `<div class="ke-file"><b>${html(t)}</b><span><button type="button" class="nut nho" data-mofile="${html(t)}">Mở</button><button type="button" class="nut nho" data-gofile="${html(t)}">Gỡ</button></span>${/vo ba tam/.test(kd(t)) ? `<p class="nhay">Nhảy tới: ${VBT.map(([n, p]) => `<button type="button" class="nut nho" data-mofile="${html(t)}" data-p="${p - 2}">${n}, tr.${p}</button>`).join('')}</p>` : ''}</div>`).join('') || '<p class="mo">Chưa có file nào.</p>';
}
async function moFile(t, p) {
  const rong = innerWidth >= 900, tab = rong ? null : window.open('', '_blank'); let f; try { f = await kho('readonly', s => s.get(t)); } catch (e) {} if (!f) { if (tab) tab.close(); return; }
  const u = URL.createObjectURL(f) + (p ? '#page=' + p : ''); if (tab) { tab.location = u; return; } if (!rong) { location.href = u; return; }
  const k = document.querySelector('#khung-pdf'); k.innerHTML = `<div class="dong" style="justify-content:space-between;margin:12px 0"><b>${html(t)}</b><button type="button" class="nut nho" data-dongpdf>Đóng sách</button></div>`; const i = document.createElement('iframe'); i.src = u; i.title = t; k.append(i); k.scrollIntoView({ block: 'start' });
}

/* kết quả tìm trong toàn bộ tủ */
async function veTim() {
  const o = document.querySelector('#kq-sach'); if (!o) return; const k = kd(tim).trim(); if (k.length < 2) { o.innerHTML = ''; return; }
  if (!window.CHU_SACH) o.innerHTML = '<p class="mo">Đang mở mục tìm…</p>'; try { await napChu(); } catch (e) { o.innerHTML = '<p class="mo">Không tải được mục tìm. Kiểm tra mạng rồi thử lại.</p>'; return; }
  if (kd(tim).trim() !== k) return; const tu = k.split(/\s+/), r = [];
  for (const id of DS) (window.CHU_SACH[id] || []).forEach((c, i) => { const x = kd(c); if (!tu.every(w => x.includes(w))) return; const v = x.indexOf(k), j = v < 0 ? x.indexOf(tu[0]) : v; r.push({ d: v < 0 ? 0 : 1, id, i: i + 1, c: c.length === x.length ? c.slice(Math.max(0, j - 40), j + 80) : '' }); });
  if (r.some(x => x.d)) r.splice(0, r.length, ...r.filter(x => x.d)); // có trang chứa đúng cụm thì chỉ hiện các trang đó
  r.sort((a, b) => b.d - a.d); o.innerHTML = r.length ? `<p class="mo">${r.length} trang có chữ này${r.length > 24 ? ', hiện 24 trang đầu' : ''}.</p><ul class="kq">${r.slice(0, 24).map(x => `<li>${A(x.id, x.i, `<b>${html(SACH[x.id].ten)}, trang ${x.i}</b>`)}${x.c ? `<span class="mo">… ${html(x.c)} …</span>` : ''}</li>`).join('')}</ul>` : '<p class="mo">Không thấy. Thử từ ngắn hơn, ví dụ “uốn dọc”. Chữ nằm trong hình hoặc công thức thì không tìm được.</p>';
}
const oTim = () => `<div class="tim"><input id="tim-sach" type="search" placeholder="Tìm trong slide, CEAC: uốn dọc, cốt đai, neo…" aria-label="Tìm chữ trong tủ sách" value="${html(tim)}"></div><div id="kq-sach" aria-live="polite"></div>`;

const ke = () => `<section class="the tu-sach" id="tu-sach"><h2>Tủ sách</h2><p class="mo">Bấm vào là đọc ngay trong web, không cần tải về.${ngoai ? ' Bản này không kèm ảnh slide nên sẽ mở sang web chính, cần có mạng.' : ''}</p>${ngoai ? '' : oTim()}
  ${BO.map(([n, ds]) => `<h3>${n}</h3><div class="gay">${ds.map(([id, ten, t]) => `<a class="cuon ${/^c\d$/.test(id) ? 'sl' : ''}" href="${lk(id)}><b>${ten}</b><span>${t} trang</span></a>`).join('')}</div>`).join('')}
  <h3>Kệ riêng: sách có bản quyền</h3><p>Sách <b>Kết cấu bê tông cốt thép, tập 1 (Võ Bá Tầm)</b> có bản quyền nên không đăng lên web. Bạn chọn file có sẵn trên máy, lần sau vào web là đọc tiếp được. File chỉ nằm trong trình duyệt này, <b>không gửi đi đâu</b>.</p>
  <label class="nut chinh chon-file">Chọn file PDF trên máy<input type="file" id="them-sach" accept="application/pdf,.pdf" multiple></label><div id="ke-rieng"></div><div id="khung-pdf"></div>
  <p class="nho-chu mo">Sách Võ Bá Tầm viết theo TCXDVN 356:2005. Lấy cách làm, đừng chép hệ số: đề thi theo TCVN 5574:2018.</p></section>`;

function doc(khung, id, n) {
  const b = SACH[id], v = DS.indexOf(id), ke1 = d => SACH[DS[v + d]]; n = Math.min(b.n, Math.max(1, n || 1));
  khung.innerHTML = `<section class="doc-sach"><div class="thanh-doc"><a class="nut nho" href="#tai-lieu">← Tủ sách</a><b class="ten-sach">${b.ten}</b>
    <span class="so-trang"><button type="button" class="nut nho" data-lui aria-label="Trang trước">‹</button><label><i class="chu-tr">Trang </i><input id="toi-trang" inputmode="numeric" value="${n}" aria-label="Số trang"> / ${b.n}</label><button type="button" class="nut nho" data-toi aria-label="Trang sau">›</button></span>
    <span class="phong-chu"><button type="button" class="nut nho" data-co-sach="-20" aria-label="Thu nhỏ">−</button><button type="button" class="nut nho" data-co-sach="20" aria-label="Phóng to">+</button></span></div>
    <p class="mo nho-chu">${nguon(id)}. Dùng để học, bản quyền thuộc tác giả.</p>${oTim()}
    <div class="cac-trang" style="--co-sach:${co}%;--ti:${co / 100}">${Array.from({ length: b.n }, (_, i) => { const c = window.CO_SACH && window.CO_SACH[id] && window.CO_SACH[id][i] || [1080, id === 'bangthep' ? 830 : 1500]; return `<figure id="tr-${i + 1}" data-n="${i + 1}"><img src="${goc}docs/${id}/${i + 1}.webp" width="${c[0]}" height="${c[1]}" loading="lazy" decoding="async" alt="${b.ten}, trang ${i + 1}"><figcaption>trang ${i + 1}</figcaption></figure>`; }).join('')}</div>
    <div class="dong" style="justify-content:space-between">${ke1(-1) ? A(ke1(-1).id, 0, '← ' + ke1(-1).ten, 'nut') : '<i></i>'}${ke1(1) ? A(ke1(1).id, 0, ke1(1).ten + ' →', 'nut') : ''}</div></section>`;
  let gio = 0; if (quanSat) quanSat.disconnect(); const o = khung.querySelector('#toi-trang');
  const di = (k, muot) => { k = Math.min(b.n, Math.max(1, k | 0)); const f = khung.querySelector('#tr-' + k); if (!f) return; gio = Date.now() + (muot ? 700 : 300); o.value = k; f.scrollIntoView({ block: 'start', behavior: muot ? 'smooth' : 'auto' }); history.replaceState(null, '', `#tai-lieu-${id}-${k}`); };
  quanSat = new IntersectionObserver(es => { if (Date.now() < gio) return; const e = es.find(x => x.isIntersecting); if (e && document.activeElement !== o) { o.value = e.target.dataset.n; history.replaceState(null, '', `#tai-lieu-${id}-${o.value}`); } }, { rootMargin: '-35% 0px -60% 0px' });
  khung.querySelectorAll('figure').forEach(f => quanSat.observe(f)); khung.diTrang = d => di(+o.value + d, true); o.onchange = () => di(+o.value || 1); o.onfocus = () => o.select();
  requestAnimationFrame(() => di(n));
  xoay = () => { if (!document.contains(o)) return; gio = Date.now() + 700; clearTimeout(doc.t); doc.t = setTimeout(() => di(+o.value || 1), 150); }; // xoay máy hay đổi cỡ cửa sổ vẫn ở đúng trang
}
/* gọi từ app.js. Trả về true nếu đang mở một cuốn */
window.TU_SACH = {
  ke, laSach: d => !!SACH[d.split('-')[0]],
  dat(g, mang) { goc = g; ngoai = mang; },
  doc(khung, d) { const [id, n] = d.split('-'); const ve = () => doc(khung, id, +n); window.CO_SACH ? ve() : napChu().then(ve, ve); },
  sauKe() { veKe(); if (tim) veTim(); }, dong() { if (quanSat) quanSat.disconnect(); quanSat = null; },
  /* “C6 tr.14, 16–18” trong lời giải thành chỗ bấm được */
  noi: t => t.replace(/CEAC,? chương ([1-8]),? (tr\.|trang )(\d+)/g, (x, c, _, p) => A('ceac' + c, p, x)).replace(/\bC([1-8]) tr\.(\d+(?:[–-]\d+)?(?:, \d+(?:[–-]\d+)?)*)/g, (x, c, ds) => { const [dau, ...con] = ds.split(', '), mot = (y, chu) => A('c' + c, parseInt(y), chu); return [mot(dau, `C${c} tr.${dau}`), ...con.map(y => mot(y, y))].join(', '); })
};
document.addEventListener('input', e => { if (e.target.id === 'tim-sach') { tim = e.target.value; clearTimeout(veTim.t); veTim.t = setTimeout(veTim, 200); } });
document.addEventListener('change', async e => { if (e.target.id !== 'them-sach') return; const o = document.querySelector('#ke-rieng'); for (const f of e.target.files) try { await kho('readwrite', s => s.put(f, f.name.normalize('NFC'))); } catch (x) { o.innerHTML = '<p class="mo">Không cất được file, có thể trình duyệt hết chỗ.</p>'; return; } e.target.value = ''; veKe(); });
document.addEventListener('click', e => { const x = e.target.closest('button'); if (!x) return; const d = x.dataset, k = document.querySelector('#khung');
  if (d.mofile !== undefined) moFile(d.mofile, +d.p || 0); else if (d.gofile !== undefined) { const hop = document.querySelector('#khung-pdf'); kho('readwrite', s => s.delete(d.gofile)).then(() => { hop.innerHTML = ''; veKe(); }); }
  else if (d.dongpdf !== undefined) document.querySelector('#khung-pdf').innerHTML = ''; else if (d.lui !== undefined) k.diTrang(-1); else if (d.toi !== undefined) k.diTrang(1);
  else if (d.coSach) { co = Math.min(200, Math.max(60, co + +d.coSach)); const c = document.querySelector('.cac-trang'), n = +document.querySelector('#toi-trang').value; c.style.setProperty('--co-sach', co + '%'); c.style.setProperty('--ti', co / 100); document.querySelector('#tr-' + n).scrollIntoView({ block: 'start' }); } });
})();
