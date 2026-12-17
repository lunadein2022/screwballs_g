// UI 디자인 시스템 (가로 640×360)
// 원칙: 남색 외곽선 + 단단한 그림자의 '스티커' 부품, 노랑(주인공 색)·코랄(포인트)·크림(바탕),
//       예능 자막처럼 두꺼운 외곽선 글자, 키보드(방향키·Enter·Esc)와 마우스 모두로 조작.
(function () {
  const U = (G.ui = {});
  const C = (U.C = {
    sun: '#ffd23f', sun2: '#ffc21a', coral: '#ff5a5f', coralD: '#c9373d', navy: '#1b1630', navy2: '#2c2550',
    cream: '#fff6e0', paper: '#fffdf6', mint: '#3ccfb4', sky: '#59b7ff', purple: '#8e7cf0', ink: '#1b1630', sub: '#6a6380',
    shadow: 'rgba(27,22,48,0.35)',
  });
  const R = (x, y, w, h, c) => G.rect(x, y, w, h, c);

  // ---------- 포커스(키보드 이동) ----------
  let items = [], focus = 0, kbMode = false;
  U.reset = function () { focus = 0; kbMode = false; };
  U.begin = function () { items = []; };
  U.end = function () {
    if (!items.length) return;
    if (focus >= items.length) focus = items.length - 1;
    const dirs = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
    for (const code in dirs) {
      if (!G.pressed(code)) continue;
      if (items.some((it) => it.ownsKey && it.ownsKey.includes(code))) continue;
      kbMode = true;
      const [dx, dy] = dirs[code];
      const a = items[focus], ax = a.x + a.w / 2, ay = a.y + a.h / 2;
      let best = -1, bestD = 1e9;
      items.forEach((b, i) => {
        if (i === focus || b.disabled) return;
        const vx = b.x + b.w / 2 - ax, vy = b.y + b.h / 2 - ay;
        const along = vx * dx + vy * dy; if (along <= 0) return;
        const across = Math.abs(vx * dy - vy * dx);
        const d = along + across * 2.5;
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best >= 0) { focus = best; G.sfx('blip'); }
    }
    if (G.pressed('Tab')) { kbMode = true; focus = (focus + 1) % items.length; }
  };
  U.isFocused = (i) => i === focus;

  // ---------- 스티커 패널: 모서리를 2px 깎은 사각형 ----------
  U.shape = function (x, y, w, h, c, cut = 2) {
    R(x + cut, y, w - cut * 2, h, c); R(x, y + cut, w, h - cut * 2, c);
  };
  U.panel = function (x, y, w, h, o = {}) {
    const sh = o.shadow === undefined ? 4 : o.shadow;
    if (sh) U.shape(x + sh, y + sh, w, h, C.shadow, 3);
    U.shape(x, y, w, h, o.border || C.navy, 3);
    U.shape(x + 2, y + 2, w - 4, h - 4, o.fill || C.paper, 2);
    if (o.header) {
      R(x + 2, y + 2, w - 4, o.headerH || 20, o.header);
      R(x + 2, y + 2 + (o.headerH || 20), w - 4, 2, C.navy);
    }
  };

  // ---------- 버튼 ----------
  // variant: primary(노랑) · accent(코랄) · soft(크림) · dark(남색)
  const VAR = {
    primary: { bg: C.sun, hi: '#ffe27a', fg: C.navy },
    accent: { bg: C.coral, hi: '#ff8285', fg: '#fff' },
    soft: { bg: C.cream, hi: '#ffffff', fg: C.navy },
    dark: { bg: C.navy2, hi: '#3d3470', fg: '#fff' },
    mint: { bg: C.mint, hi: '#6fe0cb', fg: C.navy },
  };
  U.button = function (x, y, w, h, label, o = {}) {
    const idx = items.length;
    items.push({ x, y, w, h, disabled: !!o.disabled, ownsKey: o.ownsKey });
    const inp = G.input;
    const hover = G.hit(inp.pos, x, y, w, h);
    if (hover && inp.mouseMoved && !o.disabled) { focus = idx; kbMode = false; }
    const f = focus === idx && !o.disabled && (kbMode || hover || o.alwaysFocus);
    const v = VAR[o.variant || 'primary'];
    const down = hover && inp.down && !o.disabled;
    const lift = down ? 0 : f ? -2 : 0, depth = 4;
    const bg = o.disabled ? '#b9b3c6' : o.color || v.bg;
    U.shape(x, y + depth, w, h, C.navy, 3);
    const yy = y + lift + (down ? depth - 1 : 0);
    U.shape(x, yy, w, h, C.navy, 3);
    U.shape(x + 2, yy + 2, w - 4, h - 4, f ? v.hi : bg, 2);
    if (!o.disabled) R(x + 4, yy + 3, w - 8, 2, 'rgba(255,255,255,0.55)');
    const fg = o.disabled ? '#ece8f4' : o.textColor || v.fg;
    const size = o.size || 13;
    if (o.outline) G.outline(label, x + w / 2, yy + h / 2 + 1, { size, color: '#fff', stroke: C.navy, sw: 4 });
    else G.text(label, x + w / 2 + (o.align === 'left' ? 0 : 0), yy + h / 2 + 1, { size, align: 'center', base: 'middle', color: fg, shadow: false, bold: o.bold !== false });
    if (o.hint) G.text(o.hint, x + w - 6, yy + h / 2 + 1, { size: 9, align: 'right', base: 'middle', color: fg === '#fff' ? 'rgba(255,255,255,0.75)' : C.sub, shadow: false });
    // 포커스 표시: 왼쪽에서 통통 튀는 화살표
    if (f && kbMode) {
      const bx = x - 12 + Math.round(Math.sin(G.t * 10) * 2), by = yy + h / 2;
      ctx().fillStyle = C.navy; ctx().beginPath(); ctx().moveTo(bx - 1, by - 6); ctx().lineTo(bx + 7, by); ctx().lineTo(bx - 1, by + 6); ctx().fill();
      ctx().fillStyle = C.sun; ctx().beginPath(); ctx().moveTo(bx, by - 4); ctx().lineTo(bx + 5, by); ctx().lineTo(bx, by + 4); ctx().fill();
    }
    if (o.disabled) return false;
    const clicked = G.hit(inp.tap, x, y, w, h + depth) ||
      (focus === idx && G.pressed('Enter', 'Space') && !o.noEnter) ||
      (o.key && G.pressed(...[].concat(o.key)));
    if (clicked) { G.sfx('blip'); inp.tap = null; inp.pressed.delete('Enter'); inp.pressed.delete('Space'); }
    return clicked;
  };
  const ctx = () => G.ctx;
  // 직접 그리는 선택 영역(카드 등)을 포커스 목록에 올림: { focused, hover, clicked }
  U.hotspot = function (x, y, w, h, o = {}) {
    const idx = items.length;
    items.push({ x, y, w, h, disabled: !!o.disabled });
    const inp = G.input, hover = G.hit(inp.pos, x, y, w, h);
    if (hover && inp.mouseMoved && !o.disabled) { focus = idx; kbMode = false; }
    const focused = focus === idx && !o.disabled && (kbMode || hover);
    let clicked = false;
    if (!o.disabled && (G.hit(inp.tap, x, y, w, h) || (focus === idx && G.pressed('Enter', 'Space')))) {
      clicked = true; inp.tap = null; inp.pressed.delete('Enter'); inp.pressed.delete('Space');
    }
    return { focused, hover, clicked, kb: kbMode && focus === idx };
  };
  U.setFocus = function (i) { focus = i; };

  // ---------- 작은 부품 ----------
  U.chip = function (x, y, label, o = {}) {
    const size = o.size || 10;
    ctx().font = `bold ${size}px ${G.FONT}`;
    const w = Math.ceil(ctx().measureText(label).width) + (o.padX || 10) * 2;
    const h = size + 8;
    const xx = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
    U.shape(xx, y, w, h, o.border || C.navy, 2);
    U.shape(xx + 1, y + 1, w - 2, h - 2, o.bg || C.sun, 2);
    G.text(label, xx + w / 2, y + h / 2 + 1, { size, align: 'center', base: 'middle', color: o.fg || C.navy, shadow: false, bold: true });
    return w;
  };
  U.keycap = function (x, y, key, label, o = {}) {
    if (!key) {
      G.text(label, x, y + 6, { size: 10, base: 'middle', color: o.color || C.navy, shadow: false, bold: true });
      ctx().font = `bold 10px ${G.FONT}`;
      return Math.ceil(ctx().measureText(label).width) + 10;
    }
    ctx().font = `bold 9px ${G.FONT}`;
    const kw = Math.ceil(ctx().measureText(key).width) + 8;
    R(x, y + 1, kw, 13, C.navy); R(x, y, kw, 12, C.navy); R(x + 1, y + 1, kw - 2, 10, '#fff');
    G.text(key, x + kw / 2, y + 6, { size: 9, align: 'center', base: 'middle', color: C.navy, shadow: false, bold: true });
    if (label) G.text(label, x + kw + 4, y + 6, { size: 10, base: 'middle', color: o.color || C.navy, shadow: false, bold: true });
    ctx().font = `bold 10px ${G.FONT}`;
    return kw + 4 + (label ? Math.ceil(ctx().measureText(label).width) + 10 : 0);
  };
  // 화면 아래 조작 안내: [[키, 설명], ...]
  U.hints = function (list, o = {}) {
    if (G.isTouch) return; // 휴대폰·태블릿에서는 키보드 안내를 숨김
    let x = o.x || 12; const y = o.y || G.H - 18;
    for (const [k, l] of list) x += U.keycap(x, y, k, l, o);
  };
  U.bar = function (x, y, w, h, ratio, o = {}) {
    R(x, y, w, h, C.navy);
    R(x + 1, y + 1, w - 2, h - 2, o.bg || '#e9e2d0');
    R(x + 1, y + 1, Math.round((w - 2) * G.clamp(ratio, 0, 1)), h - 2, o.fill || C.coral);
    if (h >= 6) R(x + 1, y + 1, Math.round((w - 2) * G.clamp(ratio, 0, 1)), 1, 'rgba(255,255,255,0.5)');
  };
  // 별 (팝 애니메이션: t는 등장 후 시간)
  U.star = function (cx, cy, r, on, pop = 1) {
    const c = ctx(); const rr = r * pop;
    const path = () => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? rr * 0.45 : rr; c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } c.closePath(); };
    c.lineJoin = 'round'; path(); c.lineWidth = 3; c.strokeStyle = C.navy; c.stroke();
    c.fillStyle = on ? C.sun : '#d9d2c2'; c.fill();
    if (on) { c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(Math.round(cx - rr * 0.25), Math.round(cy - rr * 0.45), 2, 3); }
  };
  // 자막 (튀어나오는 큰 글자): t는 등장 후 시간
  U.caption = function (str, x, y, t, o = {}) {
    const k = U.ease(t / 0.35);
    if (k <= 0) return;
    const c = ctx(); c.save(); c.translate(x, y); c.rotate(o.rot || 0); c.scale(k, k);
    G.outline(str, 0, 0, { size: o.size || 28, color: o.color || '#fff', stroke: C.navy, sw: o.sw || 7, depth: o.depth === undefined ? 4 : o.depth, depthColor: C.navy });
    c.restore();
  };
  U.ease = function (k) { k = G.clamp(k, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

  // 말풍선 (위치: 꼬리 끝 x,y)
  U.bubble = function (str, x, y, o = {}) {
    const size = o.size || 11;
    ctx().font = `bold ${size}px ${G.FONT}`;
    const w = Math.ceil(ctx().measureText(str).width) + 16, h = size + 12;
    const bx = G.clamp(Math.round(x - w / 2), 4, G.W - w - 4), by = Math.round(y - h - 7);
    U.shape(bx + 2, by + 2, w, h, C.shadow, 3);
    U.shape(bx, by, w, h, C.navy, 3);
    U.shape(bx + 2, by + 2, w - 4, h - 4, o.fill || '#fff', 2);
    R(Math.round(x) - 3, by + h, 7, 2, C.navy); R(Math.round(x) - 2, by + h + 2, 5, 2, C.navy); R(Math.round(x) - 1, by + h + 4, 3, 2, C.navy);
    R(Math.round(x) - 2, by + h - 2, 5, 2, o.fill || '#fff'); R(Math.round(x) - 1, by + h, 3, 2, o.fill || '#fff');
    G.text(str, bx + w / 2, by + h / 2 + 1, { size, align: 'center', base: 'middle', color: o.color || C.navy, shadow: false, bold: true });
  };

  // 꽃가루 · 반짝이 입자
  U.particles = [];
  U.burst = function (x, y, n = 16, colors) {
    const cs = colors || [C.coral, C.sun, C.mint, C.sky, '#fff'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = G.rand(60, 160);
      U.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: G.rand(0.6, 1.1), c: G.pick(cs), s: G.randi(2, 4) });
    }
  };
  U.drawParticles = function (dt) {
    for (const p of U.particles) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.life > 0) R(p.x, p.y, p.s, p.s, p.c); }
    U.particles = U.particles.filter((p) => p.life > 0);
  };

  // 예전 이름으로 부르는 곳도 새 디자인을 쓰도록
  G.panel = U.panel;
  G.button = (x, y, w, h, label, o = {}) => U.button(x, y, w, h, label, Object.assign({ variant: o.color ? undefined : 'primary' }, o));
  G.bubble = U.bubble;
})();
