/* Giải lại độc lập từ số liệu đề. */
window.LOIGIAI = T => {
  const r = {}, Es = 200000, Eb = 30000, Rb = 14.5, Rbt = 1.05, Rbc = 0.85 * Rb;
  const chon = c => c ? 0 : 1, A = T.As;

  /* ---- cột 12/2025: b=350, h=450, 4Ø16, đai Ø8, csw=40 ---- */
  const a1 = 40 + 8 + 16 / 2, c1 = { b: 350, h: 450, a: a1, As: A(4, 16) };
  { const x = T.xCot({ N: 2200, b: 350, h0: 450 - a1, As: c1.As, Rb: Rbc, Rs: 350, xiR: 0.533 });
    const e = T.eta({ ...c1, N: 2200, M: 25, tiLe: 10 / 25, l0: 3500, Eb });
    r.lt_m = [x.x1, x.be ? 1 : 0, x.x, e.e0, e.eta, e.Ms]; }
  { const p = T.nm({ ...c1, Rb: 12.325, Rs: 350, xiR: 0.533 }), Mu = T.MtaiN(p, 2200);
    r.nm_m = [p[0].N, p[1].N, p[1].M, p[2].N, p[2].M, p[3].M, p[4].M, Mu, chon(37.0 <= Mu)]; }

  /* ---- chữ T ---- */
  { const t = T.chuT({ M: 151.6, bf: 350 + 2 * 250, hf: 120, bw: 350, h0: 450 - 46, Rb, Rs: 260 });
    const ds = [A(3, 22), A(4, 22), A(4, 18)];
    const i = ds.map((v, k) => [v, k]).filter(q => q[0] >= t.As).sort((u, v) => u[0] - v[0])[0][1];
    r.ct_m = [t.Mf, t.am, t.As, i]; }
  { const bf = 1200, Mf = Rb * bf * 100 * (557 - 50) / 1e6, x = 350 * A(3, 20) / (Rb * bf), MB = 126;
    r.ct_m2 = [chon(MB > 0), Mf, x, chon(x <= 100)]; }

  /* ---- dầm cốt kép đề 12/2025 ---- */
  { const MB = 63 * 8 / 4, h0 = 600 - (25 + 8 + 10), u = T.uon({ b: 300, h0, a2: 25 + 8 + 8, As: A(3, 20), As2: A(2, 16), Rb, Rs: 350, xiR: 0.533 });
    r.kep_m = [MB, h0, u.x, u.xRp, u.M, chon(MB <= u.M)]; }

  /* ---- cắt ---- */
  { const c = T.cat({ b: 350, h0: 450 - (25 + 10 + 11), Rb, Rbt, Rsw: 170, Asw: A(2, 10), sw: 200, q1: 5.981 + 0.5 * 38.019, Q: 192.5 });
    r.cdeu_m = [c.Qs, c.Qbmin, c.qsw, c.C, c.Qu, chon(c.dat)]; }
  { const Q = 63 / 2, c = T.cat({ b: 300, h0: 557, Rb, Rbt, Rsw: 210, Asw: A(2, 8), sw: 200, a: 4000, Q });
    r.ctt_m = [Q, c.Qbmin, c.tinhToan ? 1 : 0, c.qsw, c.Qu, chon(c.dat)]; }

  { const h0 = 450 - (35 + 22 / 2), t = (350 - 2 * 35 - 4 * 22) / 3;
    r.ve_m = [9 / 128 * 44 * 7 ** 2, 5 / 8 * 44 * 7, h0, t, chon(t >= Math.max(22, 25))]; }

  /* ---- xoay đề: 3Ø22, CB300, cs=35, dài hạn theo lt_m2 (21/60) ---- */
  const a2 = 35 + 22 / 2;
  { const M = (b, h) => T.eta({ b, h, a: a2, As: A(3, 22), N: 2600, M: 60, tiLe: 21 / 60, l0: 4200, Eb }).Ms;
    const m550 = M(350, 550), m350 = M(550, 350);
    r.xoay_m = [m550 <= m350 ? 550 : 350, m550, m350, chon(m550 <= m350)]; }
  { const x = T.xCot({ N: 2600, b: 450, h0: 450 - a2, As: A(3, 22), Rb: Rbc, Rs: 260, xiR: 0.583 });
    const e = T.eta({ b: 450, h: 450, a: a2, As: A(3, 22), N: 2600, M: 60, tiLe: 21 / 60, l0: 4200, Eb });
    r.lt_m2 = [x.x1, x.be ? 1 : 0, x.x, e.e0, e.eta]; }
  { const p = T.nm({ b: 450, h: 450, a: a2, As: A(3, 22), Rb: 12.325, Rs: 260, xiR: 0.583 }), Mu = T.MtaiN(p, 2600);
    r.nm_m2 = [p[0].N, p[1].N, p[1].M, p[2].N, p[2].M, p[3].M, p[4].M, Mu, chon(1.150 * 60 <= Mu)]; }

  /* ---- bài luyện ---- */
  { const s = { b: 300, h: 500, a: 50, As: A(3, 22) };
    const x = T.xCot({ N: 700, b: 300, h0: 450, As: s.As, Rb: Rbc, Rs: 350, xiR: 0.533 });
    const e = T.eta({ ...s, N: 700, M: 210, tiLe: 0.5, l0: 4000, Eb });
    r.lt_1 = [x.x, x.be ? 1 : 0, e.e0, e.kb, e.eta, e.Ms]; }
  { const p = T.nm({ b: 300, h: 400, a: 50, As: A(3, 20), Rb: Rbc, Rs: 350, xiR: 0.533 });
    r.nm_1 = [p[0].N, p[1].N, p[1].M, p[2].N, p[2].M, p[4].M, chon(120 <= T.MtaiN(p, 1350))]; }
  { const t = T.chuT({ M: 260, bf: 500, hf: 80, bw: 200, h0: 440, Rb: 11.5, Rs: 350 });
    r.ct_1 = [t.Mf, t.qua, t.MSf, t.am, t.As]; }
  { const h0 = 500 - (25 + 8 + 12.5), u = T.uon({ b: 250, h0, a2: 25 + 8 + 8, As: A(4, 25), As2: A(2, 16), Rb, Rs: 350, xiR: 0.533 });
    r.kep_1 = [h0, u.x, chon(u.x >= u.xRp), u.M, chon(250 <= u.M)]; }
  { const c = T.cat({ b: 250, h0: 450, Rb, Rbt, Rsw: 210, Asw: A(2, 8), sw: 150, q1: 30, Q: 150 });
    r.cdeu_1 = [c.Qs, c.qsw, c.C, c.Qu, chon(c.dat)]; }
  { const c = T.cat({ b: 250, h0: 450, Rb, Rbt, Rsw: 210, Asw: A(2, 8), sw: 150, a: 700, Q: 160 });
    r.ctt_1 = [c.C, c.Qb, c.Qsw, chon(c.dat)]; }
  r.ve_1 = [9 / 128 * 30 * 36, 30 * 36 / 8, 5 / 8 * 30 * 6, (250 - 2 * (25 + 8) - 4 * 20) / 3];
  { const M = (b, h) => T.eta({ b, h, a: 50, As: A(3, 20), N: 1500, M: 90, tiLe: 0.4, l0: 3600, Eb }).Ms;
    const m5 = M(300, 500), m3 = M(500, 300);
    r.xoay_1 = [m5, m3, chon(m5 <= m3)]; }

  /* ---- mẫu thêm và bài CEAC ---- */
  { const s = { b: 300, h: 500, a: 50, As: A(3, 20) }, x = T.xCot({ N: 500, b: 300, h0: 450, As: s.As, Rb: Rbc, Rs: 350, xiR: 0.533 }), e = T.eta({ ...s, N: 500, M: 150, tiLe: 0.6, l0: 4200, Eb, tinhDinh: true });
    r.lt_b = [x.x, x.be ? 1 : 0, e.e0, e.kb, e.eta, e.Ms]; }
  { const p = T.nm({ b: 300, h: 350, a: 50, As: A(3, 16), Rb: Rbc, Rs: 350, xiR: 0.533 }), Mu = T.MtaiN(p, 800); r.nm_b = [p[0].N, p[1].N, p[1].M, p[2].N, p[2].M, p[3].M, p[4].M, Mu, chon(91.7 <= Mu)]; }
  { const t = T.chuT({ M: 50 * 64 / 8, bf: 550, hf: 100, bw: 250, h0: 440, Rb, Rs: 350 }); r.ct_b = [400, t.Mf, t.MSf, t.am, t.As]; }
  { const h0 = 400 - (3 * 40 + 2 * 85) / 5, u = T.uon({ b: 200, h0, a2: 38, As: A(5, 20), As2: A(2, 16), Rb, Rs: 350, xiR: 0.533 }); r.kep_b = [h0, u.x, chon(u.x >= u.xRp), u.M, 8 * u.M / 36]; }
  { const u = T.uon({ b: 250, h0: 430, a2: 41, As: A(6, 25), As2: A(2, 16), Rb, Rs: 350, xiR: 0.533 }); r.kep_c = [u.x, u.xR, u.M, chon(300 <= u.M)]; }
  { const c = T.cat({ b: 250, h0: 450, Rb, Rbt, Rsw: 170, Asw: A(2, 8), sw: 200, q1: 30, Q: 120 }); r.cdeu_b = [40 * 6 / 2, c.qsw, c.C, c.Qu, chon(c.dat)]; }
  { const c = T.cat({ b: 250, h0: 350, Rb, Rbt, Rsw: 170, Asw: A(2, 6), sw: 100, q1: 30, Q: 120 }); r.cdeu_c = [c.sMax, c.qsw, c.C, c.Qu, chon(c.dat)]; }
  { const c = T.cat({ b: 250, h0: 540, Rb, Rbt, Rsw: 210, Asw: A(2, 8), sw: 150, a: 1200, Q: 150 }); r.ctt_b = [c.Qbmin, c.tinhToan ? 1 : 0, c.qsw, c.C, c.Qu, chon(c.dat)]; }
  { const f = sw => T.cat({ b: 250, h0: 450, Rb, Rbt, Rsw: 170, Asw: A(2, 8), sw, a: 800, Q: 170 }), c = f(200); r.ctt_c = [c.C, c.Qu, chon(c.dat), f(100).Qu]; }
  { const t = T.chuT({ M: 112.5, bf: 1200, hf: 120, bw: 250, h0: 400, Rb, Rs: 350 }); r.c_t54 = [25 * 36 / 8, t.Mf, t.am, t.As]; }
  { const s = { b: 350, h: 450, a: 50, As: A(4, 20) }, x = T.xCot({ N: 1790, b: 350, h0: 400, As: s.As, Rb: Rbc, Rs: 350, xiR: 0.533 }), e = T.eta({ ...s, N: 1790, M: 122, tiLe: 97 / 122, l0: 3150, Eb });
    r.c_lt32 = [x.x1, x.be ? 1 : 0, x.x, e.e0, e.eta, e.Ms]; const p = T.nm({ ...s, Rb: Rbc, Rs: 350, xiR: 0.533 }), Mu = T.MtaiN(p, 1790); r.c_nm32 = [p[0].N, p[1].N, p[1].M, p[2].N, p[2].M, p[3].M, p[4].M, Mu, chon(e.Ms <= Mu)]; }

  /* ---- dự phòng, số liệu CEAC ---- */
  const dam = (b, h0, As1, R1) => { const x = 350 * As1 / (R1 * b); return { x, M: 350 * As1 * (h0 - x / 2) / 1e6 }; };
  { const h0 = 500 - (3 * 45 + 2 * 95) / 5, d = dam(250, h0, A(5, 20), Rb); r.p_don = [h0, d.x, d.M, 8 * d.M / 6.5 ** 2]; }
  r.p_don2 = [100 * 16 / 12, dam(250, 450, A(3, 22), 11.5).M, 100 * 16 / 24, dam(250, 450, A(2, 22), 11.5).M];
  { const M = (1.1 * 25 * .125 + 60) * 36 / 8 * 1e6, K = Rb * 250 * 440 ** 2, am = M / K, a2 = (M - 350 * A(2, 12) * 400) / K, xi = 1 - Math.sqrt(1 - 2 * a2); r.p_kepd = [M / 1e6, am, chon(am > .533 * (1 - .2665)), xi, (xi * Rb * 250 * 440 + 350 * A(2, 12)) / 350]; }
  { const s = { b: 300, h: 400, a: 50, As: A(3, 20) }, x = T.xCot({ N: 1350, b: 300, h0: 350, As: s.As, Rb: Rbc, Rs: 350, xiR: 0.533 }), e = T.eta({ ...s, N: 1350, M: 96, tiLe: 74 / 96, l0: 2250, Eb }), nen = y => Rbc * 300 * y * (350 - y / 2);
    r.p_cot = [x.x1, e.e0, e.eta, x.x, 1350 * (e.eta * e.e0 + 150) / 1e3, (nen(x.x) + 350 * s.As * 300) / 1e6];
    const M = 96 + .3 * 350 / 250 * 30, e0 = M / 1350 * 1e3; r.p_xien = [1350 / (1.5 * Rbc * 120) >= .6 ? .3 : NaN, M, e0, (1350e3 * (e0 + 150) - nen(x.x1)) / (350 * 300)]; }
  { const f = .95 - 12 / 200; r.p_dt = [f, (1200e3 / f - Rbc * 9e4) / 350, f * (Rbc * 9e4 + 350 * A(4, 16)) / 1e3]; }
  { const q = 170 * A(2, 6) / 100; r.p_w = [80, 80e3 / 2 / q + 80]; const Q1 = 120 - 30 * 1.5 * .35, Qb = 5 / 6 * Rbt * 250 * 350 / 1e3, y = (Q1 - Qb) * 1e3 / 350; r.p_dg = [Q1, Qb, y, 170 * A(2, 6) / y]; }
  r.p_keo = [80, 500e3 * 240 / (350 * 320), 500e3 * 80 / (350 * 320)];
  { const K = Rbc * 250 * 360 ** 2, Ne = 150e3 * 840, a = (Ne - 350 * A(2, 12) * 320) / K, x = 360 * (1 - Math.sqrt(1 - 2 * a)); r.p_keo2 = [1000 - 160, (Ne - .255 * K) / (350 * 320), x, (150e3 + Rbc * 250 * x + 350 * A(2, 12)) / 350]; }
  { const Z1 = 220, Z2 = 420, d = Z1 / (2 * Z2 + Z1), q = 15e6 / (Z1 * Z2 * (1 + d)); r.p_xoan = [.1 * Rb * 9e4 * 500 / 1e6, d, q, 210 * A(1, 10) / q, 210 * A(1, 10) / 100 * Z1 * Z2 * (1 + d) / 1e6]; }
  const nutII = (As1, a, As2, a2, eps) => { const E = 18.5 / eps, al = Es / E, h0 = 500 - a, m = al * (As1 + As2) / (250 * h0), n = al * (As1 + As2 * a2 / h0) / (250 * h0), x = h0 * (Math.sqrt(m * m + 2 * n) - m); return { E, al, h0, x, I: 250 * x ** 3 / 3 + al * As1 * (h0 - x) ** 2 + al * As2 * (x - a2) ** 2 }; };
  { const A1 = A(3, 20), A2 = A(2, 12), al = Es / Eb, F = 125e3 + al * (A1 + A2), y = (125e3 * 250 + al * A1 * 40 + al * A2 * 464) / F, I = 250 * 500 ** 3 / 12 + 125e3 * (250 - y) ** 2 + al * A1 * (y - 40) ** 2 + al * A2 * (464 - y) ** 2, Mc = 1.3 * I / y * 1.55 / 1e6;
    const n = nutII(A1, 40, A2, 36, .0015), M = 18.125 * 4.5, Ml = 7.625 * 4.5, sg = m => n.al * m * 1e6 * (n.h0 - n.x) / n.I, ac = (f, m) => f * .5 * (1 - .8 * Mc / m) * sg(m) / Es * 400; r.p_nut = [Mc, n.x, sg(M), ac(1.4, Ml), ac(1.4, Ml) + ac(1, M) - ac(1, Ml)]; }
  { const u = nutII(A(3, 22), 46, A(2, 12), 41, .0015), v = nutII(A(3, 22), 46, A(2, 12), 41, .0024), D1 = u.E * u.I / 1e9, D3 = v.E * v.I / 1e9, M = 29.125 * 4.5, Ml = 22.125 * 4.5, f = 5 / 48 * 36 * (M / D1 - Ml / D1 + Ml / D3) * 1e3; r.p_vong = [M, u.x, D1, D3, f, chon(f <= 30)]; }

  /* ---- đề mô phỏng 2 ---- */
  { const M = 9 / 128 * 50 * 36, V = 5 / 8 * 300, t = T.chuT({ M, bf: 700, hf: 100, bw: 300, h0: 455, Rb, Rs: 350 }); r.m2_nl = [M, V]; r.m2_t = [t.Mf, t.am, t.As, [A(2, 20), A(3, 20), A(3, 16)].findIndex(a => a >= t.As)];
    const c = T.cat({ b: 300, h0: 455, Rb, Rbt, Rsw: 210, Asw: A(2, 8), sw: 150, q1: 8 + 21, Q: V }); r.m2_cat = [c.Qbmin, c.qsw, c.C, c.Qu, chon(c.dat)]; r.m2_ve = [(300 - 70 - 60) / 2]; }
  { const s = { a: 50, As: A(3, 22) }, k = { N: 1800, M: 80, tiLe: .4, l0: 4000, Eb }, x = T.xCot({ N: 1800, b: 400, h0: 350, As: s.As, Rb: Rbc, Rs: 350, xiR: 0.533 }), e = T.eta({ ...s, b: 400, h: 400, ...k }); r.m2_lt = [x.x1, x.be ? 1 : 0, x.x, e.e0, e.eta];
    const p = T.nm({ ...s, b: 400, h: 400, Rb: Rbc, Rs: 350, xiR: 0.533 }); r.m2_nm = [p[0].N, p[1].N, p[1].M, p[2].N, p[2].M, p[3].M, p[4].M, e.Ms, chon(e.Ms <= T.MtaiN(p, 1800))];
    const m5 = T.eta({ ...s, b: 300, h: 500, ...k }).Ms, m3 = T.eta({ ...s, b: 500, h: 300, ...k }).Ms; r.m2_xoay = [m5 < m3 ? 500 : 300, m5, m3]; }

  /* ---- đề mô phỏng ---- */
  const M = 40 * 6 ** 2 / 8, Q = 40 * 6 / 2, h0m = 500 - (25 + 8 + 10);
  r.mp_nl = [M, Q];
  { const t = T.chuT({ M, bf: 900, hf: 100, bw: 250, h0: h0m, Rb, Rs: 350 });
    const n = Math.max(3, Math.ceil(t.As / A(1, 20)));
    r.mp_t = [t.Mf, t.am, t.As, [3, 4, 5].indexOf(n)]; }
  { const u = T.uon({ b: 250, h0: h0m, a2: 25 + 8 + 8, As: A(4, 20), As2: A(2, 16), Rb, Rs: 350, xiR: 0.533 });
    r.mp_kep = [u.x, chon(u.x >= u.xRp), u.M, chon(M <= u.M)]; }
  { const c = T.cat({ b: 250, h0: h0m, Rb, Rbt, Rsw: 210, Asw: A(2, 8), sw: 200, q1: 10 + 0.5 * 30, Q });
    r.mp_cat = [c.Qbmin, c.qsw, c.C, c.Qu, chon(c.dat)]; }
  { const a = 40 + 8 + 10, s = { b: 400, h: 500, a, As: A(4, 20) };
    const x = T.xCot({ N: 1900, b: 400, h0: 500 - a, As: s.As, Rb: Rbc, Rs: 260, xiR: 0.583 });
    const e = T.eta({ ...s, N: 1900, M: 150, tiLe: 60 / 150, l0: 4500, Eb });
    r.mp_lt = [x.x1, x.be ? 1 : 0, e.e0, e.eta, e.Ms];
    const p = T.nm({ ...s, Rb: Rbc, Rs: 260, xiR: 0.583 });
    r.mp_nm = [p[0].N, p[1].N, p[1].M, p[2].N, p[2].M, p[3].M, p[4].M, chon(e.Ms <= T.MtaiN(p, 1900))]; }
  return r;
};
