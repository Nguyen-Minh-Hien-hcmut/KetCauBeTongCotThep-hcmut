/* Đọc ô nhập số: dấu phẩy hoặc chấm, phân số, đơn vị gõ kèm. Dùng chung, không sửa theo môn. */
(function (g) {
  g.TINH = {
    /* Đọc một ô nhập. q (tùy chọn) là câu hỏi, dùng q.u và q.phanSo.
       Trả { v, loi, so, dv, khacDv }: v số đọc được hoặc NaN; loi lời nhắc cách gõ, '' nếu gõ ổn; so phần số như đã gõ; dv đơn vị gõ kèm;
       khacDv true khi đơn vị gõ kèm khác đơn vị của ô (v vẫn là số đã gõ, chưa đổi đơn vị, nên đừng chấm). */
    docO(chuoi, q = {}) {
      const c = String(chuoi ?? '').replace(/\s/g, '').replace(/[−–—]/g, '-'), ra = (v, loi = '', x = {}) => ({ v, loi, so: '', dv: '', khacDv: false, ...x });
      if (!c) return ra(NaN, 'Ô này còn trống.');
      const cach = 'Chỉ gõ một số, dùng dấu phẩy hoặc dấu chấm cho phần thập phân, ví dụ 18,7. Số nghìn thì gõ liền, ví dụ 15750.';
      const m = c.match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))(?:\/(\d+(?:[.,]\d*)?|[.,]\d+))?(.*)$/); if (!m) return ra(NaN, cach);
      const n = x => Number(x.replace(',', '.')), dv = m[3], so = m[1] + (m[2] ? '/' + m[2] : ''); let v = m[2] ? n(m[1]) / n(m[2]) : n(m[1]);
      if (!Number.isFinite(v)) return ra(NaN, cach);
      if (q.phanSo && v !== 0 && Math.abs(v) < 1) v = 1 / v; // đáp số lưu mẫu số: gõ 1/461 hay 461 đều được
      if (!dv) return ra(v, '', { so });
      const chuan = x => x.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[\s.·⋅*×^]/g, ''), d = chuan(dv), can = q.u === undefined ? null : chuan(q.u);
      if (can !== null && d === can) return ra(v, '', { so, dv });
      if (!/^[a-zµμωΩ°%/0-9-]+$/i.test(d) || /^\d/.test(d)) return ra(NaN, cach);
      if (d === '%' && can !== '%') return ra(NaN, 'Ô này không dùng dấu %. Gõ số thường, ví dụ 0,3.', { so, dv });
      if (can !== null && d !== can) return ra(v, q.u ? `Ô này cần ${q.u}, bạn gõ ${dv}. Đổi số sang ${q.u} rồi gõ lại.` : 'Ô này không có đơn vị. Chỉ gõ số.', { so, dv, khacDv: true });
      return ra(v, '', { so, dv });
    }
  };
})(window);
