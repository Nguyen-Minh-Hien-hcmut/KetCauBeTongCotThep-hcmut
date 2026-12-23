/* Hàm công thức dùng chung cho tests/loi-giai.js và js/may.js.
   Đầu vào: N, mm, MPa; lực dọc/cắt N, moment M của bài ở đơn vị kN, kNm. Kết quả lực kN, moment kNm, chiều dài mm, q_sw N/mm. */
window.TINH = window.TINH || {};
(() => {
const EPS = 0.0035, ES = 200000;
const As = (n, d) => n * Math.PI * d * d / 4;                       // mm²
const xiR = (Rs, Es = ES) => 0.8 / (1 + Rs / Es / EPS);
const xiRp = (Rsc, Es = ES) => 0.8 * EPS / (EPS - Rsc / Es);

/* Uốn chữ nhật cốt kép. a2 = a'. th: -1 thép nén chưa chảy, 0 cả hai chảy, 1 x > xR */
function uon({ b, h0, a2, As: A, As2, Rb, Rs, Rsc = Rs, xiR: xr = xiR(Rs) }) {
  const x = (Rs * A - Rsc * As2) / (Rb * b), xR = xr * h0, xRp = xiRp(Rsc) * a2;
  let th = 0, M;
  if (x < xRp) { th = -1; const x1 = Math.min(Rs * A / (Rb * b), xR); M = Rb * b * x1 * (h0 - x1 / 2); }
  else { th = x > xR ? 1 : 0; const xt = Math.min(x, xR); M = Rb * b * xt * (h0 - xt / 2) + Rsc * As2 * (h0 - a2); }
  return { x, xR, xRp, th, M: M / 1e6 };
}

/* Chữ T cánh nén, cốt đơn. M kNm */
function chuT({ M, bf, hf, bw, h0, Rb, Rs }) {
  const Mf = Rb * bf * hf * (h0 - hf / 2) / 1e6, qua = M > Mf ? 1 : 0;
  const MSf = qua ? Rb * (bf - bw) * hf * (h0 - hf / 2) / 1e6 : 0, b = qua ? bw : bf;
  const am = (M - MSf) * 1e6 / (Rb * b * h0 * h0), xi = 1 - Math.sqrt(1 - 2 * am);
  const A = (Rb * b * h0 * xi + (qua ? Rb * (bf - bw) * hf : 0)) / Rs;
  return { Mf, qua, MSf, am, xi, As: A };
}

/* Cắt. Q kN. a = khoảng cách lực tập trung tới gối; bỏ trống là tải phân bố đều. q1 N/mm (= kN/m) */
function cat({ b, h0, Rb, Rbt, Rsw, Asw, sw, q1 = 0, Q, a }) {
  const Qs = 0.3 * Rb * b * h0 / 1e3, Qbmin = 0.5 * Rbt * b * h0 / 1e3, qsw = Rsw * Asw / sw, B = 1.5 * Rbt * b * h0 * h0;
  const C0 = a === undefined ? Math.sqrt(B / (0.75 * qsw + q1)) : a, C = Math.min(Math.max(C0, h0), 2 * h0);
  const qd = a === undefined ? q1 : 0;
  const Qb = B / C / 1e3, Qsw = 0.75 * qsw * C / 1e3, Qu = Qb + Qsw + qd * C / 1e3;
  const tt = Q > Qbmin;
  const sMax = tt ? Math.min(0.5 * h0, 300, Rbt * b * h0 * h0 / (Q * 1e3)) : Math.min(0.75 * h0, 500);
  const dat = Q <= Qs && sw <= sMax && (!tt || qsw >= 0.25 * Rbt * b) && Q <= Qu;
  return { Qs, Qbmin, qsw, C, Qb, Qsw, Qu, sMax, tinhToan: tt, dat };
}

/* Chiều cao vùng nén cột thép đối xứng hoặc không. N kN */
function xCot({ N, b, h0, As: A, As2 = A, Rb, Rs, Rsc = Rs, xiR: xr = xiR(Rs) }) {
  const x1 = N * 1e3 / (Rb * b), be = x1 > xr * h0;
  const x = be ? (N * 1e3 + Rs * A * (1 + xr) / (1 - xr) - Rsc * As2) / (Rb * b + 2 * Rs * A / (h0 * (1 - xr))) : x1;
  return { x1, x, be };
}

/* Hệ số uốn dọc. As = một bên, tiLe = M_L1/M, L dùng cho e_a (mặc định l0) */
function eta({ b, h, a, As: A, N, M, tiLe, l0, Eb, Es = ES, L = l0, tinhDinh = false }) {
  const e1 = M * 1e3 / N, ea = Math.max(L / 600, h / 30, 10), e0 = tinhDinh ? e1 + ea : Math.max(e1, ea);
  const de = Math.min(Math.max(e0 / h, 0.15), 1.5), phiL = 1 + tiLe, kb = 0.15 / (phiL * (0.3 + de));
  const Ib = b * h ** 3 / 12, Is = 2 * A * (h / 2 - a) ** 2, D = kb * Eb * Ib + 0.7 * Es * Is;
  const Ncr = Math.PI ** 2 * D / l0 ** 2 / 1e3, et = N < Ncr ? 1 / (1 - N / Ncr) : NaN;
  return { e1, ea, e0, de, phiL, kb, D, Ncr, eta: et, Ms: N * et * e0 / 1e3 };
}

/* Biểu đồ N-M, thép đối xứng (As một bên). Rb đã nhân γb3. p[i] = điểm i (0..4) */
function nm({ b, h, a, As: A, Rb, Rs, Rsc = Rs, xiR: xr = xiR(Rs) }) {
  const h0 = h - a, z = h / 2 - a, F = Rs * A, B = Rb * b;
  const diem = (x, k) => ({ x, N: (B * x + (k === 1 ? F : 0)) / 1e3, M: (B * x * (h - x) / 2 + k * F * z) / 1e6 });
  return [{ x: h, N: (B * h + 2 * F) / 1e3, M: 0 }, diem(0.8 * h0, 1), diem(xr * h0, 2), diem(xiRp(Rsc) * a, 2),
    { x: NaN, N: 0, M: F * (h0 - a) / 1e6 }];
}

/* Nội suy [M] (kNm) tại N (kN) trên đường nối các điểm; NaN nếu N ngoài biểu đồ */
function MtaiN(p, N) {
  const s = [...p].sort((u, v) => v.N - u.N);
  for (let i = 0; i < s.length - 1; i++) if (N <= s[i].N && N >= s[i + 1].N)
    return s[i].M + (s[i].N - N) / (s[i].N - s[i + 1].N) * (s[i + 1].M - s[i].M);
  return NaN;
}

Object.assign(window.TINH, { As, xiR, xiRp, uon, chuT, cat, xCot, eta, nm, MtaiN });
})();
