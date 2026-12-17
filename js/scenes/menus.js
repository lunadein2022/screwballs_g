// 타이틀 · 설정 · 섭외(튜토리얼) · 편성표(회차 선택) — 가로 640×360
(function () {
  const D = () => G.data;
  const sv = () => G.save.data;
  const U = () => G.ui;
  const C = () => G.ui.C;
  const CONF = ['#ff5a5f', '#3ccfb4', '#ffffff', '#59b7ff', '#ff9ec7'];

  // 공통: 화면 맨 위 제목 띠 (왼쪽 코랄 꼬리표 + 제목, 오른쪽 버튼 자리)
  function header(title, sub) {
    const W = G.W, c = C();
    G.rect(0, 0, W, 34, c.navy);
    G.rect(0, 34, W, 2, c.sun);
    G.rect(12, 6, 6, 22, c.coral); G.rect(20, 6, 3, 22, c.sun);
    G.text(title, 32, 10, { size: 14, color: '#fff', shadow: false, bold: true });
    if (sub) { G.ctx.font = `bold 14px ${G.FONT}`; G.text(sub, 32 + G.ctx.measureText(title).width + 10, 13, { size: 10, color: '#b8b0d8', shadow: false }); }
  }
  G.header = header;

  // ---------------- 타이틀 ----------------
  const T = (G.scenes.title = {});
  T.enter = function () {
    this.t = 0;
    this.conf = Array.from({ length: 50 }, () => ({ x: G.rand(0, G.W), y: G.rand(-360, 0), v: G.rand(22, 46), w: G.rand(0, 6), c: G.pick(CONF), s: G.randi(2, 3) }));
  };
  T.frame = function (dt) {
    this.t += dt;
    const t = this.t, ctx = G.ctx, W = G.W, H = G.H, c = C(), ui = U();
    if (t < 2 && (G.input.tap || G.pressed('Enter', 'Space', 'Escape')) && t > 0.15) { this.t = 2; G.input.tap = null; G.input.pressed.clear(); }
    G.art.bg(ctx, 'title', t);
    // 망점 (위 가장자리)
    for (let y = 4; y < 54; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < W; x += 8) { const r = 1.6 - y / 44; if (r > 0) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x, y, Math.ceil(r * 2), Math.ceil(r * 2)); } }
    const FLOOR = 306;
    G.rect(0, FLOOR, W, H - FLOOR, c.coral);
    for (let x = -40 + ((t * 20) % 60); x < W; x += 60) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x + 30, FLOOR); ctx.lineTo(x + 10, H); ctx.lineTo(x - 20, H); ctx.fill(); }
    G.rect(0, FLOOR, W, 3, c.navy); G.rect(0, FLOOR + 3, W, 3, '#ff8a8d');
    for (const p of this.conf) {
      p.y += p.v * dt; p.x += Math.sin(t * 2 + p.w) * 8 * dt;
      if (p.y > FLOOR) { p.y = G.rand(-40, -5); p.x = G.rand(0, W); }
      G.rect(p.x, p.y, Math.max(1, Math.round(Math.abs(Math.cos(t * 4 + p.w)) * p.s)), p.s, p.c);
    }

    // 오른쪽: 멤버 단체 그림 (아래에서 튀어 올라 등장)
    const grp = G.art.images.group;
    if (grp) {
      const k = ui.ease((t - 0.6) / 0.5);
      const gx = W - grp.width - 18, gy = Math.round(FLOOR + 4 - grp.height + (1 - k) * 220 + (t > 1.2 ? Math.round(Math.sin(t * 3)) : 0));
      ctx.fillStyle = 'rgba(27,22,48,0.25)';
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(gx + 28 + i * 52, FLOOR + 4, 22, 4, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(grp, gx, gy); ctx.restore();
    }

    // 왼쪽: 로고
    const pop = (d) => ui.ease((t - d) / 0.4);
    const cs = pop(0.05);
    if (cs > 0) { const spin = t * 4; G.art.coin(ctx, 56, 52 + Math.sin(t * 2.2) * 3, 22 * cs, spin, Math.cos(spin) > 0 ? '앞' : '뒤'); }
    const wob = Math.sin(t * 2) * 0.02;
    const logo = (str, x, y, d, rot, col) => {
      const k = pop(d); if (k <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
      G.outline(str, 0, 0, { size: 56, color: col, stroke: c.navy, sw: 10, depth: 7, depthColor: c.navy });
      ctx.restore();
    };
    logo('홍김', 140, 70, 0.2, -0.07 + wob, '#ffffff');
    logo('도라', 196, 130, 0.35, -0.07 - wob, c.coral);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.9 + i * 0.27) % 1, r = Math.round(Math.sin(ph * Math.PI) * 6);
      const sx = [40, 262, 70, 284][i], sy = [100, 46, 160, 120][i];
      if (r > 0) { G.rect(sx - r, sy, r * 2 + 1, 1, '#fff'); G.rect(sx, sy - r, 1, r * 2 + 1, '#fff'); }
    }
    const rk = pop(0.5);
    if (rk > 0) {
      ctx.save(); ctx.translate(166, 178); ctx.scale(rk, 1);
      G.rect(-118, 3, 14, 20, c.coralD); G.rect(104, 3, 14, 20, c.coralD);
      G.rect(-108, -2, 216, 22, c.navy); G.rect(-106, 0, 212, 18, '#fff');
      G.text('홍김동전에서 도라이버까지', 0, 9, { size: 12, align: 'center', base: 'middle', color: c.navy, shadow: false, bold: true });
      ctx.restore();
    }

    // 메뉴
    const hasSave = Object.keys(sv().cleared).length > 0;
    if (pop(0.8) > 0.5) {
      let y = 206;
      const start = () => G.go('story', { script: 'prologue', next: ['casting'] });
      if (G.ui.button(76, y, 180, 30, hasSave ? '이어하기' : '시작하기', { variant: 'accent', size: 15, outline: true })) {
        if (hasSave) G.go('map'); else start();
      }
      y += 38;
      if (hasSave) {
        if (G.ui.button(76, y, 180, 24, '처음부터 하기', { variant: 'soft', size: 12 })) { G.save.reset(); start(); }
        y += 30;
      }
      if (G.ui.button(76, y, 180, 24, '설정', { variant: 'soft', size: 12 })) G.go('settings', { back: 'title' });
    }
    G.text('비공식 팬메이드 · 비상업 · v0.3', 12, H - 16, { size: 9, color: 'rgba(255,255,255,0.9)', shadow: false });
    G.ui.hints([['↑↓', '선택'], ['Enter', '결정'], ['F11', '전체 화면']], { x: W - 236, y: H - 19, color: '#fff' });
  };

  // ---------------- 설정 ----------------
  const ST = (G.scenes.settings = {});
  ST.enter = function (arg) { this.back = (arg && arg.back) || 'title'; this.t = 0; this.confirmReset = false; };
  ST.frame = function (dt) {
    this.t += dt;
    const c = C();
    G.art.bg(G.ctx, 'map', this.t);
    header('설정', 'SETTINGS');
    G.ui.panel(160, 60, 320, 220);
    G.text('효과음', 184, 86, { size: 13, color: c.navy, shadow: false, bold: true });
    if (G.ui.button(340, 80, 116, 26, G.settings.mute ? '꺼짐' : '켜짐', { variant: G.settings.mute ? 'soft' : 'mint', size: 12 })) { G.settings.mute = !G.settings.mute; G.saveSettings(); }
    G.text('전체 화면', 184, 128, { size: 13, color: c.navy, shadow: false, bold: true });
    if (G.ui.button(340, 122, 116, 26, document.fullscreenElement ? '창 모드로' : '전체 화면으로', { variant: 'soft', size: 12 })) G.toggleFullscreen();
    G.text('저장 데이터', 184, 170, { size: 13, color: c.navy, shadow: false, bold: true });
    if (G.ui.button(340, 164, 116, 26, this.confirmReset ? '정말 지울까요?' : '초기화', { variant: this.confirmReset ? 'accent' : 'soft', size: 12 })) {
      if (this.confirmReset) { G.save.reset(); this.confirmReset = false; G.sfx('bad'); } else this.confirmReset = true;
    }
    G.text('조작: 방향키 · Enter · Esc / 마우스', 184, 214, { size: 10, color: c.sub, shadow: false });
    if (G.ui.button(250, 238, 140, 28, '돌아가기', { variant: 'primary', size: 13, key: 'Escape' })) G.go(this.back);
  };

  // ---------------- 섭외 (튜토리얼) ----------------
  const CS = (G.scenes.casting = {});
  const CW = 104, CH = 150, CX0 = 36, CY = 46;
  CS.enter = function () { this.t = 0; this.open = []; this.sel = null; this.flip = {}; };
  CS.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = C();
    G.art.bg(ctx, 'office', this.t);
    G.rect(0, 0, W, G.H, 'rgba(255,246,224,0.35)');
    header('튜토리얼 · 멤버 섭외', '카드를 눌러 다섯 명을 모두 섭외하세요');
    G.ui.chip(W - 12, 9, '섭외 ' + this.open.length + ' / 5', { align: 'right', bg: c.sun });

    D().members.forEach((id, k) => {
      const x = CX0 + k * (CW + 12), y = CY;
      const opened = this.open.includes(id);
      const hs = G.ui.hotspot(x, y, CW, CH);
      const yy = y - (hs.focused ? 4 : 0);
      // 카드 뒤집기 애니메이션 (가로 폭이 줄었다 늘어남)
      const ft = this.flip[id] === undefined ? 1 : Math.min(1, (this.t - this.flip[id]) / 0.3);
      const sx = Math.abs(Math.cos(ft * Math.PI));
      const showFront = opened && ft >= 0.5;
      ctx.save(); ctx.translate(x + CW / 2, 0); ctx.scale(Math.max(0.05, sx), 1); ctx.translate(-(x + CW / 2), 0);
      G.ui.panel(x, yy, CW, CH, { fill: showFront ? (this.sel === id ? '#fff1c1' : c.paper) : c.purple, border: hs.focused ? c.coral : c.navy });
      if (!showFront) {
        for (let i = 0; i < 6; i++) G.rect(x + 8, yy + 14 + i * 22, CW - 16, 2, 'rgba(255,255,255,0.18)');
        G.art.coin(ctx, x + CW / 2, yy + CH / 2 - 6, 20, Math.sin(this.t * 2 + k) * 0.5, '?');
        G.text('섭외하기', x + CW / 2, yy + CH - 26, { size: 11, align: 'center', color: '#fff', shadow: false, bold: true });
      } else {
        const ch = D().cast[id];
        ctx.save(); ctx.beginPath(); ctx.rect(x + 3, yy + 3, CW - 6, CH - 28); ctx.clip();
        G.rect(x + 3, yy + 3, CW - 6, 40, this.sel === id ? '#ffe79a' : '#f3ecdc');
        G.art.char(ctx, ch, x + CW / 2, yy + CH - 26, 3, { t: this.t, mood: this.sel === id ? 'happy' : 'normal' });
        ctx.restore();
        G.rect(x + 3, yy + CH - 25, CW - 6, 22, c.navy);
        G.text(ch.name, x + CW / 2, yy + CH - 14, { size: 13, align: 'center', base: 'middle', color: c.sun, shadow: false, bold: true });
      }
      ctx.restore();
      if (hs.clicked) {
        if (!opened) { this.open.push(id); this.flip[id] = this.t; G.sfx('coin'); G.ui.burst(x + CW / 2, y + CH / 2, 18); }
        else G.sfx('blip');
        this.sel = id;
      }
    });

    // 프로필
    const py = 208;
    G.ui.panel(36, py, 568, 92);
    if (this.sel) {
      const ch = D().cast[this.sel];
      const face = G.art.face(ch, 'happy');
      if (face) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(face, 44, py + 6, face.width * 2, Math.min(80, face.height * 2)); ctx.restore(); }
      G.ui.chip(136, py + 10, ch.name, { bg: c.coral, fg: '#fff', size: 12 });
      G.wrap('"' + ch.quote + '"', 450, 13).forEach((ln, k) => G.text(ln, 136, py + 36 + k * 18, { size: 13, color: c.navy, shadow: false }));
      G.text(ch.desc, 136, py + 70, { size: 10, color: c.sub, shadow: false });
    } else {
      G.text('카드를 고르면 멤버 프로필이 여기에 나와요.', W / 2, py + 46, { size: 12, align: 'center', base: 'middle', color: c.sub, shadow: false });
    }
    G.ui.drawParticles(dt);
    G.ui.hints([['←→', '카드 선택'], ['Enter', '섭외']], { y: G.H - 18 });
    if (G.ui.button(444, 312, 160, 30, '섭외 완료 ▶', { variant: 'accent', size: 14, outline: true, disabled: this.open.length < 5 })) {
      G.go('story', { script: 'cast_outro', next: ['map'] });
    }
  };

  // ---------------- 편성표 (회차 선택) ----------------
  const M = (G.scenes.map = {});
  M.enter = function () { this.t = 0; };
  M.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = C();
    G.art.bg(ctx, 'map', this.t);
    const s = sv();
    header('홍김동전 · 시즌 1 편성표', 'KBS2');
    if (G.ui.button(W - 92, 5, 80, 24, '타이틀', { variant: 'dark', size: 11, key: 'Escape' })) G.go('title');

    // 왼쪽: 프로그램 현황
    G.ui.panel(16, 48, 200, 290, { header: c.coral, headerH: 22 });
    G.text('프로그램 현황', 28, 53, { size: 12, color: '#fff', shadow: false, bold: true });
    const aired = D().stages.filter((st) => s.epRating[st.id] !== undefined).pop();
    G.text('최근 시청률', 30, 84, { size: 10, color: c.sub, shadow: false, bold: true });
    if (aired) G.outline(s.epRating[aired.id].toFixed(1) + '%', 116, 118, { size: 30, color: c.coral, stroke: c.navy, sw: 6 });
    else G.text('아직 방송 전', 116, 112, { size: 13, align: 'center', color: c.sub, shadow: false, bold: true });
    G.text('원작 회차 시청률 + 플레이 보너스', 30, 146, { size: 9, color: c.sub, shadow: false });
    const maxF = Math.max(60, s.fandomA, s.fandomB);
    G.text('팬덤', 30, 170, { size: 10, color: c.sub, shadow: false, bold: true });
    G.text('동전지갑', 30, 188, { size: 11, color: c.navy, shadow: false, bold: true }); G.text(String(s.fandomA), 202, 188, { size: 11, align: 'right', color: c.navy, shadow: false });
    G.ui.bar(30, 204, 172, 10, s.fandomA / maxF, { fill: c.sun });
    G.text('저금통', 30, 222, { size: 11, color: c.navy, shadow: false, bold: true }); G.text(String(s.fandomB), 202, 222, { size: 11, align: 'right', color: c.navy, shadow: false });
    G.ui.bar(30, 238, 172, 10, s.fandomB / maxF, { fill: c.coral });
    const stars = Object.values(s.stars).reduce((a, b) => a + b, 0);
    G.text('모은 별', 30, 266, { size: 10, color: c.sub, shadow: false, bold: true });
    G.ui.star(42, 292, 10, true);
    G.text('× ' + stars + ' / ' + D().stages.length * 3, 60, 286, { size: 13, color: c.navy, shadow: false, bold: true });
    G.text('시즌 1은 총 ' + D().SEASON1_EPISODES + '회', 30, 316, { size: 9, color: c.sub, shadow: false });

    // 오른쪽: 회차 목록
    const items = [{ id: 'prologue', no: 0, title: '프롤로그', sub: '기획 회의 · 멤버 섭외', kind: 'story' }]
      .concat(D().stages.map((st) => Object.assign({ kind: 'stage' }, st)))
      .concat([Object.assign({ kind: 'special' }, D().special)]);
    let prevCleared = true;
    items.forEach((it, k) => {
      const x = 232, y = 48 + k * 46, w = 392, h = 40;
      const cleared = it.kind === 'story' ? true : !!s.cleared[it.id];
      const unlocked = prevCleared; prevCleared = cleared;
      const hs = G.ui.hotspot(x, y, w, h, { disabled: !unlocked });
      const xx = x + (hs.focused ? 6 : 0);
      G.ui.panel(xx, y, w, h, { fill: !unlocked ? '#d8d1c2' : it.kind === 'special' ? '#e3e9fb' : hs.focused ? '#fff1c1' : c.paper, border: hs.focused ? c.coral : c.navy, shadow: 3 });
      const label = it.kind === 'special' ? '특별' : it.no === 0 ? '프롤로그' : 'EP.' + it.no;
      G.ui.chip(xx + 10, y + 11, label, { bg: it.kind === 'special' ? '#3b4a8a' : it.no === 0 ? c.purple : c.coral, fg: '#fff', size: 10 });
      G.text(it.title, xx + 92, y + 8, { size: 13, color: unlocked ? c.navy : '#8a8296', shadow: false, bold: true });
      G.text(it.sub, xx + 92, y + 25, { size: 10, color: c.sub, shadow: false });
      if (!unlocked) G.text('잠김 · 이전 회차를 먼저', xx + w - 14, y + 20, { size: 10, align: 'right', base: 'middle', color: '#8a8296', shadow: false });
      else if (it.kind === 'stage') {
        const st = s.stars[it.id] || 0;
        for (let i = 0; i < 3; i++) G.ui.star(xx + w - 66 + i * 22, y + 20, 8, i < st);
        if (s.epRating[it.id] !== undefined) G.text(s.epRating[it.id].toFixed(1) + '%', xx + w - 84, y + 20, { size: 10, align: 'right', base: 'middle', color: c.sub, shadow: false, bold: true });
      } else if (it.kind === 'special' && cleared) G.text('감상 완료', xx + w - 14, y + 20, { size: 10, align: 'right', base: 'middle', color: '#3b4a8a', shadow: false, bold: true });
      if (hs.kb) G.text('▶', xx - 12 + Math.sin(this.t * 10) * 2, y + 20, { size: 12, base: 'middle', color: c.coral, shadow: false, bold: true });
      if (hs.clicked) {
        G.sfx('blip');
        if (it.no === 0) G.go('story', { script: 'prologue', next: ['casting'] });
        else if (it.kind === 'stage') G.flow.startStage(it);
        else G.go('story', { script: 'sp1_a', next: ['story', { script: 'sp1_b', next: ['snow'] }] });
      }
    });
    const y = 48 + items.length * 46;
    G.ui.panel(232, y, 392, 40, { fill: c.navy2, border: c.navy, shadow: 3 });
    G.text('COMING SOON', 246, y + 8, { size: 10, color: '#9a90c0', shadow: false, bold: true });
    G.text('보릿고개 → 도라이버', 246, y + 22, { size: 12, color: c.sun, shadow: false, bold: true });
    G.ui.hints([['↑↓', '회차 선택'], ['Enter', '녹화 시작'], ['Esc', '타이틀']], { x: 232, y: G.H - 18 });
  };
})();
