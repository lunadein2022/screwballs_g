// 타이틀 · 설정 · 섭외(튜토리얼) · 편성표(회차 선택) — 가로 640×360
(function () {
  const D = () => G.data;
  const sv = () => G.save.data;
  const U = () => G.ui;
  const C = () => G.ui.C;
  // 테스트 빌드: 모든 회차·시즌 탭을 처음부터 열어 둠 (정식 공개 때 false로)
  G.TEST_UNLOCK_ALL = true;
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
    // 오른쪽 위: 크게 도는 운명의 동전 (빈 자리를 채우고, 동전 게임이라는 걸 보여 줌)
    if (cs > 0) {
      const spin = t * 3, cx = 520, cy = 92 + Math.sin(t * 2.2) * 4;
      ctx.fillStyle = 'rgba(27,22,48,0.18)'; ctx.beginPath(); ctx.ellipse(cx + 6, cy + 8, 40 * cs, 40 * cs, 0, 0, Math.PI * 2); ctx.fill();
      G.art.coin(ctx, cx, cy, 40 * cs, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
      for (let i = 0; i < 3; i++) {
        const ph = (t * 1.1 + i * 0.33) % 1, r = Math.round(Math.sin(ph * Math.PI) * 5);
        const sx = [462, 580, 598][i], sy = [46, 40, 128][i];
        if (r > 0) { G.rect(sx - r, sy, r * 2 + 1, 1, '#fff'); G.rect(sx, sy - r, 1, r * 2 + 1, '#fff'); }
      }
    }
    const wob = Math.sin(t * 2) * 0.02;
    const logo = (str, x, y, d, rot, col, size = 56) => {
      const k = pop(d); if (k <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
      G.outline(str, 0, 0, { size, color: col, stroke: c.navy, sw: Math.round(size / 5.6), depth: Math.round(size / 8), depthColor: c.navy });
      ctx.restore();
    };
    // 게임 이름 「홍김동전 도라와 주우세호」: 세 줄 로고
    logo('홍김동전', 176, 48, 0.2, -0.07 + wob, '#ffffff', 52);
    logo('도라와', 206, 106, 0.3, -0.07 - wob, c.coral, 52);
    logo('주우세호', 188, 164, 0.4, -0.07 + wob, c.sun, 52);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 0.9 + i * 0.27) % 1, r = Math.round(Math.sin(ph * Math.PI) * 6);
      const sx = [30, 330, 46, 334][i], sy = [100, 40, 176, 128][i];
      if (r > 0) { G.rect(sx - r, sy, r * 2 + 1, 1, '#fff'); G.rect(sx, sy - r, 1, r * 2 + 1, '#fff'); }
    }
    const rk = pop(0.5);
    if (rk > 0) {
      ctx.save(); ctx.translate(166, 200); ctx.scale(rk, 1);
      G.rect(-118, 3, 14, 20, c.coralD); G.rect(104, 3, 14, 20, c.coralD);
      G.rect(-108, -2, 216, 22, c.navy); G.rect(-106, 0, 212, 18, '#fff');
      G.text('홍김동전에서 도라이버까지', 0, 9, { size: 12, align: 'center', base: 'middle', color: c.navy, shadow: false, bold: true });
      ctx.restore();
    }

    // 메뉴
    const hasSave = Object.keys(sv().cleared).length > 0 || G.TEST_UNLOCK_ALL;
    if (pop(0.8) > 0.5) {
      let y = 228;
      const start = () => G.go('story', { script: 'prologue', next: ['casting'] });
      if (G.ui.button(76, y, 180, 30, hasSave ? '이어하기' : '시작하기', { variant: 'accent', size: 15, outline: true })) {
        if (hasSave) G.go('map'); else start();
      }
      y += 34;
      if (hasSave) {
        if (G.ui.button(76, y, 180, 22, '처음부터 하기', { variant: 'soft', size: 12 })) { G.save.reset(); start(); }
        y += 26;
      }
      if (G.ui.button(76, y, 180, 22, '설정', { variant: 'soft', size: 12 })) G.go('settings', { back: 'title' });
    }
    // 소리가 아직 안 풀렸으면 안내 (브라우저는 화면을 한 번 눌러야 소리를 허락함)
    if (!G.audioOn() && !G.settings.mute && t > 1) {
      const a = 0.6 + Math.sin(t * 4) * 0.4;
      ctx.globalAlpha = a; G.ui.chip(W / 2 + 110, 12, '♪ 화면을 누르면 소리가 나요', { align: 'center', bg: '#fff', size: 10 }); ctx.globalAlpha = 1;
    }
    G.text('비공식 팬메이드 · 비상업 · v0.3' + (G.TEST_UNLOCK_ALL ? ' · 테스트: 모든 회차 열림' : ''), 12, H - 16, { size: 9, color: 'rgba(255,255,255,0.9)', shadow: false });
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
    G.text('소리', 184, 86, { size: 13, color: c.navy, shadow: false, bold: true });
    if (G.ui.button(340, 80, 116, 26, G.settings.mute ? '꺼짐' : '켜짐', { variant: G.settings.mute ? 'soft' : 'mint', size: 12 })) { G.settings.mute = !G.settings.mute; G.saveSettings(); if (G.bgm) G.bgm.refresh(); }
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
  CS.enter = function () { this.t = 0; this.open = []; this.sel = null; this.flip = {}; this.iv = null; };
  // 섭외 인터뷰 장면: 카드를 뒤집으면 멤버가 무대로 들어와 섭외 대사를 함 (대사: D.interviews, 사용자 제공)
  CS.startInterview = function (id) { this.iv = { id, page: 0, t: 0, pt: 0, enter: 0 }; };
  CS.drawInterview = function (dt) {
    const ctx = G.ctx, W = G.W, H = G.H, c = C(), iv = this.iv, pages = D().interviews[iv.id] || [];
    iv.t += dt; iv.pt += dt;
    const pg = pages[iv.page] || { who: iv.id, text: '' };
    // 배경: 어두운 인터뷰 세트 + 핀 조명
    G.rect(0, 0, W, H, '#1b1630');
    const g = ctx.createRadialGradient(190, 170, 10, 190, 170, 210); g.addColorStop(0, 'rgba(255,236,170,0.35)'); g.addColorStop(1, 'rgba(255,236,170,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) G.rect(0, 40 + i * 34, W, 1, 'rgba(255,255,255,0.04)');
    G.rect(0, 246, W, 2, 'rgba(255,255,255,0.12)');
    G.ui.chip(14, 10, '   섭외 인터뷰', { bg: c.coral, fg: '#fff', size: 10, border: '#fff' });
    if (Math.sin(this.t * 5) > -0.3) G.rect(20, 17, 4, 4, '#fff');
    G.text((iv.page + 1) + ' / ' + pages.length, W - 14, 14, { size: 10, align: 'right', color: '#b8b0d8', shadow: false, bold: true });
    // 멤버: 왼쪽에서 미끄러져 들어옴
    const ch = D().cast[iv.id], k = G.ui.ease(Math.min(1, iv.t / 0.45)), mx = -60 + k * 250, feet = 246;
    const act = pg.act || 'normal';
    const mood = act === 'happy' || act === 'reason' ? 'happy' : act === 'title2' ? 'shock' : 'normal';
    if (act === 'upper') {
      // 상반신만: TV 화면 틀 안에 허리 위만 보임
      const top = feet - G.art.height(ch, 4) - 6, cut = feet - 44;
      ctx.save(); ctx.beginPath(); ctx.rect(mx - 70, top, 140, cut - top); ctx.clip();
      G.art.char(ctx, ch, mx, feet, 4, { t: this.t, mood });
      ctx.restore();
      G.rect(mx - 74, cut, 148, 4, '#1b1630'); G.ui.shape(mx - 74, top - 4, 148, 6, '#2c2550', 2);
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.strokeRect(mx - 74, top - 4, 148, cut - top + 8);
      G.ui.chip(mx, cut + 10, 'ON AIR · 상반신만', { align: 'center', bg: c.coral, fg: '#fff', size: 9 });
    } else {
      const o = { t: this.t, mood };
      if (act === 'walk') Object.assign(o, { run: this.t });
      if (act === 'legs') { const d = Math.min(1, iv.pt / 0.5); o.lift = Math.round((1 - G.ui.ease(d)) * 12); }
      if (act === 'bow') o.lift = Math.round(Math.max(0, Math.sin(this.t * 4)) * -6);
      G.art.char(ctx, ch, mx + (act === 'walk' ? Math.sin(this.t * 3) * 30 : 0), feet, 4, o);
      if (act === 'legs' && iv.pt < 1.2) for (let i = 0; i < 4; i++) { const a = this.t * 6 + i * 1.6; G.rect(mx + Math.cos(a) * 26, feet - 20 + Math.sin(a) * 10, 3, 3, c.sun); }
    }
    // PD가 말할 때는 오른쪽에 PD
    if (pg.who === 'me') G.art.char(ctx, D().cast.me, 520, feet, 3, { t: this.t, pose: 'point' });
    // 연출 소품: 성의 없는 PPT · 프로그램 제목
    if (act === 'ppt') {
      const px = 400, py = 70, sh = Math.min(1, iv.pt / 0.3);
      ctx.save(); ctx.translate(px + 90, py + 60); ctx.rotate(-0.06); ctx.scale(sh, sh); ctx.translate(-90, -60);
      G.rect(4, 4, 180, 120, 'rgba(0,0,0,0.4)'); G.rect(0, 0, 180, 120, '#ffffff'); G.rect(0, 0, 180, 3, '#3b6fd8');
      G.text('홍김동전 기획안', 10, 12, { size: 13, color: '#111', shadow: false });
      G.text('- 동전을 던진다', 12, 40, { size: 10, color: '#333', shadow: false });
      G.text('- 운에 맡긴다', 12, 56, { size: 10, color: '#333', shadow: false });
      G.text('- 끝', 12, 72, { size: 10, color: '#333', shadow: false });
      G.text('1 / 1', 160, 104, { size: 8, align: 'right', color: '#999', shadow: false });
      ctx.restore();
    }
    if (act === 'title' || act === 'title2') {
      const sh = G.ui.ease(Math.min(1, iv.pt / 0.4));
      ctx.save(); ctx.translate(470, 110); ctx.scale(sh, sh); ctx.rotate(-0.05);
      G.outline('홍김동전', 0, 0, { size: 34, color: '#fff', stroke: c.navy, sw: 7, depth: 4 });
      ctx.restore();
      if (act === 'title2') G.ui.caption('…조?', 560, 64, iv.pt - 0.3, { size: 18, color: c.coral, rot: 0.1 });
    }
    // 자막 상자 (타자 치듯)
    const box = { x: 16, y: 262, w: W - 32, h: 84 };
    G.ui.panel(box.x, box.y, box.w, box.h, { shadow: 4 });
    const who = pg.who === 'me' ? 'PD' : pg.who === 'caption' ? '자막' : D().cast[pg.who] ? D().cast[pg.who].name : '';
    if (act === 'reason' && iv.page === 0) G.ui.chip(box.x + box.w - 10, box.y - 10, '홍김동전 참여 이유', { align: 'right', bg: c.sun, size: 10 });
    if (who) G.ui.chip(box.x + 10, box.y - 10, who, { bg: pg.who === 'me' ? c.navy2 : pg.who === 'caption' ? c.purple : c.coral, fg: '#fff', size: 11 });
    const full = pg.text, n = Math.min(full.length, Math.floor(iv.pt * 32)), shown = full.slice(0, n);
    G.wrap(shown, box.w - 28, 13).slice(0, 3).forEach((ln, i) => G.text(ln, box.x + 14, box.y + 16 + i * 20, { size: 13, color: pg.who === 'caption' ? c.sub : c.navy, shadow: false, bold: pg.who !== 'caption' }));
    if (n >= full.length && Math.sin(this.t * 6) > 0) G.text('▼', box.x + box.w - 18, box.y + box.h - 18, { size: 11, color: c.coral, shadow: false, bold: true });
    if (G.ui.button(W - 92, 6, 80, 22, '건너뛰기', { variant: 'dark', size: 10, key: 'Escape', noEnter: true })) { this.iv = null; return; }
    if (G.input.tap || G.pressed('Enter', 'Space')) {
      G.input.tap = null;
      if (n < full.length) iv.pt = 999; // 다 보여 주기
      else if (iv.page + 1 < pages.length) { iv.page++; iv.pt = 0; G.sfx('blip'); }
      else { this.iv = null; G.sfx('coin'); }
    }
    if (n < full.length && Math.floor(iv.pt * 32) % 3 === 0) G.sfx('type');
  };
  CS.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = C();
    if (this.iv) { this.drawInterview(dt); G.ui.drawParticles(dt); return; }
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
        if (!opened) { this.open.push(id); this.flip[id] = this.t; G.sfx('coin'); G.ui.burst(x + CW / 2, y + CH / 2, 18); this.pendingIv = { id, at: this.t + 0.45 }; }
        else { G.sfx('blip'); this.startInterview(id); } // 열린 카드를 다시 누르면 인터뷰 다시 보기
        this.sel = id;
      }
    });

    // 카드가 다 뒤집히면 섭외 인터뷰 시작
    if (this.pendingIv && this.t >= this.pendingIv.at) { this.startInterview(this.pendingIv.id); this.pendingIv = null; }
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
  // 탭: 홍김동전 / 도라이버 시즌1~6. 회차는 처음부터 차례대로 열림.
  const M = (G.scenes.map = {});
  const ROWS = 5, RX = 232, RW = 392, RY = 76, RH = 40, RS = 44;
  function allItems() {
    const list = [{ tab: 0, id: 'prologue', no: 0, title: '프롤로그', sub: '기획 회의 · 멤버 섭외', kind: 'story' }]
      .concat(D().stages.map((st) => Object.assign({ tab: 0, kind: 'stage' }, st)))
      .concat([Object.assign({ tab: 0, kind: 'special' }, D().special)])
      .concat(D().doraStages.map((st) => Object.assign({ tab: st.season, kind: 'stage' }, st)));
    const sd = sv();
    let prev = true;
    list.forEach((it) => {
      it.cleared = it.kind === 'story' ? true : !!sd.cleared[it.id];
      it.unlocked = prev || G.TEST_UNLOCK_ALL; prev = it.cleared;
      it.ref = it.kind === 'stage' ? (it.show === 'dora' ? D().doraStages.find((x) => x.id === it.id) : D().stages.find((x) => x.id === it.id)) : null;
    });
    const last = list[list.length - 1];
    list.push({ tab: 6, kind: 'ending', id: 'ending', title: '엔딩', sub: '졸업, 그리고…', unlocked: last.cleared || G.TEST_UNLOCK_ALL, cleared: false });
    return list;
  }
  M.enter = function () {
    this.t = 0;
    const items = allItems();
    // 처음 고를 회차: 아직 안 깬 첫 회차 (모두 열린 테스트 빌드에서도 진행 위치에 맞춤)
    const cur = items.find((it) => it.kind !== 'story' && it.kind !== 'ending' && !it.cleared) || items.filter((it) => it.unlocked && it.kind !== 'ending').pop();
    this.tab = cur.tab; this.selId = cur.id; this.scroll = 0;
  };
  M.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = C(), s = sv();
    G.art.bg(ctx, 'map', this.t);
    const items = allItems();
    const tabUnlocked = (n) => items.some((it) => it.tab === n && it.unlocked);
    header(this.tab === 0 ? '홍김동전 · 시즌 1 편성표' : '도라이버 · ' + D().doraSeasonLabel(this.tab), this.tab === 0 ? 'KBS2' : '공개 회차');
    const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyS', 'KeyA', 'KeyD'];
    if (G.ui.button(W - 92, 5, 80, 24, '타이틀', { variant: 'dark', size: 11, key: 'Escape', noEnter: true, ownsKey: ARROWS })) return G.go('title');

    // 탭
    const tabs = ['홍김동전', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
    let tx = RX;
    tabs.forEach((label, n) => {
      const w = n === 0 ? 76 : 48, on = n === this.tab, ok = tabUnlocked(n);
      G.ui.shape(tx, 44 + (on ? 0 : 3), w, on ? 26 : 23, c.navy, 2);
      G.ui.shape(tx + 2, 46 + (on ? 0 : 3), w - 4, on ? 22 : 19, on ? (n === 0 ? c.coral : c.mint) : ok ? c.paper : '#d8d1c2', 2);
      G.text(label, tx + w / 2, 57 + (on ? 0 : 2), { size: 11, align: 'center', base: 'middle', color: on && n === 0 ? '#fff' : ok ? c.navy : '#8a8296', shadow: false, bold: true });
      if (ok && G.hit(G.input.tap, tx, 44, w, 26)) { this.tab = n; this.selId = null; this.scroll = 0; G.sfx('blip'); }
      tx += w + 4;
    });
    const switchTab = (d) => {
      let n = this.tab + d;
      if (n < 0 || n > 6 || !tabUnlocked(n)) return;
      this.tab = n; this.selId = null; this.scroll = 0; G.sfx('blip');
    };
    if (G.pressed('ArrowLeft', 'KeyA', 'KeyQ')) switchTab(-1);
    if (G.pressed('ArrowRight', 'KeyD', 'KeyE')) switchTab(1);

    const list = items.filter((it) => it.tab === this.tab);
    let sel = list.findIndex((it) => it.id === this.selId);
    if (sel < 0) { sel = Math.max(0, list.filter((it) => it.unlocked).length - 1); this.selId = list[sel].id; }
    const move = (d) => { const n = G.clamp(sel + d, 0, list.length - 1); if (n !== sel) { sel = n; this.selId = list[n].id; G.sfx('blip'); } };
    if (G.pressed('ArrowUp', 'KeyW')) move(-1);
    if (G.pressed('ArrowDown', 'KeyS')) move(1);
    if (G.pressed('PageUp')) move(-ROWS);
    if (G.pressed('PageDown')) move(ROWS);
    this.scroll += G.input.wheel;
    if (this.follow !== this.selId) {
      // 선택이 바뀌었을 때만 선택한 줄이 보이도록 스크롤
      this.follow = this.selId;
      if (sel < this.scroll) this.scroll = sel;
      if (sel >= this.scroll + ROWS) this.scroll = sel - ROWS + 1;
    }
    this.scroll = G.clamp(this.scroll, 0, Math.max(0, list.length - ROWS));

    const play = (it) => {
      if (!it.unlocked) { G.sfx('bad'); return; }
      G.sfx('blip');
      if (it.kind === 'story') G.go('story', { script: 'prologue', next: ['casting'] });
      else if (it.kind === 'stage') G.flow.startStage(it.ref);
      else if (it.kind === 'special') G.go('story', { script: 'sp1_a', next: ['story', { script: 'sp1_b', next: ['snow'] }] });
      else G.go('story', { script: 'dora_end', next: ['map'] });
    };

    // 왼쪽: 현황
    G.ui.panel(16, 48, 200, 290, { header: this.tab === 0 ? c.coral : c.mint, headerH: 22 });
    G.text(this.tab === 0 ? '프로그램 현황' : '도라이버 현황', 28, 53, { size: 12, color: this.tab === 0 ? '#fff' : c.navy, shadow: false, bold: true });
    if (this.tab === 0) {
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
    } else {
      const eps = list.filter((it) => it.kind === 'stage');
      const done = eps.filter((it) => it.cleared).length;
      G.text('이번 시즌', 30, 84, { size: 10, color: c.sub, shadow: false, bold: true });
      G.outline(done + ' / ' + eps.length + '화', 116, 116, { size: 26, color: c.mint, stroke: c.navy, sw: 6 });
      const nm = D().dora.seasons[this.tab - 1].name;
      G.text(nm ? '「' + nm + '」' : '시즌 부제 자료 없음', 116, 142, { size: 10, align: 'center', color: c.sub, shadow: false, bold: true });
      G.text('팬덤', 30, 170, { size: 10, color: c.sub, shadow: false, bold: true });
      G.text('공구박스', 30, 188, { size: 11, color: c.navy, shadow: false, bold: true }); G.text(String(s.fandomC || 0), 202, 188, { size: 11, align: 'right', color: c.navy, shadow: false });
      G.ui.bar(30, 204, 172, 10, (s.fandomC || 0) / Math.max(200, s.fandomC || 0), { fill: c.mint });
      G.text('회차 정보: 공개일 · 분량', 30, 226, { size: 9, color: c.sub, shadow: false });
      G.text('(사용자 제공 회차표)', 30, 240, { size: 9, color: c.sub, shadow: false });
    }
    const tabStages = list.filter((it) => it.kind === 'stage');
    const stars = tabStages.reduce((a, it) => a + (s.stars[it.id] || 0), 0);
    G.text('모은 별', 30, 266, { size: 10, color: c.sub, shadow: false, bold: true });
    G.ui.star(42, 292, 10, true);
    G.text('× ' + stars + ' / ' + tabStages.length * 3, 60, 286, { size: 13, color: c.navy, shadow: false, bold: true });
    G.text(this.tab === 0 ? '시즌 1은 총 ' + D().SEASON1_EPISODES + '회' : '도라이버는 시즌 6까지', 30, 316, { size: 9, color: c.sub, shadow: false });

    // 오른쪽: 회차 목록 (5줄씩 스크롤)
    list.slice(this.scroll, this.scroll + ROWS).forEach((it, r) => {
      const k = this.scroll + r, y = RY + r * RS, focused = k === sel;
      const hover = G.hit(G.input.pos, RX, y, RW, RH);
      const xx = RX + (focused ? 6 : 0);
      const dora = it.tab > 0;
      G.ui.panel(xx, y, RW, RH, { fill: !it.unlocked ? '#d8d1c2' : it.kind === 'special' || it.kind === 'ending' ? '#e3e9fb' : focused ? '#fff1c1' : c.paper, border: focused || hover ? c.coral : c.navy, shadow: 3 });
      const label = it.kind === 'special' ? '특별' : it.kind === 'ending' ? '엔딩' : it.label ? it.label : it.no === 0 ? '프롤로그' : dora ? it.no + '화' : 'EP.' + it.no;
      G.ui.chip(xx + 10, y + 11, label, { bg: it.kind === 'special' || it.kind === 'ending' ? '#3b4a8a' : it.no === 0 ? c.purple : dora ? c.mint : c.coral, fg: dora && it.kind === 'stage' ? c.navy : '#fff', size: 10 });
      G.text(it.title, xx + 72, y + 8, { size: 12, color: it.unlocked ? c.navy : '#8a8296', shadow: false, bold: true });
      const sub = dora && it.kind === 'stage' ? (it.date ? it.date.replace(/-/g, '.') : '공개일 자료 없음') + ' · ' + it.min + '분 · ' + it.sub : it.sub;
      G.text(sub, xx + 72, y + 25, { size: 9, color: c.sub, shadow: false });
      if (!it.unlocked) G.text('잠김', xx + RW - 14, y + 20, { size: 10, align: 'right', base: 'middle', color: '#8a8296', shadow: false });
      else if (it.kind === 'stage') {
        const st = s.stars[it.id] || 0;
        for (let i = 0; i < 3; i++) G.ui.star(xx + RW - 66 + i * 22, y + 20, 8, i < st);
        if (s.epRating[it.id] !== undefined) G.text(s.epRating[it.id].toFixed(1) + '%', xx + RW - 84, y + 20, { size: 10, align: 'right', base: 'middle', color: c.sub, shadow: false, bold: true });
      } else if (it.kind === 'special' && it.cleared) G.text('감상 완료', xx + RW - 14, y + 20, { size: 10, align: 'right', base: 'middle', color: '#3b4a8a', shadow: false, bold: true });
      if (focused) G.text('▶', xx - 12 + Math.sin(this.t * 10) * 2, y + 20, { size: 12, base: 'middle', color: c.coral, shadow: false, bold: true });
      if (G.hit(G.input.tap, RX, y, RW, RH)) { sel = k; this.selId = it.id; play(it); }
    });
    if (G.pressed('Enter', 'Space')) play(list[sel]);
    // 스크롤 표시
    if (list.length > ROWS) {
      const sbx = RX + RW + 4, sby = RY, sbh = ROWS * RS - 4;
      G.rect(sbx, sby, 4, sbh, 'rgba(27,22,48,0.15)');
      G.rect(sbx, sby + Math.round(sbh * this.scroll / list.length), 4, Math.max(8, Math.round(sbh * ROWS / list.length)), c.navy);
      if (this.scroll > 0 && G.ui.button(RX + RW - 60, RY + ROWS * RS - 2, 28, 16, '▲', { variant: 'soft', size: 9, noEnter: true, ownsKey: ARROWS })) this.scroll--;
      if (this.scroll < list.length - ROWS && G.ui.button(RX + RW - 28, RY + ROWS * RS - 2, 28, 16, '▼', { variant: 'soft', size: 9, noEnter: true, ownsKey: ARROWS })) this.scroll++;
    }
    if (this.tab === 0 && !tabUnlocked(1)) G.text('특별 챕터를 보면 「도라이버」가 열려요', RX, RY + ROWS * RS + 2, { size: 10, color: c.sub, shadow: false, bold: true });
    G.ui.hints([['↑↓', '회차'], ['←→', '시즌'], ['Enter', '녹화 시작'], ['Esc', '타이틀']], { x: RX, y: G.H - 18 });
  };
})();
