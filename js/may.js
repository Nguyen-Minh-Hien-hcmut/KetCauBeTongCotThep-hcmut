window.MAY = {}; // máy tính nhỏ ở trang Tra cứu, tùy chọn (xem references/du-lieu.md)
(() => {
  const o = (id, nhan, gt) => `<label for="${id}">${nhan}<input id="${id}" name="${id.slice(id.indexOf('_') + 1)}" inputmode="decimal" value="${gt}"></label>`;
  const bo = (tien, ds) => ds.map(([k, n, v]) => o(tien + '_' + k, n, v)).join('');
  const duong = (...x) => x.every(v => v > 0);
  Object.assign(window.MAY, {
    uon: ['Uốn cốt kép', () => bo('uon', [['b', 'b (mm)', 300], ['h', 'h (mm)', 600], ['a', 'a (mm)', 43], ['a2', "a' (mm)", 41], ['As', 'As (mm²)', 942], ['As2', "A's (mm²)", 402], ['Rb', 'Rb (MPa)', '14,5'], ['Rs', 'Rs (MPa)', 350], ['Rsc', 'Rsc (MPa)', 350]]),
      v => { if (!duong(v.b, v.h - v.a, v.As, v.Rb, v.Rs, v.Rsc) || !(v.As2 >= 0 && v.a2 >= 0 && v.Rsc < 700)) return [];
        const u = window.TINH.uon({ ...v, h0: v.h - v.a });
        return [['x', u.x, 1, 'mm'], ['xR', u.xR, 1, 'mm'], ["x'R", u.xRp, 1, 'mm'], ['[M]', u.M, 1, 'kNm']]; }],
    cat: ['Cắt (tải đều)', () => bo('cat', [['b', 'b (mm)', 350], ['h0', 'h0 (mm)', 404], ['Rb', 'Rb (MPa)', '14,5'], ['Rbt', 'Rbt (MPa)', '1,05'], ['Rsw', 'Rsw (MPa)', 170], ['Asw', 'Asw (mm²)', 157], ['sw', 'sw (mm)', 200], ['q1', 'q1 (kN/m)', 25], ['Q', 'Q (kN)', '192,5']]),
      v => { if (!duong(v.b, v.h0, v.Rb, v.Rbt, v.Rsw, v.Asw, v.sw, v.Q) || !(v.q1 >= 0)) return [];
        const c = window.TINH.cat(v);
        return [['Q*', c.Qs, 1, 'kN'], ['Qb,min', c.Qbmin, 1, 'kN'], ['qsw', c.qsw, 1, 'N/mm'], ['C', c.C, 0, 'mm'], ['Qu', c.Qu, 1, 'kN'], ['qsw tối thiểu', 0.25 * v.Rbt * v.b, 1, 'N/mm'], ['Bước đai tối đa', Math.min(v.Q > c.Qbmin ? Math.min(0.5 * v.h0, 300) : Math.min(0.75 * v.h0, 500), v.Q > c.Qbmin ? v.Rbt * v.b * v.h0 ** 2 / (v.Q * 1e3) : Infinity), 0, 'mm']]; }],
    eta: ['Uốn dọc η', () => bo('eta', [['b', 'b (mm)', 350], ['h', 'h (mm)', 450], ['a', 'a (mm)', 56], ['As', 'As một bên (mm²)', 804], ['N', 'N (kN)', 2200], ['M', 'M (kNm)', 25], ['tiLe', 'Tỉ số dài hạn', '0,4'], ['l0', 'l0 (mm)', 3500], ['Eb', 'Eb (MPa)', 30000]]),
      v => { if (!duong(v.b, v.h, v.As, v.N, v.l0, v.Eb) || !(v.a >= 0 && v.M >= 0 && v.tiLe >= 0)) return [];
        const e = window.TINH.eta(v);
        return [['e0', e.e0, 1, 'mm'], ['η', e.eta, 3, ''], ['M*', e.Ms, 1, 'kNm']]; }],
    nm: ['Biểu đồ N–M', () => bo('nm', [['b', 'b (mm)', 350], ['h', 'h (mm)', 450], ['a', 'a (mm)', 56], ['As', 'As một bên (mm²)', 804], ['Rb', 'Rb đã nhân 0,85 (MPa)', '12,325'], ['Rs', 'Rs (MPa)', 350], ['N', 'N (kN)', 2200]]),
      v => { if (!duong(v.b, v.h - v.a, v.a, v.As, v.Rb, v.Rs) || !(v.Rs < 700 && v.N >= 0)) return [];
        const T = window.TINH, p = T.nm(v), r = [];
        p.forEach((d, i) => r.push([`N${i}`, d.N, 1, 'kN'], [`M${i}`, d.M, 1, 'kNm']));
        const Mu = T.MtaiN(p, v.N);
        if (Number.isFinite(Mu)) r.push(['[M] tại N', Mu, 1, 'kNm']);
        return r; }]
  });
})();
