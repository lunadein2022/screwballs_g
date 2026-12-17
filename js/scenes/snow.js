// 특별 챕터 「눈 오던 밤」: 실패 없는 감정 장면 (가로 640×360, 옆으로 긴 팬 줄을 카메라가 따라감)
// 펜스 너머에서 기다린 팬 8명(사용자 제공 그림)에게 김숙이 한 명씩 인사합니다.
// 인사하기 전 팬은 어둠 속에 있고, 인사하면 불이 켜지듯 밝아집니다.
(function () {
  const D = () => G.data;
  const S = (G.scenes.snow = {});
  const WORLD = 1380, FENCE = 268, WALK = 342, GAP = 150;

  S.enter = function () {
    this.t = 0; this.state = 'intro'; this.introI = 0; this.introT = 0;
    this.x = 60; this.target = 60; this.walking = false; this.walkT = 0; this.flip = false; this.waveT = 0; this.cam = 0;
    this.fans = [];
    for (let i = 0; i < 8; i++) {
      this.fans.push({ i, x: 170 + i * GAP, greeted: false, glow: 0, line: D().fanLines[i], lineT: 0, hearts: [] });
    }
    this.flakes = [];
    for (let i = 0; i < 180; i++) this.flakes.push({ x: Math.random() * G.W, y: Math.random() * G.H, v: G.rand(14, 34), s: Math.random() < 0.2 ? 2 : 1, w: Math.random() * 6 });
    this.ground = 0;
    this.lines = D().scripts.sp1_snow_intro;
    this.endT = 0;
  };

  S.greet = function (f) {
    f.greeted = true; f.lineT = 2.6; this.waveT = 1.2;
    for (let k = 0; k < 5; k++) f.hearts.push({ x: f.x + G.rand(-20, 20), y: FENCE - 110, v: G.rand(16, 30), life: 1.6 });
    G.ui.burst(f.x - Math.round(this.cam), FENCE - 60, 14, [G.ui.C.sun, '#fff', '#ff9ec7']);
    G.sfx('heart');
  };

  S.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    G.art.bg(ctx, 'night', this.t);
    this.cam += (G.clamp(this.x - W / 2, 0, WORLD - W) - this.cam) * Math.min(1, dt * 5);
    const cam = Math.round(this.cam);
    const greeted = this.fans.filter((f) => f.greeted).length;

    // 팬(흉상) — 펜스 뒤
    for (const f of this.fans) {
      const sx = f.x - cam;
      if (sx < -80 || sx > W + 80) continue;
      const img = G.art.images['fan' + f.i];
      if (f.greeted) f.glow = Math.min(1, f.glow + dt * 2.5);
      if (f.glow > 0) {
        const g = ctx.createRadialGradient(sx, FENCE - 50, 4, sx, FENCE - 50, 70);
        g.addColorStop(0, `rgba(255,214,120,${0.45 * f.glow})`); g.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = g; ctx.fillRect(sx - 70, FENCE - 120, 140, 140);
      }
      if (img) {
        const w = img.width * 2, h = img.height * 2;
        const bob = f.greeted ? Math.round(Math.abs(Math.sin(this.t * 4 + f.i)) * -3) : Math.round(Math.sin(this.t * 1.5 + f.i) * 1);
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.filter = `brightness(${0.45 + 0.55 * f.glow}) saturate(${0.5 + 0.5 * f.glow})`;
        ctx.drawImage(img, Math.round(sx - w / 2), FENCE + 14 - h + bob, w, h);
        ctx.restore();
      }
      for (const h of f.hearts) { h.y -= h.v * dt; h.life -= dt; if (h.life > 0) G.art.heart(Math.round(h.x - cam), Math.round(h.y), c.coral); }
      f.hearts = f.hearts.filter((h) => h.life > 0);
    }
    // 펜스
    G.rect(0, FENCE, W, 4, c.navy); G.rect(0, FENCE + 4, W, 3, '#8a90b8');
    for (let wx = -((cam) % 40); wx < W; wx += 40) { G.rect(wx, FENCE - 8, 5, 30, c.navy); G.rect(wx + 1, FENCE - 7, 3, 28, '#b9bfe0'); }
    G.rect(0, FENCE + 18, W, 3, c.navy);
    // 쌓이는 눈
    this.ground = Math.min(14, this.ground + dt * 0.25);
    G.rect(0, WALK + 4 - this.ground, W, G.H, '#eef3fb');
    for (let x = 0; x < W; x += 8) G.rect(x, WALK + 3 - this.ground + ((x / 8) % 2), 8, 2, '#ffffff');

    // 팬 말풍선 (펜스 위)
    for (const f of this.fans) {
      const sx = f.x - cam;
      if (f.lineT > 0) { f.lineT -= dt; G.ui.bubble(f.line, sx, FENCE - 120, { size: 11 }); }
      else if (!f.greeted && sx > -40 && sx < W + 40) G.text('…', sx, FENCE - 128, { size: 12, align: 'center', color: '#cfe0ff', shadow: false });
    }

    G.art.char(ctx, D().cast.maru, this.x - cam, WALK, 3, { t: this.t, flip: this.flip, walk: this.walking ? this.walkT : undefined, wave: this.waveT > 0, mood: this.state === 'end' || this.waveT > 0 ? 'happy' : 'normal' });

    for (const s of this.flakes) {
      s.y += s.v * dt; s.x += Math.sin(this.t + s.w) * 6 * dt;
      if (s.y > G.H) { s.y = -4; s.x = Math.random() * W; }
      G.rect(s.x, s.y, s.s, s.s, '#ffffff');
    }
    G.ui.drawParticles(dt);

    if (this.state === 'intro') {
      G.rect(0, 0, W, G.H, 'rgba(5,8,25,0.55)');
      const L = this.lines[this.introI];
      this.introT += dt;
      G.ui.panel(16, 270, W - 32, 78, { fill: '#efe9ff' });
      const name = L.who ? D().cast[L.who].name : '내레이션';
      G.ui.chip(30, 259, name, { bg: L.who ? c.sun : c.purple, fg: L.who ? c.navy : '#fff', size: 11 });
      G.wrap(L.text, W - 80, 14).forEach((ln, k) => G.text(ln, 34, 286 + k * 20, { size: 14, color: c.navy, shadow: false }));
      if (Math.sin(this.t * 6) > 0) G.text('▼', W - 40, 328, { size: 10, color: c.coral, shadow: false });
      if (this.introT > 0.2 && (G.input.tap || G.pressed('Enter', 'Space', 'KeyZ'))) {
        G.input.tap = null; this.introI++; this.introT = 0;
        if (this.introI >= this.lines.length) this.state = 'play';
      }
      return;
    }

    // 상단 안내
    G.rect(0, 0, W, 30, 'rgba(5,8,25,0.7)'); G.rect(0, 30, W, 2, c.sun);
    G.ui.chip(8, 7, '특별편', { bg: c.coral, fg: '#fff', size: 10 });
    G.text('눈 오던 밤 — 기다려 준 팬들에게 인사하기', 62, 9, { size: 12, color: '#fff', shadow: false, bold: true });
    for (let i = 0; i < this.fans.length; i++) G.art.heart(W - 16 - (this.fans.length - 1 - i) * 14, 10, this.fans[i].greeted ? c.coral : '#4a4870');

    if (this.state === 'play') {
      let moving = false;
      if (G.input.keys.has('ArrowLeft') || G.input.keys.has('KeyA')) { this.target = this.x - 6; moving = true; }
      if (G.input.keys.has('ArrowRight') || G.input.keys.has('KeyD')) { this.target = this.x + 6; moving = true; }
      const near = this.fans.find((f) => !f.greeted && Math.abs(f.x - this.x) < 46);
      const tp = G.input.tap;
      if (tp && tp.y > 32) {
        const wx = tp.x + cam;
        const tapped = this.fans.find((f) => !f.greeted && Math.abs(f.x - wx) < 50 && tp.y < FENCE + 20);
        if (tapped && Math.abs(tapped.x - this.x) < 46) this.greet(tapped);
        else if (tapped) this.target = tapped.x - 10;
        else this.target = G.clamp(wx, 30, WORLD - 30);
      }
      if (near && G.pressed('Space', 'Enter', 'KeyZ')) this.greet(near);
      const dx = this.target - this.x;
      this.walking = Math.abs(dx) > 1;
      if (this.walking) { this.x += Math.sign(dx) * Math.min(Math.abs(dx), 110 * dt); this.flip = dx < 0; this.walkT += dt; }
      else if (!moving) this.target = this.x;
      this.x = G.clamp(this.x, 30, WORLD - 30);
      if (this.waveT > 0) this.waveT -= dt;
      if (near) G.ui.bubble('Enter · 클릭: 인사하기', this.x - cam, WALK - 108, { size: 11, fill: '#fff1c1' });
      G.ui.hints([['←/→', '걷기'], ['Enter', '인사'], ['', greeted + ' / ' + this.fans.length + '명']], { color: c.navy });
      if (greeted === this.fans.length) { this.state = 'end'; this.endT = 0; }
    } else {
      this.endT += dt; this.walking = false;
      if (this.endT > 1.2) G.ui.bubble('…고마워요. 진짜로.', this.x - cam, WALK - 108, { size: 12 });
      if (this.endT > 3.4 && this.endT < 900) {
        G.save.data.cleared.sp1 = true; G.save.write();
        G.go('story', { script: 'sp1_c', next: ['map'] });
        this.endT = 999;
      }
    }
  };
})();
