/* Biến js/du-lieu.js (gọn) thành dữ liệu đầy đủ cho web, tập in và bài kiểm. Không sửa theo môn.
   Tự tính: số dạng, số trang, các bước học, số phút từng chế độ, cách học, tham chiếu {tr:id}. Lỗi gom vào DL.LOI. */
(function (D) {
  const LOI = D.LOI = [], loi = x => LOI.push(x), CH = D.CH, tron5 = x => Math.max(5, Math.round(x / 5) * 5);
  D.CH = Object.assign({ duocMang: true, repo: '', batDau: '18:45', giu: [], ruiRo: [], luuY: [], timVD: 'từ khóa trong đề', phutLamQuen: 20, baiKhoiDong: [], tacGia: '' }, CH);
  D.NHOM = Object.assign({ nen: 'Nền', tra: 'Bảng tra', phu: 'Dự phòng', thi: 'Thi thử' }, D.CH.nhom);
  for (const k of ['SOLIEU', 'PHU', 'GOC', 'KY', 'MEO', 'CAUCHU', 'SOAT']) D[k] = D[k] || [];
  D.THI = D.THI || {};
  /* dạng bài */
  if (!D.CH.giu.length) D.CH.giu = [...D.DANG].sort((a, b) => b.d.reduce((x, y) => x + y) - a.d.reduce((x, y) => x + y)).slice(0, 2).map(d => d.id);
  D.DANG.forEach((d, i) => {
    d.so = i + 1; d.mau = d.mau || []; d.mauThem = d.mauThem || []; d.bai = d.bai || []; d.cach = (d.cach || []).map(x => typeof x === 'string' ? { t: '', c: [x] } : x); d.cach.forEach((x, k) => { x.so = k + 1; }); d.bay = d.bay || []; d.phut = d.phut || 40;
    if (!D.CH.nhom[d.nhom]) loi(`Dạng ${d.id}: không có nhóm ${d.nhom}`);
    if (['b0', 'bT', 's0', 'b10'].includes(d.id) || /[^\w]/.test(d.id)) loi(`Dạng ${d.id}: id trùng mã dành riêng hoặc có ký tự lạ`);
    if (d.d.length !== D.DE.length) loi(`Dạng ${d.id}: có ${d.d.length} cột điểm, cần ${D.DE.length}`);
    if (!d.mau.length) loi(`Dạng ${d.id}: chưa có bài mẫu`);
    [...d.mau, ...d.mauThem].forEach((m, k) => { if (D.BAI[m]) { D.BAI[m].mau = d.so + 'ABCDEF'[k]; } });
  });
  D.DE.forEach((e, i) => { const s = D.DANG.reduce((t, d) => t + (d.d[i] || 0), 0); if (Math.abs(s - e.tong) > .01) loi(`${e.ten}: các dạng cộng lại ${s}, khai ${e.tong}`); });
  /* trang của tập. Mỗi dạng mở ra là hai trang đối diện: trái các bước, phải bài mẫu cùng số bước.
     d.tach = mã bước mở đầu phần sau: dạng dài thành hai cặp trang, số bước vẫn chạy liền. d.mauThem = mẫu cho nhánh khác, mỗi mẫu một trang. */
  const T = [], them = x => T.push(Object.assign({ so: T.length + 1, tk: '' }, x)), dem = () => them({ loai: 'trong', nhom: 'phu', ten: 'Ghi chú' }), trBai = {};
  them({ id: 'mucluc', loai: 'mucluc', nhom: 'nen', ten: 'Đề hỏi gì thì mở trang đó', tk: 'mục lục chia thời gian' });
  /* trang chữ: mục có cung:1 nằm chung trang với mục ngay trước, vẫn gọi được bằng {tr:id} riêng */
  const themChu = (ds, nhom) => ds.forEach(x => { const c = T[T.length - 1]; if (!x.cung) return them({ nhom, ...x, loai: 'html', ids: [x.id] }); c.ids.push(x.id); c.ten = c.tenChung || c.ten; c.tk += ' ' + x.ten + ' ' + (x.tk || ''); c.html = (c.ids.length === 2 && c.muc ? `<h2 class="mucphu">${c.muc}</h2>` : '') + c.html + `<h2 class="mucphu">${x.muc || x.ten}</h2>` + x.html; });
  themChu(D.SOLIEU, 'tra');
  if (T.length % 2 === 0) dem();
  D.DANG.forEach(d => {
    d.tr = T.length + 1; const tk = `${d.tk || ''} ${d.hoi || ''}`, n = d.cach.length, c = d.tach ? d.cach.findIndex(x => x.id === d.tach) : 0; if (d.tach && c < 1) loi(`Dạng ${d.id}: tach không đúng bước`);
    const doan = c > 0 ? [[0, c], [c, n]] : [[0, n]];
    doan.forEach(([a, b], k) => { const duoi = k ? 'b' : '', ds = d.cach.slice(a, b), nhan = doan.length > 1 ? `, bước ${a + 1} đến ${b}` : ''; ds.forEach(x => { x.tr = T.length + 1; });
      them({ id: d.id + duoi, loai: 'cach', d, k, cuoi: k === doan.length - 1, ds, nhom: d.nhom, ten: `Dạng ${d.so}: ${d.ten}${nhan}`, tk });
      d.mau.forEach(m => (trBai[m] = trBai[m] || []).push(T.length + 1));
      them({ id: d.id + '_mau' + duoi, loai: 'mau', d, k, cuoi: k === doan.length - 1, tu: a + 1, den: b, nhom: d.nhom, ten: `Dạng ${d.so}: bài mẫu${nhan}`, tk }); });
    /* d.mauThem nằm ở tập đề, không in trong tập mang đi thi */
    if (T.length % 2 === 0) dem();
    d.trs = T.filter(x => x.d === d).map(x => x.so); d.trHoc = d.trs;
  });
  them({ id: 'cuoi', loai: 'cuoi', nhom: 'nen', ten: 'Soát trước khi nộp', tk: 'soát lỗi' });
  const trCuoi = T.length; D.trCuoi = trCuoi; /* hết phần chính; sau đây là phần dự phòng, bấm ghim riêng được */
  if (T.length % 2) dem();
  themChu(D.PHU, 'phu');
  D.trBai = trBai;
  D.TRANG = T;
  /* bài tập */
  for (const [id, b] of Object.entries(D.BAI)) {
    b.hinh = b.hinh || []; b.giai = b.giai || ''; b.phut = b.phut || 8; b.nguon = b.nguon || 'tự soạn';
    b.dang = b.dang || D.DANG.filter(d => d.mau.includes(id) || d.mauThem.includes(id) || d.bai.includes(id)).map(d => d.id);
    b.moi = b.moi ?? !b.mau; if (!b.hoi || !b.hoi.length) { loi(`Bài ${id}: không có ô hỏi`); b.hoi = []; }
    b.hoi.forEach((q, i) => {
      q.u = q.u || ''; if (q.chon ? !(q.a in q.chon) : !Number.isFinite(q.a)) loi(`Bài ${id} ô ${i + 1}: đáp số không hợp lệ`);
      for (const [v] of q.bay || []) if (Math.abs(v - q.a) <= Math.abs(q.a) * (q.tol ?? .02)) loi(`Bài ${id} ô ${i + 1}: bẫy ${v} nằm trong vùng đúng`);
    });
  }
  /* các bước học. D.BUOC trong file dữ liệu (nếu có) ghi đè từng bước theo id */
  const phut = (p, uuTien) => ({ du: p, gon: tron5(p * .8), cuu: tron5(p * .6) });
  const coUuTien = D.DANG.some(d => d.uuTien), uu = d => !coUuTien || d.uuTien;
  const chia = (p, tl) => { const r = tl.map(x => Math.max(2, Math.round(p * x))); r[r.length - 1] += p - r.reduce((a, b) => a + b); return r; };
  const hoc = (d, p, moi) => { const m = d.mau.map(x => D.BAI[x] ? 'Mẫu ' + D.BAI[x].mau : '').join(', '), c = chia(p, moi ? [.28, .2, .3, .22] : [.32, .25, .43]);
    return [`<b>Đọc hiểu</b> (${c[0]} phút). Đọc “Hiểu nhanh” ở cuối trang ${d.tr + 1}, rồi đọc tên từng bước ở trang trái.`, `<b>Dò ${m}</b> (${c[1]} phút). Số tròn ở trang phải trùng số bước ở trang trái: đọc bước, rồi xem số thay vào đâu.`, `<b>Gấp tập, làm lại mẫu</b> (${c[2]} phút). Kẹt thì mở trang phải, chép dòng kế tiếp rồi gấp lại.`, ...(moi ? [`<b>Bài số mới</b> (${c[3]} phút). Chỉ mở trang trái.`] : [])]; };
  const buocDang = d => { const p = phut(d.phut, uu(d)), lai = d.mau.slice(-1), b = { id: d.id, ca: d.ca || 'sang', nhom: d.nhom, ten: `Dạng ${d.so}: ${d.ten}`, phut: p, dang: [d.id], tr: d.trHoc, muc: d.muc || d.hieu || '', cach: d.cach, d, bai: [...lai, ...d.bai], dat: d.dat || 'Tự làm lại mẫu, không mở trang phải.' };
    b.lam = hoc(d, p.du, d.bai.length); b.lamGon = hoc(d, p.gon, d.bai.length); b.lamCuu = hoc(d, p.cuu, 0); b.baiCuu = lai; return b; };
  const tong = d => d.d.reduce((a, b) => a + b, 0), tt = D.THUTU ? D.THUTU.map(id => D.DANG.find(d => d.id === id) || loi('THUTU: không có ' + id)).filter(Boolean) : [...D.DANG].sort((a, b) => tong(b) - tong(a));
  D.DANG.forEach(d => { if (!tt.includes(d)) { loi(`THUTU thiếu ${d.id}`); tt.push(d); } });
  const thi = Object.entries(D.THI).sort(([, a], [, b]) => (a.thu || 9) - (b.thu || 9)), themB = D.CH.themBai || [], dpB = D.CH.duPhongBai || [];
  let B = [
    { id: 'b0', nhom: 'nen', ten: 'Làm quen tập', phut: phut(D.CH.phutLamQuen, 1), dang: [], tr: [1, 2, 3], cach: [], bai: D.CH.baiKhoiDong, muc: 'Biết trong tập có gì và nằm ở đâu.', dat: 'Chỉ đúng trang của ba câu hỏi bất kỳ trong 10 giây mỗi câu.', lam: ['<b>Trang 1</b>: đọc bảng “Đề hỏi gì thì mở trang đó”. Đây là trang mở đầu tiên khi nhận đề.', 'Trang 2: tìm theo chữ cái. Trang 3 đến 5: bảng tra vật liệu, thép, cấu tạo.', `Lật thử tới ba dạng bất kỳ. Phần dự phòng nằm sau trang ${trCuoi}.`] },
    ...tt.map(buocDang),
    ...(themB.length ? [{ id: 'them', nhom: 'nen', ten: 'Mẫu thêm từ CEAC: các nhánh khác', phut: { du: 60, gon: 60, cuu: 60 }, dang: [], tr: [1], cach: [], bai: themB, muc: 'Đề thật có thể rơi vào nhánh khác với đề cũ. Phần này cho bạn gặp trước các nhánh đó.', dat: 'Nói đúng nhánh của từng bài trước khi bấm máy.', lam: ['Đọc đề từng bài, nói trước nó rơi vào nhánh nào.', 'Làm tới chỗ chọn nhánh thì dừng, dò lời giải ở phần D của tập đề. Đúng nhánh mới tính tiếp.', 'Không đủ giờ thì bỏ các bài cuối.'] }] : []),
    ...(dpB.length ? [{ id: 'dp', nhom: 'phu', ten: 'Dự phòng: phần chưa ra trong hai đề cũ', phut: { du: 40, gon: 40, cuu: 40 }, dang: [], tr: T.filter(x => x.loai === 'html' && x.nhom === 'phu').map(x => x.so), cach: [], bai: dpB, muc: 'Chưa ra trong hai đề cũ. Chỉ cần biết trang nào có gì, tới lúc thi thì mở ra làm theo.', dat: 'Lật đúng trang của từng mục trong 10 giây.', lam: ['Đọc tên các mục ở phần dự phòng, chưa cần nhớ công thức.', 'Thử một bài dưới đây bằng cách mở tập làm theo.'] }] : []),
    ...thi.map(([k, x]) => ({ id: 't_' + k, nhom: 'thi', thi: k, ten: x.ten, phut: { du: x.phut, gon: x.phut, cuu: x.phut }, dang: [...new Set(x.bai.flatMap(b => (D.BAI[b] || { dang: [] }).dang))], tr: [1], cach: [], bai: x.bai, muc: x.ghi || '', dat: 'Từ 70% số điểm.', lam: [] })),
    { id: 'b10', nhom: 'nen', ten: 'Chốt: chữa lỗi, đọc trang soát', phut: { du: 15, gon: 15, cuu: 10 }, dang: [], tr: [trCuoi], cach: [], bai: [], muc: 'Làm lại đúng những ô sai. Không mở dạng mới nữa.', dat: `Đọc xong trang ${trCuoi}, cất tập vào cặp.`, lam: ['Làm lại phần sai trong danh sách bên cạnh.', `Ghi hai lỗi hay mắc nhất vào trang ${trCuoi}.`, 'Soạn cặp: tập in, tờ kẹp, máy tính đã thử pin, thẻ sinh viên, bút, thước. Đặt báo thức rồi ngủ.'] }
  ];
  if (D.CH.dongSach || !D.CH.duocMang) { D.CH.duocMang = false; }
  for (const x of D.BUOC || []) { const b = B.find(y => y.id === x.id); b ? Object.assign(b, x) : loi(`BUOC: không có bước ${x.id}`); }
  D.BUOC = B;
  D.CHEDO = { du: { ten: 'Đủ' }, gon: { ten: 'Gọn' }, cuu: { ten: 'Rút gọn' } };
  /* Xếp lịch 1–3 ngày, dùng chung cho web và tờ kẹp. cap = số phút học thật của từng ngày (kể cả nghỉ ngắn, không kể ăn).
     Có thời gian tới đâu lấy tới đó: 8 dạng trước, rồi đề thi thử, mẫu CEAC, dự phòng. Thiếu giờ thì rút gọn, sau đó mới bỏ dạng ít điểm. */
  const giaB = (b, m) => { const p = b.phut[m]; return { b, muc: m, p, nghi: b.thi ? 20 : p >= 20 ? 5 : 0 }; };
  const lay = id => B.find(b => b.id === id), itDiem = [...tt].sort((a, b) => tong(a) - tong(b) || b.so - a.so).map(d => d.id), deThi = B.filter(b => b.thi).map(b => b.id);
  D.xepNgay = (cap, xong = {}) => {
    const dauNgay = cap.findIndex(c => c >= 20), con = x => x && !xong[x];
    const thu = (muc, k) => { // muc: mức của từng dạng (thiếu là bỏ)
      const de = deThi.slice(0, k.de).filter(con), ds = [['b0', muc.b0 || 'du'], ...tt.map(d => [d.id, muc[d.id]]), ['them', k.them && 'du'], [de[0], 'du'], ['dp', k.dp && 'du'], ...de.slice(1).map(x => [x, 'du'])].filter(([x, m]) => m && con(x) && lay(x)).map(([x, m]) => giaB(lay(x), m));
      const chot = con('b10') ? giaB(lay('b10'), 'du') : null, ngay = cap.map((c, i) => ({ i, cap: c, on: i !== dauNgay && c >= 60 ? 10 : 0, b: [], dung: 0 })); ngay.forEach(x => { x.dung = x.on; });
      let i = Math.max(0, dauNgay); const cuoi = cap.reduce((a, c, j) => c >= 20 ? j : a, -1); if (cuoi < 0) return ds.length ? null : ngay;
      for (const x of ds) { const g = x.p + x.nghi; while (i <= cuoi && (ngay[i].dung + g > ngay[i].cap - (i === cuoi && chot ? 15 : 0) || (x.b.thi && ngay[i].b.filter(y => y.b.thi).length > 1))) i++; if (i > cuoi) return null; ngay[i].b.push(x); ngay[i].dung += g; }
      if (chot) { ngay[cuoi].b.push(chot); ngay[cuoi].dung += chot.p; } return ngay;
    };
    const deu = m => Object.fromEntries([['b0', m], ...tt.map(d => [d.id, m])]), tra = (n, muc, k) => ({ ngay: n, muc, bo: B.filter(b => con(b.id) && !n.some(x => x.b.some(y => y.b === b))) });
    for (const k of [{ de: 4, them: 1, dp: 1 }, { de: 3, them: 1, dp: 1 }, { de: 2, them: 1, dp: 1 }, { de: 2, them: 1 }, { de: 2 }, { de: 1, them: 1 }]) { const m = deu('du'), n = thu(m, k); if (n) return tra(n, m, k); }
    for (const k of [{ de: 1 }, { de: 0 }]) { const m = deu('cuu'); let n = thu(m, k); if (!n) continue;
      for (const cao of ['gon', 'du']) for (const id of [...itDiem].reverse().concat('b0')) { const cu = m[id]; m[id] = cao; const x = thu(m, k); if (x) n = x; else m[id] = cu; } return tra(n, m, k); }
    const m = deu('cuu'); for (const id of itDiem) { delete m[id]; const n = thu(m, { de: 0 }); if (n) return tra(n, m, {}); }
    return tra(cap.map((c, i) => ({ i, cap: c, on: 0, b: [], dung: 0 })), {}, {});
  };
  D.GOI = (D.CH.goi || []).map(g => ({ ...g, L: D.xepNgay(g.cap) }));
  D.GOI.forEach(g => { if (g.L.bo.some(b => b.dang.length && !b.thi)) loi(`Gói ${g.ten}: bỏ mất dạng ${g.L.bo.map(b => b.id)}`); });
  D.IN = [['tap.pdf', D.CH.duocMang ? 'Tập mang vào phòng thi' : 'Tập ôn', `${T.length} trang, ${Math.ceil(T.length / 2)} tờ hai mặt: ${trCuoi / 2} tờ phần chính, ${Math.ceil((T.length - trCuoi) / 2)} tờ dự phòng ở cuối. Mở ra là hai trang đối diện: trái là các bước, phải là bài mẫu cùng số bước.`], ['to-kep.pdf', 'Tờ kẹp và lộ trình 1–3 ngày', '1 tờ hai mặt: chỗ dễ sai và câu chữ ở mặt trước, lộ trình ở mặt sau.'], ['de.pdf', 'Bài tập và đề thử tự luyện', `${thi.length} đề 90 phút, bài luyện theo dạng, đáp số và lời giải ở cuối.`]];
  /* tham chiếu còn thiếu và {tr:id} */
  const co = (x, noi) => D.BAI[x] || loi(`${noi}: không có bài ${x}`);
  B.forEach(b => b.bai.forEach(x => co(x, 'Bước ' + b.id))); D.DANG.forEach(d => d.mau.forEach(x => co(x, 'Mẫu ' + d.id))); D.CH.giu.forEach(x => D.DANG.some(d => d.id === x) || loi('CH.giu: không có dạng ' + x));
  for (const x of Object.values(D.THI)) x.ghi = x.ghi || '';
  for (const [k, x] of Object.entries(D.THI)) x.bai.forEach(b => co(b, 'Đề ' + k) && !D.BAI[b].diem && loi(`Đề ${k}: bài ${b} chưa có điểm`));
  /* {b:dạng.bước} thành số bước; [[bước]] trong lời giải thành hàng có cùng số với trang các bước */
  const soBuoc = (d, id) => { const x = D.DANG.find(y => y.id === d), b = x && x.cach.find(y => y.id === id); if (!b) loi(`{b:${d}.${id}}: không có bước này`); return b ? b.so : '??'; };
  for (const [id, b] of Object.entries(D.BAI)) if (b.giai.includes('[[')) {
    const d = D.DANG.find(x => x.mau.includes(id) || x.mauThem.includes(id)) || D.DANG.find(x => x.bai.includes(id));
    const [dau, ...ph] = b.giai.split('[['); let da = 0;
    b.hang = (dau ? [{ so: 0, h: `<div class="gb t0"><b class="sb">•</b><div>${dau}</div></div>` }] : []).concat(ph.map(x => {
      const i = x.indexOf(']]'), ma = x.slice(0, i), y = d ? d.cach.find(z => z.id === ma) : /^\d+$/.test(ma) ? { so: +ma } : null;
      if (!y && ma && ma !== 'rieng') loi(`Bài ${id}: [[${ma}]] không có trong dạng ${d && d.id}`);
      if (y && y.so <= da) loi(`Bài ${id}: bước ${ma} sai thứ tự`); if (y) da = y.so;
      return { so: y ? y.so : da, h: `<div class="gb${y ? '' : ' t0'}"><b class="sb">${y ? y.so : ma ? 'R' : '!'}</b><div>${x.slice(i + 2)}</div></div>` }; })); b.giai = b.hang.map(x => x.h).join('');
  }
  /* một hàm dựng bước giải cho cả web lẫn tập in: hai nơi không thể lệch nhau */
  const tachCt = s => s.replace(/\$([^$]*\\qquad[^$]*)\$/g, (_, x) => x.split('\\qquad').map(y => `<span class="ctm">$${y.trim()}$</span>`).join(''));
  D.buocHtml = (x, M) => (x.p ? `<h3 class="phan">${M(x.p)}</h3>` : '')
    + `<div class="bg${x.rong || !(x.d || x.b) ? ' rong' : ''}${x.rong ? ' bang' : ''}" data-bg="${x.id || x.so}"><b class="sb">${x.so}</b>`
    + `<div class="bt${!x.rong && (x.c || []).length ? ' ba' : ''}">${x.t ? `<div class="ten">${M(x.t)}</div>` : ''}${(x.c || []).length ? `<div class="cts">${x.c.map(c => `<div class="ct">${M(tachCt(c))}</div>`).join('')}</div>` : ''}</div>`
    + (x.d || x.b ? `<div class="nhac">${x.d ? `<div>${M(x.d)}</div>` : ''}${x.b ? `<div class="cc"><b>Coi chừng:</b> ${M(x.b)}</div>` : ''}</div>` : '')
    + (x.nhanh ? `<div class="re${x.nhanh.length === 2 && x.nhanh.every(y => y.join('').replace(/<[^>]+>|\\[a-z]+|[{}$_^]/g, '').length < 62) ? ' ngang' : ''}">${x.nhanh.map(([a, b]) => `<div><b>${M(a)}</b><i>→</i><div>${M(tachCt(b))}</div></div>`).join('')}</div>` : '') + '</div>';
  D.cachHtml = (d, M, ds, rieng = true) => (ds || d.cach).map(x => D.buocHtml(x, M)).join('') + (rieng && d.rieng ? `<div class="rieng"><b>${M(d.rieng.t)}</b><br>${M(d.rieng.h)}</div>` : '');
  const trB = (d, id) => { const x = D.DANG.find(y => y.id === d), b = x && x.cach.find(y => y.id === id); return b ? b.tr : '??'; };
  const trMau = id => { const t = trBai[id]; if (!t) loi(`{trb:${id}}: bài này không nằm trong tập`); return t ? t.join(' và ') : '??'; };
  D.DANG.forEach(d => { d.muc1 = (d.duong || []).map(([a, b]) => { const m = b.match(/\{b:(\w+)\.(\w+)\}/); return m && m[1] === d.id && !/^sang/.test(b) ? [a, trB(m[1], m[2]), b] : null; }).filter(Boolean); });
  const thay = s => s.replace(/\{tr:(\w+)\}(,? \(?bước )\{b:\1\.(\w+)\}/g, (_, d, g, id) => trB(d, id) + g + soBuoc(d, id)).replace(/\{trb:(\w+)\}/g, (_, id) => trMau(id)).replace(/\{tb:(\w+)\.(\w+)\}/g, (_, d, id) => trB(d, id)).replace(/\{b:(\w+)\.(\w+)\}/g, (_, d, id) => soBuoc(d, id)).replace(/\{tr:(\w+)\}/g, (_, id) => { const t = T.find(x => x.id === id || x.ids && x.ids.includes(id)); if (!t) loi(`{tr:${id}}: không có trang này`); return t ? t.so : '??'; }), di = new Set([LOI]);
  (function duyet(o) { if (!o || typeof o !== 'object' || di.has(o)) return; di.add(o); for (const k in o) typeof o[k] === 'string' ? o[k] = thay(o[k]) : duyet(o[k]); })(D);
})(window.DL);
