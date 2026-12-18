// EP.1 번지점프 게임 (사용자 기획, 2026-12-18)
// 장우영 한 명이 번지대 끝에 서 있고, 떨어지기 직전일수록 표정·몸짓이 일그러짐(사용자 수정: 얼굴 클로즈업 대신 서 있는 모습).
// 게이지 게임: 화면을 누르고 있거나 Space/↑를 누르고 있으면 표시가 올라가고, 떼면 내려감.
// 움직이는 초록 칸 안에 표시를 두면 '버티기'가 차고, 칸 밖에 있으면 '아찔' 게이지가 참.
// 버티기를 끝까지 채우면 성공, 아찔 게이지가 끝까지 차면 떨어짐(번지!).
(function () {
  const ID = 'haram';
  const HOLD_NEED = 10; // 칸 안에서 버텨야 하는 시간(초, 누적)
  const FACES = 5;
  const bodies = [];
  for (let k = 0; k < FACES; k++) { const im = new Image(); im.onload = () => { bodies[k] = im; }; im.onerror = () => {}; im.src = `assets/ep1/bungee_body${k}.png`; }
  // 배경: 옆에서 본 번지대 그림을 2배로 키워 발판 끝이 화면 (400, 290)쯤 오게
  const DECK_Y = 290, TIP_X = 400, PX = 372;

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
    if (this.state === 'fall' && this.st > 0.9) drawWide(ctx, this.st - 0.9);
    else drawScene(ctx);
    if (this.state === 'fall') { if (this.st <= 0.9) drawFall(ctx, this.st); }
    else drawBody(ctx, this.fear, this.t, this.state === 'done');
    ctx.restore();

    const prog = this.hold / HOLD_NEED;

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
      if (this.hold >= HOLD_NEED) { this.state = 'done'; this.st = 0; this.score = 60 + Math.round((1 - this.fear) * 40); G.sfx('win'); G.ui.burst(PX, 180, 30, [c.sun, '#fff', c.mint]); }
      else if (this.fear >= 1) { this.state = 'fall'; this.st = 0; G.sfx('bad'); G.shake(0.4); }
    } else if (this.state === 'done') {
      G.ui.caption('버텼다!', PX, 80, this.st, { size: 30, color: c.mint, rot: -0.04 });
      if (this.st > 2) G.finishGame(this);
    } else if (this.st > 0.4) {
      G.ui.caption('번지~!!', 320, 90, this.st - 0.4, { size: 40, color: c.coral, rot: -0.05 });
      if (this.st > 3) G.finishGame(this);
    }
    G.ui.drawParticles(dt);
    G.ui.hints([['누르기 · Space', '올라가기'], ['떼기', '내려가기']]);
  };

  function drawScene(ctx) {
    const im = G.art.bgImages.ep1_bungee;
    G.rect(0, 0, G.W, G.H, '#68b3e9');
    if (im) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, -200, 50, im.width * 2, im.height * 2); ctx.restore(); }
  }

  // 번지대 끝에 선 장우영 (2배). 아찔할수록 다음 단계 그림 + 더 떨고 식은땀
  function drawBody(ctx, fear, t, ok) {
    const k = ok ? 0 : Math.min(FACES - 1, Math.floor(fear * FACES));
    const im = bodies[k] || bodies[0];
    const shake = ok ? 0 : fear > 0.4 ? Math.round(Math.sin(t * (20 + fear * 30)) * fear * 2.5) : 0;
    ctx.fillStyle = 'rgba(27,22,48,0.3)'; ctx.beginPath(); ctx.ellipse(PX, DECK_Y, 46, 6, 0, 0, Math.PI * 2); ctx.fill();
    if (im) {
      ctx.save(); ctx.imageSmoothingEnabled = false;
      const w = im.width * 2, h = im.height * 2;
      ctx.drawImage(im, Math.round(PX - w / 2) + shake, DECK_Y - h, w, h); ctx.restore();
      if (!ok && fear > 0.25) for (let i = 0; i < 2 + Math.floor(fear * 3); i++) {
        const ph = (t * (0.9 + i * 0.25) + i * 0.31) % 1;
        G.rect(Math.round(PX + (i % 2 ? 34 : -38) + shake), Math.round(DECK_Y - h + 30 + ph * 40), 3, 5, '#7fc8ff');
      }
    } else G.art.char(ctx, G.data.cast[ID], PX, DECK_Y, 6, { t, still: true });
  }

  // 넓은 화면(원래 크기 배경): 강 위로 줄에 매달려 출렁이는 작은 장우영
  function drawWide(ctx, t) {
    const im = G.art.bgImages.ep1_bungee, body = bodies[FACES - 1] || bodies[0];
    if (im) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 0, 0); ctx.restore(); } else G.rect(0, 0, G.W, G.H, '#68b3e9');
    const ax = 296, ay = 124;
    const y = ay + 150 + Math.sin(t * 4.5) * 70 * Math.exp(-t * 0.9) - 70 * Math.exp(-t * 3);
    ctx.strokeStyle = '#2f3bd0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax, y - 28); ctx.stroke();
    if (body) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(ax, y); ctx.rotate(Math.PI); ctx.drawImage(body, -body.width / 4, -31, body.width / 2, 62); ctx.restore(); }
  }

  // 떨어지는 장면: 맨 마지막 표정 그대로 줄에 매달려 아래로 (화면 밖까지 떨어졌다 살짝 튕김)
  function drawFall(ctx, st) {
    const im = bodies[FACES - 1] || bodies[0];
    const drop = st < 0.9 ? 0.5 * 700 * st * st : 283 + Math.sin((st - 0.9) * 5) * 60 * Math.exp(-(st - 0.9) * 1.1);
    const y = DECK_Y - 200 + drop * 1.2;
    ctx.strokeStyle = '#2f3bd0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(TIP_X, DECK_Y - 4); ctx.lineTo(PX + 10, y + 120); ctx.stroke();
    if (im) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(PX + 10, y + 124); ctx.rotate(Math.PI * Math.min(1, st * 1.4)); ctx.drawImage(im, -im.width, -124, im.width * 2, 248); ctx.restore(); }
  }
})();
