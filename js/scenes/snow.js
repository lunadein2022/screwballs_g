// 특별 챕터 「눈 오던 밤」: 실패 없는 감정 장면. 마루를 움직여 기다린 팬들에게 한 명씩 인사합니다.
(function () {
  const D = () => G.data;
  const S = (G.scenes.snow = {});
  const COATS = ['#c0335a', '#3b4a8a', '#5aa469', '#7a6ad8', '#e0a526', '#555', '#a0524b', '#2c6f8a'];
  const HAIRS = ['#2b1d14', '#151515', '#8a3b22', '#3b2a4a', '#5a4030'];

  S.enter = function () {
    this.t = 0; this.state = 'intro'; this.introI = 0;
    this.x = 30; this.target = 30; this.flip = false; this.waveT = 0;
    this.fans = [];
    for (let i = 0; i < 8; i++) {
      this.fans.push({
        x: 90 + i * 46 + G.randi(-4, 4),
        ch: { id: 'fan' + i, hair: G.pick(HAIRS), hairStyle: G.pick(['short', 'bob', 'long', 'ponytail']), top: COATS[i], bottom: '#2b2433', scarf: G.pick(['#ff5f7e', '#ffd95a', '#9fd0ef', '#fff']), phase: i },
        greeted: false, line: D().fanLines[i], lineT: 0, hearts: [],
      });
    }
    this.flakes = [];
    for (let i = 0; i < 140; i++) this.flakes.push({ x: Math.random() * 480, y: Math.random() * 270, v: G.rand(12, 30), s: Math.random() < 0.2 ? 2 : 1, w: Math.random() * 6 });
    this.ground = 0;
    this.lines = D().scripts.sp1_snow_intro.slice(1).map((l) => l.text);
    this.lines.unshift(D().scripts.sp1_snow_intro[0].text);
    this.endT = 0;
  };

  S.greet = function (f) {
    f.greeted = true; f.lineT = 2.4; this.waveT = 1.2;
    for (let k = 0; k < 4; k++) f.hearts.push({ x: f.x + G.rand(-8, 8), y: 170, v: G.rand(14, 26), life: 1.4 });
    G.sfx('heart');
  };

  S.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx;
    G.art.bg(ctx, 'night', this.t);
    // 쌓이는 눈
    this.ground = Math.min(14, this.ground + dt * 0.25);
    G.rect(0, 220 - this.ground, 480, 50 + this.ground, '#eef3fb');
    for (let x = 0; x < 480; x += 8) G.rect(x, 219 - this.ground + ((x / 8) % 2), 8, 2, '#ffffff');

    // 팬
    const greeted = this.fans.filter((f) => f.greeted).length;
    for (const f of this.fans) {
      G.art.char(ctx, f.ch, f.x, 222, 2.2, { t: this.t, mood: f.greeted ? 'happy' : 'normal', wave: f.greeted && f.lineT > 0 });
      if (!f.greeted) G.rect(f.x - 6, 222 - 56 + Math.round(Math.sin(this.t * 20 + f.x)), 1, 1, '#fff'); // 떨림
      for (const h of f.hearts) { h.y -= h.v * dt; h.life -= dt; if (h.life > 0) G.art.heart(Math.round(h.x), Math.round(h.y), '#ff5f7e'); }
      f.hearts = f.hearts.filter((h) => h.life > 0);
      if (f.lineT > 0) { f.lineT -= dt; G.bubble(f.line, f.x, 160, { size: 10 }); }
    }

    // 마루
    const maru = D().cast.maru;
    const ch = Object.assign({}, maru, { scarf: '#ffd95a', coat: '#2b2433' });
    G.art.char(ctx, ch, this.x, 236, 2.6, { t: this.t, flip: this.flip, wave: this.waveT > 0, mood: this.state === 'end' ? 'happy' : 'normal' });

    // 눈송이
    for (const s of this.flakes) {
      s.y += s.v * dt; s.x += Math.sin(this.t + s.w) * 6 * dt;
      if (s.y > 270) { s.y = -4; s.x = Math.random() * 480; }
      G.rect(s.x, s.y, s.s, s.s, '#ffffff');
    }

    if (this.state === 'intro') {
      G.rect(0, 0, 480, 270, 'rgba(5,8,25,0.45)');
      G.panel(40, 90, 400, 70, { fill: '#efe6ff' });
      G.wrap(this.lines[this.introI], 370, 13).forEach((ln, k) => G.text(ln, 56, 104 + k * 18, { size: 13, color: '#1b1630', shadow: false }));
      if (G.confirm()) { this.introI++; if (this.introI >= this.lines.length) this.state = 'play'; }
      return;
    }

    G.rect(0, 0, 480, 24, 'rgba(5,8,25,0.6)');
    G.text('눈 오던 밤 · 기다려 준 팬들에게 인사하기  ' + greeted + ' / ' + this.fans.length, 10, 6, { size: 11, color: '#e8e0ff' });

    if (this.state === 'play') {
      // 이동: 화살표 또는 화면 탭
      if (G.input.keys.has('ArrowLeft') || G.input.keys.has('KeyA')) this.target = this.x - 4;
      if (G.input.keys.has('ArrowRight') || G.input.keys.has('KeyD')) this.target = this.x + 4;
      const near = this.fans.find((f) => !f.greeted && Math.abs(f.x - this.x) < 20);
      if (G.input.tap) {
        const tapped = this.fans.find((f) => !f.greeted && Math.abs(f.x - G.input.tap.x) < 16 && G.input.tap.y > 150);
        if (tapped && Math.abs(tapped.x - this.x) < 20) this.greet(tapped);
        else this.target = G.clamp(G.input.tap.x, 20, 460);
      }
      if (near && G.pressed('Space', 'Enter', 'KeyZ')) this.greet(near);
      const dx = this.target - this.x;
      if (Math.abs(dx) > 1) { this.x += Math.sign(dx) * Math.min(Math.abs(dx), 70 * dt); this.flip = dx < 0; }
      this.x = G.clamp(this.x, 20, 460);
      if (near) G.bubble('인사하기 (탭/스페이스)', this.x, 168, { size: 10, fill: '#fff1c1' });
      if (this.waveT > 0) this.waveT -= dt;
      if (greeted === this.fans.length) { this.state = 'end'; this.endT = 0; }
    } else {
      this.endT += dt;
      if (this.endT > 1.2) G.bubble('…고마워요. 진짜로.', this.x, 168);
      if (this.endT > 3.2) {
        G.save.data.cleared.sp1 = true; G.save.write();
        G.go('story', { script: 'sp1_c', next: ['map'] });
        this.endT = -999;
      }
    }
  };
})();
