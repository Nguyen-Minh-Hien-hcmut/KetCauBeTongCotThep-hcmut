/* Điều phối giao diện. Không cần bước dựng: mở index.html là chạy. */
(function () {
'use strict';
const { CH, DE, DANG, NHOM, GOI, BUOC, TRANG, BAI, THI, GOC, KY, IN } = window.DL, T = window.TINH, MAY = window.MAY || {}, CUOI = TRANG.length;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const khung = $('#khung');
const REPO = CH.repo;
const goc = !window.LE && /github\.io$|^localhost$|^127\.|^$/.test(location.hostname) ? '' : REPO;
const LE = window.LE && !REPO; // bản một file, không có địa chỉ web: không dẫn tới PDF

/* ---- lưu trạng thái ---- */
const KHOA = 'onthi_' + CH.khoa;
const S = { xong: {}, tl: {}, hoc: null, thi: CH.thi, co: '0', mau: '', sang: true, linhVat: true, hieuUng: true, muoi: true, v: 3, daBao: 0, thiTu: 0, the: {}, nk: {}, ngay: {}, duong: {}, dongHo: {}, lamThi: {} };
const GIAM = matchMedia('(prefers-reduced-motion: reduce)').matches;
let KH = null; // lịch đã tính, bỏ đi mỗi khi có gì đổi
const nap = d => { if (!d || typeof d !== 'object') return; Object.assign(S, d); if ((d.v || 1) < 2) Object.assign(S, { mau: '', sang: true, linhVat: true, hieuUng: true, muoi: true, daBao: 0 }); if ((d.v || 1) < 3) { if ((CH.thiCu || []).includes(S.thi)) { S.thi = CH.thi; S.thiTu = 0; } for (const k of ['che', 'sau', 'khoi', 'xongKieu', 'day', 'dayTu', 'batDau']) delete S[k]; } S.v = 3; KH = null; }; // bản 1 mặc định tắt linh vật: lên bản 2 thì bật một lần, giữ nguyên tiến độ
try {
  const moi = localStorage.getItem(KHOA);
  if (moi) nap(JSON.parse(moi));
} catch (e) {}
const luu = () => { KH = null; try { localStorage.setItem(KHOA, JSON.stringify(S)); } catch (e) {} };

/* ---- chữ và công thức ---- */
const so = (x, n = 2) => (Math.abs(x) >= 1000 ? x.toFixed(0) : Math.abs(x) >= 100 ? x.toFixed(1) : x.toFixed(n)).replace('.', ',');
function M(t) {
  return (window.TU_SACH ? window.TU_SACH.noi(String(t)) : String(t)).replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_, a, b) => {
    const tex = (a || b).replace(/(\d),(?=\d)/g, '$1{,}');
    const manh = a ? tex.split(/\\qquad|\\quad/).map(x => x.trim()).filter(Boolean) : [];
    if (manh.length > 1 && !/\\begin/.test(tex)) try { return `<div class="ctg">${manh.map(x => window.katex.renderToString(x, { displayMode: true, throwOnError: true, strict: false })).join('')}</div>`; } catch (e) {}
    try { return window.katex.renderToString(tex, { displayMode: !!a, throwOnError: false, strict: false }); } catch (e) { return `<code>${a || b}</code>`; }
  });
}
const anh = h => (window.ANH && window.ANH[h]) || `hinh/${h}`;
const anhTrang = n => { const f = `t${String(n).padStart(2, '0')}.webp`; return (window.ANH && window.ANH[f]) || `trang/${f}`; };
const lkTrang = n => `<button type="button" class="lk" data-trang="${n}">trang ${n}</button>`;
const hinh = (ds, nho = true) => ds.map(h => `<div class="hinh ${nho ? 'nho' : ''}"><button type="button" data-phong="${h}" aria-label="Phóng to hình"><img src="${anh(h)}" data-h="${h}" alt="Hình minh họa" loading="lazy"></button></div>`).join('');
const gp = m => { m = Math.round(m); return m >= 2880 ? `${Math.floor(m / 1440)} ngày ${Math.floor(m % 1440 / 60)} giờ` : m < 60 ? `${m} phút` : `${Math.floor(m / 60)} giờ${m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''}`; };
const hh = d => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/* ---- mức nắm và dự báo ---- */
const TONG = DANG.reduce((s, d) => s + d.d.reduce((a, b) => a + b), 0);
DANG.forEach(d => { d.tong = d.d.reduce((a, b) => a + b); d.pt = d.tong / TONG; });
// Thử ngược: bỏ một đề ra, xem các đề còn lại đã có đủ dạng của nó chưa
const THUNGUOC = DE.map((e, i) => DANG.reduce((s, d) => s + (d.d.some((x, j) => j !== i && x > 0) ? d.d[i] : 0), 0) / e.tong);
const PHUBQ = DE.length < 3 ? 1 : THUNGUOC.reduce((s, x, i) => s + x * DE[i].tong, 0) / TONG;
const NAM = { chua: 0.3, thu: 0.5, xem: 0.65, dung: 0.85 };
const coLam = t => Object.values(t || {}).some(x => x && x.v !== undefined && x.v !== '' && x.ok !== undefined); // bỏ trống không tính là đã làm
const coDung = t => Object.values(t || {}).some(x => x && x.ok === true);
const oTinh = b => b.hoi.map((q, i) => i).filter(i => !b.hoi[i].phu); // ô phụ không tính vào trạng thái và điểm
function trangBai(id) {
  const b = BAI[id], t = S.tl[id]; if (!t) return '';
  const du = oTinh(b).every(i => t[i] && t[i].ok); if (du) return t.xem ? 'x' : 'd';
  return (coLam(t) && oTinh(b).some(i => t[i] && t[i].ok === false)) || t.xem ? 's' : '';
}
function nam(dang) {
  let m = NAM.chua;
  for (const [id, b] of Object.entries(BAI)) if (b.dang.includes(dang)) { const k = trangBai(id); m = Math.max(m, k === 'd' ? NAM.dung : k === 'x' ? NAM.xem : coDung(S.tl[id]) ? NAM.thu : 0); }
  return m;
}
const duBao = () => 10 * PHUBQ * DANG.reduce((s, d) => s + d.pt * nam(d.id), 0);
/* ---- lịch học 1–3 ngày ----
   Người học chọn gói rồi sửa từng ngày: ngày nào, từ mấy giờ tới mấy giờ, học thật bao lâu. Xếp bước vào ngày do D.xepNgay lo (tờ kẹp dùng chung).
   S.hoc = null thì web tự gợi ý theo số ngày còn lại; bấm hay sửa gì thì lưu lại đúng lựa chọn đó. */
const bBuoc = id => BUOC.find(b => b.id === id), THU7 = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
const gioThi = () => { const d = new Date(S.thi); return isNaN(d) ? new Date(CH.thi) : d; };
const khoaNgay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tuNgay = s => new Date(s + 'T00:00'), themNgay = (s, n) => { const d = tuNgay(s); d.setDate(d.getDate() + n); return khoaNgay(d); };
const phutNgay = s => { const [h, m] = String(s || '').split(':'); return +h * 60 + +m; }, gioChu = p => `${String(Math.floor(p / 60) % 24).padStart(2, '0')}:${String(Math.round(p) % 60).padStart(2, '0')}`;
const BUA = [[12 * 60, 60, 'Ăn trưa, nghỉ'], [18 * 60 + 30, 45, 'Ăn tối, nghỉ']], coBua = (a, z) => BUA.filter(([m, d]) => a <= m - 30 && z >= m + d);
const trong = (a, z) => Math.max(0, z - a - coBua(a, z).reduce((s, x) => s + x[1], 0)); // số phút học được trong khung giờ, đã trừ bữa ăn
const conNgay = () => Math.round((tuNgay(khoaNgay(gioThi())) - tuNgay(khoaNgay(new Date()))) / 864e5);
const goiY = () => { const n = conNgay(); return n >= 3 ? 'n3' : n === 2 ? 'n2' : '8'; };
function hocMac(id) { // lịch mặc định của một gói: các ngày sát trước ngày thi, không lùi về quá khứ
  const g = GOI.find(x => x.id === id) || GOI[0], n = g.cap.length, nay = khoaNgay(new Date()); let d = themNgay(khoaNgay(gioThi()), -n); if (d < nay) d = nay;
  return { ngay: g.cap.map((p, i) => ({ d: themNgay(d, i), tu: g.tu, den: g.den, p })) };
}
const hoc = () => S.hoc && Array.isArray(S.hoc.ngay) && S.hoc.ngay.length ? S.hoc : hocMac(goiY());
const goiDang = h => h.ngay.length > 1 ? 'n' + h.ngay.length : (GOI.find(g => g.cap.length === 1 && g.cap[0] === h.ngay[0].p) || {}).id;
function tinhKH() {
  const nay = new Date(), homNay = khoaNgay(nay), nayP = Math.ceil((nay.getHours() * 60 + nay.getMinutes()) / 5) * 5, ngayThi = khoaNgay(gioThi()), thiP = phutNgay(hh(gioThi())), co = new Set();
  const ngay = hoc().ngay.map(x => {
    const a = phutNgay(x.tu), z = phutNgay(x.den), r = { ...x, loi: '', luu: '', cap: 0, viec: [], qua: x.d < homNay };
    if (!x.d || isNaN(tuNgay(x.d))) r.loi = 'Chọn ngày học.'; else if (co.has(x.d)) r.loi = 'Trùng với ngày ở trên, chọn ngày khác.'; else if (x.d > ngayThi) r.loi = 'Ngày này sau ngày thi.'; else if (!(z > a)) r.loi = 'Giờ kết thúc phải sau giờ bắt đầu.';
    co.add(x.d); if (r.loi) return r;
    let cuoi = z; if (x.d === ngayThi) { cuoi = Math.min(z, thiP - 90); r.luu = 'Đây là ngày thi: lịch dừng trước giờ thi 90 phút.'; if (cuoi - a < 30) { r.loi = 'Ngày thi không còn đủ giờ để học. Chọn ngày trước đó.'; return r; } }
    const tong = trong(a, cuoi), tu = x.d === homNay ? Math.max(a, nayP) : a;
    if (x.p > tong) r.luu += ` Khung giờ này trừ bữa ăn còn ${gp(tong)}, lịch xếp theo số đó.`;
    if (!r.qua && nayP >= cuoi && x.d === homNay) r.het = true;
    r.cap = r.qua || r.het ? 0 : Math.round(Math.min(x.p, tong) * trong(tu, cuoi) / tong); r.bd = tu; r.kt = cuoi; return r; });
  const xep = ngay.filter(x => !x.loi).sort((a, b) => a.d < b.d ? -1 : 1), L = window.DL.xepNgay(xep.map(x => x.cap), S.xong);
  xep.forEach((x, i) => { const n = L.ngay[i], bua = coBua(x.bd, x.kt).slice(); let t = x.bd;
    const dat = (p, v) => { while (bua.length && (t >= bua[0][0] - 30 || t + p > bua[0][0] + 45)) { const [, d, ten] = bua.shift(); x.viec.push({ t, e: t + d, an: ten }); t += d; } x.viec.push({ t, e: t + p, ...v }); t += p; };
    if (!n.b.length) return; if (n.on) dat(n.on, { on: 1 }); n.b.forEach(y => { dat(y.p, { b: y.b, muc: y.muc, p: y.p }); t += y.nghi; }); x.xongLuc = x.viec[x.viec.length - 1].e; });
  return { ngay, xep, bo: L.bo, viec: xep.flatMap(x => x.viec.filter(v => v.b).map(v => ({ ...v, d: x.d }))) };
}
const keHoach = () => KH || (KH = tinhKH());
const mucB = b => (keHoach().viec.find(v => v.b.id === b.id) || {}).muc || 'du', phutB = b => b.phut[mucB(b)];
const buocKe = tru => { const L = keHoach(), v = L.viec.find(x => x.b.id !== tru); if (v) return v.b; return L.xep.some(x => x.cap) ? null : BUOC.find(b => !S.xong[b.id] && b.id !== tru) || null; };
const noi = b => { const m = mucB(b), k = m[0].toUpperCase() + m.slice(1); return { ...b, lam: b['lam' + k] || b.lam, bai: b['bai' + k] || b.bai }; }; // rút gọn thì đổi cách học và bớt bài
const tenNgay = s => { const k = Math.round((tuNgay(s) - tuNgay(khoaNgay(new Date()))) / 864e5), d = tuNgay(s); return `${k === 0 ? 'Hôm nay, ' : k === 1 ? 'Ngày mai, ' : ''}${THU7[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`; };
const gioHoc = p => p % 60 ? `${Math.floor(p / 60)} giờ ${p % 60}` : `${p / 60} giờ`;

/* ---- trang lộ trình ---- */
const cham = b => `<span class="cham" aria-hidden="true">${b.bai.map(x => `<i class="${trangBai(x)}"></i>`).join('')}</span>`;
const tenTrang = ({ tr }) => `trang ${tr.length > 1 && tr.every((n, i) => !i || n === tr[i - 1] + 1) ? `${tr[0]}–${tr[tr.length - 1]}` : tr.length > 4 ? `${tr[0]}–${tr[tr.length - 1]}` : tr.join(', ')}`;
function lienKet(b) { return b.thi ? `#thi-${b.thi}` : `#hoc-${b.id}`; }
const ngayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const chuaNhapGio = () => S.thi === CH.thi && !S.thiTu;

/* Công trình: mỗi dạng là một tầng. Có thép = chưa luyện; bê tông dâng theo mức nắm; ôn đúng lại vào ngày khác = đủ cường độ. */
function nha() {
  const ds = BUOC.filter(b => b.dang.length && b.nhom !== 'thi').map(b => DANG.find(d => d.id === b.dang[0])), H = 38, day = 352; let ke = null;
  const tang = ds.map((d, i) => {
    const y = day - (i + 1) * H, p = Math.max(0, Math.min(1, (nam(d.id) - .3) / .55)), cung = !!S.duong[d.id]; if (p < 1 && ke === null) ke = i;
    const tt = cung ? 'đủ cường độ' : p >= 1 ? 'đã đổ, mai ôn lại' : p > 0 ? 'đang đổ dở' : 'mới có cốt thép', cot = [62, 138, 214];
    return `<a href="${lienKet(BUOC.find(b => b.dang[0] === d.id && b.nhom !== 'thi'))}" class="tang nh-${d.nhom}" aria-label="Dạng ${d.so}, ${d.ten}: ${tt}"><rect class="vien" x="52" y="${y}" width="182" height="${H}" fill="var(--bg-surface-solid)" fill-opacity=".55" stroke="var(--border-strong)" stroke-width="1"/>
      <g stroke="var(--thep)" stroke-width="1.6" fill="none">${cot.map(x => `<path d="M${x - 4} ${y + 3}V${y + H}M${x + 4} ${y + 3}V${y + H}M${x - 5} ${y + 16}h10M${x - 5} ${y + 24}h10M${x - 5} ${y + 32}h10"/>`).join('')}<path d="M55 ${y + 4}H231M55 ${y + 9}H231"/></g>
      <g class="do" style="transform:scaleY(${p.toFixed(2)})" fill="${cung ? 'var(--bt-dam)' : 'var(--bt)'}"><rect x="52" y="${y}" width="182" height="12"/>${cot.map(x => `<rect x="${x - 8}" y="${y + 12}" width="16" height="${H - 12}"/>`).join('')}</g>
      <text x="244" y="${y + 17}" font-size="16" font-weight="700" fill="var(--c)">${d.so}. ${d.ngan || d.ten}</text><text x="244" y="${y + 32}" font-size="13" fill="var(--text-secondary)">${Math.round(d.pt * 100)}% điểm, ${tt}</text></a>`; }).join('');
  const yk = day - ((ke === null ? ds.length : ke + 1)) * H - 14, xk = 138;
  return `<div class="ct-nha"><svg viewBox="0 0 440 372" role="group" aria-label="Công trình ôn thi, mỗi tầng là một dạng bài"><path d="M20 ${day}V8H190M20 26L60 8M14 ${day}h12" stroke="var(--text-secondary)" stroke-width="4" fill="none"/><path d="M${xk} 10V${Math.max(14, yk - 12)}" stroke="var(--text-secondary)" stroke-width="1.5"/>${tang}${ke === null ? '' : `<path d="M${xk - 13} ${Math.max(14, yk - 12)}h26l-6 16h-14z" fill="var(--vang)" stroke="#1B1B1B" style="pointer-events:none"/>`}<rect x="0" y="${day}" width="440" height="9" fill="var(--bt-dam)"/><path d="M0 ${day + 14}H440" stroke="var(--vang)" stroke-width="5" stroke-dasharray="16 12"/></svg>
  <p class="nho-chu mo">Tự làm đúng bài thì tầng được đổ bê tông. Hôm khác ôn lại đúng thì tầng đủ cường độ. Chạm vào tầng để học.</p></div>`;
}

const soLoi = () => Object.keys(BAI).filter(x => ['s', 'x'].includes(trangBai(x)));
function veLap() { // ba câu hỏi: mấy ngày, ngày nào và mấy giờ, học thật bao lâu
  const h = hoc(), L = keHoach(), n = h.ngay.length, dang = goiDang(h), con = conNgay(), gio = Array.from({ length: 27 }, (_, i) => 60 + i * 30);
  const o = (i, k, nhan, ruot) => `<div class="o-lich"><label for="l-${k}-${i}">${nhan}</label>${ruot}</div>`;
  return `<section class="the lap" id="lap-lich"><h2>Lập lịch học của bạn</h2>
  <div class="cau-lap"><h3><i>1</i>Bạn học trong mấy ngày?</h3><div class="chon-goi" role="group" aria-label="Số ngày học">${[1, 2, 3].map(k => `<button type="button" data-songay="${k}" aria-pressed="${k === n}"><b>${k} ngày</b><span>${k === 1 ? 'Học dồn: 6, 8 hoặc 12 giờ' : k === 2 ? 'Mỗi ngày khoảng 6 giờ, thêm mẫu CEAC' : 'Mỗi ngày khoảng 5 giờ, làm thêm đề'}</span></button>`).join('')}</div>
  ${n === 1 ? `<p class="mo" style="margin:12px 0 6px">Trong 1 ngày đó, học bao nhiêu giờ?</p><div class="chon-goi ba" role="group" aria-label="Số giờ học trong một ngày">${GOI.filter(g => g.cap.length === 1).map(g => `<button type="button" data-goi1="${g.id}" aria-pressed="${g.id === dang}"><b>${gioHoc(g.cap[0])}</b><span>${{ 6: 'Đủ 8 dạng bản rút gọn, 1 đề', 8: 'Đủ 8 dạng, 1 đề', 12: '8 dạng, mẫu CEAC, dự phòng, 2 đề' }[g.id] || ''}</span></button>`).join('')}</div>` : ''}
  ${con >= 0 && con < n && !L.xep.some(x => x.d === khoaNgay(gioThi())) ? `<p class="sai" style="margin-top:10px">Chỉ còn ${con} ngày trước ngày thi. Chọn ít ngày hơn sẽ hợp lý hơn.</p>` : ''}</div>
  <div class="cau-lap"><h3><i>2</i>Học ngày nào, từ mấy giờ tới mấy giờ, được bao lâu?</h3>
  ${h.ngay.map((x, i) => { const r = L.ngay[i]; return `<fieldset class="hang-lich ${r.loi ? 'hong' : ''}"><legend>${n > 1 ? `Ngày ${i + 1}` : 'Ngày học'}${x.d && !isNaN(tuNgay(x.d)) ? `: ${tenNgay(x.d)}` : ''}${r.loi || r.qua ? '' : `, ${x.tu} đến ${x.den}`}</legend>
    ${o(i, 'd', i ? 'Học ngày nào' : 'Bắt đầu học ngày nào', `<input type="date" id="l-d-${i}" data-lich="${i}|d" value="${x.d}" min="${khoaNgay(new Date())}" max="${khoaNgay(gioThi())}">`)}
    ${o(i, 'tu', 'Học từ mấy giờ', `<input type="time" id="l-tu-${i}" data-lich="${i}|tu" value="${x.tu}">`)}${o(i, 'den', 'Tới mấy giờ', `<input type="time" id="l-den-${i}" data-lich="${i}|den" value="${x.den}">`)}
    ${o(i, 'p', 'Dành được bao nhiêu thời gian học', `<select id="l-p-${i}" data-lich="${i}|p">${(gio.includes(x.p) ? gio : [...gio, x.p].sort((a, b) => a - b)).map(p => `<option value="${p}" ${p === x.p ? 'selected' : ''}>${gioHoc(p)}</option>`).join('')}</select>`)}
    ${r.loi ? `<p class="sai" role="alert">${r.loi}</p>` : r.qua ? '<p class="mo">Ngày này đã qua. Phần chưa xong đã chuyển sang ngày sau.</p>' : r.het ? '<p class="mo">Hôm nay đã hết giờ học. Phần chưa xong đã chuyển sang ngày sau.</p>' : r.luu ? `<p class="mo">${r.luu}</p>` : ''}</fieldset>`; }).join('')}
  <div class="hang-lich"><div class="o-lich rong2"><label for="gio-thi">Giờ thi${chuaNhapGio() ? ' (đang để tạm 7:00)' : ''}</label><input id="gio-thi" type="datetime-local" value="${S.thi}"></div>${S.hoc ? '<button type="button" class="nut nho" id="lich-lai">Về lịch gợi ý</button>' : ''}</div>
  <p class="nho-chu mo">Thời gian học đã gồm nghỉ 5 phút giữa các bước, chưa gồm bữa ăn. Sửa ô nào, lịch bên dưới đổi theo ngay.</p></div>
  <div class="cau-lap"><h3><i>3</i>Lịch của bạn</h3>${veNgay(L)}</div></section>`;
}
function veNgay(L) {
  const viec = v => v.an ? `<li class="nghi"><span class="gio">${gioChu(v.t)}</span><i></i><span>${v.an} đến ${gioChu(v.e)}</span></li>` : v.on ? `<li class="nghi"><span class="gio">${gioChu(v.t)}</span><i></i><span><a href="#the">Ôn lại ${v.e - v.t} phút</a>: một lượt thẻ ôn, nhắc các bước hôm trước</span></li>`
    : `<li class="nh-${v.b.nhom}"><span class="gio">${gioChu(v.t)}–${gioChu(v.e)}</span><input type="checkbox" data-xong="${v.b.id}" aria-label="Đánh dấu xong: ${v.b.ten}"><div><a class="ten" href="${lienKet(v.b)}">${v.b.ten}</a>${v.b.nhom === 'thi' ? '' : cham(noi(v.b))}<div class="nho-chu mo"><b class="tt">${v.b.thi ? 'Chỉ mở tập giấy' : 'Tập ' + tenTrang(v.b)}</b>${v.muc === 'du' ? '' : ', bản rút gọn'}. Đạt khi: ${M(v.b.dat)}</div></div><span class="mo">${v.p}′</span></li>`;
  const co = L.xep.filter(x => x.viec.length), xong = BUOC.filter(b => S.xong[b.id]), boDang = L.bo.filter(b => b.dang.length && !b.thi);
  return `${co.length ? `<div class="ngays">${co.map((x, i) => `<article class="ngay-the ${i ? '' : 'hn'}"><header><h3>${tenNgay(x.d)}</h3><b>${gioChu(x.bd)}–${gioChu(x.xongLuc)}</b></header><ol class="lich">${x.viec.map(viec).join('')}</ol>${x.kt - x.xongLuc >= 30 ? `<p class="nho-chu mo">Xong sớm hơn khung giờ ${gp(x.kt - x.xongLuc)}. Trễ một chút cũng không sao.</p>` : ''}</article>`).join('')}</div>` : `<p class="sai" style="margin-top:8px">${BUOC.every(b => S.xong[b.id]) ? 'Bạn đã xong mọi bước.' : 'Chưa có ngày nào học được. Sửa ngày hoặc giờ ở mục 2.'}</p>`}
  ${boDang.length ? `<p class="sai" style="margin-top:12px"><b>Không đủ giờ cho ${boDang.map(b => b.ten.split(':')[0]).join(', ')}.</b> Đây là phần ít điểm nhất. Lên phòng thi gặp thì mở tập làm theo bước.</p>` : ''}
  ${L.bo.some(b => !b.dang.length || b.thi) ? `<p class="mo" style="margin-top:12px">Để lại, dư giờ mới làm: ${L.bo.filter(b => !b.dang.length || b.thi).map(b => `<a href="${lienKet(b)}">${b.ten}</a>`).join('; ')}.</p>` : ''}
  ${xong.length ? `<details class="gon" style="margin-top:10px"><summary>Đã xong (${xong.length})</summary><ol class="lich">${xong.map(b => `<li class="xong nh-${b.nhom}"><span class="gio">Đã xong</span><input type="checkbox" data-xong="${b.id}" checked aria-label="Bỏ dấu xong: ${b.ten}"><div><a class="ten" href="${lienKet(b)}">${b.ten}</a></div><span></span></li>`).join('')}</ol></details>` : ''}`;
}
function veLoTrinh() {
  const L = keHoach(), k0 = buocKe(), k = k0 && noi(k0), v = k0 && L.viec.find(x => x.b === k0), con = gioThi() - Date.now(), loi = soLoi(), den = theDenHan().length, nk = S.nk[ngayKey()] || {}, homNay = v && v.d === khoaNgay(new Date());
  khung.innerHTML = `
  <section class="the"><div class="mo-dau"><div>
    <p class="mo">Thi ${tenNgay(khoaNgay(gioThi())).toLowerCase()}, ${hh(gioThi())}. Còn <b class="tt" id="con-lai">${con > 0 ? gp(con / 6e4) : 'đã tới giờ'}</b></p>
    <h2>${!k ? 'Xong lộ trình. Cất tập vào cặp, đi thi thôi' : homNay ? 'Làm bước này ngay' : v ? `Bắt đầu từ ${tenNgay(v.d).replace(/^(Hôm|Ngày|Thứ|Chủ)/, x => x.toLowerCase())}` : 'Bước kế tiếp của bạn'}</h2>
    ${k ? `<div class="ke nh-${k.nhom}"><span class="mo">${v ? `${gioChu(v.t)}, ` : ''}${phutB(k0)} phút, ${k.thi ? 'chỉ mở tập giấy' : `mở tập <b class="tt">${tenTrang(k)}</b>`}</span><h3>${k.ten}</h3><p>${M(k.muc)}</p><div class="dong"><a class="nut chinh" href="${lienKet(k)}">${homNay || !v ? 'Bắt đầu' : 'Học trước luôn'}</a><button type="button" class="nut" data-cuon="lap-lich">Lập hoặc sửa lịch học</button></div></div>`
      : `<div class="ke nh-nen"><p>Đọc lại trang ${window.DL.trCuoi} của tập trên đường đi. Đừng mở dạng mới.</p><button type="button" class="nut chinh" data-trang="${window.DL.trCuoi}">Xem trang ${CUOI}</button></div>`}
  </div>${nha()}</div></section>
  ${S.daBao ? '' : `<div class="bat" role="note"><span><b>Đang bật sẵn:</b> linh vật dưới chân trang, bụi bay nhẹ, đồng hồ 10 giây ở thẻ ôn. Muốn đổi thì bấm nút vàng <b>Tùy chỉnh</b> ở góc trên.</span><button type="button" class="nut nho" id="mo-tuy">Mở Tùy chỉnh</button><button type="button" class="nut nho" id="da-bao">Để nguyên</button></div>`}
  ${veLap()}
  <div class="hai3"><section class="the"><h3>Thẻ ôn 5 phút</h3><p>${den ? `${den} thẻ tới hạn ôn lại.` : 'Tám thẻ trộn các dạng: đề nói gì, mở trang nào, đi nhánh nào.'}</p><a class="nut chinh" href="#the">Làm một lượt</a></section>
  <section class="the"><h3>Sổ lỗi của bạn</h3>${loi.length ? `<p>${loi.length} bài sai hoặc phải xem lời giải:</p><ul class="ds">${loi.slice(0, 3).map(x => `<li><a href="#hoc-${buocCuaBai(x).id}" data-toi="${x}">${BAI[x].ten}</a></li>`).join('')}</ul>` : '<p class="mo">Chưa có lỗi nào. Bài nào sai sẽ tự vào đây để làm lại.</p>'}</section>
  <section class="the"><h3>Hôm nay đã làm</h3><p><b class="tt" style="font-size:28px">${nk.o || 0}</b> ô tính đúng<br><b class="tt" style="font-size:28px">${nk.the || 0}</b> thẻ đúng</p><p class="nho-chu mo">Tự nhớ lại giúp nhớ lâu hơn đọc lại.</p></section></div>
  <details class="the gon"><summary>Vì sao học theo thứ tự này, điểm ước tính</summary>
  <div class="hai" style="margin-top:16px"><div class="cuon"><table class="so-lieu"><thead><tr><th>Dạng bài</th><th>Trang</th><th>Điểm</th><th>Số đề có</th><th class="o"></th></tr></thead><tbody>
  ${[...DANG].sort((a, b) => b.tong - a.tong).map(d => `<tr class="nh-${d.nhom}"><td>${d.so}. ${d.ten}</td><td>${lkTrang(d.tr).replace('trang ', '')}</td><td>${so(d.tong)}</td><td>${d.d.filter(x => x).length}/${DE.length}</td><td class="o"><div style="width:${d.tong / Math.max(...DANG.map(x => x.tong)) * 100}%"></div></td></tr>`).join('')}</tbody></table></div>
  <div class="dudoan"><div><span class="mo">Điểm ước tính nếu thi ngay bây giờ</span><br><span class="lon">${so(duBao(), 1)} / 10</span></div>
    <p>Mô hình thô, sai số cỡ 1 điểm: dạng chưa luyện tính 30%, làm đúng một phần tính 50%, xem lời giải rồi làm lại tính 65%, tự làm đúng tính 85%.</p>
    <ul class="gach">${CH.ruiRo.map(x => `<li>${M(x)}</li>`).join('')}</ul></div></div></details>`;
}

/* ---- thẻ ôn 5 phút: tra trang, bước kế, nhánh và bẫy. Đúng thì hẹn ngày xa hơn, sai thì quay lại trong lượt ---- */
const THE = [];
DANG.forEach(d => {
  (d.hoi.match(/“[^”]+”[^“”,]*/g) || []).map(c => c.trim().replace(/[.;]$/, '')).forEach((c, i) => THE.push({ id: `t_${d.id}_${i}`, d: d.id, kieu: 'trang', q: `Đề viết: ${c}. Mở trang nào?`, a: d.id, g: `Dạng ${d.so}, trang ${d.tr}.` }));
  d.cach.forEach((b, i) => { if (i && b.t) THE.push({ id: `b_${d.id}_${b.id}`, d: d.id, kieu: 'buoc', q: `Dạng ${d.so} (${d.ngan || d.ten}). Vừa xong bước ${i}: “${d.cach[i - 1].t}”. Bước ${i + 1} làm gì?`, a: b.t, sai: d.cach.filter((x, j) => j !== i && j !== i - 1 && x.t).map(x => x.t), g: `Xem bước ${i + 1}, trang ${d.tr}.` }); });
});
(window.DL.THE || []).forEach((x, i) => THE.push({ ...x, id: 'n_' + (x.id || i), kieu: 'bay' }));
const tron = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const theDenHan = () => THE.filter(t => S.the[t.id] && S.the[t.id].h <= Date.now());
let luot = null;
function moLuot() {
  const den = tron(theDenHan()), da = new Set(DANG.filter(d => S.xong[d.id] || nam(d.id) > NAM.chua).map(d => d.id)), moi = tron(THE.filter(t => !S.the[t.id])), hop = moi.filter(t => t.kieu === 'trang' || !da.size || da.has(t.d)), ds = [];
  const lay = (nguon, n) => { for (const t of nguon) { if (ds.length >= 8 || n <= 0) break; if (!ds.includes(t)) { ds.push(t); n--; } } };
  lay(den, 5); lay(hop.filter(t => t.kieu === 'trang'), 2); lay(hop.filter(t => t.kieu === 'bay'), 3); lay(hop.filter(t => t.kieu === 'buoc'), 2); lay(den, 8); lay(hop, 8); lay(moi, 8); lay(tron(THE), 8);
  luot = { hang: tron(ds), i: 0, dung: 0, tong: ds.length, sai: [], tra: null, dap: null, lai: new Set() };
}
function veThe() {
  if (!luot) moLuot(); const t = luot.hang[luot.i];
  if (!t) { const x = luot; khung.innerHTML = `<section class="the the-on"><h2>Xong một lượt: đúng ngay ${x.dung} / ${x.tong}</h2><p>${x.sai.length ? 'Các thẻ sai đã được trộn lại và sẽ hiện lại ngày mai. Mở tập xem đúng những trang này:' : 'Không sai thẻ nào. Các thẻ này sẽ quay lại sau vài ngày, đúng lúc sắp quên.'}</p>${x.sai.length ? `<ul class="gach">${x.sai.map(y => { const d = DANG.find(z => z.id === y.d); return `<li>${M(y.q)} ${d ? lkTrang(d.tr) : ''}</li>`; }).join('')}</ul>` : ''}<div class="dong"><button type="button" class="nut chinh" id="luot-moi">Thêm một lượt</button><a class="nut" href="#lo-trinh">Về lộ trình</a></div></section>`; luot = null; return; }
  if (!luot.dap) { const d = DANG.find(x => x.id === t.d); luot.dap = t.kieu === 'trang' ? [d, ...tron(DANG.filter(x => x !== d)).slice(0, 3)].sort((a, b) => a.so - b.so).map(x => ({ v: x.id, c: `<b>Trang ${x.tr}</b> ${x.ngan || x.ten}` })) : tron([t.a, ...tron(t.sai).slice(0, 3)]).map(x => ({ v: x, c: M(x) })); }
  const da = luot.tra !== null, ok = da && luot.dap[luot.tra].v === t.a, d = DANG.find(x => x.id === t.d);
  khung.innerHTML = `<section class="the the-on"><div class="dong" style="justify-content:space-between"><b>Còn ${luot.hang.length - luot.i} thẻ${luot.lai.has(t.id) && luot.tra === null ? ', thẻ này làm lại' : ''}</b><a href="#lo-trinh">Dừng</a></div><div class="tien"><i style="width:${luot.i / luot.hang.length * 100}%"></i></div>${t.kieu === 'trang' && S.muoi && !da ? '<div class="muoi" title="Mốc 10 giây, hết giờ vẫn trả lời được"><i></i></div>' : ''}
  <p class="cau">${M(t.q)}</p><div class="da">${luot.dap.map((x, i) => `<button type="button" data-the="${i}" ${da ? 'disabled' : ''} class="${da ? x.v === t.a ? 'd' : i === luot.tra ? 's' : '' : ''}"><span>${x.c}</span></button>`).join('')}</div>
  ${da ? `<div class="${ok ? 'd' : 's'}"><div class="loi" role="status"><b>${ok ? 'Đúng.' : 'Chưa đúng.'}</b> ${M(t.g || '')} ${d ? lkTrang(d.tr) : ''}</div></div><button type="button" class="nut chinh" id="the-ke">Thẻ kế</button>` : ''}</section>`;
  if (da) { $('#the-ke').focus({ preventScroll: true }); if (ok) vun($('.da .d')); }
}
function traThe(i) {
  const t = luot.hang[luot.i], ok = luot.dap[i].v === t.a, cu = S.the[t.id] || { b: 0 }, lan1 = !luot.lai.has(t.id); luot.tra = i;
  if (ok) { if (lan1) { const b = Math.min(4, cu.b + 1); S.the[t.id] = { b, h: +luc(new Date(), '04:00', -[1, 1, 2, 4, 7][b]) }; luot.dung++; } ghi('the'); if (lan1 && nam(t.d) >= NAM.dung && S.ngay[t.d] && S.ngay[t.d] !== ngayKey()) S.duong[t.d] = 1; }
  else { S.the[t.id] = { b: 0, h: +luc(new Date(), '04:00', -1) }; if (lan1) { luot.sai.push(t); luot.lai.add(t.id); luot.hang.splice(Math.min(luot.hang.length, luot.i + 4), 0, t); } }
  luu(); if (ok && lan1 && luot.dung % 3 === 0) linhVatNoi('dung', t.d); veThe();
}
const ghi = k => { const n = S.nk[ngayKey()] = S.nk[ngayKey()] || {}; n[k] = (n[k] || 0) + 1; };
function vun(e) { // bụi bê tông tung nhẹ khi đúng
  if (!e || !S.hieuUng || GIAM) return; for (let i = 0; i < 7; i++) { const x = document.createElement('i'); x.className = 'vun'; x.style.setProperty('--x', `${Math.round(Math.random() * 90 - 45)}px`); x.style.setProperty('--y', `${Math.round(-20 - Math.random() * 46)}px`); e.append(x); setTimeout(() => x.remove(), 750); }
}
const KHEN = ['Chuẩn rồi, đổ tiếp tầng này!', 'Đúng! Bê tông bám thép rất chắc.', 'Đạt. Viết luôn câu kết luận nhé.', 'Số đẹp. Qua bước kế thôi.'], NHAC = ['Chưa khớp. Dò lại đơn vị: N, mm hay kN, m?', 'Lệch rồi. Mở lại đúng bước đó trong tập.', 'Bình tĩnh, soát từng dòng thay số.'];
function linhVatNoi(kieu, dang) { const m = window.BK_MOBS; if (!S.linhVat || !m || !m.noi) return; const d = DANG.find(x => x.id === dang), c = kieu === 'dung' ? KHEN : NHAC; m.noi(c[Math.floor(Math.random() * c.length)] + (kieu === 'sai' && d ? ` Trang ${d.tr}.` : ''), kieu); }

/* ---- biểu đồ N–M kéo được, số của bài mẫu 2A ---- */
const VD = { b: 350, h: 450, a: 56, As: 804.2, Rb: 12.325, Rs: 350, xiR: .533 }; let kd = { M: 37, N: 2200 };
function veKeo() {
  const e = $('#keo-nm'); if (!e) return; const p = T.nm(VD), X = m => 52 + m / 230 * 380, Y = n => 268 - n / 2700 * 250, Mu = T.MtaiN(p, kd.N), ok = Number.isFinite(Mu) && kd.M <= Mu, i = p.findIndex((q, k) => k < 4 && kd.N <= q.N && kd.N >= p[k + 1].N);
  e.innerHTML = `<svg viewBox="0 0 470 300" role="img" aria-label="Biểu đồ tương tác N–M"><path d="M52 12V268H452" stroke="var(--text-primary)" stroke-width="2" fill="none"/><g font-size="14" fill="var(--text-secondary)"><text x="4" y="16">N (kN)</text><text x="392" y="290">M (kNm)</text>${[1000, 2000].map(n => `<text x="14" y="${Y(n) + 5}">${n}</text>`).join('')}${[100, 200].map(m => `<text x="${X(m) - 10}" y="286">${m}</text>`).join('')}</g>
  <polygon points="${p.map(q => X(q.M) + ',' + Y(q.N)).join(' ')} ${X(0)},${Y(0)}" fill="var(--bt)" fill-opacity=".45" stroke="var(--thep)" stroke-width="3"/>${i >= 0 ? `<path d="M${X(p[i].M)} ${Y(p[i].N)}L${X(p[i + 1].M)} ${Y(p[i + 1].N)}" stroke="var(--vang)" stroke-width="6"/>` : ''}${Number.isFinite(Mu) ? `<path d="M52 ${Y(kd.N)}H${X(Mu)}" stroke="var(--text-primary)" stroke-dasharray="6 5"/>` : ''}
  ${p.map((q, k) => `<circle cx="${X(q.M)}" cy="${Y(q.N)}" r="5" fill="var(--thep)"/><text x="${X(q.M) + 9}" y="${Y(q.N) + (k === 4 ? -8 : 4)}" font-size="15" font-weight="700" fill="var(--text-primary)">${k}</text>`).join('')}<g class="diem"><circle cx="${X(kd.M)}" cy="${Y(kd.N)}" r="22" fill="transparent"/><circle cx="${X(kd.M)}" cy="${Y(kd.N)}" r="9" fill="${ok ? 'var(--eng-pass)' : 'var(--eng-danger)'}" stroke="var(--bg-surface-solid)" stroke-width="3"/></g></svg>
  <p class="kq">N = ${Math.round(kd.N)} kN, M* = ${so(kd.M, 1)} kNm: <span style="color:var(${ok ? '--eng-pass-ink' : '--eng-danger-ink'})">${ok ? 'ĐẠT' : 'KHÔNG ĐẠT'}</span></p><p>${i >= 0 ? `N nằm giữa điểm ${i} và điểm ${i + 1}, [M] = ${so(Mu, 1)} kNm.` : 'N lớn hơn N₀: không điểm nào kẹp được, cột không đạt.'}</p>`;
}
document.addEventListener('pointerdown', e => { const k = e.target.closest && e.target.closest('#keo-nm svg'); if (!k) return; const chuyen = v => { const o = $('#keo-nm svg').getBoundingClientRect(), x = (v.clientX - o.left) / o.width * 470, y = (v.clientY - o.top) / o.height * 300; kd = { M: Math.max(0, Math.min(230, (x - 52) / 380 * 230)), N: Math.max(0, Math.min(2700, (268 - y) / 250 * 2700)) }; veKeo(); }, thoi = () => { removeEventListener('pointermove', chuyen); removeEventListener('pointerup', thoi); removeEventListener('pointercancel', thoi); }; chuyen(e); addEventListener('pointermove', chuyen); addEventListener('pointerup', thoi); addEventListener('pointercancel', thoi); });

/* ---- trang của tập phòng thi ---- */
let trangMo = 0;
function veTap(b) {
  if (!b.tr.includes(trangMo) && trangMo !== -1) trangMo = b.tr[0];
  const vai = n => ({ cach: 'các bước', mau: 'bài mẫu', mauthem: 'mẫu khác' })[TRANG[n - 1].loai] || '';
  return `<section class="tap ${b.cach.length ? 'cob' : ''}" id="tap">${b.cach.length ? `<div class="loc didong">${b.tr.map(n => `<button type="button" data-trang="${n}">Xem trang ${n}${vai(n) ? ', ' + vai(n) : ''}</button>`).join('')}</div>` : ''}<div class="loc" role="group" aria-label="Trang của tập">${b.tr.map(n => `<button type="button" data-lat="${n}" aria-pressed="${n === trangMo}">Trang ${n}${vai(n) ? ', ' + vai(n) : ''}</button>`).join('')}<button type="button" data-lat="-1" aria-pressed="${trangMo === -1}">Gấp tập</button></div>
  ${trangMo === -1 ? '<p class="mo gap">Tập đang gấp. Làm bài bên dưới; kẹt thì mở trang các bước, không mở trang bài mẫu.</p>' : `<button type="button" class="to" data-trang="${trangMo}" aria-label="Phóng to trang ${trangMo}"><img src="${anhTrang(trangMo)}" alt="Trang ${trangMo} của tập phòng thi: ${TRANG[trangMo - 1].ten}" width="1075" height="1521"></button><p class="nho-chu mo">Có tập giấy thì mở tập giấy, đừng nhìn màn hình. Chạm vào ảnh để phóng to.</p>`}</section>`;
}
function moTrangTap(n) {
  n = Math.min(CUOI, Math.max(1, n)); const p = $('#phong');
  p.innerHTML = `<div class="lat"><button type="button" class="nut nho" data-trang="${n - 1}" ${n === 1 ? 'disabled' : ''}>Trước</button><b>Trang ${n} trên ${CUOI}</b><button type="button" class="nut nho" data-trang="${n + 1}" ${n === CUOI ? 'disabled' : ''}>Sau</button><button type="button" class="nut nho" data-dong>Đóng</button></div><div class="xem"><img class="trang" data-phongto title="Chạm để phóng to, thu nhỏ" src="${anhTrang(n)}" alt="Trang ${n}: ${TRANG[n - 1].ten}"></div>`;
  if (!p.open) p.showModal(); $('.xem', p).scrollTo(0, 0);
}

/* ---- bài tập ---- */
function doc(v) { v = String(v).trim().replace(/\s/g, '').replace(',', '.'); const m = v.match(/^(-?[\d.]+)\/([\d.]+)$/); return m ? m[1] / m[2] : v === '' ? NaN : Number(v); }
const NGHIN = /^[+-]?\d{1,3}([.,]\d{3})+$/; // gõ 15.750 thường là muốn viết 15750
const loiGo = (q, v) => { // lỗi cách gõ, không cho biết đúng hay sai
  if (q.chon || v === undefined || String(v).trim() === '') return ''; const o = T.docO(v, q); if (o.loi) return o.loi;
  return Math.abs(q.a) >= 1000 && NGHIN.test(o.so) ? `Web đọc là ${o.so.replace('.', ',')} (dấu chấm, phẩy đều là dấu thập phân). Nếu bạn muốn viết số nghìn thì gõ liền: ${o.so.replace(/[.,]/g, '')}.` : ''; };
function chamO(id, i, tl) { // chấm ô i của bài theo chuỗi đã gõ
  const b = BAI[id], q = b.hoi[i], v = tl[i].v; if (q.chon) return cham1(q, v);
  const o = T.docO(v, q); if (o.loi) return { ok: false, loi: o.loi, go: 1 };
  const gan = (x, y, t = .012) => Math.abs(x - y) <= Math.abs(y) * t;
  for (const c of q.chapKhi || []) { const p = b.hoi[c.o], k = T.docO((tl[c.o] || {}).v, p); if (gan(o.v, c.v) && !k.loi && gan(k.v, c.bang, p.tol)) return { ok: true, loi: 'Chấp nhận. ' + c.loi }; }
  const k = cham1(q, o.v), g = +o.so.replace(/[.,]/g, '');
  return !k.ok && NGHIN.test(o.so) && cham1(q, g).ok ? { ok: false, loi: `Dấu ${o.so.includes('.') ? 'chấm' : 'phẩy'} ở đây được hiểu là dấu thập phân. Số nghìn thì gõ liền: ${Math.abs(g)}.` } : k;
}
function cham1(q, v) {
  if (q.chon) return { ok: v === q.a, loi: v === q.a ? 'Đúng.' : (q.sai && q.sai[v]) || 'Chưa đúng, xem lại các số ở trên.' };
  const boDau = q.dau === false, a = Math.abs(q.a), x = Math.abs(v), nguoc = !boDau && q.a && v && (v < 0) !== (q.a < 0), tol = q.tol ?? 0.02, gan = (y, t = 0.012) => (boDau || !v || (v < 0) === (y < 0)) && Math.abs(x - Math.abs(y)) <= Math.abs(y) * t;
  if (Math.abs(x - a) <= a * tol + 1e-9) return nguoc ? { ok: false, loi: 'Độ lớn đúng nhưng sai dấu. Xem lại quy ước dấu.' } : { ok: true, loi: 'Đúng.' };
  for (const [y, l] of q.chap || []) if (gan(y)) return { ok: true, loi: 'Chấp nhận. ' + l };
  for (const [y, l] of q.bay || []) if (gan(y)) return { ok: false, loi: l };
  for (const n of [1, 2, 3, 4]) for (const s of [n, -n]) if (gan(q.a * 10 ** s, tol || .001)) return { ok: false, loi: `Lệch đúng ${10 ** n} lần: sai đơn vị. ${q.u ? `Ô này cần ${q.u}.` : 'Xem lại đơn vị các số đã thay.'}` };
  if (gan(q.a * 2) || gan(q.a / 2)) return { ok: false, loi: 'Lệch đúng 2 lần: xem có nhân hay chia thừa một lần 2 không.' };
  return { ok: false, loi: `Chưa đúng, đang ${x > a ? 'lớn' : 'nhỏ'} hơn đáp số.` };
}
const tenKy = q => { const x = KY.find(y => q.n.includes(y.k)); return x ? `<small class="ky">${x.ten}</small>` : ''; };
function veHoi(id, q, i, kieu) { // kieu: 'hoc' | 'thi' | 'cham'
  const kho = kieu === 'hoc' ? (S.tl[id] || {}) : ((S.lamThi[deDang] || {}).tl || {})[id] || {}, t = kho[i] || {};
  const lop = kieu === 'thi' || t.ok === undefined ? '' : t.ok ? 'd' : 's', oid = `o-${id}-${i}`;
  const chuLoi = kieu !== 'thi' && t.loi ? t.loi : kieu !== 'cham' ? loiGo(q, t.v) : '', loi = chuLoi ? `<div class="loi" role="status">${M(chuLoi)}</div>` : '';
  if (q.chon) return `<div class="hoi c ${lop}"><span>${M(q.n)}${tenKy(q)}</span><div class="chon">${q.chon.map((c, j) => `<button type="button" data-chon="${id}|${i}|${j}" ${kieu === 'cham' ? 'disabled' : ''} aria-pressed="${t.v === j}" class="${t.v === j ? (kieu === 'thi' ? 'g' : lop) : ''}">${c}</button>`).join('')}</div>${loi}</div>`;
  return `<div class="hoi ${lop}"><div><label for="${oid}">${M(q.n)}${tenKy(q)}</label>${kieu === 'hoc' && q.goi && t.ok !== true ? `<button type="button" class="goi" style="margin-left:12px" data-goi="${id}|${i}" aria-expanded="${!!t.goi}">${t.goi ? 'Ẩn gợi ý' : 'Gợi ý'}</button>` : ''}</div><div class="nhap"><input id="${oid}" inputmode="decimal" autocomplete="off" data-o="${id}|${i}" value="${t.v === undefined ? '' : String(t.v).replace(/"/g, '')}" ${kieu === 'cham' ? 'disabled' : ''}><span class="dv">${q.u}</span>${kieu === 'hoc' ? `<button type="button" class="nut nho" data-kiem="${id}|${i}">Kiểm</button>` : ''}</div>
   ${loi}${kieu === 'hoc' && q.goi && t.goi && t.ok !== true ? `<div class="goi-y">${M(q.goi)}</div>` : ''}</div>`;
}
function veBai(id, kieu = 'hoc') {
  const b = BAI[id], t = S.tl[id] || {};
  return `<article class="bai nh-${(DANG.find(x => x.id === b.dang[0]) || {}).nhom || 'nen'}" id="bai-${id}"><header><h3>${b.ten}</h3><span class="mo nho-chu">${kieu === 'hoc' && b.mau ? `<b class="nhan">Làm lại Mẫu ${b.mau}</b> ` : kieu === 'hoc' && b.moi ? '<b class="nhan moi">Số mới</b> ' : ''}${b.moi ? 'không có lời giải trong tập' : b.nguon}${b.diem ? `, ${so(b.diem, 1).replace(',0', '')} điểm` : ''}, mức phòng thi ${b.phut} phút</span></header>
  <p>${M(b.de)}</p>${hinh(b.hinh)}${b.hoi.map((q, i) => veHoi(id, q, i, kieu)).join('')}
  ${kieu === 'thi' ? '' : t.xem || kieu === 'cham' ? `<div class="giai">${M(b.giai)}</div>` : ''}
  ${kieu === 'hoc' ? `<div class="dong"><button type="button" class="nut nho" data-xem="${id}">${t.xem ? 'Ẩn lời giải' : 'Xem lời giải'}</button>${S.tl[id] ? `<button type="button" class="nut nho" data-lai="${id}">Làm lại từ đầu</button>` : ''}</div>` : ''}</article>`;
}
const veLaiBai = id => { const e = $(`#bai-${id}`); if (e) e.outerHTML = veBai(id); };

/* ---- trang bước học ---- */
let cheB = false; const daLam = new Set(); // dấu đã làm giữ tới khi đóng trang, bài sau lại dò từ đầu
function theBuoc(b) { // cùng bảng "đề hỏi", cùng số bước với trang các bước của tập in
  const d = b.d; return `<section class="the nh-${d.nhom}" id="cac-buoc"><div class="dong" style="justify-content:space-between"><h3>Các bước giải, đúng như trang ${d.trs.filter(n => TRANG[n - 1].loai === 'cach').join(' và ')}</h3><button type="button" class="nut nho" id="che-buoc" aria-pressed="${cheB}">${cheB ? 'Hiện hết các bước' : 'Che đi, tự nhớ từng bước'}</button></div>
  <table class="dg" style="margin-top:10px"><tr><th>Đề hỏi</th><th>Làm bước</th></tr>${(d.duong || []).map(([x, y]) => `<tr><td>${M(x)}</td><td><b>${M(y)}</b></td></tr>`).join('')}</table>
  <p style="margin:10px 0"><b>Nhặt từ đề:</b> ${M(d.nhat)}</p><p class="nho-chu mo">Làm xong bước nào, chạm vào số của bước đó.</p>
  <div class="cacb ${cheB ? 'che' : ''}">${window.DL.cachHtml(d, M)}</div>${d.ket ? `<div class="chep" style="margin-top:10px"><b>Câu để chép vào bài</b><ul>${d.ket.map(x => `<li>${M(x)}</li>`).join('')}</ul></div>` : ''}${d.nguonB ? `<p class="nho-chu mo" style="margin-top:10px">Nguồn, bấm để mở slide: ${M(d.nguonB)}</p>` : ''}</section>
  ${d.id === 'nm' ? '<section class="the keo"><h3>Kéo thử điểm nội lực</h3><p class="mo">Biểu đồ của bài mẫu 2A. Kéo chấm tròn, xem nó nằm giữa hai điểm nào và lúc nào thì hỏng.</p><div id="keo-nm"></div></section>' : ''}`;
}
function capBuoc() { // nút số bấm được bằng bàn phím; bước đang làm được tô nền
  const ds = $$('.cacb .bg'), da = ds.filter(x => x.classList.contains('xongb')).length; let nay = da > 0;
  ds.forEach(x => { const n = $('.sb', x), xong = x.classList.contains('xongb'); n.tabIndex = 0; n.setAttribute('role', 'button'); n.setAttribute('aria-pressed', xong); n.setAttribute('aria-label', `Bước ${n.textContent}, ${xong ? 'đã làm' : 'chưa làm'}`); x.classList.toggle('nay', nay && !xong); if (nay && !xong) nay = false; });
}
let dh = null; const moThem = new Set();
function veHoc(id) {
  const goc0 = BUOC.find(x => x.id === id && !x.thi) || BUOC[0], p = phutB(goc0), b = noi(goc0);
  const ke = buocKe(b.id), menu = BUOC, them = goc0.bai.filter(x => !b.bai.includes(x)), hienThem = them.length && moThem.has(b.id);
  khung.innerHTML = `<nav class="dieuhuong" aria-label="Các bước">${menu.map(x => `<a href="${lienKet(x)}" class="nh-${x.nhom} ${x === goc0 ? 'dang' : ''} ${S.xong[x.id] ? 'xong' : ''}">${x.ten.split(':')[0]}</a>`).join('')}</nav>
  <section class="dau-buoc nh-${b.nhom}"><h2><small>${NHOM[b.nhom] || 'Dự phòng'}${b.dang.length ? `, khoảng ${Math.round(b.dang.reduce((s, x) => s + DANG.find(d => d.id === x).pt, 0) * 100)}% điểm đề cũ` : ''}</small>${b.ten}</h2><p>${M(b.muc)}</p>
  <div class="dong"><span class="mo-tap">Mở tập ${tenTrang(b)}</span><span class="dongho" id="dong-ho">${p}:00</span><button type="button" class="nut nho" id="bam-gio">Bấm giờ ${p} phút</button>${ke ? `<a class="nut nho chinh" href="${lienKet(ke)}" id="qua-gio" hidden>Quá giờ: sang bước kế</a>` : ''}${b.bai.length ? `<button type="button" class="nut nho nhay" data-nhay="${b.bai[0]}">Tới bài tập</button>` : ''}</div><p class="mo nho-chu">Đạt khi: ${M(b.dat)}${keHoach().bo.some(x => x.id === b.id) ? ' (lịch hiện tại không có bước này, chỉ làm khi dư giờ)' : ''}</p></section>
  <div class="lam"><aside class="cot ctr"><div class="the"><h3 style="margin-bottom:10px">Học bước này thế nào</h3><ol class="cach">${b.lam.map(x => `<li>${M(x)}</li>`).join('')}</ol></div>${b.cach.length ? veTap(b) : ''}</aside>
  <div class="cot">${b.cach.length ? theBuoc(b) : veTap(b)}${b.bai.length ? b.bai.map(x => veBai(x)).join('') : b.id === 'b10' ? canChua() : ''}${hienThem ? them.map(x => veBai(x)).join('') : them.length ? `<button type="button" class="nut" data-them="${b.id}">Còn dư giờ: hiện thêm ${them.length} bài</button>` : ''}
  <div class="dong"><button type="button" class="nut chinh" data-hoanthanh="${b.id}">${S.xong[b.id] ? 'Đã xong, sang bước kế' : 'Xong bước này'}</button>${ke ? `<span class="mo">Kế tiếp: ${ke.ten}</span>` : ''}</div></div></div>`;
  window.BK_DANG = b.dang[0]; veDongHo(b.id, p); $$('.cacb .bg').forEach(x => x.classList.toggle('xongb', daLam.has(b.id + '.' + x.dataset.bg))); capBuoc(); veKeo();
  const d = $('.dieuhuong .dang'); if (d) d.parentNode.scrollLeft = d.offsetLeft - 60;
}
const buocCuaBai = x => BUOC.find(b => !b.thi && b.bai.includes(x)) || BUOC.find(b => !b.thi && b.dang.includes((BAI[x].dang || [])[0])) || BUOC[0];
const dungChung = x => { const o = buocMo(); return BUOC.filter(b => b !== o && b.bai.includes(x)).map(b => b.ten.split(':')[0]).join(', '); };
const moLai = x => BAI[x].dang.map(id => { const d = DANG.find(y => y.id === id); return `<a href="#hoc-${id}">Dạng ${d.so}</a>, ${tenTrang({ tr: d.trHoc })}`; }).join('<br>') || 'Bài tổng hợp';
function canChua() {
  const ds = Object.keys(BAI).filter(x => ['s', 'x'].includes(trangBai(x))).map(x => [buocCuaBai(x), x]);
  return `<div class="the"><h3>Bài cần làm lại</h3>${ds.length ? `<ul class="ds">${ds.map(([b, x]) => `<li><a href="#hoc-${b.id}" data-toi="${x}">${BAI[x].ten}</a>, tập ${tenTrang(b)}</li>`).join('')}</ul>` : '<p class="mo" style="margin-top:8px">Chưa có bài nào sai hoặc phải xem lời giải.</p>'}</div>`;
}
const buocMo = () => { const e = $('[data-hoanthanh]'); return (e && bBuoc(e.dataset.hoanthanh)) || BUOC[0]; };
function veDongHo(id, p) {
  clearInterval(dh); const chay = () => { const e = $('#dong-ho'), n = $('#bam-gio'); if (!e) return clearInterval(dh); const t0 = S.dongHo[id]; if (!t0) return;
    const c = Math.round(p * 60 - (Date.now() - t0) / 1000), a = Math.abs(c); e.textContent = `${c < 0 ? '+' : ''}${Math.floor(a / 60)}:${String(a % 60).padStart(2, '0')}`; e.style.color = c < 0 ? 'var(--eng-danger-ink)' : ''; if (n) n.textContent = 'Đặt lại đồng hồ'; const q = $('#qua-gio'); if (q) q.hidden = c >= 0; };
  chay(); dh = setInterval(chay, 1000);
}

/* ---- phòng thi ---- */
let deDang = null;
const diemBai = (id, tl) => { const b = BAI[id]; return b.diem * oTinh(b).filter(i => tl[i] && tl[i].ok).length / oTinh(b).length; };
const diemDe = (k, l) => so(THI[k].bai.reduce((s, b) => s + diemBai(b, l.tl[b] || {}), 0), 1);
const oTrong = () => THI[deDang].bai.reduce((s, b) => s + oTinh(BAI[b]).filter(i => { const o = (S.lamThi[deDang].tl[b] || {})[i]; return !o || o.v === undefined || String(o.v).trim() === ''; }).length, 0);
function veThi(d) {
  deDang = d && THI[d] ? d : null;
  if (!deDang) { khung.innerHTML = `<section><h2>Phòng thi</h2><p class="mo" style="margin-top:8px">${CH.duocMang ? 'Chỉ mở tập giấy.' : 'Không mở tài liệu.'} Nộp bài rồi mới hiện đúng sai và lời giải.</p></section><div class="tl">${Object.entries(THI).map(([k, x]) => { const l = S.lamThi[k]; const t = x.bai.reduce((s, b) => s + BAI[b].diem, 0); return `<div class="the"><h3>${x.ten}</h3><p>${x.ghi}</p><p class="mo">${x.phut} phút, ${t} điểm${l && (l.nop || l.cu) ? `. Lần trước: <b>${diemDe(k, l.nop ? l : l.cu)}</b>` : ''}</p><a class="nut ${k === Object.keys(THI)[0] ? 'chinh' : ''}" href="#thi-${k}">${l && l.nop ? 'Xem lại' : l && l.t0 ? 'Làm tiếp' : 'Vào làm'}</a></div>`; }).join('')}</div>`; return; }
  const x = THI[deDang], luot = S.lamThi[deDang], l = luot && luot.t0 ? luot : null, cu = luot && luot.cu, tong = x.bai.reduce((s, b) => s + BAI[b].diem, 0);
  if (!l) { khung.innerHTML = `<section class="the"><h2>${x.ten}</h2><p style="margin:10px 0">${x.ghi} Thời gian ${x.phut} phút. ${CH.duocMang ? 'Chỉ dùng tập giấy, máy tính, giấy nháp. Ghi số trang cạnh từng câu trước khi tính.' : 'Chỉ dùng những gì được mang vào phòng thi.'}</p>${cu ? `<p style="margin:10px 0">Lần trước: <b>${diemDe(deDang, cu)} / ${tong}</b>. Điểm này giữ tới khi bạn nộp lần mới.</p>` : ''}<div class="dong"><button type="button" class="nut chinh" id="vao-thi">Bắt đầu tính giờ</button>${cu ? '<button type="button" class="nut" id="xem-cu">Xem lại bài lần trước</button>' : ''}<a class="nut" href="#thi">Quay lại</a></div></section>`; return; }
  const d2 = l.nop ? x.bai.reduce((s, b) => s + diemBai(b, l.tl[b] || {}), 0) : 0;
  khung.innerHTML = `<div class="dinh"><b>${x.ten}</b>${l.nop ? `<span>Kết quả <b class="dongho">${so(d2, 1)} / ${tong}</b></span><button type="button" class="nut nho" id="thi-lai">Làm lại đề</button>` : `<span class="dongho" id="gio-lam"></span><button type="button" class="nut chinh nho" id="nop">Nộp bài</button>`}</div>
  ${l.nop ? `<section class="the">${l.duLam === false ? '<p class="sai"><b>Bạn mới trả lời dưới một nửa số ô</b> nên web chưa đánh dấu xong bước thi thử. Bấm “Làm lại đề” khi có đủ giờ.</p>' : ''}<p>${d2 / tong >= .7 ? 'Đạt mục tiêu. Đọc lời giải các ô đỏ rồi sang bước kế.' : 'Chưa tới 70%. Mở lại đúng trang của các ô đỏ trước khi làm đề tiếp theo.'} Điểm máy chấm theo đáp số; bài thật còn chấm công thức và trình bày.</p><table class="so-lieu" style="margin-top:10px"><thead><tr><th>Ý</th><th>Điểm</th><th>Mở lại trang</th></tr></thead><tbody>${x.bai.map(b => { return `<tr><td>${BAI[b].ten}</td><td>${so(diemBai(b, l.tl[b] || {}), 1)} / ${BAI[b].diem}</td><td>${moLai(b)}</td></tr>`; }).join('')}</tbody></table></section>` : ''}
  ${x.bai.map(b => veBai(b, l.nop ? 'cham' : 'thi')).join('')}${l.nop ? '' : '<div class="dong"><button type="button" class="nut chinh" id="nop2">Nộp bài</button></div>'}`;
  khoaMob(); if (!l.nop) { clearInterval(dh); const chay = () => { const e = $('#gio-lam'); if (!e) return clearInterval(dh); const c = Math.round(x.phut * 60 - (Date.now() - l.t0) / 1000); if (c <= 0) return nop(); e.textContent = `${Math.floor(c / 60)}:${String(c % 60).padStart(2, '0')}`; e.style.color = c < 300 ? 'var(--eng-danger-ink)' : ''; }; dh = setInterval(chay, 1000); chay(); }
}
function nop() {
  clearInterval(dh); const l = S.lamThi[deDang]; if (!l || !l.t0 || l.nop) return; l.nop = Date.now(); delete l.cu; let lam = 0; const oTong = THI[deDang].bai.reduce((s, b) => s + oTinh(BAI[b]).length, 0);
  THI[deDang].bai.forEach(b => { const tl = l.tl[b] = l.tl[b] || {}; BAI[b].hoi.forEach((q, i) => { const v = tl[i] ? tl[i].v : undefined; if (v === undefined || String(v).trim() === '') tl[i] = { ok: false, loi: 'Bỏ trống.' }; else { if (!q.phu) lam++; tl[i] = { v, ...chamO(b, i, tl) }; } }); if (coLam(tl)) S.tl[b] = JSON.parse(JSON.stringify(tl)); });
  const bt = BUOC.find(b => b.thi === deDang); l.duLam = lam * 2 >= oTong; if (bt && l.duLam) S.xong[bt.id] = true; luu(); veThi(deDang); scrollTo(0, 0);
}

/* ---- tra cứu và máy tính ---- */
let may = Object.keys(MAY)[0], loc = '', tim = '';
function veTra(id) {
  khung.innerHTML = `<section class="cot"><h2>Tập ${CH.duocMang ? 'phòng thi' : 'ôn'}, ${CUOI} trang</h2><p class="mo">Tìm theo chữ trong đề. Khi học, hãy đoán số trang trước rồi mới tìm.</p><div class="tim"><input id="tim" type="search" placeholder="Tìm: ${CH.timVD}…" aria-label="Tìm trong tập" value="${tim.replace(/"/g, '')}"><div class="loc">${[['', 'Tất cả'], ...[...new Set(TRANG.map(x => x.nhom))].map(x => [x, NHOM[x]])].map(([k, n]) => `<button type="button" data-loc="${k}" aria-pressed="${k === loc}">${n}</button>`).join('')}</div></div><div class="trangs" id="luoi"></div></section>
  ${!may ? '' : `<section class="the may"><h2>Máy tính kiểm tra</h2><div class="loc">${Object.entries(MAY).map(([k, x]) => `<button type="button" data-may="${k}" aria-pressed="${k === may}">${x[0]}</button>`).join('')}</div><form id="mt" onsubmit="return false">${MAY[may][1]()}</form><div class="ra" id="ra" aria-live="polite"></div><p class="nho-chu mo">Dùng để dò lại số bấm tay lúc học. Phòng thi không có công cụ này, nên hãy tự bấm trước.</p></section>`}`;
  if (may) tinh(); locThe(); if (+id) { history.replaceState(null, '', '#tra-cuu'); moTrangTap(+id); }
}
const khongDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
function locThe() {
  const k = khongDau(tim).trim().split(/\s+/).filter(Boolean), ds = TRANG.filter(x => (!loc || x.nhom === loc) && k.every(w => khongDau(x.ten + ' ' + x.tk).includes(w)));
  $('#luoi').innerHTML = ds.map(x => `<button type="button" class="tr nh-${x.nhom}" data-trang="${x.so}"><b>${x.so}</b><span>${x.ten}</span></button>`).join('') || '<p class="mo">Không thấy trang nào. Thử từ ngắn hơn.</p>';
}
function tinh() { const v = {}; $$('#mt input,#mt select').forEach(e => { const x = doc(e.value); v[e.name] = e.dataset.chu !== undefined || (e.matches('select') && !Number.isFinite(x)) ? e.value : x; }); let r = []; try { r = MAY[may][2](v); } catch (e) {} const ok = r.length && r.every(x => Number.isFinite(x[1])); $('#ra').innerHTML = ok ? r.map(([n, x, k, u]) => `<span>${n} = <b>${so(x, k ?? 2)}</b>${u ? ' ' + u : ''}</span>`).join('') : `<span class="mo">${loiMay()}</span>`; }
function loiMay() { // chỉ ra ô nào còn trống hoặc gõ chữ
  const thieu = $$('#mt input').filter(e => e.dataset.chu === undefined && !Number.isFinite(doc(e.value))).map(e => e.closest('label').textContent.trim());
  return thieu.length ? 'Chưa có số ở ô: ' + thieu.join('; ') + '.' : 'Số nhập vào không tính được. Xem lại ô bằng 0 hoặc âm.';
}

/* ---- tài liệu ---- */
window.TU_SACH.dat(goc, window.LE ? REPO : '');
function veTaiLieu(duoi) {
  if (duoi && !window.LE && window.TU_SACH.laSach(duoi)) return window.TU_SACH.doc(khung, duoi);
  khung.innerHTML = `${window.TU_SACH.ke()}<section><h2>File để in</h2><p class="mo" style="margin-top:8px">In hai mặt, lật cạnh dài, tỉ lệ 100%, ưu tiên in màu. Đóng gáy trái để hai trang của một dạng nằm cạnh nhau khi mở ra.</p></section>
  <div class="tl">${IN.map(([f, t, m]) => `<div class="the"><h3>${t}</h3><p>${m}</p>${LE ? `<p class="mo">Mở file <b>${f}</b> gửi kèm.</p>` : `<a class="nut chinh" href="${goc}in/${f}" target="_blank" rel="noopener">Mở PDF để in</a>`}</div>`).join('')}</div>
  ${GOC.length ? `<section class="the"><h2>Tài liệu gốc</h2><div class="tl" style="margin-top:14px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">${GOC.map(([n, ds]) => `<div><h3>${n}</h3><ul class="ds">${ds.map(([f, t]) => `<li>${LE ? t : `<a href="${goc}docs/${encodeURIComponent(f)}" target="_blank" rel="noopener">${t}</a>`}</li>`).join('')}</ul></div>`).join('')}</div></section>` : ''}
  <section class="the"><h2>Nên biết trước khi tin số liệu</h2><ul class="gach" style="margin-top:12px">${CH.luuY.map(x => `<li>${M(x)}</li>`).join('')}</ul>
  <div class="dong" style="margin-top:16px"><button type="button" class="nut nho" id="xoa">Xóa tiến độ, học lại từ đầu</button></div></section>`;
  window.TU_SACH.sauKe();
}

/* ---- điều hướng ---- */
const HINH = { 'lo-trinh': '<path d="M5 4v16M5 5h11l-2 3.5 2 3.5H5"/>', hoc: '<path d="M3 5.5c3-1.5 6-1.5 9 .5 3-2 6-2 9-.5V19c-3-1.500-6-1.500-9 .5-3-2-6-2-9-.5zM12 6v13.500"/>', the: '<rect x="4" y="7" width="13" height="13" rx="1.500"/><path d="M8 7V4h12v12h-3"/>', thi: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.500 2M9.500 3h5"/>', 'tra-cuu': '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500 21 21"/>', 'tai-lieu': '<path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z"/>' };
const MUC = [['lo-trinh', 'Lộ trình'], ['hoc', 'Học'], ['the', 'Thẻ ôn'], ['thi', 'Thi thử'], ['tra-cuu', 'Tra cứu'], ['tai-lieu', 'Tủ sách & in']];
function ve(giu) {
  const hop = $('#phong'); if (hop.open) hop.close();
  clearInterval(dh); window.TU_SACH.dong(); window.BK_DANG = null; const h = decodeURIComponent(location.hash.slice(1)) || 'lo-trinh', m = MUC.find(([k]) => h === k || h.startsWith(k + '-')) || MUC[0], duoi = h.slice(m[0].length + 1);
  KH = null; const nav = MUC.map(([k, n]) => `<a href="#${k}" class="${k === m[0] ? 'dang' : ''}" ${k === m[0] ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${HINH[k]}</svg><span>${n}</span></a>`).join(''); $('.muc').innerHTML = nav; $('.mucdd').innerHTML = nav.replace('Tủ sách & in', 'Tủ sách');
  const y = scrollY;
  ({ 'lo-trinh': veLoTrinh, hoc: () => veHoc(duoi || (buocKe() && !buocKe().thi ? buocKe().id : (BUOC.find(b => b.dang.length) || BUOC[0]).id)), thi: () => veThi(duoi), 'tra-cuu': () => veTra(duoi), 'tai-lieu': () => veTaiLieu(duoi), the: veThe })[m[0]](); khoaMob();
  scrollTo(0, giu ? y : 0);
}
const MAU = [['', 'Bê tông thô', '#CCC8C1', '#F5BC0B'], ['gi', 'Thép gỉ', '#D3BFAE', '#F2A33A'], ['banve', 'Bản vẽ', '#DCE7EE', '#123A54']], CO = [['0', 'Vừa'], ['1', 'Lớn'], ['2', 'Rất lớn']];
function giaoDien() {
  const r = document.documentElement; r.dataset.mode = S.sang ? 'light' : 'dark'; r.dataset.mau = S.mau; r.dataset.co = S.co || '0'; r.classList.toggle('co-dong', !!S.hieuUng && !GIAM);
  const b = $('.bui'); if (b) b.remove();
  if (S.hieuUng && !GIAM) { const h = document.createElement('div'); h.className = 'bui'; h.setAttribute('aria-hidden', 'true'); const n = innerWidth < 768 ? 7 : 16; h.innerHTML = Array.from({ length: n }, (_, i) => { const c = 2 + i % 3 * 1.5; return `<i style="left:${(i * 61.8) % 100}%;top:${30 + (i * 37) % 70}%;width:${c}px;height:${c}px;animation-duration:${16 + i % 5 * 4}s;animation-delay:-${i * 3.1}s"></i>`; }).join(''); document.body.prepend(h); }
  const k = $('#pixel-mobs-track'); k.hidden = $('#tat-mob').hidden = !S.linhVat;
  if (S.linhVat && !window.BK_MOBS && window.initPixelMobs) try { window.initPixelMobs(); } catch (e) {} if (window.BK_MOBS) window.BK_MOBS.setEnabled(S.linhVat);
}
function khoaMob() { // đang thi thử thì cất linh vật và bụi đi
  const l = deDang && S.lamThi[deDang], thi = !!(location.hash.startsWith('#thi-') && l && l.t0 && !l.nop); document.documentElement.classList.toggle('dang-thi', thi);  if (window.BK_MOBS) window.BK_MOBS.setExamLocked(thi);
}
function veTuy() {
  const g = (k, bat, ten, mo) => `<button type="button" class="gat" role="switch" data-gat="${k}" aria-checked="${bat}"><b>${ten}</b><span>${mo}</span><i class="cong" aria-hidden="true"><u></u></i><em aria-hidden="true">${bat ? 'BẬT' : 'TẮT'}</em></button>`;
  const c = (thuoc, v, dang, ruot) => `<button type="button" ${thuoc}="${v}" aria-pressed="${dang}">${ruot}</button>`;
  $('#tuy-hop').innerHTML = `<div class="tuy-dau"><h2>Tùy chỉnh</h2><button type="button" class="nut nho" data-dongtuy aria-label="Đóng Tùy chỉnh">Đóng</button></div>
  <div class="tuy-ruot"><p class="mo">Chạm vào cả hàng để bật hoặc tắt. Web tự nhớ lựa chọn của bạn.</p>
  <h3>Cho vui</h3>
  ${g('linhVat', S.linhVat, 'Linh vật', 'Năm bạn công trường ở chân trang. Chạm để nghe mẹo. Tự ẩn khi thi thử.')}
  ${g('hieuUng', S.hieuUng, 'Hiệu ứng nhẹ', GIAM ? 'Máy bạn đang đặt giảm chuyển động nên phần này không chạy.' : 'Bụi bay ở nền, bụi tung khi làm đúng.')}
  <h3>Khi học</h3>
  ${g('muoi', S.muoi, 'Mốc 10 giây ở thẻ ôn', 'Tập lật đúng trang thật nhanh. Hết giờ vẫn trả lời được.')}
  <h3>Dễ nhìn</h3>
  <p class="tuy-nhan">Cỡ chữ</p><div class="chon3" role="group" aria-label="Cỡ chữ">${CO.map(([v, n], i) => c('data-co', v, (S.co || '0') === v, `<b style="font-size:${17 + i * 4}px">Aa</b>${n}`)).join('')}</div>
  <p class="tuy-nhan">Nền</p><div class="chon3 hai2" role="group" aria-label="Nền">${c('data-nen', 'sang', S.sang, 'Sáng, học ban ngày')}${c('data-nen', 'toi', !S.sang, 'Tối, học ban đêm')}</div>
  <p class="tuy-nhan">Bộ màu</p><div class="chon3" role="group" aria-label="Bộ màu">${MAU.map(([v, n, a, b]) => c('data-mau', v, v === S.mau, `<i class="mau2" style="background:linear-gradient(90deg,${a} 60%,${b} 60%)"></i>${n}`)).join('')}</div>
  <h3>Làm nhanh</h3><div class="dong"><button type="button" class="nut" id="tat-het">Tắt hết cho yên tĩnh</button><button type="button" class="nut" id="mac-dinh">Về mặc định</button></div></div>`;
}

/* ---- sự kiện ---- */
const tach = s => { const [id, i, j] = s.split('|'); return [id, +i, +j]; };
function kiem(id, i, v) {
  const t = S.tl[id] = S.tl[id] || {}, cham = j => { const k = chamO(id, j, t); t[j] = { ...t[j], ok: k.go ? undefined : k.ok, loi: k.loi }; };
  const truoc = trangBai(id), cuOk = t[i] && t[i].ok; t[i] = { ...t[i], v }; cham(i); BAI[id].hoi.forEach((q, j) => { if (j !== i && t[j] && t[j].ok !== undefined && (q.chapKhi || []).some(c => c.o === i)) cham(j); }); // ô ăn theo ô vừa sửa
  const moi = t[i].ok && !cuOk, b = BAI[id]; if (moi) ghi('o');
  if (trangBai(id) === 'd' && truoc !== 'd') b.dang.forEach(d => { if (S.ngay[d] && S.ngay[d] !== ngayKey()) S.duong[d] = 1; else S.ngay[d] = S.ngay[d] || ngayKey(); });
  luu(); veLaiBai(id); if (moi) vun($$('.hoi', $(`#bai-${id}`))[i]); if (t[i].ok === false) linhVatNoi('sai', b.dang[0]); else if (moi && ['d', 'x'].includes(trangBai(id))) linhVatNoi('dung', b.dang[0]);
  return t[i].ok;
}
document.addEventListener('click', e => {
  if (e.target.dataset && e.target.dataset.phongto !== undefined) { const x = e.target, h = x.parentNode, o = x.getBoundingClientRect(), tx = (e.clientX - o.left) / o.width, ty = (e.clientY - o.top) / o.height; x.classList.toggle('lon'); h.scrollTo(tx * x.offsetWidth - h.clientWidth / 2, ty * x.offsetHeight - h.clientHeight / 2); return; }
  const buoc = e.target.closest('.cacb .bg'), so1 = e.target.closest('.cacb .sb');
  if (buoc && $('.cacb').classList.contains('che') && !buoc.classList.contains('mo2')) { buoc.classList.add('mo2'); return; }
  if (so1) { const k = buocMo().id + '.' + buoc.dataset.bg; buoc.classList.toggle('xongb') ? daLam.add(k) : daLam.delete(k); capBuoc(); return; }
  if (e.target.id === 'tuy-hop' || (e.target.closest('[data-dongtuy]'))) { $('#tuy-hop').close(); return; }
  const b = e.target.closest('button,a,input[type=checkbox]'); if (!b) return; const d = b.dataset;
  if (d.trang) moTrangTap(+d.trang);
  else if (d.phong) { const p = $('#phong'); p.innerHTML = `<img src="${anh(d.phong)}" alt="Hình phóng to"><button type="button" class="nut nho" data-dong>Đóng</button>`; p.showModal(); }
  else if (d.dong !== undefined) $('#phong').close();
  else if (d.lat) { trangMo = +d.lat; $('#tap').outerHTML = veTap(noi(buocMo())); }
  else if (d.songay) { const k = +d.songay, h = hoc(); if (k !== h.ngay.length) S.hoc = hocMac(k === 1 ? '8' : 'n' + k); luu(); ve(true); $(`[data-songay="${k}"]`).focus({ preventScroll: true }); }
  else if (d.goi1) { const g = GOI.find(x => x.id === d.goi1), x = hoc().ngay[0]; S.hoc = { ngay: [{ d: x.d, tu: g.tu, den: g.den, p: g.cap[0] }] }; luu(); ve(true); $(`[data-goi1="${g.id}"]`).focus({ preventScroll: true }); }
  else if (b.id === 'lich-lai') { S.hoc = null; luu(); ve(true); }
  else if (d.cuon) $('#' + d.cuon).scrollIntoView();
  else if (d.them) { moThem.add(d.them); ve(true); }
  else if (d.nhay) $(`#bai-${d.nhay}`)?.scrollIntoView();
  else if (d.xong) { S.xong[d.xong] = b.checked; luu(); ve(true); }
  else if (d.kiem) { const [id, i] = tach(d.kiem); const o = `#o-${id}-${i}`; const ok = kiem(id, i, $(o).value); if (ok) { const n = $(`#o-${id}-${i + 1}`); if (n) n.focus({ preventScroll: true }); } else $(o).focus({ preventScroll: true }); }
  else if (d.chon) { const [id, i, j] = tach(d.chon); if (deDang && location.hash.startsWith('#thi-')) { const l = S.lamThi[deDang]; (l.tl[id] = l.tl[id] || {})[i] = { v: j }; luu(); $$('button', b.parentNode).forEach(x => { x.classList.toggle('g', x === b); x.setAttribute('aria-pressed', x === b); }); } else kiem(id, i, j); }
  else if (d.goi) { const [id, i] = tach(d.goi); const t = S.tl[id] = S.tl[id] || {}; const o = $(`#o-${id}-${i}`); t[i] = { ...t[i], v: o ? o.value : undefined, goi: !(t[i] || {}).goi }; if (t[i].v === '') delete t[i].v; luu(); veLaiBai(id); }
  else if (d.xem) { const t = S.tl[d.xem] = S.tl[d.xem] || {}; t.xem = !t.xem; if (!t.xem && !BAI[d.xem].hoi.some((_, i) => t[i])) t.xem = false; luu(); veLaiBai(d.xem); }
  else if (d.lai && !b.dataset.chac && dungChung(d.lai)) { const chu = b.textContent; b.dataset.chac = 1; b.textContent = `Bài này dùng chung với ${dungChung(d.lai)}. Bấm lần nữa để xóa ở mọi nơi`; setTimeout(() => { if (b.isConnected) { delete b.dataset.chac; b.textContent = chu; } }, 6000); }
  else if (d.lai) { delete S.tl[d.lai]; luu(); veLaiBai(d.lai); }
  else if (d.hoanthanh) { S.xong[d.hoanthanh] = true; luu(); const k = buocKe(); location.hash = k && d.hoanthanh !== 'bc' ? lienKet(k) : '#lo-trinh'; }
  else if (d.toi) { moThem.add(buocCuaBai(d.toi).id); setTimeout(() => $(`#bai-${d.toi}`)?.scrollIntoView(), 50); }
  else if (d.may) { may = d.may; veTra(); }
  else if (d.loc !== undefined) { loc = d.loc; $$('[data-loc]').forEach(x => x.setAttribute('aria-pressed', x.dataset.loc === loc)); locThe(); }
  else if (b.id === 'bam-gio') { const x = buocMo(); S.dongHo[x.id] = Date.now(); luu(); $('#dong-ho').style.color = ''; veDongHo(x.id, phutB(x)); }
  else if (b.id === 'vao-thi') { const cu = (S.lamThi[deDang] || {}).cu; S.lamThi[deDang] = { t0: Date.now(), tl: {}, ...(cu ? { cu } : {}) }; luu(); veThi(deDang); scrollTo(0, 0); }
  else if (b.id === 'nop' || b.id === 'nop2') { if (b.dataset.chac) nop(); else { const t = oTrong(); b.dataset.chac = 1; b.textContent = `${t ? `Còn ${t} ô trống. ` : ''}Bấm lần nữa để nộp`; setTimeout(() => { if (b.isConnected) { delete b.dataset.chac; b.textContent = 'Nộp bài'; } }, 4000); } }
  else if (b.id === 'thi-lai') { if (b.dataset.chac) { S.lamThi[deDang] = { cu: S.lamThi[deDang] }; luu(); veThi(deDang); scrollTo(0, 0); } else { b.dataset.chac = 1; b.textContent = 'Bấm lần nữa để làm lại'; setTimeout(() => { if (b.isConnected) { delete b.dataset.chac; b.textContent = 'Làm lại đề'; } }, 4000); } }
  else if (b.id === 'xem-cu') { S.lamThi[deDang] = S.lamThi[deDang].cu; luu(); veThi(deDang); }
  else if (b.id === 'xoa') { if (b.dataset.chac) { S.xong = {}; S.tl = {}; S.lamThi = {}; S.dongHo = {}; S.the = {}; S.nk = {}; S.ngay = {}; S.duong = {}; luot = null; S.hoc = null; luu(); location.hash = '#lo-trinh'; } else { b.dataset.chac = 1; b.textContent = 'Bấm lần nữa để xóa hết'; } }
  else if (d.co || d.nen || d.mau !== undefined || b.id === 'tat-het' || b.id === 'mac-dinh') { const k = d.co ? 'co' : d.nen ? 'nen' : 'mau'; if (b.id === 'tat-het') Object.assign(S, { linhVat: false, hieuUng: false, muoi: false }); else if (b.id === 'mac-dinh') Object.assign(S, { linhVat: true, hieuUng: true, muoi: true, sang: true, mau: '', co: '0' }); else if (d.co) S.co = d.co; else if (d.nen) S.sang = d.nen === 'sang'; else S.mau = d.mau; S.daBao = 1; luu(); giaoDien(); khoaMob(); veTuy(); const n = b.id ? $('#' + b.id) : $(`#tuy-hop [data-${k}="${d[k]}"]`); if (n) n.focus(); const x = $('main .bat[role=note]'); if (x) x.remove(); }
  else if (d.gat) { S[d.gat] = !S[d.gat]; S.daBao = 1; luu(); giaoDien(); khoaMob(); veTuy(); const nt = $('.nhan-tat'); if (nt) nt.remove(); else $(`#tuy-hop [data-gat="${d.gat}"]`).focus(); const x = $('main .bat[role=note]'); if (x) x.remove(); }
  else if (b.id === 'tuy' || b.id === 'mo-tuy' || b.id === 'tuy2') { veTuy(); $('#tuy-hop').showModal(); }
  else if (b.id === 'tat-mob') { S.linhVat = false; luu(); giaoDien(); const x = document.createElement('div'); x.className = 'bat nhan-tat'; x.setAttribute('role', 'status'); x.innerHTML = 'Đã tắt linh vật. <button type="button" class="nut nho" data-gat="linhVat">Bật lại</button>'; document.body.append(x); setTimeout(() => x.remove(), 7000); }
  else if (b.id === 'da-bao') { S.daBao = 1; luu(); ve(true); }
  else if (b.id === 'dung-gio') { S.thiTu = 1; luu(); ve(true); }
  else if (b.id === 'che-buoc') { cheB = !cheB; b.setAttribute('aria-pressed', cheB); b.textContent = cheB ? 'Hiện hết các bước' : 'Che đi, tự nhớ từng bước'; $('.cacb').classList.toggle('che', cheB); $$('.cacb .mo2').forEach(x => x.classList.remove('mo2')); }
  else if (d.the !== undefined) traThe(+d.the);
  else if (b.id === 'the-ke') { luot.i++; luot.tra = null; luot.dap = null; veThe(); scrollTo(0, 0); }
  else if (b.id === 'luot-moi') { luot = null; veThe(); scrollTo(0, 0); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset && e.target.dataset.o && !location.hash.startsWith('#thi-')) { e.preventDefault(); $(`[data-kiem="${e.target.dataset.o}"]`).click(); } });
document.addEventListener('input', e => { const x = e.target;
  if (x.dataset.o && deDang && location.hash.startsWith('#thi-')) { const [id, i] = tach(x.dataset.o), l = S.lamThi[deDang]; (l.tl[id] = l.tl[id] || {})[i] = { v: x.value }; luu(); }
  else if (x.dataset.o) { // lưu ngay khi gõ; chưa chấm nên không tính là đã làm
    const [id, i] = tach(x.dataset.o), t = S.tl[id] = S.tl[id] || {}, o = { ...t[i], v: x.value }; delete o.ok; delete o.loi; if (o.v === '') delete o.v;
    if (Object.keys(o).length) t[i] = o; else delete t[i]; if (!Object.keys(t).length) delete S.tl[id]; luu();
    const h = x.closest('.hoi'), l = $('.loi', h); h.classList.remove('d', 's'); if (l) l.remove(); }
  else if (x.id === 'tim') { tim = x.value; locThe(); } else if (x.closest('#mt')) tinh(); });
document.addEventListener('change', e => { const x = e.target;
  if (x.dataset.o) { // rời ô: báo lỗi cách gõ, không lộ đúng sai
    const [id, i] = tach(x.dataset.o), h = x.closest('.hoi'), cu = $('.loi', h), c = loiGo(BAI[id].hoi[i], x.value); if (cu && (c || location.hash.startsWith('#thi-'))) cu.remove();
    if (c) { const e = document.createElement('div'); e.className = 'loi'; e.setAttribute('role', 'status'); e.textContent = c; $('.nhap', h).after(e); } }
  else if (x.id === 'gio-thi' && x.value) { S.thi = x.value; S.thiTu = 1; luu(); ve(true); }
  else if (x.dataset.lich) { const [i, k] = x.dataset.lich.split('|'), h = JSON.parse(JSON.stringify(hoc())), n = h.ngay[+i]; if (!x.value) return ve(true);
    if (k === 'd' && i === '0') { const cu = n.d; h.ngay.forEach((y, j) => { if (j && y.d === themNgay(cu, j)) y.d = themNgay(x.value, j); }); } // đổi ngày đầu thì các ngày liền sau dời theo
    n[k] = k === 'p' ? +x.value : x.value; S.hoc = h; luu(); ve(true); const o = $('#' + x.id); if (o) o.focus({ preventScroll: true }); } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.cacb .sb')) { e.preventDefault(); e.target.click(); } });
const GO = 'input:not([type=checkbox]),textarea'; // đang gõ trên điện thoại thì cất linh vật cho đỡ che
document.addEventListener('focusin', e => { if (innerWidth < 900 && window.BK_MOBS && e.target.matches(GO)) window.BK_MOBS.setFocusLocked(true); });
document.addEventListener('focusout', () => window.BK_MOBS && window.BK_MOBS.setFocusLocked(false));
addEventListener('hashchange', () => ve());
const veLaiLich = () => { const a = document.activeElement; if (document.visibilityState === 'visible' && $('.ngays') && !$('#phong').open && !(a && a.matches('#lap-lich input,#lap-lich select'))) ve(true); };
document.addEventListener('visibilitychange', veLaiLich); addEventListener('pageshow', e => { if (e.persisted) veLaiLich(); });
setInterval(() => { const e = $('#con-lai'); if (e) { const c = gioThi() - Date.now(); e.textContent = c > 0 ? gp(c / 6e4) : 'đã tới giờ'; } }, 20000);

window.KIEMTRA = { chamO, keHoach: () => { KH = null; return keHoach(); } };
function moTrang() { giaoDien(); ve(); }
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => JSON.parse(JSON.stringify(S)));
if (hot && hot.ready) hot.ready(d => { nap(d); moTrang(); }); else moTrang();
})();
