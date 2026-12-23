/* Linh vật 3D: dựng khối bằng WebGL thuần, không cần thư viện ngoài.
   window.LV3D.tao() trả về bộ vẽ, hoặc null nếu máy không có WebGL (khi đó pixel-mobs.js dùng hình pixel cũ).
   Trục: y lên, z về phía người xem, chân ở y = 0, cao khoảng 2 đơn vị. */
(function () {
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, KHUNG = 2.95; // KHUNG: số đơn vị vừa một ô vẽ

  /* ---------- Khối cơ bản: lưới (hàng × cột) khép vòng, pháp tuyến hướng ra ngoài ---------- */
  function luoi(hang, cot, f, nap) {
    const v = [], id = [];
    for (let i = 0; i < hang; i++) for (let j = 0; j < cot; j++) v.push(...f(i, j));
    const k = (i, j) => i * cot + j % cot;
    for (let i = 0; i < hang - 1; i++) for (let j = 0; j < cot; j++) id.push(k(i, j), k(i, j + 1), k(i + 1, j), k(i, j + 1), k(i + 1, j + 1), k(i + 1, j));
    if (nap) for (const [i, ny] of [[0, 1], [hang - 1, -1]]) {
      const g = v.length / 6, y = v[k(i, 0) * 6 + 1]; v.push(0, y, 0, 0, ny, 0);
      for (let j = 0; j < cot; j++) { const p = k(i, j) * 6; v.push(v[p], v[p + 1], v[p + 2], 0, ny, 0); }
      for (let j = 0; j < cot; j++) { const a = g + 1 + j, b = g + 1 + (j + 1) % cot; ny > 0 ? id.push(g, b, a) : id.push(g, a, b); }
    }
    return { v: new Float32Array(v), id: new Uint16Array(id) };
  }
  // cột: [{x, z, a}] tâm góc bo và hướng; hy: nửa chiều cao; r: bán kính bo
  function bo(cot, hy, r, n = 5) {
    const h = []; for (const s of [1, -1]) for (let i = 0; i <= n; i++) h.push([s > 0 ? i / n * PI / 2 : PI / 2 + i / n * PI / 2, s]);
    return luoi(h.length, cot.length, (i, j) => { const [p, s] = h[i], c = cot[j], nx = sin(p) * cos(c.a), nz = sin(p) * sin(c.a), ny = cos(p); return [c.x + r * nx, s * (hy - r) + r * ny, c.z + r * nz, nx, ny, nz]; }, true);
  }
  const vong = (R, n) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return { x: R * cos(a), z: R * sin(a), a }; });
  const hop = (w, h, d, r) => { const c = []; for (let q = 0; q < 4; q++) for (let i = 0; i <= 5; i++) { const a = q * PI / 2 + i / 5 * PI / 2, m = q * PI / 2 + PI / 4; c.push({ x: Math.sign(cos(m)) * (w / 2 - r), z: Math.sign(sin(m)) * (d / 2 - r), a }); } return bo(c, h / 2, r); };
  const luc = (R, h, r) => { const c = []; for (let q = 0; q < 6; q++) for (let i = 0; i <= 3; i++) { const m = q * PI / 3; c.push({ x: (R - r) * cos(m), z: (R - r) * sin(m), a: m - PI / 6 + i / 3 * PI / 3 }); } return bo(c, h / 2, r, 4); };
  const tru = (R, h, r, n = 28) => bo(vong(R - r, n), h / 2, r, 3);
  const cau = (n = 26) => bo(vong(0, n), 1, 1, 8);
  const vom = () => luoi(9, 28, (i, j) => { const p = i / 8 * PI / 2, a = j / 28 * 2 * PI, x = sin(p) * cos(a), z = sin(p) * sin(a), y = cos(p); return [x, y, z, x, y, z]; });
  const non = () => { const pr = []; for (let i = 0; i <= 4; i++) { const p = i / 4 * 1.12; pr.push([.13 * sin(p), .87 + .13 * cos(p), sin(p), cos(p)]); } pr.push([.5, 0, sin(1.12), cos(1.12)]); return luoi(pr.length, 20, (i, j) => { const a = j / 20 * 2 * PI, [r, y, nr, ny] = pr[i]; return [r * cos(a), y, r * sin(a), nr * cos(a), ny, nr * sin(a)]; }); };
  // cung tròn trong mặt phẳng xy, dùng làm miệng cười và mắt cười
  const cung = (R, r, a0, a1) => luoi(11, 8, (i, j) => { const a = a0 + (a1 - a0) * i / 10, f = j / 8 * 2 * PI, tx = -sin(a) * Math.sign(a1 - a0), ty = cos(a) * Math.sign(a1 - a0), nx = -ty * cos(f), ny = tx * cos(f), nz = sin(f), e = r * (i === 0 || i === 10 ? .45 : 1); return [R * cos(a) + e * nx, R * sin(a) + e * ny, e * nz, nx, ny, nz]; });

  const KHOI = {
    cau: cau(), vom: vom(), non: non(), cuoi: cung(1, .2, PI * 1.12, PI * 1.88), hip: cung(1, .27, PI * .95, PI * .05),
    dia: tru(1, .16, .07), tay: tru(.12, .46, .115, 16), chan: tru(.15, .4, .1, 16), truc: tru(.5, 1, .06), que: tru(.05, 1, .04, 10), giay: hop(.32, .22, .46, .1),
    ren: tru(.5, .13, .06), banh: tru(.29, .24, .08, 24), mam: tru(.14, .27, .04, 16), can: hop(1.06, .2, .14, .06), cabin: hop(.98, .86, .74, .2), kin: hop(.82, .5, .1, .045),
    khoi: hop(1.3, 1.16, 1.1, .1), ke: hop(1.12, .7, .92, .17), nhan: hop(.92, .66, .16, .07), khung: tru(.085, 1, .08, 14), san: hop(.94, .2, 1.96, .07), mang: hop(.34, .1, .5, .04)
  };

  /* ---------- Ma trận 4×4 theo cột ---------- */
  const nhan = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const mau = {}; const rgb = h => mau[h] || (mau[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  let M, chong, ds;
  const V = {
    dau() { M = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); chong = []; ds = []; },
    nhom(f) { chong.push(M); f(); M = chong.pop(); return V; },
    t(x, y, z) { M = nhan(M, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); return V; },
    s(x, y = x, z = x) { M = nhan(M, [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); return V; },
    rx(a) { const c = cos(a), s = sin(a); M = nhan(M, [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); return V; },
    ry(a) { const c = cos(a), s = sin(a); M = nhan(M, [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); return V; },
    rz(a) { const c = cos(a), s = sin(a); M = nhan(M, [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); return V; },
    ve(k, m, bong = .35, sang = 0) { ds.push({ k, M, m: rgb(m), bong, sang }); return V; }
  };
  const o = (x, y, z, f) => V.nhom(() => { V.t(x, y, z); f(); });
  const elip = (x, y, z, a, b, c, m, bong, sang) => o(x, y, z, () => V.s(a, b, c).ve('cau', m, bong, sang));

  /* ---------- Mặt: mắt long lanh, chớp mắt, cười tít khi được chạm, tròn mắt khi bị nhấc ---------- */
  function mat(x, y, z, co, q, m = '#1B1F33') {
    for (const s of [-1, 1]) o(s * x, y, z, () => {
      if (q.vui > .3) return V.t(0, -.03 * co, .02).s(.1 * co).ve('hip', m, .1);
      const e = co * (1 + .22 * q.nhac), mo = Math.max(.08, q.mo);
      V.nhom(() => V.s(.105 * e, .145 * e * mo, .06).ve('cau', m, .9));
      if (mo > .5) { elip(-.032 * e, .055 * e, .055, .038 * e, .044 * e, .02, '#FFFFFF', 0, 1); elip(.036 * e, -.05 * e, .052, .018 * e, .02 * e, .012, '#FFFFFF', 0, 1); }
    });
  }
  function mieng(y, z, co, q, m = '#7A2E2E') {
    o(0, y, z, () => { if (q.nhac > .4) V.s(.06 * co, .08 * co, .03).ve('cau', m, .3); else if (q.vui > .3) V.nhom(() => V.t(0, .01, 0).s(.1 * co, .085 * co, .03).ve('cau', m, .3)); else V.t(0, .06 * co, 0).s(.095 * co).ve('cuoi', m, .1); });
  }
  const ma = (x, y, z, m = '#FF8FA3') => { for (const s of [-1, 1]) elip(s * x, y, z, .1, .06, .035, m, 0); };
  const mu = (r, m = '#FFC928', d = '#F2A900') => { V.nhom(() => V.s(r, r * .86, r).ve('vom', m, .8)); V.nhom(() => V.t(0, .02, r * .12).s(r * 1.17, .6, r * 1.2).ve('dia', d, .6)); V.nhom(() => V.t(0, r * .5, 0).s(r * .16, r * .45, r * .93).ve('cau', '#FFE07A', .8)); };

  /* ---------- Năm bạn công trường. q: {d: pha bước, di: 0..1 đang đi, nhac: 0..1 bị nhấc, vui: 0..1, mo: độ mở mắt, t: giây} ---------- */
  const chanDi = (q, x, y, m1, m2) => { const b = sin(q.d) * .75 * q.di + sin(q.t * 17) * .6 * q.nhac; for (const s of [-1, 1]) o(s * x, y, 0, () => { V.rx(-s * b); V.nhom(() => V.t(0, -.12, 0).s(.8, .75, .8).ve('chan', m1, .2)); V.nhom(() => V.t(0, -.27, .05).ve('giay', m2, .4)); }); return b; };
  const tayDi = (q, x, y, m, b) => { for (const s of [-1, 1]) o(s * x, y, .04, () => { V.rz(s * (.45 + 2.1 * Math.max(q.nhac, q.vui))).rx(s * b * .9 * (1 - q.vui)); V.nhom(() => V.t(0, -.16, 0).s(.8, .85, .8).ve('tay', m, .3)); elip(0, -.36, 0, .14, .14, .14, '#F5D76B', .3); }); }; // găng tay vàng
  const CON = {
    betong(q) { // khối mẫu lập phương: mặt rỗ, đội mũ
      const b = chanDi(q, .3, .36, '#6D6A64', '#4A3B2E'), tho = sin(q.t * 2.4) * .012; tayDi(q, .72, 1, '#A29E96', b);
      o(0, .98 + tho, 0, () => {
        V.rz(sin(q.d) * .05 * q.di); V.ve('khoi', '#B9B5AC', .12);
        for (const [x, y, z, r] of [[-.45, .36, .55, .05], [.5, -.4, .55, .065], [.42, .42, .55, .035], [-.52, -.3, .55, .04], [.65, .2, .2, .06], [-.65, -.1, .1, .07], [.65, -.25, -.2, .045], [-.65, .3, -.25, .05]]) elip(x, y, z, Math.abs(x) > .6 ? .02 : r, r, Math.abs(x) > .6 ? r : .02, '#8D897F', 0);
        mat(.25, .06, .56, 1.15, q); ma(.44, -.13, .55, '#E9A08C'); mieng(-.2, .56, 1, q);
        V.t(-.12, .55, -.02).rz(.1); mu(.52);
      });
    },
    thep(q) { // thanh thép có gờ
      const b = chanDi(q, .17, .36, '#7A4B35', '#2F3338'); V.rz(sin(q.d) * .06 * q.di); tayDi(q, .42, 1.02, '#A9623F', b);
      o(0, 1.13, 0, () => V.s(.78, 1.46, .78).ve('truc', '#B56A45', .55)); for (let i = 0; i < 7; i++) if (i < 3 || i > 4) o(0, .54 + i * .195, 0, () => V.rz(i % 2 ? .22 : -.22).s(.87, .62, .87).ve('ren', '#8F4E30', .4));
      o(0, 1.86, 0, () => V.s(.34, .3, .34).ve('dia', '#D5DAE0', 1));
      mat(.17, 1.24, .36, .98, q); ma(.28, 1.08, .29, '#FFB39A'); mieng(1.04, .4, .85, q);
    },
    xebon(q) { // xe bồn trộn, bồn quay liên tục
      const rung = sin(q.d * 3) * .012 * q.di + sin(q.t * 22) * .006;
      for (const s of [-1, 1]) for (const z of [-.7, -.18, .62]) o(s * .47, .27, z, () => { V.s(.93).rx(q.d * 1.3 + q.t * 9 * q.nhac).rz(PI / 2); V.ve('banh', '#2B2E33', .4).ve('mam', '#D9D4C8', .7); for (let i = 0; i < 2; i++) V.nhom(() => V.ry(i * PI / 2).s(1.6, .3, .34).ve('mam', '#8D897F', .5)); });
      V.t(0, rung, 0); o(0, .48, 0, () => { V.ve('san', '#3A3F45', .4); V.nhom(() => V.t(0, 0, .98).ve('can', '#F5BC0B', .5)); });
      o(0, .98, .62, () => { V.ve('cabin', '#F5BC0B', .6); V.nhom(() => V.t(0, .07, .35).ve('kin', '#EAF6FA', 1)); mat(.2, .08, .42, 1.12, q); });
      ma(.36, .66, 1.02, '#FF9B70'); mieng(.68, 1.02, .9, q); for (const s of [-1, 1]) elip(s * .4, .52, 1.03, .07, .07, .05, '#FFFBD6', .5, .8);
      o(0, 1.22 + .1 * q.nhac, -.38, () => { V.rx(.3).rz(q.t * 1.6 + q.vui * 3); V.nhom(() => V.s(.58, .58, .8).ve('cau', '#E6E2D9', .5)); for (const [z, r] of [[.3, 1.09], [-.08, 1.17], [-.44, .99]]) V.nhom(() => V.t(0, 0, z).rx(PI / 2 + .2).s(r, .6, r).ve('ren', '#A8431C', .5)); V.nhom(() => V.t(0, 0, -.78).rx(PI / 2).s(.6, 1.6, .6).ve('ren', '#5C636A', .5)); });
      o(0, .86, -1.02, () => V.rx(-.75).ve('mang', '#8D9299', .5));
    },
    dai(q) { // khung cốt đai: bốn cạnh, hai móc, ôm bốn thanh thép dọc; mặt là thẻ ghi số hiệu thép
      const b = chanDi(q, .36, .34, '#5C636A', '#2F3338'), c = '#7F8790'; V.rz(sin(q.d) * .05 * q.di); tayDi(q, .72, 1.05, c, b);
      for (const s of [-1, 1]) { o(s * .55, 1.12, 0, () => V.s(1.05, 1.36, 1.05).ve('khung', c, .7)); o(0, 1.12 + s * .62, 0, () => V.rz(PI / 2).s(1.05, 1.18, 1.05).ve('khung', c, .7)); for (const k of [-1, 1]) o(s * .39, 1.12 + k * .46, 0, () => V.rx(PI / 2).s(.95, .62, .95).ve('tay', '#A8562F', .5)); }
      o(-.3, 1.56, .1, () => V.rz(-.78).s(.85, .42, .85).ve('khung', c, .7)); o(-.42, 1.46, -.08, () => V.rz(-.78).s(.85, .42, .85).ve('khung', c, .7));
      o(0, 1.06, .1, () => { V.rz(sin(q.t * 1.9) * .06); V.ve('nhan', '#F5BC0B', .4); mat(.2, .07, .1, .98, q); ma(.34, -.1, .08, '#F08A4B'); mieng(-.15, .1, .85, q); });
    },
    conke(q) { // con kê vữa: cõng thanh thép trên lưng, râu là dây buộc
      const b = chanDi(q, .27, .3, '#A99C80', '#6B4E32'), l = sin(q.d * 2) * .03 * q.di; tayDi(q, .62, .78, '#CDBF9F', b);
      o(0, .74 + l, 0, () => { V.ve('ke', '#DCCFAF', .12); for (const [x, y] of [[-.42, .2], [.44, -.16], [.36, .24]]) elip(x, y, .455, .035, .035, .015, '#B3A47F', 0);
        mat(.24, .04, .47, 1.12, q); ma(.41, -.13, .45); mieng(-.17, .47, .95, q);
        for (const s of [-1, 1]) for (const k of [-1, 1]) o(s * .2, .46, 0, () => V.rz(s * (.5 + .16 * k + sin(q.t * 3 + k) * .05)).t(0, .18, k * .06).s(.42, .5, .42).ve('que', '#4A4F55', .5)); });
      o(0, 1.2 + l * 2 + .1 * q.nhac, 0, () => { V.rz(PI / 2 + sin(q.t * 1.8) * .04); V.s(.36, 1.7, .36).ve('truc', '#B56A45', .6); for (let i = -3; i < 4; i++) V.nhom(() => V.t(0, i * .14, 0).rz(.2).s(1.14, .34, 1.14).ve('ren', '#8F4E30', .4)); });
    }
  };

  /* ---------- Bộ vẽ ---------- */
  const VS = `attribute vec3 p,n;uniform mat4 M;uniform vec2 g;uniform float vien;varying vec3 N,E;
void main(){vec4 w=M*vec4(p,1.);vec3 a=M[0].xyz,b=M[1].xyz,c=M[2].xyz;N=normalize(cross(b,c)*n.x+cross(c,a)*n.y+cross(a,b)*n.z);
w.xyz+=N*vien;float u=g.x,v=g.y;vec3 q=vec3(w.x,w.y*u-w.z*v,w.y*v+w.z*u);N=vec3(N.x,N.y*u-N.z*v,N.y*v+N.z*u);
float k=9./(9.-q.z);E=normalize(vec3(-q.x,1.-q.y,9.-q.z));gl_Position=vec4(q.x*k/${(KHUNG / 2).toFixed(4)},(q.y-1.08)*k/${(KHUNG / 2).toFixed(4)},vien>0.?.98:-q.z/6.,1.);}`;
  const FS = `precision mediump float;varying vec3 N,E;uniform vec3 m;uniform vec2 h;uniform vec4 v;
void main(){if(v.a>0.){gl_FragColor=vec4(v.rgb*v.a,v.a);return;}vec3 n=normalize(N),e=normalize(E),l=normalize(vec3(-.45,.8,.65));
float d=dot(n,l),f=smoothstep(-.35,.95,d),r=pow(1.-max(dot(n,e),0.),3.);vec3 toi=m*mix(vec3(.6,.47,.62),vec3(.74,.66,.78),n.y*.5+.5);
vec3 c=mix(toi,m*1.08,f)+m*.1*max(n.y,0.);c+=h.x*pow(max(dot(n,normalize(l+e)),0.),42.)*.75;c+=h.x*.25*smoothstep(.55,.95,n.y)*.5;c+=r*vec3(.32,.42,.6)*(.35+.65*f);
gl_FragColor=vec4(mix(c,m,h.y),1.);}`;

  function tao() {
    const cv = document.createElement('canvas');
    const gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return null;
    let P, U, luu, hong = false;
    function nap() {
      const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)); return x; };
      P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'p'); gl.bindAttribLocation(P, 1, 'n'); gl.linkProgram(P); gl.useProgram(P);
      U = {}; for (const u of ['M', 'g', 'vien', 'm', 'h', 'v']) U[u] = gl.getUniformLocation(P, u);
      luu = {}; for (const k in KHOI) { const a = gl.createBuffer(), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, KHOI[k].v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, KHOI[k].id, gl.STATIC_DRAW); luu[k] = [a, b, KHOI[k].id.length]; }
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.clearColor(0, 0, 0, 0); gl.uniform2f(U.g, cos(.2), sin(.2)); hong = false;
    }
    nap();
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); hong = true; });
    cv.addEventListener('webglcontextrestored', nap);
    function luot(vien) {
      let truoc = null; gl.uniform1f(U.vien, vien ? .045 : 0); gl.cullFace(vien ? gl.FRONT : gl.BACK); gl.uniform4f(U.v, ...(vien || [0, 0, 0, 0]));
      for (const x of ds) {
        if (vien && x.sang > .9) continue;
        if (x.k !== truoc) { const [a, b] = luu[x.k]; gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); truoc = x.k; }
        gl.uniformMatrix4fv(U.M, false, x.M); if (!vien) { gl.uniform3fv(U.m, x.m); gl.uniform2f(U.h, x.bong, Math.max(0, Math.min(1, x.sang))); }
        gl.drawElements(gl.TRIANGLES, luu[x.k][2], gl.UNSIGNED_SHORT, 0);
      }
    }
    return {
      KHUNG,
      /* viec: [{ten, q, quay, bep, anh}]  quay: góc nhìn (0 = nhìn thẳng), bep: co giãn, anh: canvas 2D đích; px: cạnh một ô */
      ve(viec, px, sang) {
        if (hong) return; const W = px * viec.length; if (cv.width !== W || cv.height !== px) { cv.width = W; cv.height = px; }
        gl.viewport(0, 0, W, px); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        viec.forEach((v, i) => { gl.viewport(i * px, 0, px, px); V.dau(); V.s(1 / Math.sqrt(v.bep), v.bep, 1 / Math.sqrt(v.bep)).ry(v.quay); CON[v.ten](v.q); luot(sang ? [.12, .16, .32, 1] : [1, 1, 1, 1]); luot(null); });
        viec.forEach((v, i) => { if (v.anh.width !== px) v.anh.width = v.anh.height = px; const c = v.anh.getContext('2d'); c.clearRect(0, 0, px, px); c.drawImage(cv, i * px, 0, px, px, 0, 0, px, px); });
      }
    };
  }
  window.LV3D = { tao };
})();
