// 타이틀 · 섭외(튜토리얼) · 회차 지도 — 세로 화면
(function () {
  const D = () => G.data;
  const sv = () => G.save.data;

  // ---------------- 타이틀 ----------------
  // 시안 v2: 한 가지 주인공 색(노랑) + 포인트(코랄) + 남색 외곽선. 큼직한 자막풍 로고, 단체 사진 구도, 계속 움직이는 화면.
  const T = (G.scenes.title = {});
  const NAVY = '#1b1630', CORAL = '#ff5a5f', SUN = '#ffd23f', SUN2 = '#ffc21a', CREAM = '#fff6e0';
  const CONF = ['#ff5a5f', '#4fd1c5', '#ffffff', '#5aa9ff', '#ff9ec7'];
  // 단체 사진 배치: 뒷줄(키 큰 멤버) → 앞줄(키 작은 멤버) 순으로 그림
  const LINEUP = [
    { id: 'bomi', x: 62, row: 0 }, { id: 'haram', x: 135, row: 0 }, { id: 'yoon', x: 208, row: 0 },
    { id: 'maru', x: 98, row: 1 }, { id: 'dochi', x: 172, row: 1 },
  ];
  const ease = (k) => { k = G.clamp(k, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }; // 살짝 튕기는 등장
  T.enter = function () {
    this.t = 0; this.hop = {}; this.nextHop = 2.2;
    this.conf = Array.from({ length: 34 }, () => ({ x: G.rand(0, G.W), y: G.rand(-480, 0), v: G.rand(22, 46), w: G.rand(0, 6), c: G.pick(CONF), s: G.randi(2, 3) }));
  };
  T.frame = function (dt) {
    this.t += dt;
    const t = this.t, ctx = G.ctx, W = G.W, H = G.H;
    if (t < 2 && G.input.tap && t > 0.15) { this.t = 2; G.input.tap = null; } // 탭하면 등장 연출 건너뛰기

    // 배경: 회전하는 햇살 + 무대 바닥
    G.rect(0, 0, W, H, SUN);
    ctx.save(); ctx.translate(W / 2, 150); ctx.rotate(t * 0.12); ctx.fillStyle = SUN2;
    for (let i = 0; i < 14; i++) { ctx.rotate((Math.PI * 2) / 14); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -600); ctx.lineTo(60, -600); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // 망점 무늬 (위쪽 가장자리)
    for (let y = 4; y < 60; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < W; x += 8) { const r = 1.6 - y / 50; if (r > 0) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(x, y, Math.ceil(r * 2), Math.ceil(r * 2)); } }
    const FLOOR = 392;
    G.rect(0, FLOOR, W, H - FLOOR, CORAL);
    for (let x = -20 + ((t * 20) % 40); x < W; x += 40) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x + 20, FLOOR); ctx.lineTo(x + 6, H); ctx.lineTo(x - 14, H); ctx.fill(); }
    G.rect(0, FLOOR, W, 3, NAVY); G.rect(0, FLOOR + 3, W, 3, '#ff8a8d');

    // 꽃가루
    for (const c of this.conf) {
      c.y += c.v * dt; c.x += Math.sin(t * 2 + c.w) * 8 * dt;
      if (c.y > FLOOR) { c.y = G.rand(-40, -5); c.x = G.rand(0, W); }
      const ww = Math.max(1, Math.round(Math.abs(Math.cos(t * 4 + c.w)) * c.s));
      G.rect(c.x, c.y, ww, c.s, c.c);
    }

    // 멤버 단체 그림(사용자 제공): 아래에서 튀어 올라 등장, 이후 살짝 들썩
    const grp = G.art.images.group;
    if (grp) {
      const k = ease((t - 0.7) / 0.5);
      const gx = Math.round((W - grp.width) / 2), gy = Math.round(FLOOR + 6 - grp.height + (1 - k) * 200 + (t > 1.3 ? Math.round(Math.sin(t * 3) * 1) : 0));
      ctx.fillStyle = 'rgba(27,22,48,0.25)';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(gx + 28 + i * 52, FLOOR + 5, 22, 4, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(grp, gx, gy); ctx.restore();
    } else {
      LINEUP.forEach((m) => { const ch = D().cast[m.id]; if (ch) G.art.char(ctx, ch, m.x, FLOOR + 2 + m.row * 14, 3, { t }); });
    }

    // 로고: 동전 + 두 줄 자막풍 글자
    const pop = (d) => ease((t - d) / 0.4);
    const cs = pop(0.05);
    if (cs > 0) { const spin = t * 4; G.art.coin(ctx, W / 2, 48 + Math.sin(t * 2.2) * 3, 24 * cs, spin, Math.cos(spin) > 0 ? '앞' : '뒤'); }
    const logo = (str, x, y, d, rot, col) => {
      const k = pop(d); if (k <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
      G.outline(str, 0, 0, { size: 46, color: col, stroke: NAVY, sw: 9, depth: 6, depthColor: NAVY });
      ctx.restore();
    };
    const wob = Math.sin(t * 2) * 0.02;
    logo('홍김', W / 2 - 22, 104, 0.2, -0.08 + wob, '#ffffff');
    logo('도라', W / 2 + 26, 150, 0.35, -0.08 - wob, CORAL);
    // 반짝이
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.9 + i * 0.27) % 1, a = Math.sin(ph * Math.PI);
      const sx = [38, 226, 58, 214][i], sy = [84, 100, 166, 172][i], r = Math.round(a * 5);
      if (r > 0) { G.rect(sx - r, sy, r * 2 + 1, 1, '#fff'); G.rect(sx, sy - r, 1, r * 2 + 1, '#fff'); }
    }
    // 리본 띠
    const rk = pop(0.5);
    if (rk > 0) {
      ctx.save(); ctx.translate(W / 2, 190); ctx.scale(rk, 1);
      G.rect(-104, 2, 12, 18, '#c23b40'); G.rect(92, 2, 12, 18, '#c23b40');
      G.rect(-94, -2, 188, 20, NAVY); G.rect(-92, 0, 184, 16, '#ffffff');
      G.text('홍김동전에서 도라이버까지', 0, 8, { size: 11, align: 'center', base: 'middle', color: NAVY, shadow: false, bold: true });
      ctx.restore();
    }

    // 시작 버튼: 두툼한 입체 + 숨쉬듯 커졌다 작아짐 + 빛이 스쳐 지나감
    const hasSave = Object.keys(sv().cleared).length > 0;
    const bx = 45, by = 412, bw = 180, bh = 38;
    const hover = G.hit(G.input.pos, bx, by, bw, bh), down = hover && G.input.down;
    const pulse = down ? 0.97 : 1 + Math.sin(t * 4) * 0.025;
    const bk = pop(0.9);
    if (bk > 0) {
      ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(pulse * bk, pulse * bk); ctx.translate(-bw / 2, -bh / 2);
      const dy = down ? 4 : 0;
      G.rect(0, 5, bw, bh, NAVY);
      G.rect(0, dy, bw, bh, NAVY);
      G.rect(3, dy + 3, bw - 6, bh - 6, hover ? '#ffd23f' : SUN);
      G.rect(3, dy + 3, bw - 6, 5, 'rgba(255,255,255,0.6)');
      G.rect(3, dy + bh - 8, bw - 6, 5, 'rgba(0,0,0,0.12)');
      ctx.save(); ctx.beginPath(); ctx.rect(3, dy + 3, bw - 6, bh - 6); ctx.clip();
      const sx = ((t * 120) % (bw + 160)) - 60; ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.moveTo(sx, dy); ctx.lineTo(sx + 14, dy); ctx.lineTo(sx - 6, dy + bh); ctx.lineTo(sx - 20, dy + bh); ctx.fill();
      ctx.restore();
      G.outline(hasSave ? '이어하기' : '시작하기', bw / 2, dy + bh / 2 + 1, { size: 17, color: '#ffffff', stroke: NAVY, sw: 5 });
      ctx.restore();
    }
    const tapped = t > 1 && (G.hit(G.input.tap, bx, by, bw, bh + 5) || G.pressed('Space', 'Enter'));
    if (tapped) {
      G.input.tap = null; G.sfx('coin');
      if (hasSave) G.go('map'); else G.go('story', { script: 'prologue', next: ['casting'] });
    }
    if (hasSave) {
      G.text('처음부터 하기', W / 2, 458, { size: 10, align: 'center', color: '#ffffff', shadow: false, bold: true });
      if (G.hit(G.input.tap, W / 2 - 40, 454, 80, 16)) { G.input.tap = null; G.save.reset(); G.sfx('blip'); G.go('story', { script: 'prologue', next: ['casting'] }); }
    }
    G.text('비공식 팬메이드 · 비상업', W / 2, 470, { size: 9, align: 'center', color: 'rgba(255,255,255,0.85)', shadow: false });
  };

  // ---------------- 섭외 (튜토리얼) ----------------
  const C = (G.scenes.casting = {});
  const CARD_W = 78, CARD_H = 124;
  const cardPos = (k) => (k < 3 ? { x: 9 + k * 87, y: 52 } : { x: 52 + (k - 3) * 87, y: 184 });
  C.enter = function () { this.t = 0; this.open = []; this.sel = null; };
  C.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'office', this.t);
    
    G.panel(8, 8, W - 16, 36);
    G.text('튜토리얼 · 카드를 눌러 섭외하기', W / 2, 13, { size: 12, align: 'center', color: '#1b1630', shadow: false, bold: true });
    G.text('멤버 ' + this.open.length + ' / 5', W / 2, 28, { size: 10, align: 'center', color: '#5a5470', shadow: false });

    const ids = D().members;
    ids.forEach((id, k) => {
      const { x, y } = cardPos(k);
      const opened = this.open.includes(id);
      const hover = G.hit(G.input.pos, x, y, CARD_W, CARD_H);
      const yy = y - (hover ? 2 : 0);
      G.rect(x + 2, y + 3, CARD_W, CARD_H, 'rgba(0,0,0,0.35)');
      G.rect(x, yy, CARD_W, CARD_H, '#1b1630');
      if (!opened) {
        G.rect(x + 2, yy + 2, CARD_W - 4, CARD_H - 4, '#7a6ad8');
        G.art.coin(ctx, x + CARD_W / 2, yy + CARD_H / 2, 18, Math.sin(this.t * 2 + k) * 0.4, '?');
      } else {
        const ch = D().cast[id];
        G.rect(x + 2, yy + 2, CARD_W - 4, CARD_H - 4, this.sel === id ? '#fff1c1' : '#fff8e7');
        ctx.save(); ctx.beginPath(); ctx.rect(x + 2, yy + 2, CARD_W - 4, CARD_H - 22); ctx.clip();
        G.art.char(ctx, ch, x + CARD_W / 2, yy + 8 + G.art.height(ch, 3), 3, { t: this.t, mood: this.sel === id ? 'happy' : 'normal' });
        ctx.restore();
        G.rect(x + 2, yy + CARD_H - 20, CARD_W - 4, 18, '#1b1630');
        G.text(ch.name, x + CARD_W / 2, yy + CARD_H - 17, { size: 12, align: 'center', color: '#ffd95a', shadow: false, bold: true });
      }
      if (G.hit(G.input.tap, x, y, CARD_W, CARD_H)) {
        if (!opened) { this.open.push(id); G.sfx('coin'); } else G.sfx('blip');
        this.sel = id;
      }
    });
    if (G.pressed('Space', 'Enter') && this.open.length < 5) {
      const id = ids.find((i) => !this.open.includes(i));
      this.open.push(id); this.sel = id; G.sfx('coin');
    }

    if (this.sel) {
      const ch = D().cast[this.sel];
      G.panel(8, 318, W - 16, 92);
      G.text(ch.name + ' · ' + ch.role, 20, 328, { size: 13, color: '#c0335a', shadow: false, bold: true });
      G.wrap('"' + ch.quote + '"', W - 40, 12).forEach((ln, k) => G.text(ln, 20, 349 + k * 17, { size: 12, color: '#1b1630', shadow: false }));
      G.text(ch.desc, 20, 388, { size: 11, color: '#5a5470', shadow: false });
    }
    if (this.open.length === 5) {
      if (G.button(55, 424, 160, 34, '섭외 완료! ▶', { key: ['Space', 'Enter'], bold: true, size: 14 })) {
        G.go('story', { script: 'cast_outro', next: ['map'] });
      }
    }
  };

  // ---------------- 회차 지도 ----------------
  const M = (G.scenes.map = {});
  M.enter = function () { this.t = 0; };
  M.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'map', this.t);
    const s = sv();
    G.rect(0, 0, W, 56, '#ff5f7e'); G.rect(0, 54, W, 2, '#1b1630');
    G.text('홍김동전 · 시즌 1', 10, 8, { size: 14, color: '#ffffff', bold: true });
    if (G.button(W - 62, 6, 54, 20, '타이틀', { size: 10, color: '#d8d0f0' })) G.go('title');
    const aired = D().stages.filter((st) => s.epRating[st.id] !== undefined).pop();
    G.text('시청률 ' + (aired ? s.epRating[aired.id].toFixed(1) + '%' : '-'), 10, 34, { size: 11, color: '#ffffff' });
    G.text('동전지갑 ' + s.fandomA, 110, 34, { size: 11, color: '#fff3a0' });
    G.text('저금통 ' + s.fandomB, 186, 34, { size: 11, color: '#ffffff' });

    const items = [{ id: 'prologue', no: 0, title: '프롤로그', sub: '기획 회의 · 멤버 섭외', kind: 'story' }]
      .concat(D().stages.map((st) => Object.assign({ kind: 'stage' }, st)))
      .concat([Object.assign({ kind: 'special' }, D().special)]);
    let prevCleared = true;
    items.forEach((it, k) => {
      const x = 12, y = 66 + k * 64, w = W - 24, h = 56;
      const cleared = it.kind === 'story' ? true : !!s.cleared[it.id];
      const unlocked = prevCleared;
      prevCleared = cleared;
      const hover = unlocked && G.hit(G.input.pos, x, y, w, h);
      const yy = y - (hover ? 2 : 0);
      G.rect(x + 2, y + 3, w, h, 'rgba(0,0,0,0.25)');
      G.rect(x, yy, w, h, '#1b1630');
      G.rect(x + 2, yy + 2, w - 4, h - 4, !unlocked ? '#bdb5a6' : it.kind === 'special' ? '#d9e4f5' : '#fff8e7');
      const label = it.kind === 'special' ? '특별' : it.no === 0 ? '프롤로그' : 'EP.' + it.no;
      G.rect(x + 8, yy + 8, 56, 16, it.kind === 'special' ? '#3b4a8a' : '#c0335a');
      G.text(label, x + 36, yy + 10, { size: 10, align: 'center', color: '#fff', shadow: false, bold: true });
      G.text(it.title, x + 72, yy + 8, { size: 13, color: '#1b1630', shadow: false, bold: true });
      G.text(it.sub, x + 72, yy + 28, { size: 10, color: '#5a5470', shadow: false });
      if (!unlocked) G.text('잠김', x + w - 12, yy + 20, { size: 10, align: 'right', color: '#5a5470', shadow: false });
      else if (it.kind === 'stage') {
        const st = s.stars[it.id] || 0;
        for (let i = 0; i < 3; i++) G.text('★', x + 10 + i * 15, yy + 30, { size: 13, color: i < st ? '#e0a526' : '#cfc6b4', shadow: false });
      } else if (it.kind === 'special' && cleared) G.text('감상 완료', x + w - 12, yy + 20, { size: 10, align: 'right', color: '#3b4a8a', shadow: false });
      if (unlocked && G.hit(G.input.tap, x, y, w, h)) {
        G.sfx('blip');
        if (it.no === 0) G.go('story', { script: 'prologue', next: ['casting'] });
        else if (it.kind === 'stage') G.flow.startStage(it);
        else G.go('story', { script: 'sp1_a', next: ['story', { script: 'sp1_b', next: ['snow'] }] });
      }
    });
    const y = 66 + items.length * 64;
    G.rect(12, y, W - 24, 56, '#1b1630');
    G.rect(14, y + 2, W - 28, 52, '#2c2550');
    G.text('COMING SOON  ·  보릿고개 →', 24, y + 9, { size: 10, color: '#9a90c0', shadow: false, bold: true });
    G.text('도라이버', 24, y + 27, { size: 13, color: '#ffd95a', shadow: false, bold: true });
    G.text('실제 게임: 시즌 1은 ' + D().SEASON1_EPISODES + '개 스테이지', W / 2, G.H - 18, { size: 10, align: 'center', color: '#7a6a50', shadow: false });
  };
})();
