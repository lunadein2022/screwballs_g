// 비긴즈 두 번째 게임: 「장우영 게임 – 탐관오리를 잡아라」 — 알까기 판 (가로 640×360, 터치 우선)
// 방송(사용자가 보낸 화면 녹화)에서는 막대에 매단 공으로 탁자 위 고무 오리를 떨어뜨렸고,
// 휴대폰에서는 사용자 제안대로 탁자를 위에서 내려다보는 '알까기'로 바꿈:
//   손가락으로 화면을 누른 채 뒤로 당겼다 놓으면 500원 동전이 튕겨 나가 오리를 밀어냄. 탁자 밖으로 떨어진 오리 = 잡음.
//   동전은 멈춘 자리에서 다시 쏨. 동전이 탁자 밖으로 떨어지면 처음 자리로 돌아옴(그 한 번은 잃음).
// 말풍선 중 「아 좀 잘 맞혀봐」「형! 점프를 해서 찍어요!」는 같은 녹화 속 자막 대사(README 출처), 나머지는 창작.
(function () {
  const D = () => G.data;
  // 휴대폰에서 엄지로 당길 수 있게: 탁자를 조금 줄이고 동전 출발 자리를 위로, 꽉 당기는 거리도 짧게
  const SHOTS = 9, N_DUCK = 8, CR = 10, DR = 10, MAXPULL = 80, MAXV = 820;
  const TB = { x0: 150, y0: 52, x1: 490, y1: 276 }; // 탁자 (위에서 본 모습)
  const START = { x: 320, y: 236 };
  // 당구처럼 '따닥': 동전과 오리의 무게를 같게, 부딪힘은 거의 탄성, 미끄러짐은 오래 → 오리가 다른 오리를 연달아 침
  const FRICTION = 130, DRAG = 0.55, BOUNCE = 1.92, DUCK_M = 1;
  const CHEER = [['maru', '아 좀 잘 맞혀봐'], ['haram', '형! 점프를 해서 찍어요!']];
  const MINE = ['잡았다!', '탐관오리 퇴치!', '하나 더!'];
  const MISS = ['아 이건 아니지…', '동전이 도망갔어!', '다시!'];

  const T = (G.scenes.tamgwan = {});
  T.enter = function (arg) {
    this.stage = arg.stage; this.gi = arg.gi || 0; this.acc = arg.acc || 0;
    this.mod = { type: 'luck', label: '탐관오리를 잡아라', scoreMul: 1, hard: 1, fandom: 'A' };
    this.t = 0; this.cd = undefined; this.finished = false; this.score = 0; this.state = 'aim';
    this.shots = SHOTS; this.got = 0; this.say = null; this.cap = null; this.nextCheer = 5;
    this.coin = { x: START.x, y: START.y, vx: 0, vy: 0, fall: 0 };
    this.pull = null; this.drag = null; this.kPow = 0;
    // 오리: 탁자 위쪽에 서로 겹치지 않게 흩뿌림 (처음 세 마리는 가운데 뭉쳐 있게)
    this.ducks = [];
    let tries = 0;
    while (this.ducks.length < N_DUCK && tries++ < 800) {
      const cluster = this.ducks.length < 3;
      const x = cluster ? 320 + G.rand(-40, 40) : G.rand(TB.x0 + 26, TB.x1 - 26);
      const y = cluster ? 130 + G.rand(-26, 26) : G.rand(TB.y0 + 22, TB.y1 - 80);
      if (this.ducks.every((d) => Math.hypot(d.x - x, d.y - y) > DR * 2 + 6)) this.ducks.push({ x, y, vx: 0, vy: 0, a: G.rand(0, Math.PI * 2), va: 0, fall: 0 });
    }
  };
  const name = (id) => D().cast[id].name;
  const onTable = (o) => o.x > TB.x0 && o.x < TB.x1 && o.y > TB.y0 && o.y < TB.y1;
  const moving = (o) => Math.hypot(o.vx, o.vy) > 4;

  T.shoot = function (vx, vy) {
    this.coin.vx = vx; this.coin.vy = vy; this.shots--; this.state = 'roll'; this.rollT = 0;
    this.hitThisShot = 0; G.sfx('jump');
  };
  T.physics = function (dt) {
    const bodies = [this.coin].concat(this.ducks.filter((d) => !d.fall));
    for (const o of bodies) {
      if (o.fall) continue;
      o.x += o.vx * dt; o.y += o.vy * dt;
      // 마찰: 천천히 멈춤
      const s = Math.hypot(o.vx, o.vy);
      if (s > 0) { const ns = Math.max(0, s - FRICTION * dt) * Math.exp(-DRAG * dt); o.vx *= ns / s; o.vy *= ns / s; }
      if (o.va) { o.a += o.va * dt; o.va *= Math.exp(-3 * dt); }
    }
    // 원끼리 부딪힘 (동전과 오리 무게 같음)
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j]; if (a.fall || b.fall) continue;
      const ra = a === this.coin ? CR : DR, rb = DR;
      const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy), min = ra + rb;
      if (dd >= min || dd === 0) continue;
      const nx = dx / dd, ny = dy / dd, ma = a === this.coin ? 1 : DUCK_M, mb = DUCK_M;
      const ov = (min - dd) / 2; a.x -= nx * ov; a.y -= ny * ov; b.x += nx * ov; b.y += ny * ov;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const imp = (BOUNCE * rel) / (1 / ma + 1 / mb);
      a.vx -= (imp / ma) * nx; a.vy -= (imp / ma) * ny; b.vx += (imp / mb) * nx; b.vy += (imp / mb) * ny;
      b.va = (Math.random() - 0.5) * 12;
      if (rel > 120) G.sfx('blip');
    }
    // 탁자 밖으로 나가면 떨어짐
    for (const d of this.ducks) if (!d.fall && !onTable(d)) { d.fall = 0.001; this.caught(d); }
    if (!this.coin.fall && !onTable(this.coin)) { this.coin.fall = 0.001; G.sfx('bad'); this.say = { id: 'dochi', line: G.pick(MISS), t: 1.3 }; }
  };
  T.caught = function (d) {
    const c = G.ui.C;
    this.got++; this.hitThisShot++; this.score += 15; G.sfx('good');
    if (this.hitThisShot > 1) this.score += 10 * (this.hitThisShot - 1); // 따닥 보너스: 한 번에 여러 마리
    G.ui.burst(d.x, d.y, 12, [c.sun, '#fff', c.coral]);
    this.say = { id: 'dochi', line: G.pick(MINE), t: 1.2 };
    const combo = this.hitThisShot >= 3 ? '따다닥! ' : this.hitThisShot === 2 ? '따닥! ' : '';
    this.cap = { str: combo + '탐관오리 ' + this.got + ' / ' + N_DUCK, t: 0, color: this.hitThisShot > 1 ? c.coral : c.sun };
    if (this.hitThisShot > 1) G.shake(0.15);
  };
  T.finish = function () {
    if (this.state === 'end') return;
    const all = this.got >= N_DUCK;
    this.state = 'end'; this.st = 0;
    if (all) this.score += this.shots * 10; // 남은 기회 보너스
    this.mod.type = all ? 'luck' : 'penalty'; this.mod.fandom = all ? 'A' : 'B';
    G.sfx(all ? 'win' : 'bad');
  };

  T.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, H = G.H, c = G.ui.C, inp = G.input;
    // 바닥(위에서 본 밝은 회색 바닥) + 탁자(나뭇결)
    G.rect(0, 0, W, H, '#d9d9de');
    for (let y = 0; y < H; y += 24) G.rect(0, y, W, 1, '#cfcfd5');
    G.rect(TB.x0 + 6, TB.y0 + 8, TB.x1 - TB.x0, TB.y1 - TB.y0, 'rgba(27,22,48,0.22)');
    G.rect(TB.x0 - 3, TB.y0 - 3, TB.x1 - TB.x0 + 6, TB.y1 - TB.y0 + 6, '#1b1630');
    G.rect(TB.x0, TB.y0, TB.x1 - TB.x0, TB.y1 - TB.y0, '#e3c08a');
    for (let y = TB.y0 + 6; y < TB.y1; y += 14) G.rect(TB.x0, y, TB.x1 - TB.x0, 2, '#d6ad73');
    G.rect(TB.x0, TB.y0, TB.x1 - TB.x0, 3, '#f0d3a2');
    // 출발 자리 표시
    ctx.strokeStyle = 'rgba(27,22,48,0.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(START.x, START.y, CR + 4, 0, Math.PI * 2); ctx.stroke();
    // 구경하는 멤버들 (탁자 양옆)
    [['maru', 54, 200], ['haram', 86, 320], ['bomi', 568, 200], ['yoon', 590, 320]].forEach(([id, x, y], k) => G.art.char(ctx, D().cast[id], x, y, 1.6, { t: this.t + k, mood: this.got ? 'happy' : 'normal' }));
    G.art.char(ctx, D().cast.dochi, 590, 120, 1.6, { t: this.t, mood: this.state === 'end' ? (this.got >= N_DUCK ? 'happy' : 'shock') : 'normal' });
    // 오리 (떨어지는 중이면 작아지며 사라짐)
    for (const d of this.ducks) {
      if (d.fall) { d.fall += dt; if (d.fall > 0.5) continue; }
      drawDuckTop(ctx, d.x, d.y, d.a, d.fall ? 1 - d.fall * 2 : 1);
    }
    // 조준선 (당긴 반대 방향으로 나감) · 힘 막대
    const cn = this.coin;
    if (this.pull && this.state === 'aim') {
      const k = this.pull.len / MAXPULL;
      for (let i = 1; i <= 8; i++) { const r = i * 10 * (0.4 + k); G.rect(cn.x + this.pull.ux * r - 1, cn.y + this.pull.uy * r - 1, 3, 3, i % 2 ? c.coral : '#fff'); }
      G.ui.bar(cn.x - 24, cn.y + 16, 48, 6, k, { fill: k > 0.8 ? c.coral : c.sun });
    }
    // 동전 (500원)
    if (cn.fall) { cn.fall += dt; if (cn.fall < 0.5) G.art.coin(ctx, cn.x, cn.y, CR * (1 - cn.fall * 2), 0, '앞'); }
    else G.art.coin(ctx, cn.x, cn.y, CR, 0, '앞');

    G.gameHud(this);
    this.mod.label = '탐관오리 ' + this.got + '/' + N_DUCK;
    // 남은 기회
    G.text('남은 기회 ' + this.shots, 14, 40, { size: 10, color: c.navy, shadow: false, bold: true });
    for (let i = 0; i < SHOTS; i++) { if (i < this.shots) G.art.coin(ctx, 20 + i * 10, 60, 4, 0, ''); else G.rect(17 + i * 10, 57, 7, 7, '#c2c2ca'); }

    if (!G.countdown(this, dt)) return;
    if (this.state === 'aim') {
      // 조작: 화면 아무 곳이나 누른 채 끌어 당겼다 놓기 (당긴 반대 방향으로, 많이 당길수록 세게)
      const p = inp.pos;
      if (inp.down && p) {
        if (!this.drag) this.drag = { x: p.x, y: p.y };
        const dx = this.drag.x - p.x, dy = this.drag.y - p.y, raw = Math.hypot(dx, dy), len = Math.min(MAXPULL, raw);
        this.pull = len > 6 ? { ux: dx / raw, uy: dy / raw, len } : null;
      } else if (this.drag) {
        if (this.pull) { const v = (this.pull.len / MAXPULL) * MAXV; this.shoot(this.pull.ux * v, this.pull.uy * v); }
        this.drag = null; this.pull = null;
      } else {
        // 키보드: ←→ 방향, Space를 누르고 있으면 힘이 모이고 떼면 발사
        const K = inp.keys;
        if (this.kAng === undefined) this.kAng = -Math.PI / 2;
        if (K.has('ArrowLeft')) this.kAng -= 2 * dt;
        if (K.has('ArrowRight')) this.kAng += 2 * dt;
        if (K.has('Space')) { this.kPow = Math.min(MAXPULL, this.kPow + 110 * dt); this.pull = { ux: Math.cos(this.kAng), uy: Math.sin(this.kAng), len: this.kPow }; }
        else if (this.kPow > 0) { const v = (this.kPow / MAXPULL) * MAXV; this.shoot(Math.cos(this.kAng) * v, Math.sin(this.kAng) * v); this.kPow = 0; this.pull = null; }
        else if (K.has('ArrowLeft') || K.has('ArrowRight')) this.pull = { ux: Math.cos(this.kAng), uy: Math.sin(this.kAng), len: 20 };
      }
      if (this.t < 12) G.text(G.isTouch ? '화면을 누른 채 뒤로 당겼다 놓으면 동전이 튕겨 나가요' : '마우스로 당겼다 놓기 · 또는 ←→로 방향, Space를 누르고 있다가 떼기', W / 2, H - 12, { size: 10, align: 'center', color: c.navy, shadow: false, bold: true });
    } else if (this.state === 'roll') {
      this.rollT += dt;
      for (let i = 0; i < 4; i++) this.physics(dt / 4);
      const still = !moving(this.coin) && this.ducks.every((d) => d.fall || !moving(d));
      if ((still && (!this.coin.fall || this.coin.fall > 0.5)) || this.rollT > 6) {
        for (const d of this.ducks) { d.vx = 0; d.vy = 0; }
        if (this.coin.fall) this.coin = { x: START.x, y: START.y, vx: 0, vy: 0, fall: 0 };
        this.coin.vx = 0; this.coin.vy = 0;
        if (this.got >= N_DUCK || this.shots <= 0) this.finish();
        else this.state = 'aim';
      }
    } else if (this.state === 'end') {
      this.st += dt;
      G.ui.caption(this.got >= N_DUCK ? '탐관오리 소탕!' : '기회 끝!', W / 2, 140, this.st, { size: 30, color: this.got >= N_DUCK ? c.sun : c.coral });
      G.text('잡은 오리 ' + this.got + ' / ' + N_DUCK, W / 2, 172, { size: 12, align: 'center', color: c.navy, shadow: false, bold: true });
      if (this.st > 1.8) G.finishGame(this);
    }
    // 응원 · 말풍선 · 자막
    this.nextCheer -= dt;
    if (this.nextCheer <= 0 && !this.say && this.state !== 'end') { const [id, line] = CHEER[Math.floor(this.t / 6) % CHEER.length]; this.say = { id, line, t: 2 }; this.nextCheer = 8; }
    if (this.say) {
      this.say.t -= dt;
      const pos = { dochi: [590, 84], maru: [54, 164], haram: [86, 284], bomi: [568, 164], yoon: [590, 284] }[this.say.id];
      if (this.say.t > 0) G.ui.bubble(name(this.say.id) + ': ' + this.say.line, pos[0], pos[1], { size: 10 }); else this.say = null;
    }
    if (this.cap) { this.cap.t += dt; G.ui.caption(this.cap.str, W / 2, 90, this.cap.t, { size: 20, color: this.cap.color }); if (this.cap.t > 1.3) this.cap = null; }
    G.ui.drawParticles(dt);
  };

  // 위에서 본 노란 고무 오리 (가운데 x,y, 바라보는 방향 a, 크기 s)
  function drawDuckTop(ctx, x, y, a, s) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    const E = (cx, cy, rx, ry, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
    E(1, 2, 11, 9, 'rgba(27,22,48,0.25)');
    E(-1, 0, 11, 9, '#1b1630'); E(-1, 0, 10, 8, '#ffd23f'); E(-4, -3, 4, 2, '#ffe98a');
    E(6, 0, 6, 6, '#1b1630'); E(6, 0, 5, 5, '#ffd23f');
    ctx.fillStyle = '#1b1630'; ctx.fillRect(10, -2, 5, 4); ctx.fillStyle = '#ff8a3d'; ctx.fillRect(11, -1, 3, 2);
    ctx.fillStyle = '#1b1630'; ctx.fillRect(6, -4, 2, 2); ctx.fillRect(6, 2, 2, 2);
    ctx.restore();
  }
})();
