/* Linh vật công trường đi tuần ở chân trang. Hình 3D do js/linh-vat-3d.js vẽ; SVG nhỏ ở đây chỉ dùng khi máy không có WebGL.
   Chạm: nói một mẹo (ưu tiên mẹo của dạng đang mở, window.BK_DANG). Kéo lên rồi thả: rơi, nảy nhẹ.
   Tự ẩn khi thi thử, khi gõ trên điện thoại, khi in. Máy đặt "giảm chuyển động" thì đứng yên nhưng vẫn chạm được.
   Lời thoại nằm ở DL.THOAI trong js/du-lieu.js. */
(function () {
  const MOBS_SPEC = [
    { id: 'betong', name: 'Khối mẫu bê tông', speed: 30, svg: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><rect x="3" y="0" width="6" height="2" fill="#FFC928"/><rect x="2" y="2" width="8" height="1" fill="#F2A900"/><rect x="1" y="3" width="10" height="7" fill="#B9B5AC"/><rect x="3" y="5" width="1" height="2" fill="#1B1F33"/><rect x="7" y="5" width="1" height="2" fill="#1B1F33"/><rect x="4" y="8" width="3" height="1" fill="#1B1F33"/><rect x="3" y="10" width="2" height="2" fill="#4A3B2E"/><rect x="7" y="10" width="2" height="2" fill="#4A3B2E"/></svg>` },
    { id: 'thep', name: 'Thanh thép gân', speed: 36, svg: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><rect x="4" y="0" width="4" height="1" fill="#D5DAE0"/><rect x="4" y="1" width="4" height="9" fill="#B56A45"/><rect x="3" y="2" width="6" height="1" fill="#8F4E30"/><rect x="3" y="8" width="6" height="1" fill="#8F4E30"/><rect x="5" y="4" width="1" height="2" fill="#1B1F33"/><rect x="7" y="4" width="1" height="2" fill="#1B1F33"/><rect x="4" y="10" width="2" height="2" fill="#2F3338"/><rect x="7" y="10" width="2" height="2" fill="#2F3338"/></svg>` },
    { id: 'xebon', name: 'Xe bồn trộn', speed: 28, svg: `<svg viewBox="0 0 14 11" shape-rendering="crispEdges"><rect x="0" y="2" width="8" height="5" fill="#E6E2D9"/><rect x="2" y="2" width="1" height="5" fill="#A8431C"/><rect x="5" y="2" width="1" height="5" fill="#A8431C"/><rect x="9" y="2" width="4" height="5" fill="#F5BC0B"/><rect x="11" y="3" width="2" height="2" fill="#EAF6FA"/><rect x="12" y="3" width="1" height="2" fill="#1B1F33"/><rect x="0" y="7" width="14" height="1" fill="#3A3F45"/><rect x="1" y="8" width="3" height="3" fill="#2B2E33"/><rect x="5" y="8" width="3" height="3" fill="#2B2E33"/><rect x="10" y="8" width="3" height="3" fill="#2B2E33"/></svg>` },
    { id: 'dai', name: 'Cốt đai', speed: 26, svg: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><rect x="1" y="0" width="10" height="1" fill="#7F8790"/><rect x="1" y="9" width="10" height="1" fill="#7F8790"/><rect x="1" y="0" width="1" height="10" fill="#7F8790"/><rect x="10" y="0" width="1" height="10" fill="#7F8790"/><rect x="3" y="3" width="6" height="4" fill="#F5BC0B"/><rect x="4" y="4" width="1" height="2" fill="#1B1F33"/><rect x="7" y="4" width="1" height="2" fill="#1B1F33"/><rect x="2" y="1" width="1" height="1" fill="#A8562F"/><rect x="9" y="1" width="1" height="1" fill="#A8562F"/><rect x="3" y="10" width="2" height="2" fill="#2F3338"/><rect x="7" y="10" width="2" height="2" fill="#2F3338"/></svg>` },
    { id: 'conke', name: 'Con kê', speed: 34, svg: `<svg viewBox="0 0 12 12" shape-rendering="crispEdges"><rect x="0" y="2" width="12" height="2" fill="#B56A45"/><rect x="3" y="4" width="1" height="1" fill="#4A4F55"/><rect x="8" y="4" width="1" height="1" fill="#4A4F55"/><rect x="2" y="5" width="8" height="5" fill="#DCCFAF"/><rect x="4" y="6" width="1" height="2" fill="#1B1F33"/><rect x="7" y="6" width="1" height="2" fill="#1B1F33"/><rect x="3" y="10" width="2" height="2" fill="#6B4E32"/><rect x="7" y="10" width="2" height="2" fill="#6B4E32"/></svg>` }
  ]; // điện thoại chỉ hiện ba con đầu
  const TH = (window.DL && window.DL.THOAI) || {}, MEO = (window.DL && window.DL.MEO) || ['Làm thêm một bài nữa nhé.'];
  MOBS_SPEC.forEach(m => { m.quotes = (TH.con && TH.con[m.id]) || MEO; });
  const LIFT_LINES = TH.nhac || MEO, DROP_LINES = TH.tha || MEO;
  const GRAVITY = 2400;     // px/s²
  const HOP_MS = 720;
  const mobSize = () => (window.innerWidth < 768 ? 42 : 46);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const DRAG_THRESHOLD = 5; // px before a press becomes a drag (a plain click still pokes)

  class PixelMobController {
    constructor(trackEl) {
      this.track = trackEl;
      this.enabled = true;
      this.examLocked = false;
      this.focusLocked = false;
      this.running = false;
      this.rafId = null;
      this.lastTime = performance.now();
      this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.mobs = [];
      try { this.r3d = window.LV3D ? window.LV3D.tao() : null; } catch (_) { this.r3d = null; }
      this.size = mobSize();

      this.buildMobs();
      this.syncVisibility();
      document.addEventListener('visibilitychange', () => this.syncVisibility());
      window.addEventListener('resize', () => { this.applySize(); this.clampPositions(); if (this.reducedMotion) this.syncVisibility(); }, { passive: true });
    }

    buildMobs() {
      const vw = Math.max(360, window.innerWidth);
      this.track.innerHTML = '';
      const ds = vw < 768 ? MOBS_SPEC.slice(0, 3) : MOBS_SPEC;
      this.mobs = ds.map((spec, idx) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'pixel-mob no-vibrate';
        el.setAttribute('aria-label', spec.name);
        el.setAttribute('title', `${spec.name}: chạm để nghe mẹo`);
        el.tabIndex = -1; // the track is aria-hidden
        el.innerHTML = `<span class="mob-shadow"></span><span class="mob-sprite${this.r3d ? ' d3' : ''}">${this.r3d ? '<canvas></canvas>' : spec.svg}</span><span class="mob-bubble"></span>`;
        this.track.appendChild(el);

        const mob = {
          spec,
          el,
          sprite: el.querySelector('.mob-sprite'),
          canvas: el.querySelector('canvas'),
          shadow: el.querySelector('.mob-shadow'),
          // 3D pose state: yaw, walk amount, lifted amount, squash spring, next blink
          yaw: 0, walk: 0, lift: 0, sq: 0, sqv: 0, blinkAt: 1500 + idx * 900,
          bubble: el.querySelector('.mob-bubble'),
          x: Math.round(((idx + 0.5) / ds.length) * (vw - this.size - 110)),
          dir: idx % 2 === 0 ? 1 : -1,
          pauseUntil: 0,
          bobPhase: idx * 1.3,
          hopUntil: 0,
          bubbleTimer: null,
          quoteIdx: 0, dangIdx: idx,
          // drag / fall state (y = offset above the track, negative = up)
          y: 0,
          vy: 0,
          dragging: false,
          falling: false,
          press: null,
          suppressClick: false,
          lineTimer: null,
          swing: 0
        };

        el.addEventListener('click', (e) => {
          e.stopPropagation();
          if (mob.suppressClick) { mob.suppressClick = false; return; }
          this.pokeMob(mob);
        });
        this.bindDrag(mob);

        return mob;
      });
      this.applySize();
    }

    applySize() {
      this.size = mobSize();
      this.track.style.setProperty('--mob', this.size + 'px');
    }

    // Eased 3D pose for one mob; returns what js/linh-vat-3d.js needs to draw it
    pose(mob, now, dt) {
      const ease = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt));
      const held = mob.dragging || mob.falling;
      const walking = !held && now >= mob.pauseUntil && now >= mob.hopUntil;
      mob.walk = ease(mob.walk, walking ? 1 : 0, 9);
      mob.lift = ease(mob.lift, held ? 1 : 0, 14);
      // Walks in three-quarter view, turns to the viewer when it stops
      mob.yaw = ease(mob.yaw, walking ? mob.dir * 0.95 : held ? mob.swing * 0.03 : Math.sin(now / 1100 + mob.bobPhase) * 0.25, 7);
      mob.sqv += (-mob.sq * 420 - mob.sqv * 15) * dt;
      mob.sq += mob.sqv * dt;
      const hop = clamp01((mob.hopUntil - now) / HOP_MS);
      if (now > mob.blinkAt + 150) mob.blinkAt = now + 1600 + Math.random() * 3200;
      const b = (now - mob.blinkAt) / 150;
      const turn = hop > 0 ? (1 - hop) * (1 - hop) * (1 + 2 * hop) * Math.PI * 2 : 0;
      return {
        ten: mob.spec.id,
        anh: mob.canvas,
        quay: mob.yaw + turn,
        bep: Math.max(0.7, Math.min(1.25, 1 + mob.sq + (hop > 0 ? Math.sin(hop * Math.PI) * 0.06 : 0))),
        q: { d: mob.bobPhase, di: mob.walk, nhac: mob.lift, vui: hop > 0 ? clamp01(Math.sin(hop * Math.PI) * 2.2) : 0, mo: b > 0 && b < 1 ? Math.abs(1 - 2 * b) : 1, t: now / 1000 + mob.quoteIdx * 0.01 }
      };
    }

    draw3d(now) {
      if (!this.r3d) return;
      const gap = now - (this.last3d || 0);
      if (gap < (window.innerWidth < 768 ? 30 : 15)) return; // about 30 fps on phones, 60 on desktop
      this.last3d = now;
      const dt = Math.min(0.04, gap / 1000);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const px = Math.round(this.size * 1.475 * Math.max(2, dpr));
      this.r3d.ve(this.mobs.map((m) => this.pose(m, now, dt)), px, document.documentElement.dataset.mode === 'light');
    }

    say(mob, text, ms, wrap, kieu) {
      this.mobs.forEach((m) => { if (m !== mob) m.bubble.classList.remove('show'); }); // one speaker at a time
      mob.bubble.textContent = text;
      mob.bubble.classList.toggle('wrap', !!wrap); mob.bubble.classList.toggle('dung', kieu === 'dung'); mob.bubble.classList.toggle('sai', kieu === 'sai');
      mob.bubble.classList.add('show');
      this.placeBubble(mob);
      if (mob.bubbleTimer) clearTimeout(mob.bubbleTimer);
      if (ms) mob.bubbleTimer = setTimeout(() => mob.bubble.classList.remove('show'), ms);
    }

    // Keep the bubble on screen: below the mob near the top edge, shifted in from the sides
    placeBubble(mob) {
      const b = mob.bubble;
      b.style.marginLeft = '0px';
      const mr = mob.el.getBoundingClientRect();
      b.classList.toggle('below', mr.top < 90);
      const br = b.getBoundingClientRect();
      let shift = 0;
      if (br.left < 6) shift = 6 - br.left;
      else if (br.right > window.innerWidth - 6) shift = window.innerWidth - 6 - br.right;
      if (shift) b.style.marginLeft = shift.toFixed(0) + 'px';
    }

    pokeMob(mob) {
      const now = performance.now();
      mob.hopUntil = now + HOP_MS;
      mob.sqv = -3.2;
            mob.pauseUntil = now + 4200;
      const dang = TH.dang && TH.dang[window.BK_DANG]; // đang học dạng nào thì xen mẹo của dạng đó trước
      const text = dang && mob.dangIdx % 2 === 0 ? dang[(mob.dangIdx / 2) % dang.length] : mob.spec.quotes[mob.quoteIdx++ % mob.spec.quotes.length];
      if (dang) mob.dangIdx += 1;
      this.say(mob, text, 4000, true);
    }

    // Một con lên tiếng khi vừa chấm bài: kieu 'dung' | 'sai'
    noi(text, kieu) {
      if (!this.shouldRun() && !(this.reducedMotion && this.track.style.display === 'block')) return;
      const giua = window.innerWidth / 2, mob = [...this.mobs].sort((a, b) => Math.abs(a.x - giua) - Math.abs(b.x - giua))[0], now = performance.now(); if (!mob || this.mobs.some(m => m.dragging)) return;
      if (kieu === 'dung') { mob.hopUntil = now + HOP_MS; mob.sqv = -3.2; }
      mob.pauseUntil = now + 3600; this.say(mob, text, 3400, true, kieu);
    }

    // Đứng yên: vẽ một lần, không chạy vòng lặp
    tinh() { const now = performance.now(); this.mobs.forEach(m => { m.pauseUntil = now + 1e9; m.y = 0; this.render(m, now); }); this.last3d = 0; this.draw3d(now); }

    /* ---------- Drag & drop: pick a mob up, it talks; let go, it falls back with a bounce ---------- */
    bindDrag(mob) {
      const el = mob.el;
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        mob.press = { x: e.clientX, y: e.clientY, id: e.pointerId };
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      });
      el.addEventListener('pointermove', (e) => {
        const p = mob.press;
        if (!p || p.id !== e.pointerId) return;
        if (!mob.dragging) {
          if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < DRAG_THRESHOLD) return;
          this.startDrag(mob);
        }
        this.dragTo(mob, e.clientX, e.clientY);
      });
      const end = (e) => {
        const p = mob.press;
        if (!p || p.id !== e.pointerId) return;
        mob.press = null;
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
        if (mob.dragging) this.endDrag(mob);
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
      el.addEventListener('lostpointercapture', (e) => { if (mob.dragging) end(e); });
    }

    startDrag(mob) {
      mob.dragging = true;
      mob.falling = false;
      mob.suppressClick = true;
      mob.el.classList.add('dragging');
      this.track.classList.add('has-drag');
      const lines = LIFT_LINES;
      let i = Math.floor(Math.random() * lines.length);
      this.say(mob, lines[i], 0, true);
      // A few lines while held, one every ~2.2s
      if (mob.lineTimer) clearInterval(mob.lineTimer);
      mob.lineTimer = setInterval(() => {
        i = (i + 1 + Math.floor(Math.random() * 3)) % lines.length;
        this.say(mob, lines[i], 0, true);
      }, 2200);
      if (!this.running) this.syncVisibility();
    }

    dragTo(mob, cx, cy) {
      const tr = this.track.getBoundingClientRect();
      const w = this.size;
      const h = this.size;
      const nx = Math.max(0, Math.min(window.innerWidth - w, cx - w / 2));
      const ny = Math.min(0, Math.max(-(tr.bottom - h), cy - tr.bottom + h / 2));
      mob.swing = Math.max(-18, Math.min(18, (nx - mob.x) * 1.6));
      mob.x = nx;
      mob.y = ny;
      this.render(mob, performance.now());
      if (mob.bubble.classList.contains('show')) this.placeBubble(mob);
    }

    endDrag(mob) {
      mob.dragging = false;
      mob.el.classList.remove('dragging');
      if (mob.lineTimer) { clearInterval(mob.lineTimer); mob.lineTimer = null; }
      mob.vy = 0;
      mob.falling = mob.y < -0.5;
      if (!mob.falling || this.reducedMotion) { this.land(mob); this.render(mob, performance.now()); }
      if (!this.mobs.some((m) => m.dragging)) this.track.classList.remove('has-drag');
      // suppressClick is cleared by the click handler that follows a pointerup
      setTimeout(() => { mob.suppressClick = false; }, 60);
    }

    land(mob) {
      mob.y = 0;
      mob.vy = 0;
      mob.falling = false;
      mob.swing = 0;
      mob.sqv = -4.5;           // squash on touchdown, springs back
      mob.pauseUntil = performance.now() + 900;
      this.say(mob, DROP_LINES[Math.floor(Math.random() * DROP_LINES.length)], 2400, true);
    }

    render(mob, now) {
      let hopY = 0;
      if (now < mob.hopUntil) {
        const p = clamp01((mob.hopUntil - now) / HOP_MS); // a frame can be stamped before the click
        hopY = -Math.sin(p * Math.PI) * this.size * 0.42;
      }
      const walking = !mob.dragging && !mob.falling && now >= mob.pauseUntil;
      const stepBob = walking ? Math.abs(Math.sin(mob.bobPhase)) * -this.size * 0.045 : 0;
      const yOffset = mob.y + hopY + stepBob;
      const rot = mob.dragging ? mob.swing + Math.sin(now / 90) * 6 : mob.falling ? mob.swing : 0;
      mob.el.style.transform = `translate3d(${mob.x.toFixed(1)}px, ${yOffset.toFixed(1)}px, 0)`;
      // Only the sprite swings; the speech bubble stays level and readable
      mob.sprite.style.transform = `rotate(${rot.toFixed(1)}deg) scaleX(${!this.r3d && mob.dir < 0 ? -1 : 1})`;
      // The shadow stays on the ground and fades as the mob rises
      const high = clamp01(-yOffset / (this.size * 2.2));
      mob.shadow.style.transform = `translate3d(0, ${(-yOffset).toFixed(1)}px, 0) scale(${(1 - high * 0.55).toFixed(2)})`;
      mob.shadow.style.opacity = (1 - high * 0.8).toFixed(2);
    }

    clampPositions() {
      const maxX = Math.max(40, window.innerWidth - this.size - 118);
      this.mobs.forEach((m) => {
        if (m.x > maxX) m.x = maxX;
        if (m.x < 8) m.x = 8;
      });
    }

    shouldRun() {
      return this.enabled && !this.examLocked && !this.focusLocked && !this.reducedMotion && !document.hidden;
    }

    setEnabled(val) {
      this.enabled = !!val;
      this.syncVisibility();
    }

    setExamLocked(locked) {
      this.examLocked = !!locked;
      this.syncVisibility();
    }

    setFocusLocked(locked) {
      this.focusLocked = !!locked;
      this.syncVisibility();
    }

    syncVisibility() {
      const visible = this.enabled && !this.examLocked && !this.focusLocked;
      this.track.style.display = visible ? 'block' : 'none'; const tat = document.getElementById('tat-mob'); if (tat) tat.style.display = visible ? '' : 'none';
      if (visible && this.reducedMotion) requestAnimationFrame(() => this.tinh());
      if (this.shouldRun()) {
        if (!this.running) {
          this.running = true;
          this.lastTime = performance.now();
          this.rafId = requestAnimationFrame((t) => this.tick(t));
        }
      } else {
        this.running = false;
        if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      }
    }

    tick(now) {
      if (!this.shouldRun()) {
        this.running = false;
        this.rafId = null;
        return;
      }

      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      const minX = 8;
      const maxX = Math.max(120, window.innerWidth - this.size - 122); // chừa chỗ nút Tắt linh vật

      for (const m of this.mobs) {
        if (m.dragging) {
          m.swing *= 0.86;            // swing settles while held still
          this.render(m, now);
          continue;
        }
        if (m.falling) {
          m.vy += GRAVITY * dt;
          m.y += m.vy * dt;
          m.swing *= 0.9;
          if (m.y >= 0) {
            if (m.vy > 260) {
              m.y = 0;
              m.vy = -m.vy * 0.32;     // small bounce
              m.sqv = -4;
            } else {
              this.land(m);
            }
          }
          this.render(m, now);
          continue;
        }

        if (now >= m.pauseUntil) {
          m.x += m.dir * m.spec.speed * dt;
          m.bobPhase += dt * (m.spec.speed * 0.2);

          if (m.x <= minX) {
            m.x = minX;
            m.dir = 1;
            m.pauseUntil = now + 500 + Math.random() * 900;
          } else if (m.x >= maxX && m.dir > 0) {
            // (no snap: a mob dropped further right simply walks back in)
            m.dir = -1;
            m.pauseUntil = now + 500 + Math.random() * 900;
          } else if (Math.random() < 0.0022) {
            // Occasional playful pause or spontaneous turn
            m.pauseUntil = now + 700 + Math.random() * 1400;
            if (Math.random() < 0.45) m.dir *= -1;
          }
        }

        // A mob dropped outside the patrol lane walks back into it
        if (m.x > maxX + 1) { m.dir = -1; }
        this.render(m, now);
      }
      this.draw3d(now);

      this.rafId = requestAnimationFrame((t) => this.tick(t));
    }
  }

  window.initPixelMobs = function () {
    const track = document.getElementById('pixel-mobs-track');
    if (!track) return null;
    const ctrl = new PixelMobController(track);
    window.BK_MOBS = ctrl;
    return ctrl;
  };
})();
