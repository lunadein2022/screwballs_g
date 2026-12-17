// 특별 챕터 「눈 오던 밤」: 실패 없는 감정 장면 (세로 화면, 가로로 긴 팬 줄을 카메라가 따라감)
// 김숙을 움직여 기다린 팬들에게 한 명씩 인사합니다.
(function () {
  const D = () => G.data;
  const S = (G.scenes.snow = {});
  const COATS = ['#c0335a', '#3b4a8a', '#5aa469', '#7a6ad8', '#e0a526', '#555', '#a0524b', '#2c6f8a'];
  const HAIRS = ['#2b1d14', '#151515', '#8a3b22', '#3b2a4a', '#5a4030'];
  const WORLD = 560, FAN_Y = 392, MARU_Y = 420;

  S.enter = function () {
    this.t = 0; this.state = 'intro'; this.introI = 0;
    this.x = 40; this.target = 40; this.flip = false; this.waveT = 0; this.cam = 0;
    this.fans = [];
    for (let i = 0; i < 8; i++) {
      this.fans.push({
        x: 100 + i * 58 + G.randi(-4, 4),
        ch: { id: 'fan' + i, hair: G.pick(HAIRS), hairStyle: G.pick(['short', 'bob', 'long', 'ponytail']), top: COATS[i], bottom: '#2b2433', scarf: G.pick(['#ff5f7e', '#ffd95a', '#9fd0ef', '#fff']), tall: G.randi(-1, 3), phase: i },
        greeted: false, line: D().fanLines[i], lineT: 0, hearts: [],
      });
    }
    this.flakes = [];
    for (let i = 0; i < 150; i++) this.flakes.push({ x: Math.random() * G.W, y: Math.random() * G.H, v: G.rand(12, 30), s: Math.random() < 0.2 ? 2 : 1, w: Math.random() * 6 });
    this.ground = 0;
    this.lines = D().scripts.sp1_snow_intro.map((l) => (l.who ? D().cast[l.who].name + ': ' : '') + l.text);
    this.endT = 0;
  };

  S.greet = function (f) {
    f.greeted = true; f.lineT = 2.4; this.waveT = 1.2;
    for (let k = 0; k < 4; k++) f.hearts.push({ x: f.x + G.rand(-8, 8), y: FAN_Y - 80, v: G.rand(14, 26), life: 1.4 });
    G.sfx('heart');
  };

  S.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'night', this.t);
    // 쌓이는 눈
    this.ground = Math.min(16, this.ground + dt * 0.25);
    G.rect(0, FAN_Y - 4 - this.ground, W, G.H, '#eef3fb');
    for (let x = 0; x < W; x += 8) G.rect(x, FAN_Y - 5 - this.ground + ((x / 8) % 2), 8, 2, '#ffffff');

    // 카메라가 김숙을 따라감
    this.cam += (G.clamp(this.x - W / 2, 0, WORLD - W) - this.cam) * Math.min(1, dt * 5);
    const cam = Math.round(this.cam);
    const greeted = this.fans.filter((f) => f.greeted).length;
    for (const f of this.fans) {
      const sx = f.x - cam;
      if (sx < -40 || sx > W + 40) { f.hearts = []; continue; }
      G.art.char(ctx, f.ch, sx, FAN_Y, 3, { t: this.t, mood: f.greeted ? 'happy' : 'normal', wave: f.greeted && f.lineT > 0 });
      for (const h of f.hearts) { h.y -= h.v * dt; h.life -= dt; if (h.life > 0) G.art.heart(Math.round(h.x - cam), Math.round(h.y), '#ff5f7e'); }
      f.hearts = f.hearts.filter((h) => h.life > 0);
      if (f.lineT > 0) { f.lineT -= dt; G.bubble(f.line, sx, FAN_Y - 92, { size: 11 }); }
      else if (!f.greeted) G.text('…', sx, FAN_Y - 100, { size: 12, align: 'center', color: '#cfe0ff' });
    }

    const ch = Object.assign({}, D().cast.maru, { scarf: '#ffd95a', coat: '#2b2433' });
    G.art.char(ctx, ch, this.x - cam, MARU_Y, 3, { t: this.t, flip: this.flip, wave: this.waveT > 0, mood: this.state === 'end' ? 'happy' : this.waveT > 0 ? 'happy' : 'normal' });

    for (const s of this.flakes) {
      s.y += s.v * dt; s.x += Math.sin(this.t + s.w) * 6 * dt;
      if (s.y > G.H) { s.y = -4; s.x = Math.random() * W; }
      G.rect(s.x, s.y, s.s, s.s, '#ffffff');
    }

    if (this.state === 'intro') {
      G.rect(0, 0, W, G.H, 'rgba(5,8,25,0.5)');
      G.panel(12, 170, W - 24, 110, { fill: '#efe6ff' });
      G.wrap(this.lines[this.introI], W - 52, 13).forEach((ln, k) => G.text(ln, 26, 186 + k * 19, { size: 13, color: '#1b1630', shadow: false }));
      if (Math.sin(this.t * 6) > 0) G.text('▼', W - 34, 258, { size: 10, color: '#1b1630', shadow: false });
      if (G.confirm()) { this.introI++; if (this.introI >= this.lines.length) this.state = 'play'; }
      return;
    }

    G.rect(0, 0, W, 44, 'rgba(5,8,25,0.65)');
    G.text('눈 오던 밤', 10, 6, { size: 13, color: '#ffd95a', bold: true });
    G.text('기다려 준 팬들에게 인사하기  ' + greeted + ' / ' + this.fans.length, 10, 25, { size: 11, color: '#e8e0ff' });

    if (this.state === 'play') {
      if (G.input.keys.has('ArrowLeft') || G.input.keys.has('KeyA')) this.target = this.x - 4;
      if (G.input.keys.has('ArrowRight') || G.input.keys.has('KeyD')) this.target = this.x + 4;
      const near = this.fans.find((f) => !f.greeted && Math.abs(f.x - this.x) < 22);
      const tp = G.input.tap;
      if (tp && tp.y > 44) {
        const wx = tp.x + cam;
        const tapped = this.fans.find((f) => !f.greeted && Math.abs(f.x - wx) < 18 && tp.y > FAN_Y - 110 && tp.y < FAN_Y + 10);
        if (tapped && Math.abs(tapped.x - this.x) < 22) this.greet(tapped);
        else if (near && Math.abs(near.x - wx) < 30) this.greet(near);
        else this.target = G.clamp(wx, 20, WORLD - 20);
      }
      if (near && G.pressed('Space', 'Enter', 'KeyZ')) this.greet(near);
      const dx = this.target - this.x;
      if (Math.abs(dx) > 1) { this.x += Math.sign(dx) * Math.min(Math.abs(dx), 75 * dt); this.flip = dx < 0; }
      this.x = G.clamp(this.x, 20, WORLD - 20);
      if (this.waveT > 0) this.waveT -= dt;
      if (near) G.bubble('탭해서 인사하기', this.x - cam, MARU_Y - 96, { size: 11, fill: '#fff1c1' });
      else G.text('화면을 탭하면 그쪽으로 걸어가요', W / 2, G.H - 24, { size: 11, align: 'center', color: '#5a6a90', shadow: false });
      if (greeted === this.fans.length) { this.state = 'end'; this.endT = 0; }
    } else {
      this.endT += dt;
      if (this.endT > 1.2) G.bubble('…고마워요. 진짜로.', this.x - cam, MARU_Y - 96, { size: 12 });
      if (this.endT > 3.2 && this.endT < 900) {
        G.save.data.cleared.sp1 = true; G.save.write();
        G.go('story', { script: 'sp1_c', next: ['map'] });
        this.endT = 999;
      }
    }
  };
})();
