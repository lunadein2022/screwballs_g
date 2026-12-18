// EP.1 번지점프 게임 (사용자 기획, 2026-12-18)
// 장우영 한 명. 화면에는 방송처럼 동그란 얼굴 클로즈업만 나오고, 떨어지기 직전일수록 표정이 일그러짐.
// 게이지 게임: 화면을 누르고 있거나 Space/↑를 누르고 있으면 표시가 올라가고, 떼면 내려감.
// 움직이는 초록 칸 안에 표시를 두면 '버티기'가 차고, 칸 밖에 있으면 '아찔' 게이지가 참.
// 버티기를 끝까지 채우면 성공, 아찔 게이지가 끝까지 차면 떨어짐(번지!).
(function () {
  const ID = 'haram';
  const HOLD_NEED = 10; // 칸 안에서 버텨야 하는 시간(초, 누적)
  const FACES = 5;
  const faces = [];
  for (let k = 0; k < FACES; k++) { const im = new Image(); im.onload = () => { faces[k] = im; }; im.onerror = () => {}; im.src = `assets/ep1/bungee_face${k}.png`; }

  const B = (G.scenes.ep1_bungee = {});
  const GX = 508, GY = 62, GH = 236, GW = 34;

  B.enter = function (arg) {
    this.stage = arg.stage; this.faces = arg.faces || [];
    this.mod = { type: 'luck', label: '우영 번지점프', scoreMul: 1, hard: 1, fandom: 'A' };
    this.t = 0; this.cd = undefined; this.finished = false; this.score = 0;
    this.p = 0.5; this.v = 0; this.z = 0.5; this.zt = 0.5; this.zT = 0;
    this.hold = 0; this.fear = 0; this.state = 'play'; this.st = 0;
  };

  B.frame = function (dt) {
    const ctx = G.ctx, W = G.W, H = G.H, c = G.ui.C;
    this.t += dt; this.st += dt;
    const shakeAmt = this.state === 'play' ? Math.max(0, this.fear - 0.45) * 5 : this.state === 'fall' ? 3 : 0;
    ctx.save();
    if (shakeAmt > 0) ctx.translate(Math.round(G.rand(-shakeAmt, shakeAmt)), Math.round(G.rand(-shakeAmt, shakeAmt)));
    G.art.bg(ctx, 'ep1_bungee', this.t);
    if (this.state === 'fall') drawFall(ctx, this.st);
    ctx.restore();

    const prog = this.hold / HOLD_NEED;
    if (this.state !== 'fall') drawFace(ctx, 230, 196, 112, this.fear, this.t, this.state === 'done');

    G.gameHud(this);
    G.ui.chip(16, 40, '동전이 정해준 첫 번째 운명', { bg: c.purple, fg: '#fff', size: 10 });
    G.ui.chip(16, 58, '우영 번지점프', { size: 10 });

    // 게이지
    G.rect(GX - 3, GY - 3, GW + 6, GH + 6, c.navy);
    G.rect(GX, GY, GW, GH, '#cfe7f5');
    const zs = 0.28 - 0.1 * Math.min(1, prog);
    const zy0 = GY + (1 - Math.min(1, this.z + zs / 2)) * GH, zy1 = GY + (1 - Math.max(0, this.z - zs / 2)) * GH;
    const inZone = Math.abs(this.p - this.z) <= zs / 2;
    G.rect(GX, zy0, GW, zy1 - zy0, inZone ? '#4fd38a' : '#8fd3a8');
    const my = GY + (1 - this.p) * GH;
    G.rect(GX - 8, Math.round(my) - 3, GW + 16, 6, c.navy); G.rect(GX - 6, Math.round(my) - 1, GW + 12, 2, inZone ? c.sun : '#fff');
    // 버티기(오른쪽) · 아찔(아래)
    G.rect(GX + GW + 10, GY, 10, GH, c.navy); G.rect(GX + GW + 12, GY + 2 + (GH - 4) * (1 - prog), 6, (GH - 4) * prog, c.mint);
    G.text('버티기', GX + GW + 15, GY + GH + 8, { size: 9, align: 'center', color: '#fff', bold: true });
    G.text('아찔', 128, 322, { size: 11, color: '#fff', bold: true, align: 'right' });
    G.rect(134, 320, 200, 14, c.navy); G.rect(136, 322, 196 * this.fear, 10, this.fear > 0.7 ? c.coral : c.sun);

    if (!G.countdown(this, dt)) { G.ui.chip(320, 300, '누르고 있으면 올라가요 · 초록 칸 안에서 버티기!', { align: 'center', size: 11 }); return; }

    if (this.state === 'play') {
      const holdKey = G.input.down || G.input.keys.has('Space') || G.input.keys.has('ArrowUp');
      this.v += (holdKey ? 2.7 : -2.3) * dt;
      this.v = Math.max(-1.3, Math.min(1.3, this.v));
      this.p += this.v * dt;
      if (this.p < 0) { this.p = 0; this.v = 0; } if (this.p > 1) { this.p = 1; this.v = 0; }
      // 초록 칸은 점점 빨리, 이리저리 움직임
      this.zT -= dt;
      if (this.zT <= 0) { this.zt = G.rand(0.1, 0.9); this.zT = G.rand(0.5, 1.2) - prog * 0.35; }
      const sp = 0.28 + 0.32 * prog;
      this.z += Math.sign(this.zt - this.z) * Math.min(Math.abs(this.zt - this.z), sp * dt);
      if (inZone) { this.hold += dt; this.fear = Math.max(0, this.fear - 0.1 * dt); }
      else this.fear = Math.min(1, this.fear + 0.33 * dt);
      this.score = Math.round(prog * 50);
      if (this.hold >= HOLD_NEED) { this.state = 'done'; this.st = 0; this.score = 60 + Math.round((1 - this.fear) * 40); G.sfx('win'); G.ui.burst(230, 196, 30, [c.sun, '#fff', c.mint]); }
      else if (this.fear >= 1) { this.state = 'fall'; this.st = 0; G.sfx('bad'); G.shake(0.4); }
    } else if (this.state === 'done') {
      G.ui.caption('버텼다!', 230, 70, this.st, { size: 30, color: c.mint, rot: -0.04 });
      if (this.st > 2) G.finishGame(this);
    } else if (this.st > 0.4) {
      G.ui.caption('번지~!!', 320, 90, this.st - 0.4, { size: 40, color: c.coral, rot: -0.05 });
      if (this.st > 3) G.finishGame(this);
    }
    G.ui.drawParticles(dt);
    G.ui.hints([['누르기 · Space', '올라가기'], ['떼기', '내려가기']]);
  };

  // 방송 화면처럼 동그란 얼굴 클로즈업 (아찔할수록 표정이 일그러짐)
  function drawFace(ctx, x, y, r, fear, t, ok) {
    const k = ok ? 0 : Math.min(FACES - 1, Math.floor(fear * FACES));
    const im = faces[k] || faces[0];
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r + 4, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#9cc6de'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    if (im) {
      ctx.imageSmoothingEnabled = false;
      const s = 2, w = im.width * s, h = im.height * s;
      const jit = fear > 0.6 && !ok ? Math.round(Math.sin(t * 40) * 1.5) : 0;
      ctx.drawImage(im, Math.round(x - w / 2) + jit, Math.round(y - h / 2 + 18), w, h);
    } else G.art.char(ctx, G.data.cast[ID], x, y + r, 6, { t, still: true });
    ctx.restore();
    // 식은땀
    if (!ok && fear > 0.3) for (let i = 0; i < 3; i++) {
      const ph = (t * (0.8 + i * 0.3) + i * 0.37) % 1;
      G.rect(Math.round(x + r * 0.55 + i * 8), Math.round(y - r * 0.5 + ph * 50), 3, 5, '#7fc8ff');
    }
  }

  // 떨어지는 장면: 발판 끝에서 작은 장우영이 줄에 매달려 떨어졌다 튕김
  function drawFall(ctx, st) {
    const x0 = 330, y0 = 186;
    const drop = st < 1.1 ? 0.5 * 380 * st * st : 230 + Math.sin((st - 1.1) * 6) * 40 * Math.exp(-(st - 1.1) * 1.2);
    const y = y0 + Math.min(95, drop * 0.36);
    ctx.strokeStyle = '#2f3bd0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y); ctx.stroke();
    ctx.save(); ctx.translate(x0, y); ctx.rotate(Math.PI); G.art.char(ctx, G.data.cast[ID], 0, 0, 1.2, { still: true }); ctx.restore();
  }
})();
