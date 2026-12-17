// 미니게임 3종 추가: 5인6각 레이스 · 물벼락 피하기 · 텔레파시 따라하기 (가로 640×360)
// 공통: G.gameHud(상단 HUD) · G.countdown(3,2,1,큐) · G.finishGame(결과로)
(function () {
  const D = () => G.data;
  const C = () => G.ui.C;
  const bgOf = (st) => (st.show === 'dora' ? 'dora_studio' : 'stage');

  // ================= 5인6각 레이스 =================
  // ←/→(또는 A/D)를 번갈아, 너무 빠르지 않게 박자를 맞춰 누르면 한 걸음. 같은 발을 두 번 누르거나 너무 서두르면 발이 꼬임.
  const R = (G.scenes.race = {});
  const GOAL = 60;
  R.enter = function (arg) {
    this.stage = arg.stage; this.mod = arg.mod; this.cd = undefined; this.finished = false;
    this.t = 0; this.score = 0; this.dist = 0; this.next = null; this.lastStep = -9; this.stumble = 0;
    this.limit = 26 / this.mod.hard; this.time = this.limit; this.runT = 0; this.scrollX = 0; this.msg = null; this.msgT = 0;
    this.minGap = 0.17 * this.mod.hard;
  };
  R.step = function (side) {
    if (this.stumble > 0) return;
    const gap = this.t - this.lastStep;
    if ((this.next && side !== this.next) || gap < this.minGap) {
      this.stumble = 0.7; this.next = null; G.sfx('bad'); G.shake(0.2);
      this.msg = G.pick(['발 꼬였다!!', '왼발! 왼발!', '천천히, 천천히!', '박자 맞춰요!']); this.msgT = 1;
      return;
    }
    this.next = side === 'L' ? 'R' : 'L'; this.lastStep = this.t;
    this.dist = Math.min(GOAL, this.dist + 1); this.score += 2; G.sfx('blip');
    if (this.dist % 15 === 0 && this.dist < GOAL) { this.msg = G.pick(['하나, 둘! 하나, 둘!', '좋아 좋아!', '이게 되네?!']); this.msgT = 1; }
    if (this.dist >= GOAL) { this.score += Math.round(this.time * 4); G.sfx('win'); this.done = true; this.doneT = 0; }
  };
  R.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = C();
    G.art.bg(ctx, 'field', this.t);
    const moving = this.t - this.lastStep < 0.35 && this.stumble <= 0;
    if (moving) { this.runT += dt; this.scrollX += dt * 120; }
    // 바닥 트랙(움직이는 줄무늬)과 결승선
    G.rect(0, 300, W, 40, '#e9e2d0'); G.rect(0, 300, W, 2, c.navy);
    for (let x = -((this.scrollX) % 40); x < W; x += 40) G.rect(x, 318, 20, 4, '#fff');
    const finishX = 560 + (GOAL - this.dist) * 14;
    if (finishX < W + 20) { for (let y = 230; y < 340; y += 10) { G.rect(finishX, y, 6, 5, (y / 10) % 2 ? '#fff' : c.navy); G.rect(finishX + 6, y + 5, 6, 5, (y / 10) % 2 ? '#fff' : c.navy); } }
    // 다섯 명이 한 줄로 (다리 묶음)
    const order = ['maru', 'bomi', 'dochi', 'yoon', 'haram'];
    order.forEach((id, k) => {
      const x = 170 + k * 38, ch = D().cast[id];
      const o = this.stumble > 0 ? { t: this.t, mood: 'shock', still: true } : moving ? { t: this.t, run: this.runT + k * 0.05 } : { t: this.t, mood: this.done ? 'happy' : 'normal' };
      if (this.stumble > 0) { ctx.save(); ctx.translate(x, 330); ctx.rotate(Math.sin(this.t * 30) * 0.06); ctx.translate(-x, -330); }
      G.art.char(ctx, ch, x, 330 - (k % 2), 3, o);
      if (this.stumble > 0) ctx.restore();
      if (k < 4) { G.rect(x + 10, 318, 20, 3, c.coral); }
    });
    G.gameHud(this);
    // 진행 막대 · 시간
    G.ui.panel(12, 40, 300, 34);
    G.text('결승선까지', 22, 46, { size: 10, color: c.sub, shadow: false, bold: true });
    G.ui.bar(22, 58, 220, 10, this.dist / GOAL, { fill: c.mint });
    G.text(this.dist + 'm / ' + GOAL + 'm', 300, 62, { size: 11, align: 'right', base: 'middle', color: c.navy, shadow: false, bold: true });
    G.ui.chip(W - 12, 42, '남은 시간 ' + Math.ceil(this.time) + '초', { align: 'right', bg: this.time < 6 ? c.coral : c.sun, fg: this.time < 6 ? '#fff' : c.navy, size: 11 });
    // 다음 발 안내
    const nx = W / 2, ny = 100;
    G.ui.keycap(nx - 44, ny, '←', null); G.ui.keycap(nx + 26, ny, '→', null);
    if (this.next && this.stumble <= 0 && Math.sin(this.t * 14) > -0.3) G.text('▼', this.next === 'L' ? nx - 38 : nx + 32, ny - 14, { size: 10, color: c.coral, shadow: false, bold: true });
    if (this.msg && this.msgT > 0) { this.msgT -= dt; G.ui.bubble(this.msg, 246, 200, { size: 12 }); }
    G.ui.hints([['←→', '번갈아 박자 맞춰 누르기'], ['', '같은 발 두 번·너무 빠르면 꼬여요']], { y: G.H - 16 });
    if (!G.countdown(this, dt)) return;
    if (this.finished) return;
    if (this.done) { this.doneT += dt; if (this.doneT > 1) G.finishGame(this); return; }
    if (this.stumble > 0) this.stumble -= dt;
    if (G.pressed('ArrowLeft', 'KeyA')) this.step('L');
    if (G.pressed('ArrowRight', 'KeyD')) this.step('R');
    const tp = G.input.tap; if (tp && tp.y > 80) this.step(tp.x < W / 2 ? 'L' : 'R');
    this.time -= dt;
    if (this.time <= 0) { this.time = 0; G.finishGame(this); }
  };

  // ================= 물벼락 피하기 =================
  // 그림자가 생긴 자리에 물풍선이 떨어짐. 좌우로 움직여 피하고, 가끔 떨어지는 동전은 받기.
  const B = (G.scenes.dodge = {});
  const GROUND = 322;
  B.enter = function (arg) {
    this.stage = arg.stage; this.mod = arg.mod; this.cd = undefined; this.finished = false;
    this.t = 0; this.score = 0; this.lives = 3; this.x = G.W / 2; this.flip = false; this.walkT = 0; this.hitT = 0;
    this.drops = []; this.splash = []; this.spawn = 0.8; this.limit = 25; this.time = this.limit; this.coins = 0;
    const ids = D().members; this.who = ids[(this.stage.no || 0) % ids.length];
  };
  B.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = C();
    G.art.bg(ctx, bgOf(this.stage), this.t);
    G.rect(0, GROUND, W, G.H - GROUND, 'rgba(89,183,255,0.25)');
    // 떨어지는 것들
    for (const d of this.drops) {
      const k = G.clamp(1 - (d.y - 40) / (GROUND - 40), 0, 1);
      ctx.fillStyle = 'rgba(27,22,48,' + (0.15 + 0.25 * (1 - k)) + ')';
      ctx.beginPath(); ctx.ellipse(d.x, GROUND + 2, 6 + 10 * (1 - k), 3 + 2 * (1 - k), 0, 0, Math.PI * 2); ctx.fill();
      if (d.coin) G.art.coin(ctx, d.x, d.y, 9, this.t * 6, '');
      else { ctx.fillStyle = c.navy; ctx.beginPath(); ctx.arc(d.x, d.y, 11, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c.sky; ctx.beginPath(); ctx.arc(d.x, d.y, 9, 0, Math.PI * 2); ctx.fill(); G.rect(d.x - 4, d.y - 5, 3, 3, '#fff'); G.rect(d.x - 2, d.y - 13, 4, 3, c.navy); }
    }
    for (const s of this.splash) { s.t += dt; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI; G.rect(s.x + Math.cos(a) * s.t * 60, GROUND - Math.sin(a) * s.t * 50 + s.t * s.t * 80, 3, 3, c.sky); } }
    this.splash = this.splash.filter((s) => s.t < 0.5);
    const ch = D().cast[this.who];
    const moving = this.moving;
    if (this.hitT > 0) { ctx.globalAlpha = Math.sin(this.t * 40) > 0 ? 0.4 : 1; }
    G.art.char(ctx, ch, this.x, GROUND, 3, moving ? { t: this.t, walk: this.walkT, flip: this.flip } : { t: this.t, mood: this.hitT > 0 ? 'shock' : 'normal' });
    ctx.globalAlpha = 1;
    G.gameHud(this);
    for (let i = 0; i < 3; i++) G.art.heart(14 + i * 18, 46, i < this.lives ? c.coral : '#555');
    G.ui.chip(W - 12, 40, '버티기 ' + Math.ceil(this.time) + '초', { align: 'right', bg: c.sun, size: 11 });
    G.ui.chip(70, 38, '동전 ' + this.coins, { bg: c.sun, size: 10 });
    G.ui.hints([['←→', '움직이기'], ['', '그림자를 보고 물풍선 피하기 · 동전은 받기']], { y: G.H - 16 });
    if (!G.countdown(this, dt)) return;
    if (this.finished) return;
    // 이동
    let dir = 0;
    if (G.input.keys.has('ArrowLeft') || G.input.keys.has('KeyA')) dir = -1;
    if (G.input.keys.has('ArrowRight') || G.input.keys.has('KeyD')) dir = 1;
    if (!dir && G.input.down && G.input.pos && Math.abs(G.input.pos.x - this.x) > 6) dir = Math.sign(G.input.pos.x - this.x);
    this.moving = dir !== 0;
    if (dir) { this.x = G.clamp(this.x + dir * 190 * dt, 24, W - 24); this.flip = dir < 0; this.walkT += dt; }
    if (this.hitT > 0) this.hitT -= dt;
    // 생성
    this.spawn -= dt;
    const rate = (0.62 - (this.limit - this.time) * 0.012) / this.mod.hard;
    if (this.spawn <= 0) {
      this.spawn = Math.max(0.2, rate);
      const coin = Math.random() < 0.18;
      const tx = Math.random() < 0.35 ? this.x + G.rand(-30, 30) : G.rand(20, W - 20);
      this.drops.push({ x: G.clamp(tx, 16, W - 16), y: 40, v: G.rand(150, 210) * this.mod.hard, coin });
    }
    for (const d of this.drops) {
      d.y += d.v * dt;
      const near = Math.abs(d.x - this.x) < 18;
      if (d.y > GROUND - 70 && d.y < GROUND - 10 && near) {
        d.gone = true;
        if (d.coin) { this.coins++; this.score += 5; G.sfx('coin'); }
        else if (this.hitT <= 0) { this.lives--; this.hitT = 1; G.sfx('bad'); G.shake(0.3); this.splash.push({ x: d.x, t: 0 }); }
      } else if (d.y >= GROUND) { d.gone = true; if (!d.coin) this.splash.push({ x: d.x, t: 0 }); }
    }
    this.drops = this.drops.filter((d) => !d.gone);
    this.time -= dt; this.score += dt * 4;
    if (this.lives <= 0) G.finishGame(this);
    else if (this.time <= 0) { this.score += 20; G.finishGame(this); }
  };

  // ================= 텔레파시 따라하기 =================
  // 네 멤버가 순서대로 손을 들면, 같은 순서로 ← ↓ ↑ →(또는 클릭)를 누름. 라운드마다 하나씩 길어짐.
  const T = (G.scenes.memory = {});
  const SEATS = [['bomi', '←', 'ArrowLeft'], ['yoon', '↓', 'ArrowDown'], ['dochi', '↑', 'ArrowUp'], ['haram', '→', 'ArrowRight']];
  T.enter = function (arg) {
    this.stage = arg.stage; this.mod = arg.mod; this.cd = undefined; this.finished = false;
    this.t = 0; this.score = 0; this.lives = 3; this.len = 3; this.round = 0; this.lit = -1; this.litT = 0;
    this.newRound(true);
  };
  T.newRound = function (fresh) {
    if (fresh) this.seq = [];
    while (this.seq.length < this.len) this.seq.push(G.randi(0, 3));
    this.state = 'show'; this.si = 0; this.st = -0.6; this.input = 0; this.round++;
  };
  T.press = function (k) {
    if (this.state !== 'input') return;
    this.lit = k; this.litT = 0.25;
    if (k === this.seq[this.input]) {
      this.input++; G.sfx('blip');
      if (this.input >= this.seq.length) {
        this.score += this.len * 6; G.sfx('good'); this.state = 'ok'; this.st = 0;
        this.msg = G.pick(['통했다!!', '텔레파시 성공!', '우리 진짜 잘 맞는다?']);
      }
    } else {
      this.lives--; G.sfx('bad'); G.shake(0.25); this.state = 'fail'; this.st = 0;
      this.msg = G.pick(['아니 그게 아니잖아!', '텔레파시 끊겼다…', '누가 딴생각했어?']);
    }
  };
  T.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = C();
    G.art.bg(ctx, bgOf(this.stage), this.t);
    if (this.litT > 0) { this.litT -= dt; if (this.litT <= 0) this.lit = -1; }
    SEATS.forEach(([id, key], k) => {
      const x = 170 + k * 100, on = this.lit === k;
      if (on) { ctx.fillStyle = 'rgba(255,210,63,0.6)'; ctx.beginPath(); ctx.ellipse(x, 300, 40, 9, 0, 0, Math.PI * 2); ctx.fill(); }
      G.art.char(ctx, D().cast[id], x, 300 - (on ? 8 : 0), 3, { t: this.t, pose: on ? 'cheer' : null, mood: this.state === 'fail' ? 'shock' : this.state === 'ok' ? 'happy' : 'normal' });
      G.ui.keycap(x - 8, 310, key, null);
      if (this.state === 'input' && G.hit(G.input.tap, x - 40, 180, 80, 140)) this.press(k);
    });
    G.art.char(ctx, D().cast.maru, 60, 300, 3, { t: this.t, pose: this.state === 'show' ? 'shout' : null, mood: 'happy' });
    G.gameHud(this);
    for (let i = 0; i < 3; i++) G.art.heart(14 + i * 18, 46, i < this.lives ? c.coral : '#555');
    G.ui.chip(70, 38, 'ROUND ' + this.round + ' · ' + this.len + '개', { bg: c.purple, fg: '#fff', size: 10 });
    // 진행 점
    const n = this.seq.length;
    for (let i = 0; i < n; i++) { const x = W / 2 - (n - 1) * 9 + i * 18; G.ui.shape(x - 5, 96, 10, 10, c.navy, 2); G.ui.shape(x - 4, 97, 8, 8, i < this.input ? c.mint : '#fff', 2); }
    const label = this.state === 'show' ? '잘 봐요! 손 드는 순서' : this.state === 'input' ? '같은 순서로!' : '';
    if (label) G.ui.chip(W / 2, 112, label, { align: 'center', bg: this.state === 'show' ? c.sun : c.mint, size: 12 });
    if (this.msg && (this.state === 'ok' || this.state === 'fail')) G.ui.bubble(this.msg, 60, 196, { size: 12 });
    G.ui.hints([['←↓↑→', '순서대로 누르기'], ['', '클릭도 돼요']], { y: G.H - 16 });
    if (!G.countdown(this, dt)) return;
    if (this.finished) return;
    const gap = 0.55 / this.mod.hard;
    if (this.state === 'show') {
      this.st += dt;
      if (this.st >= gap) {
        this.st = 0;
        if (this.si < this.seq.length) { this.lit = this.seq[this.si]; this.litT = gap * 0.7; this.si++; G.sfx('blip'); }
        else { this.state = 'input'; this.input = 0; }
      }
    } else if (this.state === 'input') {
      SEATS.forEach(([, , code], k) => { if (G.pressed(code)) this.press(k); });
    } else {
      this.st += dt;
      if (this.st > 1.1) {
        if (this.lives <= 0 || this.round >= 6) return G.finishGame(this);
        if (this.state === 'ok') { this.len++; this.newRound(false); }
        else this.newRound(true);
      }
    }
  };
})();
