// 비긴즈 두 번째 게임: 「장우영 게임 – 탐관오리를 잡아라」 (가로 640×360, 터치 우선)
// 방송(사용자가 보낸 화면 녹화)에서 본 것: 막대 끝에 줄로 매단 공을 휘둘러, 60초 안에 탁자 위 고무 오리(탐관'오리')를 떨어뜨림.
// 조작: 화면을 누른 채 끌면 막대 끝이 손가락을 따라감 → 줄에 매달린 공이 흔들려 오리를 침. 키보드는 방향키.
// 말풍선 중 「아 좀 잘 맞혀봐」「형! 점프를 해서 찍어요!」는 같은 녹화 속 자막 대사(README 출처), 나머지는 창작.
(function () {
  const D = () => G.data;
  const TIME = 60, ROPE = 88, BR = 6, GRAV = 900;
  // 난이도: 오리는 무거워서 위에서 내리찍듯 세게 맞혀야 날아감(방송 속 '점프를 해서 찍어요'), 막대는 손을 한 박자 늦게 따라옴
  const HIT_SPEED = 300, HIT_DOWN = 120, FOLLOW = 7;
  const TABLE = { x0: 206, x1: 360, top: 196 }; // 막대+줄이 닿는 범위 안에 (맨 왼쪽 오리까지 닿게)
  const FLOOR = 238, HAND = { x: 440, y: 180 };
  const CHEER = [['maru', '아 좀 잘 맞혀봐'], ['haram', '형! 점프를 해서 찍어요!']];
  const MINE = ['잡았다!', '탐관오리 퇴치!', '하나 더!'];

  const T = (G.scenes.tamgwan = {});
  T.enter = function (arg) {
    this.stage = arg.stage; this.gi = arg.gi || 0; this.acc = arg.acc || 0;
    this.mod = { type: 'luck', label: '탐관오리를 잡아라', scoreMul: 1, hard: 1, fandom: 'A' };
    this.t = 0; this.cd = undefined; this.finished = false; this.score = 0; this.left = TIME; this.state = 'play';
    this.tip = { x: 380, y: 120 };
    this.ball = { x: 380, y: 120 + ROPE, px: 380, py: 120 + ROPE };
    this.drag = null;
    this.ducks = [];
    const n = 8, gap = (TABLE.x1 - TABLE.x0 - 24) / (n - 1);
    for (let i = 0; i < n; i++) this.ducks.push({ x: TABLE.x0 + 12 + i * gap, y: TABLE.top, vx: 0, vy: 0, rot: 0, vr: 0, state: 'sit' });
    this.got = 0; this.say = null; this.cap = null; this.nextCheer = 6;
  };
  const name = (id) => D().cast[id].name;

  T.physics = function (dt) {
    const b = this.ball, tp = this.tip;
    // 공: 베를레 적분 (줄은 늘어나지 않고, 짧아질 수는 있음)
    const vx = (b.x - b.px) * 0.995, vy = (b.y - b.py) * 0.995;
    b.px = b.x; b.py = b.y;
    b.x += vx; b.y += vy + GRAV * dt * dt;
    // 맞는 순간의 속도는 탁자·바닥에 튕기기 전에 잼
    const bvx = vx / dt, bvy = (vy + GRAV * dt * dt) / dt, sp = Math.hypot(bvx, bvy);
    for (let k = 0; k < 3; k++) {
      const dx = b.x - tp.x, dy = b.y - tp.y, dd = Math.hypot(dx, dy);
      if (dd > ROPE) { b.x = tp.x + (dx / dd) * ROPE; b.y = tp.y + (dy / dd) * ROPE; }
      // 바닥 · 탁자 윗면 · 화면 가장자리
      if (b.y > FLOOR - BR) { b.y = FLOOR - BR; b.py = b.y + (b.y - b.py) * 0.3; }
      if (b.x > TABLE.x0 - BR && b.x < TABLE.x1 + BR && b.y > TABLE.top - BR && b.py <= TABLE.top - BR + 2) { b.y = TABLE.top - BR; b.py = b.y + (b.y - b.py) * 0.3; }
      b.x = G.clamp(b.x, BR, G.W - BR);
    }
    // 오리
    for (const d of this.ducks) {
      if (d.state === 'sit') {
        const dx = d.x - b.x, dy = d.y - 7 - b.y;
        if (Math.abs(dx) < 8 + BR && Math.abs(dy) < 7 + BR) {
          if (sp > HIT_SPEED && bvy > HIT_DOWN) { // 위에서 세게 내리찍으면 날아감
            d.state = 'fly'; d.vx = bvx * 0.6 + (dx >= 0 ? 60 : -60); d.vy = Math.min(-120, bvy * 0.4 - 160); d.vr = (Math.random() - 0.5) * 18;
            G.sfx('jump'); G.shake(0.1);
          } else { d.x += Math.sign(dx || 1) * 0.5; d.wob = 0.3; } // 약하면 살짝 흔들리기만
          if (d.x < TABLE.x0 - 4 || d.x > TABLE.x1 + 4) { d.state = 'fly'; d.vx = Math.sign(dx || 1) * 40; d.vy = -20; d.vr = 4; }
        }
      } else if (d.state === 'fly') {
        d.vy += GRAV * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt;
        // 다시 탁자 위에 떨어지면 그대로 앉음
        if (d.vy > 0 && d.x > TABLE.x0 && d.x < TABLE.x1 && d.y >= TABLE.top && d.y < TABLE.top + 10) { d.y = TABLE.top; d.state = 'sit'; d.rot = 0; d.vx = 0; d.vy = 0; }
        else if (d.y >= FLOOR) { d.y = FLOOR; d.state = 'down'; this.caught(d); }
      }
    }
  };
  T.caught = function (d) {
    const c = G.ui.C;
    this.got++; this.score += 15; G.sfx('good');
    G.ui.burst(d.x, FLOOR - 6, 12, [c.sun, '#fff', c.coral]);
    this.say = { id: 'dochi', line: G.pick(MINE), t: 1.2 };
    this.cap = { str: '탐관오리 ' + this.got + ' / ' + this.ducks.length, t: 0, color: c.sun };
    if (this.got >= this.ducks.length) this.finish(true);
  };
  T.finish = function (all) {
    if (this.state !== 'play') return;
    this.state = 'end'; this.st = 0;
    if (all) this.score += Math.round(this.left) * 2;
    this.mod.type = all ? 'luck' : 'penalty'; this.mod.fandom = all ? 'A' : 'B';
    G.sfx(all ? 'win' : 'bad');
  };

  T.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C, inp = G.input;
    G.art.bg(ctx, 'beginz', this.t);
    // 구경하는 멤버들 (왼쪽 뒤)
    ['haram', 'maru', 'bomi', 'yoon'].forEach((id, k) => G.art.char(ctx, D().cast[id], 34 + k * 40, FLOOR - 2, 1.7, { t: this.t + k, mood: this.got ? 'happy' : 'normal' }));
    // 탁자
    G.rect(TABLE.x0 - 4, TABLE.top, TABLE.x1 - TABLE.x0 + 8, 6, '#1b1630'); G.rect(TABLE.x0 - 3, TABLE.top + 1, TABLE.x1 - TABLE.x0 + 6, 4, '#e3c08a');
    G.rect(TABLE.x0 + 2, TABLE.top + 6, 4, FLOOR - TABLE.top - 6, '#2a2430'); G.rect(TABLE.x1 - 6, TABLE.top + 6, 4, FLOOR - TABLE.top - 6, '#2a2430');
    // 오리
    for (const d of this.ducks) { d.wob = Math.max(0, (d.wob || 0) - dt); drawDuck(ctx, d.x, d.y, d.rot + (d.wob ? Math.sin(this.t * 40) * 0.15 : 0), d.state === 'down'); }
    // 조세호(막대를 든 사람)
    G.art.char(ctx, D().cast.dochi, HAND.x + 18, FLOOR, 2.2, { t: this.t, flip: true, mood: this.state === 'end' ? (this.got >= this.ducks.length ? 'happy' : 'shock') : 'normal' });
    // 막대 · 줄 · 공
    const tp = this.tip, b = this.ball;
    ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(HAND.x, HAND.y); ctx.lineTo(tp.x, tp.y); ctx.stroke();
    ctx.strokeStyle = '#a4774a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(HAND.x, HAND.y - 1); ctx.lineTo(tp.x, tp.y - 1); ctx.stroke();
    ctx.strokeStyle = '#efe6d6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tp.x, tp.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.fillStyle = '#1b1630'; ctx.beginPath(); ctx.arc(b.x, b.y, BR + 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2b6c4'; ctx.beginPath(); ctx.arc(b.x, b.y, BR, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(Math.round(b.x - 3), Math.round(b.y - 4), 2, 2);

    G.gameHud(this);
    this.mod.label = '탐관오리 ' + this.got + '/' + this.ducks.length;
    // 남은 시간 (방송 자막처럼 빨간 틀 시계)
    const sec = Math.max(0, this.left);
    G.ui.shape(W - 112, 40, 96, 24, '#1b1630', 2); G.ui.shape(W - 110, 42, 92, 20, '#7a1d22', 2);
    G.text('00:' + String(Math.floor(sec)).padStart(2, '0') + '.' + String(Math.floor((sec % 1) * 100)).padStart(2, '0'), W - 64, 52, { size: 13, align: 'center', base: 'middle', color: '#fff', shadow: false, bold: true });

    if (!G.countdown(this, dt)) { G.ui.caption('60초 START!', W / 2, 110, 1, { size: 26, color: c.mint }); return; }
    if (this.state === 'play') {
      // 조작: 누른 채 끌면 막대 끝이 따라옴 (손가락 위치로 바로 가지 않고 끈 만큼 움직임 → 손가락이 공을 가리지 않음)
      const p = inp.pos;
      if (inp.down && p) {
        if (!this.drag) this.drag = { x: p.x, y: p.y, tx: this.aim ? this.aim.x : tp.x, ty: this.aim ? this.aim.y : tp.y };
        this.aim = { x: this.drag.tx + (p.x - this.drag.x) * 1.2, y: this.drag.ty + (p.y - this.drag.y) * 1.2 };
      } else { this.drag = null; this.aim = this.autoAim || null; } // autoAim: 자동 시험용
      if (this.aim) { const k = Math.min(1, dt * FOLLOW); tp.x += (this.aim.x - tp.x) * k; tp.y += (this.aim.y - tp.y) * k; }
      const K = inp.keys, sp = 260 * dt;
      if (K.has('ArrowLeft') || K.has('KeyA')) tp.x -= sp;
      if (K.has('ArrowRight') || K.has('KeyD')) tp.x += sp;
      if (K.has('ArrowUp') || K.has('KeyW')) tp.y -= sp;
      if (K.has('ArrowDown') || K.has('KeyS')) tp.y += sp;
      // 막대 길이 제한 (손에서 막대 끝까지 40~190)
      const dx = tp.x - HAND.x, dy = tp.y - HAND.y, dd = Math.hypot(dx, dy);
      if (dd > 190) { tp.x = HAND.x + (dx / dd) * 190; tp.y = HAND.y + (dy / dd) * 190; }
      if (dd < 40) { tp.x = HAND.x + (dx / (dd || 1)) * 40; tp.y = HAND.y + (dy / (dd || 1)) * 40; }
      tp.y = Math.max(40, tp.y);
      const steps = 3; for (let i = 0; i < steps; i++) this.physics(dt / steps);
      this.left -= dt;
      if (this.left <= 0) { this.left = 0; this.finish(false); }
      this.nextCheer -= dt;
      if (this.nextCheer <= 0 && !this.say) { const [id, line] = CHEER[Math.floor(this.t / 7) % CHEER.length]; this.say = { id, line, t: 2 }; this.nextCheer = 9; }
      if (this.t < 9 && !G.isTouch) G.text('마우스로 끌거나 방향키로 · 공을 들어 올렸다가 위에서 세게 내리찍어야 떨어져요', W / 2, 300, { size: 11, align: 'center', color: c.navy, shadow: false, bold: true });
      if (this.t < 9 && G.isTouch) G.text('누른 채 끌어서 휘둘러요 · 위에서 세게 내리찍어야 떨어져요', W / 2, 300, { size: 11, align: 'center', color: c.navy, shadow: false, bold: true });
    } else if (this.state === 'end') {
      this.st += dt;
      for (let i = 0; i < 2; i++) this.physics(dt / 2);
      G.ui.caption(this.got >= this.ducks.length ? '탐관오리 소탕!' : '시간 종료!', W / 2, 130, this.st, { size: 30, color: this.got >= this.ducks.length ? c.sun : c.coral });
      G.text('잡은 오리 ' + this.got + ' / ' + this.ducks.length, W / 2, 162, { size: 12, align: 'center', color: c.navy, shadow: false, bold: true });
      if (this.st > 1.8) G.finishGame(this);
    }
    if (this.say) {
      this.say.t -= dt;
      const sx = this.say.id === 'dochi' ? HAND.x + 18 : 34 + ['haram', 'maru', 'bomi', 'yoon'].indexOf(this.say.id) * 40;
      if (this.say.t > 0) G.ui.bubble(name(this.say.id) + ': ' + this.say.line, sx, this.say.id === 'dochi' ? 140 : 180, { size: 10 }); else this.say = null;
    }
    if (this.cap) { this.cap.t += dt; G.ui.caption(this.cap.str, W / 2, 84, this.cap.t, { size: 20, color: this.cap.color }); if (this.cap.t > 1.2) this.cap = null; }
    G.ui.drawParticles(dt);
  };

  // 노란 고무 오리 (발 위치 x,y 기준)
  function drawDuck(ctx, x, y, rot, down) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(rot);
    const R = (a, b, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(a, b, w, h); };
    R(-8, -9, 15, 9, '#1b1630'); R(-7, -8, 13, 7, '#ffd23f'); R(-6, -8, 6, 2, '#ffe98a');
    R(-1, -15, 9, 8, '#1b1630'); R(0, -14, 7, 6, '#ffd23f');
    R(6, -12, 4, 3, '#1b1630'); R(7, -11, 3, 1, '#ff8a3d');
    R(3, -13, 2, 2, '#1b1630');
    if (down) R(-6, -5, 2, 2, '#ff8a3d');
    ctx.restore();
  }
})();
