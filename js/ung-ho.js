/* Nút ủng hộ dùng chung cho các web ôn thi. Mọi thứ cần đổi nằm trong SUPPORT_CONFIG.
   Chạy trong shadow DOM nên không ảnh hưởng CSS của trang, và ngược lại. */
(() => {
'use strict';
const SUPPORT_CONFIG = {
  bankId: '970422', nganHang: 'MB Bank', soTaiKhoan: '0859112187', chuTaiKhoan: 'NGUYEN MINH HIEN',
  noiDung: 'MIGOI', lienHe: [{ chu: 'SĐT/Z.a.l.o: 0859112187', link: 'https://zalo.me/0859112187' }, { chu: 'FB', link: 'https://www.facebook.com/share/1GYokdGH3K/?mibextid=wwXIfr' }],
  mucChon: 25000, nghiNgay: 7,
  muc: [
    { tien: 99000, ten: '👑 Đại gia bao mì cả tuần', moTa: '“Mức này mình xúc động ngang qua môn 😭”', gon: true },
    { tien: 50000, ten: '🍲 Tô phở có thịt', moTa: '“Sự kiện hiếm trong tháng”' },
    { tien: 25000, ten: '☕ Ly cà phê hồi sinh', moTa: '“Đổi lấy một buổi sửa lỗi”', nhan: 'Gợi ý' },
    { tien: 5000, ten: '🥚 Quả trứng thả mì', moTa: '“Nhỏ mà ấm lòng”' },
    { tien: 0, ten: '🧧 Lì xì tùy tâm', moTa: '“Lấy hên cho cả hai đứa mùa thi này”', so: 'Số tùy bạn' } // tien: 0 = QR không ghi sẵn số tiền
  ],
  /* ---- phần riêng của web này ---- */
  mau: { nen: 'var(--bg-surface-solid)', chu: 'var(--text-primary)', phu: 'var(--text-secondary)', vien: 'var(--border-strong)', o: 'var(--bg-elevated)', nhan: '#F5BC0B', nhanChu: '#1B1B1B' }, // theo màu của trang, cả nền tối
  phong: 'var(--font-sans, "Times New Roman", Times, serif)',
  viTri: { phai: '10px', duoi: '60px', duoiHep: '116px', hep: 900 }, // nằm trên hàng linh vật, nút Tắt linh vật và menu dưới
  dangLamBai: () => location.hash.startsWith('#thi-') && !!document.getElementById('gio-lam'), // vẫn hiện nút, chỉ cất chú thích và thẻ mời
  ketQua: () => { const k = document.querySelector('#khung #thi-lai'), t = k && k.closest('.dinh').nextElementSibling; return t && !t.querySelector(':scope > .sai') ? t : null; } // thẻ mời đặt ngay dưới kết quả thi thử; bài bỏ dở thì không mời
};
const C = SUPPORT_CONFIG, KHOA = 'ungho_', gio = () => Date.now();
const doc = k => { try { return +localStorage.getItem(KHOA + k) || 0; } catch { return nho[k] || 0; } }, nho = {};
const ghi = k => { nho[k] = gio(); try { localStorage.setItem(KHOA + k, gio()); } catch {} };
const nghi = k => gio() - Math.max(doc(k), nho[k] || 0) < C.nghiNgay * 864e5;
const tien = n => n.toLocaleString('vi-VN') + 'đ';
const qr = n => `https://img.vietqr.io/image/${encodeURIComponent(C.bankId)}-${encodeURIComponent(C.soTaiKhoan)}-compact2.png?${n ? `amount=${n}&` : ''}addInfo=${encodeURIComponent(C.noiDung)}&accountName=${encodeURIComponent(C.chuTaiKhoan)}`;
const CSS = `:host{all:initial;color-scheme:inherit}*{box-sizing:border-box}
.g{--nen:${C.mau.nen};--chu:${C.mau.chu};--phu:${C.mau.phu};--vien:${C.mau.vien};--o:${C.mau.o};--nhan:${C.mau.nhan};--nhanchu:${C.mau.nhanChu};font-family:${C.phong};font-size:16px;line-height:1.45;color:var(--chu);text-align:left}
button,a{font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}button{cursor:pointer}p,h2{margin:0}
:focus-visible{outline:3px solid var(--nhan);outline-offset:2px;box-shadow:0 0 0 2px var(--chu)}
.nut{min-height:44px;padding:8px 14px;border:1px solid var(--vien);border-radius:8px;background:var(--nen);font-weight:700}.nut.c{background:var(--nhan);color:var(--nhanchu);border-color:var(--nhanchu)}
.noi{position:fixed;right:calc(${C.viTri.phai} + env(safe-area-inset-right));bottom:calc(${C.viTri.duoi} + env(safe-area-inset-bottom));z-index:2147483000}
.noi .mo{min-height:44px;padding:6px 14px;border-radius:22px;border:2px solid var(--nhanchu);background:var(--nhan);color:var(--nhanchu);font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.35);white-space:nowrap}
.nhun .mo{animation:nhun .7s ease 3}@keyframes nhun{50%{transform:translateY(-8px)}}
.chu{position:absolute;right:0;bottom:calc(100% + 12px);width:min(270px,calc(100vw - 32px));padding:10px 44px 10px 12px;border:1px solid var(--vien);border-radius:10px;background:var(--nen);box-shadow:0 4px 14px rgba(0,0,0,.3);font-weight:700}
.chu::after{content:"";position:absolute;right:38px;bottom:-9px;width:16px;height:16px;background:var(--nen);border:solid var(--vien);border-width:0 1px 1px 0;transform:rotate(45deg)}
.x{position:absolute;top:0;right:0;width:44px;height:44px;border:0;background:none;font-size:22px;line-height:1}
@media(max-width:${C.viTri.hep}px){.noi{bottom:calc(${C.viTri.duoiHep} + env(safe-area-inset-bottom))}.nho .mo{width:46px;height:46px;padding:0;border-radius:50%;font-size:21px}.nho .mo span{display:none}}
dialog{width:min(460px,calc(100vw - 16px));max-height:calc(100dvh - 16px);margin:auto;padding:0;border:1px solid var(--vien);border-radius:12px;background:var(--nen);color:var(--chu);overflow:auto;overscroll-behavior:contain}dialog::backdrop{background:rgba(0,0,0,.6)}
.than{position:relative;padding:18px 16px;display:grid;gap:12px}h2:focus{outline:0;box-shadow:none}h2{font-size:21px;line-height:1.25;padding-right:36px}.phu{color:var(--phu);font-size:15px}
.mucs{display:grid;gap:8px}.m{position:relative;display:grid;grid-template-columns:1fr auto;gap:0 10px;width:100%;min-height:52px;padding:8px 12px;text-align:left;border:1px solid var(--vien);border-radius:8px;background:var(--nen)}.m b{font-size:16px}.m i{grid-column:1/-1;font-style:normal;font-size:14px;color:var(--phu)}
.m.gon{min-height:44px;padding:5px 12px}.m.gon b{font-size:15px;font-weight:400}.m.goi{background:var(--o);border:2px solid var(--nhan);padding:12px}.m.goi b{font-size:18px}
.m em{font-style:normal;font-size:13px;font-weight:700;padding:1px 8px;border-radius:9px;margin-left:6px;background:var(--nhan);color:var(--nhanchu);white-space:nowrap}.m[aria-pressed=true]{box-shadow:0 0 0 3px var(--chu)}
.qr{display:grid;justify-items:center;gap:8px}.qr img{width:min(250px,72vw);aspect-ratio:540/640;object-fit:contain;background:#fff;border-radius:8px}.loi{padding:12px;border:1px solid var(--vien);border-radius:8px}
dl{display:grid;grid-template-columns:auto 1fr auto;gap:6px 8px;align-items:center;margin:0;padding:10px 8px;border-radius:8px;background:var(--o)}dt{color:var(--phu);font-size:14px}dd{margin:0;font-weight:700;white-space:nowrap}dl .nut{padding:4px 6px;font-size:14px}dd.r{grid-column:2/-1}
.hang{display:flex;flex-wrap:wrap;gap:8px}.hang .nut{flex:1 1 auto}a.nut{text-align:center;text-decoration:none}.the{border:1px solid var(--vien);border-left:6px solid var(--nhan);border-radius:8px;background:var(--nen);padding:14px;display:grid;gap:10px;margin:14px 0}
[hidden]{display:none!important}@media(prefers-reduced-motion:reduce){.nhun .mo{animation:none}}@media print{.g{display:none}}`;
const tao = html => { const h = document.createElement('div'); h.className = 'ung-ho'; h.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style><div class="g">${html}</div>`; return h; };

const goc = tao(`<div class="noi"><div class="chu" role="note" hidden>Mời người làm web gói mì, ly cà phê nhé! 🍜☕<button type="button" class="x" aria-label="Đóng chú thích">×</button></div><button type="button" class="mo" aria-haspopup="dialog" aria-label="Ủng hộ người làm web">🍜<span> Ủng hộ</span></button></div>
<dialog aria-labelledby="td"><div class="than"><button type="button" class="x" data-dong aria-label="Đóng">×</button>
<h2 id="td" tabindex="-1" autofocus>Góc mì gói của người làm web 🍜</h2>
<p>Web này miễn phí với bạn. Với mình thì nó 'tính phí' bằng những đêm gõ công thức, sửa lỗi và hâm lại ly cà phê lần thứ ba.</p>
<p>Bạn gỡ được một câu khó ở đây là mình vui rồi. Hôm nào tiện thì mời mình một gói mì, coi như hai đứa ngồi chung bàn, vừa ăn vừa than đề khó 🍜</p>
<p class="phu">Không ủng hộ cũng không sao cả. Web vẫn mở đầy đủ cho bạn, cứ học thoải mái nhé 🫶</p>
<p>Nói nhỏ cho minh bạch: web được làm với gói AI Pro 578.000đ. Gói mì nào cũng góp vào khoản này 🛠️</p>
<div class="mucs" role="group" aria-label="Chọn mức">${C.muc.map(m => `<button type="button" class="m${m.gon ? ' gon' : ''}${m.nhan ? ' goi' : ''}" data-tien="${m.tien}"><b>${m.ten}${m.nhan ? `<em>${m.nhan}</em>` : ''}</b><b>${m.so || tien(m.tien)}</b><i>${m.moTa}</i></button>`).join('')}</div>
<p class="phu">Bao nhiêu cũng quý, 5.000đ mình cũng vui cả buổi 🥹</p>
<div class="qr"><img alt=""><p class="loi" hidden>Chưa tải được mã QR. Bạn chuyển theo thông tin bên dưới nhé.</p><button type="button" class="nut" data-luu>Lưu ảnh QR</button><p class="phu">Muốn mình nhắn cảm ơn riêng? Thêm tên bạn vào nội dung chuyển khoản nha 🫶</p></div>
<dl><dt>Ngân hàng</dt><dd class="r">${C.nganHang}</dd><dt>Chủ TK</dt><dd class="r">${C.chuTaiKhoan}</dd><dt>Số TK</dt><dd>${C.soTaiKhoan}</dd><button type="button" class="nut" data-chep="${C.soTaiKhoan}" aria-label="Sao chép số tài khoản">Sao chép</button><dt>Nội dung</dt><dd>${C.noiDung}</dd><button type="button" class="nut" data-chep="${C.noiDung}" aria-label="Sao chép nội dung">Sao chép</button><dt>Số tiền</dt><dd class="r" data-so></dd></dl>
<button type="button" class="nut c" data-xong>Mình đã chuyển</button><p class="on" role="status" hidden>Bạn vừa làm một việc rất đẳng cấp 😌 Cảm ơn bạn đã giữ web này sáng đèn cho những người học sau.</p>
<p class="phu">Liên hệ người làm web</p><div class="hang">${C.lienHe.map(l => `<a class="nut" href="${l.link}" target="_blank" rel="noopener">${l.chu}</a>`).join('')}</div></div></dialog>`);
const $ = s => goc.shadowRoot.querySelector(s), hop = $('dialog'), anh = $('.qr img'), chu = $('.chu'); let muc = C.mucChon;

function chon(n) {
  muc = n; goc.shadowRoot.querySelectorAll('[data-tien]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.tien === n));
  $('[data-so]').textContent = n ? tien(n) : 'Tùy tâm, bạn tự nhập'; anh.alt = `Mã QR chuyển khoản ${n ? tien(n) : 'số tiền tùy tâm'}, nội dung ${C.noiDung}`;
  anh.hidden = false; $('.loi').hidden = true; $('[data-luu]').hidden = false; anh.src = qr(n);
}
anh.onerror = () => { anh.hidden = true; $('.loi').hidden = false; $('[data-luu]').hidden = true; };
function mo() { cat(); $('.on').hidden = true; chon(C.mucChon); if (!hop.open) hop.showModal(); hop.scrollTop = 0; }
function cat() { if (!chu.hidden) { chu.hidden = true; ghi('chu'); } $('.noi').classList.remove('nhun'); thu(); }
async function chep(b) {
  let ok = true; try { await navigator.clipboard.writeText(b.dataset.chep); } catch { const t = document.createElement('textarea'); t.value = b.dataset.chep; $('.than').append(t); t.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } t.remove(); }
  b.textContent = ok ? 'Đã chép' : 'Bấm giữ để chép'; setTimeout(() => { b.textContent = 'Sao chép'; }, 1800);
}
async function luuPng(u) { // VietQR trả ảnh SVG; đổi sang PNG vì app ngân hàng không đọc SVG trong thư viện ảnh
  const r = await fetch(u); if (!r.ok) throw new Error(r.status);
  const o = URL.createObjectURL(await r.blob());
  try {
    const i = new Image(); await new Promise((duoc, hong) => { i.onload = duoc; i.onerror = hong; i.src = o; });
    const v = document.createElement('canvas'); v.width = 1080; v.height = Math.round(1080 * (i.naturalHeight / i.naturalWidth || 640 / 540));
    const c = v.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, v.width, v.height); c.drawImage(i, 0, 0, v.width, v.height);
    return await new Promise((duoc, hong) => v.toBlob(b => b ? duoc(b) : hong(new Error('png')), 'image/png'));
  } finally { URL.revokeObjectURL(o); }
}
async function luuAnh() {
  const u = qr(muc), ten = `ung-ho-${muc || 'tuy-tam'}.png`; let b;
  try { b = await luuPng(u.replace('compact2.png', 'compact2.svg')); } catch { try { b = await luuPng(u); } catch { window.open(u, '_blank', 'noopener'); return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ten; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
goc.shadowRoot.addEventListener('click', e => {
  if (e.target === hop) { const r = hop.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hop.close(); return; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.className === 'mo') mo(); else if (d.tien) chon(+d.tien); else if (d.chep) chep(b); else if ('luu' in d) luuAnh(); else if ('xong' in d) { $('.on').hidden = false; $('.on').scrollIntoView({ block: 'nearest' }); } else if ('dong' in d) hop.close(); else cat();
});
/* phím bấm trong hộp không lọt xuống phím tắt của trang */
hop.addEventListener('keydown', e => e.stopPropagation());

/* màn hẹp: đang làm bài hoặc đã cuộn xuống thì thu còn hình tròn cho đỡ che chữ; không bao giờ ẩn */
const thu = () => $('.noi').classList.toggle('nho', chu.hidden && (C.dangLamBai() || scrollY > 120));
addEventListener('scroll', thu, { passive: true });

let the = null;
function soat() { // gắn lại nút nếu trang vẽ lại, và đặt thẻ mời dưới kết quả
  if (!goc.isConnected) document.body.append(goc);
  const lam = C.dangLamBai(); if (lam && !chu.hidden) { chu.hidden = true; $('.noi').classList.remove('nhun'); }
  thu(); const k = lam || nghi('the') ? null : C.ketQua(); if (!k) { if (the) { the.remove(); the = null; } return; }
  if (the && the.isConnected && the.previousElementSibling === k) return;
  if (!the) { the = tao(`<div class="the"><p>Xong một đề rồi, xịn quá! 🎉 Nếu web có góp một tay, tiếp mình một gói mì nha.</p><div class="hang"><button type="button" class="nut c">Tiếp tế 🍜</button><button type="button" class="nut" data-khac>Để khi khác</button></div></div>`);
    the.shadowRoot.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('khac' in b.dataset) { ghi('the'); soat(); } else mo(); }); }
  k.after(the);
}
let cho = 0; const hen = () => { if (!cho) cho = setTimeout(() => { cho = 0; soat(); }, 200); };
function chay() {
  document.body.append(goc); soat(); new MutationObserver(hen).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] }); addEventListener('hashchange', hen);
  const moi = () => { if (nghi('chu') || hop.open) return; if (C.dangLamBai() || document.querySelector('dialog[open]')) return void setTimeout(moi, 1500); chu.hidden = false; $('.noi').classList.add('nhun'); thu(); }; // trang đang mở hộp khác thì đợi
  setTimeout(moi, 1200);
}
document.body ? chay() : addEventListener('DOMContentLoaded', chay);
})();
