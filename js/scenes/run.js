// 중심 게임: 「녹화장 런」 — 세트장을 달리는 횡스크롤 점프 액션 (가로 640×360)
// 기본은 발판을 밟아 가는 점프, 코스 중간 '운명의 동전' 관문에서
//   행운 → 질주 구간(속도 발판 · 동전 길, 동전 2배), 벌칙 → 벌칙 구간(소품 장애물 · 떨어지는 물풍선)
// 멤버 다섯 명이 한 줄로 달리고, 맨 앞 멤버만 조작. 부딪히면 맨 앞 멤버가 잠시 빠지고 다음 멤버가 이어 달림.
// 체크포인트(큐 사인)를 지나면 빠졌던 멤버가 돌아옴. 퀴즈 문: 위·아래 두 길 중 정답 쪽으로 통과.
(function () {
  const D = () => G.data;
  const T = 16, ROWS = 23, GROUND = 19;
  const PW = 14, PH = 30;

  // ---------------- 코스 만들기 (EP.1 「첫 녹화」) ----------------
  function buildEp1() {
    const COLS = 266;
    const grid = [];
    for (let x = 0; x < COLS; x++) grid.push(new Array(ROWS).fill(0));
    const ground = (a, b, top = GROUND) => { for (let x = a; x <= b; x++) for (let y = top; y < ROWS; y++) grid[x][y] = 1; };
    const plat = (a, b, row) => { for (let x = a; x <= b; x++) grid[x][row] = 2; };
    const L = { cols: COLS, grid, coins: [], hazards: [], pads: [], springs: [], coinGates: [], quiz: [], checkpoints: [], sections: [] };
    const coin = (c, r, only) => L.coins.push({ x: c * T + 8, y: r * T + 8, only });
    const coinRow = (a, b, r, only) => { for (let c = a; c <= b; c++) coin(c, r, only); };
    const coinArc = (a, b, r0, h, only) => { for (let c = a; c <= b; c++) { const k = (c - a) / Math.max(1, b - a); coin(c, Math.round(r0 - Math.sin(k * Math.PI) * h), only); } };
    const hazard = (c, only) => L.hazards.push({ x: c * T + 2, y: GROUND * T - 14, w: 12, h: 14, only });
    // 퀴즈 문: 벽 한 칸, 위(9~11줄)와 아래(16~18줄)에 구멍
    const quizWall = (c) => { for (let y = 0; y < GROUND; y++) if (!(y >= 9 && y <= 11) && !(y >= 16 && y <= 18)) grid[c][y] = 3; L.quiz.push({ col: c }); };

    // 출발 · 첫 구간
    ground(0, 13); ground(17, 51);
    L.checkpoints.push({ col: 3, who: 'bomi', line: '카메라 돈다! 다들 뛰어!' });
    coinRow(6, 10, 17); coinArc(13, 17, 15, 3);
    plat(21, 25, 15); coinRow(21, 25, 14);
    hazard(30);
    plat(34, 36, 16); plat(37, 44, 12); coinRow(38, 43, 11);
    quizWall(45);
    plat(46, 50, 12);
    // 점프 구간
    plat(54, 56, 16); plat(58, 60, 14); plat(62, 63, 16);
    coinArc(54, 56, 15, 1); coinArc(58, 60, 13, 1); coin(62, 15); coin(63, 15);
    ground(64, 103);
    coinRow(67, 71, 17);
    // 운명의 동전 ①
    L.coinGates.push({ col: 80, sec: 0 });
    L.sections.push({ sec: 0, a: 82, b: 131 });
    L.pads.push({ col: 86, only: ['luck', 0] }, { col: 96, only: ['luck', 0] });
    coinRow(86, 100, 17, ['luck', 0]);
    [90, 94, 117, 124].forEach((c) => hazard(c, ['penalty', 0]));
    L.springs.push({ col: 102 });
    coinArc(104, 110, 11, 3, ['luck', 0]);
    ground(110, 151);
    plat(114, 117, 15); coinRow(114, 117, 14);
    // 두 번째 큐 · 퀴즈 문
    L.checkpoints.push({ col: 133, who: 'dochi', line: '잠깐… 이거 생각보다 길어요?' });
    plat(137, 139, 16); plat(140, 144, 12); coinRow(141, 144, 11);
    quizWall(145);
    plat(146, 150, 12);
    // 정밀 점프 구간
    plat(154, 155, 15); coin(154, 14); coin(155, 14);
    ground(158, 165); ground(166, 171, 16); ground(172, 175, 13);
    coinRow(167, 170, 15); coinRow(172, 175, 12);
    plat(178, 179, 12); coin(178, 11); coin(179, 11);
    ground(182, 214);
    plat(186, 189, 10); coinRow(186, 189, 9);
    // 운명의 동전 ②
    L.coinGates.push({ col: 194, sec: 1 });
    L.sections.push({ sec: 1, a: 196, b: 238 });
    L.pads.push({ col: 199, only: ['luck', 1] }, { col: 224, only: ['luck', 1] });
    coinRow(199, 211, 17, ['luck', 1]);
    [204, 209, 228, 235].forEach((c) => hazard(c, ['penalty', 1]));
    L.springs.push({ col: 213 });
    coinArc(215, 221, 11, 3, ['luck', 1]);
    ground(221, COLS - 1);
    // 마지막 큐 · 퀴즈 문 · 결승
    L.checkpoints.push({ col: 240, who: 'yoon', line: '거의 다 왔어요. 마지막 문제만!' });
    plat(243, 244, 16); plat(245, 247, 12); coinRow(245, 247, 11);
    quizWall(248);
    plat(249, 252, 12);
    coinRow(253, 256, 17);
    L.goal = 259;
    return L;
  }

  // ---------------- 장면 ----------------
  const R = (G.scenes.run = {});
  R.enter = function (arg) {
    this.stage = arg.stage;
    this.mod = { type: 'luck', label: '녹화 중', scoreMul: 1, hard: 1, fandom: 'A' };
    this.L = buildEp1();
    this.t = 0; this.cd = undefined; this.finished = false; this.state = 'play';
    this.score = 0; this.coinsGot = 0; this.quizOk = 0; this.luckN = 0; this.penN = 0;
    this.team = D().members.slice(); this.out = [];
    this.secResult = {};
    this.p = { x: 3 * T, y: GROUND * T - PH, vx: 0, vy: 0, face: 1, ground: false, coyote: 0, buf: 0, dash: 0, inv: 0, runT: 0 };
    this.hist = [];
    this.cp = 0; this.cpSeen = {}; this.cam = 0;
    this.drops = []; this.dropT = 0;
    this.say = null; this.cap = null;
    // 퀴즈: 스테이지 문제에서 3개, 정답 + 오답 하나를 위/아래 문에 무작위로
    const qs = G.shuffle(this.stage.quiz || []).slice(0, this.L.quiz.length);
    this.L.quiz.forEach((g, i) => {
      const q = qs[i] || { q: '?', a: ['정답', '오답'] };
      const wrong = G.pick(q.a.slice(1));
      g.q = q.q; g.ok = q.a[0]; g.top = Math.random() < 0.5 ? q.a[0] : wrong; g.bottom = g.top === q.a[0] ? wrong : q.a[0]; g.done = false;
    });
    this.L.coins.forEach((c) => (c.got = false));
    this.L.coinGates.forEach((g) => (g.done = false));
  };

  const active = (o, sr) => !o.only || sr[o.only[1]] === o.only[0];
  R.leader = function () { return D().cast[this.team[0]]; };
  R.solid = function (cx, cy) {
    if (cx < 0) return 1;
    if (cx >= this.L.cols) return 1;
    if (cy < 0 || cy >= ROWS) return 0;
    return this.L.grid[cx][cy];
  };
  R.secAt = function (x) { const c = x / T; const s = this.L.sections.find((s) => c >= s.a && c <= s.b); return s && this.secResult[s.sec] ? this.secResult[s.sec] : null; };

  R.hit = function () {
    const p = this.p;
    if (p.inv > 0 || this.state !== 'play') return;
    G.sfx('bad'); G.shake(0.25);
    const gone = this.team.shift(); this.out.push(gone);
    this.score = Math.max(0, this.score - 3);
    if (!this.team.length) return this.reshoot();
    p.inv = 1.3; p.vx = -p.face * 160; p.vy = -260;
    this.say = { who: this.team[0], line: G.pick(['내가 갈게!', '바통 넘겨!', '괜찮아, 이어 간다!']), t: 1.6 };
    this.cap = { str: D().cast[gone].name + ' 잠시 퇴장!', t: 0, color: G.ui.C.coral };
  };
  R.reshoot = function () {
    // 다섯 명 모두 빠지거나 낙하가 겹치면: 마지막 큐로 돌아가 재촬영
    this.team = this.team.concat(this.out); this.out = [];
    if (!this.team.length) this.team = D().members.slice();
    this.respawn();
    this.score = Math.max(0, this.score - 8);
    this.cap = { str: '재촬영!', t: 0, color: G.ui.C.coral };
  };
  R.respawn = function () {
    const c = this.L.checkpoints[this.cp].col, p = this.p;
    p.x = c * T; p.y = GROUND * T - PH - 2; p.vx = 0; p.vy = 0; p.inv = 1.2; p.dash = 0;
    this.hist = []; this.drops = [];
  };

  R.move = function (dt) {
    const p = this.p;
    // 가로
    p.x += p.vx * dt;
    const top = Math.floor(p.y / T), bot = Math.floor((p.y + PH - 1) / T);
    if (p.vx > 0) {
      const cx = Math.floor((p.x + PW) / T);
      for (let r = top; r <= bot; r++) { const s = this.solid(cx, r); if (s === 1 || s === 3) { p.x = cx * T - PW - 0.01; p.vx = 0; break; } }
    } else if (p.vx < 0) {
      const cx = Math.floor(p.x / T);
      for (let r = top; r <= bot; r++) { const s = this.solid(cx, r); if (s === 1 || s === 3) { p.x = (cx + 1) * T; p.vx = 0; break; } }
    }
    // 세로
    const prevBottom = p.y + PH;
    p.y += p.vy * dt;
    p.ground = false;
    const l = Math.floor(p.x / T), r = Math.floor((p.x + PW - 1) / T);
    if (p.vy >= 0) {
      const cy = Math.floor((p.y + PH) / T);
      for (let c = l; c <= r; c++) {
        const s = this.solid(c, cy);
        if (s === 1 || s === 3 || (s === 2 && prevBottom <= cy * T + 1)) { p.y = cy * T - PH; p.vy = 0; p.ground = true; break; }
      }
    } else {
      const cy = Math.floor(p.y / T);
      for (let c = l; c <= r; c++) { const s = this.solid(c, cy); if (s === 1 || s === 3) { p.y = (cy + 1) * T; p.vy = 0; break; } }
    }
  };

  R.update = function (dt) {
    const p = this.p, L = this.L, c = G.ui.C, K = G.input.keys;
    const sec = this.secAt(p.x + PW / 2);
    const left = K.has('ArrowLeft') || K.has('KeyA'), right = K.has('ArrowRight') || K.has('KeyD');
    const held = K.has('Space') || K.has('ArrowUp') || K.has('KeyW') || K.has('KeyZ');
    if (G.pressed('Space', 'ArrowUp', 'KeyW', 'KeyZ')) p.buf = 0.12;
    if (G.pressed('KeyX', 'ShiftLeft', 'ShiftRight') && this.team.length > 1) {
      this.team.push(this.team.shift()); G.sfx('blip');
      this.say = { who: this.team[0], line: G.pick(['교대!', '나 나간다!', '맡겨 줘!']), t: 1.2 };
    }
    // 달리기: 누르고 있으면 점점 빨라짐 (질주 구간은 최고 속도가 높음)
    const acc = p.ground ? 1000 : 700;
    if (right) { p.vx += acc * dt; p.face = 1; }
    else if (left) { p.vx -= acc * dt; p.face = -1; }
    else { const f = (p.ground ? 1300 : 260) * dt; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; }
    const maxV = p.dash > 0 ? 330 : sec === 'luck' ? 235 : 165;
    if (Math.abs(p.vx) > maxV) p.vx = Math.sign(p.vx) * Math.max(maxV, Math.abs(p.vx) - 500 * dt);
    p.dash = Math.max(0, p.dash - dt);
    // 점프: 코요테 타임 · 입력 버퍼 · 짧게 누르면 낮게
    p.coyote = p.ground ? 0.09 : Math.max(0, p.coyote - dt);
    p.buf = Math.max(0, p.buf - dt);
    if (p.buf > 0 && p.coyote > 0) { p.vy = sec === 'luck' ? -500 : -470; p.buf = 0; p.coyote = 0; G.sfx('jump'); }
    if (!held && p.vy < -170) p.vy = -170;
    p.vy = Math.min(720, p.vy + 1400 * dt);
    // 두 번에 나눠 움직여 벽을 뚫지 않게
    this.move(dt / 2); this.move(dt / 2);
    p.inv = Math.max(0, p.inv - dt);
    if (Math.abs(p.vx) > 5 && p.ground) p.runT += dt * (0.6 + Math.abs(p.vx) / 200);

    const cx = p.x + PW / 2, by = p.y + PH;
    // 낙하
    if (p.y > G.H + 40) {
      G.sfx('bad'); G.shake(0.3);
      const gone = this.team.shift(); this.out.push(gone);
      if (!this.team.length) return this.reshoot();
      this.cap = { str: D().cast[gone].name + ' 낙하! 잠시 퇴장', t: 0, color: c.coral };
      this.respawn();
      return;
    }
    // 동전
    for (const co of L.coins) {
      if (co.got || !active(co, this.secResult)) continue;
      if (Math.abs(co.x - cx) < 12 && Math.abs(co.y - (p.y + PH / 2)) < 20) {
        co.got = true; this.coinsGot++;
        const inLuck = this.secAt(co.x) === 'luck';
        this.score += inLuck ? 2 : 1; G.sfx('blip');
      }
    }
    // 소품 장애물
    for (const h of L.hazards) {
      if (!active(h, this.secResult)) continue;
      if (p.x < h.x + h.w && p.x + PW > h.x && p.y < h.y + h.h && by > h.y + 2) this.hit();
    }
    // 속도 발판 · 점프대
    for (const pd of L.pads) {
      if (!active(pd, this.secResult)) continue;
      if (p.ground && cx > pd.col * T && cx < pd.col * T + 2 * T && Math.abs(by - GROUND * T) < 2) { if (p.dash <= 0) G.sfx('jump'); p.dash = 0.8; p.vx = Math.max(p.vx, 300); }
    }
    for (const sp of L.springs) {
      if (p.vy >= 0 && cx > sp.col * T && cx < sp.col * T + T && by >= GROUND * T - 6 && by <= GROUND * T + 1) { p.vy = -760; G.sfx('jump'); sp.boing = 0.3; }
    }
    // 떨어지는 물풍선 (벌칙 구간)
    if (sec === 'penalty') {
      this.dropT -= dt;
      if (this.dropT <= 0) { this.dropT = G.rand(0.7, 1.1); this.drops.push({ x: p.x + G.rand(70, 230) * Math.max(0.5, p.face), y: 34, vy: 0 }); }
    }
    for (const d of this.drops) {
      d.vy += 520 * dt; d.y += d.vy * dt;
      if (!d.pop && Math.abs(d.x - cx) < 12 && d.y > p.y - 4 && d.y < by) { d.pop = 0.01; this.hit(); }
      const gy = Math.floor(d.y / T), gx = Math.floor(d.x / T);
      if (!d.pop && (this.solid(gx, gy) === 1 || this.solid(gx, gy) === 2)) d.pop = 0.01;
      if (d.pop) d.pop += dt;
    }
    this.drops = this.drops.filter((d) => (!d.pop || d.pop < 0.25) && d.y < G.H + 20);
    // 큐 사인(체크포인트)
    L.checkpoints.forEach((cp, i) => {
      if (this.cpSeen[i] || cx < cp.col * T) return;
      this.cpSeen[i] = true; this.cp = i;
      if (this.out.length) { this.team = this.team.concat(this.out); this.out = []; this.cap = { str: '멤버 복귀!', t: 0, color: c.mint }; }
      const who = this.team.includes(cp.who) ? cp.who : this.team[0];
      this.say = { who, line: cp.line, t: 2.6 };
      if (i > 0) G.sfx('good');
    });
    // 운명의 동전 관문
    for (const g of L.coinGates) {
      if (g.done || cx < g.col * T + 8) continue;
      g.done = true; this.state = 'gate'; this.gate = { g, phase: 'choose', t: 0 }; this.cap = null; this.say = null;
      p.vx = 0; G.sfx('blip'); G.ui.reset();
    }
    // 퀴즈 문: 벽을 지나는 순간 위/아래 판정
    for (const q of L.quiz) {
      if (q.done || cx < q.col * T + T) continue;
      q.done = true;
      const pick = by <= 12 * T + 4 ? q.top : q.bottom;
      if (pick === q.ok) { this.score += 10; this.quizOk++; G.sfx('good'); G.ui.burst(cx - this.cam, p.y, 14); this.cap = { str: '정답!', t: 0, color: c.sun }; }
      else { G.sfx('bad'); this.cap = { str: '땡! 정답은 「' + q.ok + '」', t: 0, color: c.coral }; }
    }
    // 결승
    if (cx >= L.goal * T) {
      this.state = 'goal'; this.gt = 0; G.sfx('win');
      const timeBonus = G.clamp(Math.round((130 - this.t) / 4), 0, 15);
      this.score += this.team.length * 4 + timeBonus;
      this.mod.type = this.penN > this.luckN ? 'penalty' : 'luck';
      this.mod.fandom = this.mod.type === 'penalty' ? 'B' : 'A';
      G.ui.burst(320, 120, 30);
      return;
    }
    // 구간 이름 (위 HUD 가운데)
    this.mod.label = sec === 'luck' ? '질주 구간! 동전 ×2' : sec === 'penalty' ? '벌칙 구간! 물풍선 주의' : '녹화 중';
    this.mod.type = sec === 'penalty' ? 'penalty' : 'luck';
    // 뒤따르는 멤버용 기록
    this.hist.unshift({ x: p.x, y: p.y, face: p.face, run: p.runT, moving: Math.abs(p.vx) > 5, air: !p.ground });
    if (this.hist.length > 80) this.hist.pop();
  };

  // ---------------- 그리기 ----------------
  R.drawTiles = function () {
    const L = this.L, c = G.ui.C, cam = this.cam;
    const a = Math.max(0, Math.floor(cam / T)), b = Math.min(L.cols - 1, Math.ceil((cam + G.W) / T));
    for (let x = a; x <= b; x++) for (let y = 0; y < ROWS; y++) {
      const s = L.grid[x][y]; if (!s) continue;
      const sx = x * T - cam, sy = y * T;
      if (s === 1) {
        const topTile = y === 0 || L.grid[x][y - 1] !== 1;
        if (topTile) { G.rect(sx, sy, T, T, c.navy); G.rect(sx, sy + 2, T, T - 2, '#ffe7b0'); G.rect(sx, sy + 2, T, 3, c.sun); if (x % 2 === 0) G.rect(sx + 6, sy + 9, 4, 2, '#f0cf8a'); }
        else { G.rect(sx, sy, T, T, (x + y) % 2 ? '#e8c27f' : '#e1b874'); }
        if (x === 0 || L.grid[x - 1][y] !== 1) G.rect(sx, sy, 2, T, c.navy);
        if (x === L.cols - 1 || L.grid[x + 1][y] !== 1) G.rect(sx + T - 2, sy, 2, T, c.navy);
      } else if (s === 2) {
        G.rect(sx, sy, T, 8, c.navy); G.rect(sx, sy + 1, T, 5, c.mint); G.rect(sx, sy + 1, T, 1, '#8ff0dd');
        if (L.grid[x - 1] && L.grid[x - 1][y] !== 2) G.rect(sx, sy, 2, 8, c.navy);
        if (L.grid[x + 1] && L.grid[x + 1][y] !== 2) G.rect(sx + T - 2, sy, 2, 8, c.navy);
      } else if (s === 3) {
        G.rect(sx, sy, T, T, c.navy); G.rect(sx + 2, sy, T - 4, T, (y % 2) ? c.coral : '#ff8285');
      }
    }
  };
  R.draw = function (dt) {
    const ctx = G.ctx, W = G.W, c = G.ui.C, L = this.L, p = this.p, cam = this.cam;
    G.art.bg(ctx, 'stage', this.t);
    G.rect(0, 0, W, G.H, 'rgba(255,246,224,0.18)');
    // 구간 배경 띠
    for (const s of L.sections) {
      const r = this.secResult[s.sec]; if (!r) continue;
      const x0 = s.a * T - cam, x1 = (s.b + 1) * T - cam; if (x1 < 0 || x0 > W) continue;
      G.rect(x0, 36, x1 - x0, GROUND * T - 36, r === 'luck' ? 'rgba(255,210,63,0.16)' : 'rgba(142,124,240,0.18)');
    }
    this.drawTiles();
    // 큐 사인 깃발
    L.checkpoints.forEach((cp, i) => {
      const x = cp.col * T - cam; if (x < -20 || x > W + 20) return;
      G.rect(x, GROUND * T - 44, 3, 44, c.navy);
      G.ui.shape(x + 3, GROUND * T - 44, 26, 14, c.navy, 2); G.ui.shape(x + 4, GROUND * T - 43, 24, 12, this.cpSeen[i] ? c.mint : c.sun, 2);
      G.text('큐', x + 16, GROUND * T - 37, { size: 9, align: 'center', base: 'middle', color: c.navy, shadow: false, bold: true });
    });
    // 속도 발판 · 점프대
    for (const pd of L.pads) {
      if (!active(pd, this.secResult)) continue;
      const x = pd.col * T - cam, y = GROUND * T - 4;
      G.rect(x, y, 2 * T, 4, c.navy); G.rect(x + 1, y + 1, 2 * T - 2, 2, c.sun);
      for (let k = 0; k < 3; k++) { const ax = x + 6 + k * 9 + ((this.t * 30) % 9); G.rect(ax, y - 5, 2, 4, c.coral); G.rect(ax + 2, y - 4, 2, 2, c.coral); }
    }
    for (const sp of L.springs) {
      const x = sp.col * T - cam, sq = sp.boing > 0 ? 3 : 0; sp.boing = Math.max(0, (sp.boing || 0) - dt);
      G.rect(x + 1, GROUND * T - 10 + sq, T - 2, 4, c.navy); G.rect(x + 2, GROUND * T - 9 + sq, T - 4, 2, c.coral);
      G.rect(x + 5, GROUND * T - 6 + sq, 6, 6 - sq, c.navy);
    }
    // 동전
    for (const co of L.coins) {
      if (co.got || !active(co, this.secResult)) continue;
      const x = co.x - cam; if (x < -10 || x > W + 10) continue;
      G.art.coin(ctx, x, co.y + Math.sin(this.t * 4 + co.x) * 1.5, 6, this.t * 4 + co.x * 0.05, '');
    }
    // 소품 장애물 (빨간 고깔)
    for (const h of L.hazards) {
      if (!active(h, this.secResult)) continue;
      const x = h.x - cam; if (x < -20 || x > W + 20) continue;
      G.rect(x - 1, h.y + h.h - 3, h.w + 2, 3, c.navy);
      for (let k = 0; k < h.h - 3; k++) { const w = Math.max(2, Math.round((k / (h.h - 3)) * h.w)); G.rect(x + (h.w - w) / 2, h.y + k, w, 1, k % 5 === 3 ? '#fff' : c.coral); }
    }
    // 운명의 동전 관문
    for (const g of L.coinGates) {
      const x = g.col * T - cam + 8; if (x < -40 || x > W + 40) continue;
      G.rect(x - 10, GROUND * T - 14, 20, 14, c.navy); G.rect(x - 8, GROUND * T - 12, 16, 10, c.purple);
      if (!g.done) G.art.coin(ctx, x, GROUND * T - 36 + Math.sin(this.t * 3) * 3, 14, this.t * 2, '?');
      else G.art.coin(ctx, x, GROUND * T - 36, 14, 0, this.secResult[g.sec] === 'luck' ? '앞' : '뒤');
    }
    // 퀴즈 문 표지
    for (const q of L.quiz) {
      const x = q.col * T - cam; if (x < -200 || x > W + 60) continue;
      const tag = (label, y) => G.ui.chip(x + 8, y, label, { align: 'center', bg: q.done ? (label === q.ok ? c.mint : '#d8d1c2') : '#fff', size: 9 });
      tag(q.top, 8 * T - 14); tag(q.bottom, 15 * T - 14);
    }
    // 결승 아치
    { const x = L.goal * T - cam;
      if (x > -80 && x < W + 80) {
        G.rect(x - 4, GROUND * T - 96, 6, 96, c.navy); G.rect(x + 66, GROUND * T - 96, 6, 96, c.navy);
        G.ui.shape(x - 8, GROUND * T - 112, 84, 24, c.navy, 3); G.ui.shape(x - 6, GROUND * T - 110, 80, 20, c.coral, 2);
        G.text('녹화 종료', x + 34, GROUND * T - 100, { size: 11, align: 'center', base: 'middle', color: '#fff', shadow: false, bold: true });
      } }
    // 멤버 (뒤따르는 사람부터)
    const S = 1.5;
    for (let i = this.team.length - 1; i >= 1; i--) {
      const h = this.hist[Math.min(this.hist.length - 1, i * 9)]; if (!h) continue;
      const x = h.x + PW / 2 - cam - i * 2;
      G.art.char(ctx, D().cast[this.team[i]], x, h.y + PH + 1, S, h.moving ? { run: h.run + i * 0.13, flip: h.face < 0 } : { t: this.t, flip: h.face < 0 });
    }
    if (!(p.inv > 0 && Math.floor(this.t * 16) % 2)) {
      const o = Math.abs(p.vx) > 5 || !p.ground ? { run: p.runT, flip: p.face < 0 } : { t: this.t, flip: p.face < 0 };
      G.art.char(ctx, this.leader(), p.x + PW / 2 - cam, p.y + PH + 1, S, o);
    }
    if (p.dash > 0) for (let k = 1; k <= 3; k++) G.rect(p.x + PW / 2 - cam - p.face * (10 + k * 8), p.y + 8 + k * 5, 6, 2, 'rgba(255,255,255,0.8)');
    // 물풍선
    for (const d of this.drops) {
      const x = d.x - cam;
      if (d.pop) { G.rect(x - 8, d.y - 2, 4, 2, c.sky); G.rect(x + 4, d.y - 2, 4, 2, c.sky); G.rect(x - 2, d.y - 6, 4, 2, c.sky); continue; }
      G.rect(x - 5, d.y - 6, 10, 10, c.navy); G.rect(x - 4, d.y - 5, 8, 8, c.sky); G.rect(x - 2, d.y - 4, 2, 2, '#fff'); G.rect(x - 1, d.y + 4, 2, 2, c.navy);
    }
    // 말풍선 · 자막
    if (this.say && this.say.t > 0) {
      let sx = p.x + PW / 2 - cam, sy = p.y - 30;
      const k = this.team.indexOf(this.say.who);
      if (k > 0) { const h = this.hist[Math.min(this.hist.length - 1, k * 9)]; if (h) { sx = h.x + PW / 2 - cam; sy = h.y - 30; } }
      G.ui.bubble(D().cast[this.say.who].name + ': ' + this.say.line, sx, Math.max(60, sy), { size: 10 });
    }
    if (this.cap) G.ui.caption(this.cap.str, W / 2, 92, this.cap.t, { size: 20, color: this.cap.color });
    // 퀴즈 문 질문 띠 (가까이 가면)
    const near = L.quiz.find((q) => !q.done && q.col * T - (p.x + PW / 2) < 15 * T && q.col * T - (p.x + PW / 2) > -T);
    if (near) {
      G.ui.panel(120, 40, 400, 26, { shadow: 3 });
      G.text('Q. ' + near.q, 320, 53, { size: 11, align: 'center', base: 'middle', color: c.navy, shadow: false, bold: true });
      G.text('정답 쪽 문(위·아래)으로 지나가세요', 320, 74, { size: 9, align: 'center', color: c.navy, shadow: false, bold: true });
    }
    G.gameHud(this);
    // 출연 멤버 칩
    let mx = 8;
    D().members.forEach((id) => {
      const on = this.team.includes(id), lead = this.team[0] === id;
      mx += G.ui.chip(mx, G.H - 20, D().cast[id].name, { bg: lead ? c.sun : on ? '#fff' : '#b9b3c6', fg: on ? c.navy : '#6f6884', size: 9 }) + 3;
    });
    G.ui.hints([['←→', '달리기'], ['Space', '점프'], ['X', '교대']], { x: W - 214, y: G.H - 19 });
  };

  R.drawGate = function (dt) {
    const g = this.gate, c = G.ui.C, W = G.W;
    g.t += dt;
    G.rect(0, 32, W, G.H - 32, 'rgba(27,22,48,0.55)');
    G.ui.caption('운명의 동전', W / 2, 74, g.t, { size: 26, rot: -0.04, color: c.sun });
    if (g.phase === 'choose') {
      G.art.coin(G.ctx, W / 2, 142, 34, Math.sin(g.t * 1.5) * 0.5, '?');
      G.ui.panel(150, 186, 340, 40);
      G.text('맞히면 질주 구간 · 틀리면 벌칙 구간', W / 2, 194, { size: 12, align: 'center', color: c.navy, shadow: false, bold: true });
      G.text('질주: 속도 발판 · 동전 ×2   벌칙: 고깔 · 물풍선', W / 2, 211, { size: 9, align: 'center', color: c.sub, shadow: false });
      const pick = (f) => { g.call = f; g.face = Math.random() < 0.5 ? '앞' : '뒤'; g.phase = 'flip'; g.ft = 0; G.sfx('jump'); };
      if (G.ui.button(184, 240, 130, 38, '앞면', { key: 'ArrowLeft', ownsKey: ['ArrowLeft', 'ArrowRight'], size: 16, hint: '←' })) pick('앞');
      if (G.ui.button(326, 240, 130, 38, '뒷면', { key: 'ArrowRight', ownsKey: ['ArrowLeft', 'ArrowRight'], size: 16, variant: 'accent', hint: '→' })) pick('뒤');
    } else if (g.phase === 'flip') {
      g.ft += dt;
      const k = Math.min(1, g.ft / 1.1);
      const spin = (1 - Math.pow(1 - k, 2)) * Math.PI * 12 + (g.face === '뒤' ? Math.PI : 0);
      G.art.coin(G.ctx, W / 2, 142 - Math.sin(k * Math.PI) * 50, 34, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
      if (k >= 1) {
        const luck = g.call === g.face;
        this.secResult[g.g.sec] = luck ? 'luck' : 'penalty';
        if (luck) this.luckN++; else this.penN++;
        g.phase = 'done'; g.dt0 = g.t;
        G.sfx(luck ? 'good' : 'bad'); if (!luck) G.shake(0.25);
        G.ui.burst(W / 2, 142, 20, luck ? [c.sun, '#fff', c.mint] : [c.coral, c.purple, '#fff']);
      }
    } else {
      const luck = this.secResult[g.g.sec] === 'luck';
      G.art.coin(G.ctx, W / 2, 142, 34, 0, g.face);
      G.ui.caption(g.face + '면! ' + (luck ? '질주 구간 열림!' : '벌칙 구간 당첨…'), W / 2, 206, g.t - g.dt0, { size: 22, color: luck ? c.sun : c.coral });
      if (g.t - g.dt0 > 1.1) {
        this.state = 'play';
        this.say = { who: this.team[0], line: luck ? '바람 탔다! 달려!' : '왜 하필 지금이야…', t: 1.8 };
      }
    }
    G.ui.drawParticles(dt);
  };

  R.frame = function (dt) {
    this.t += dt;
    const p = this.p;
    if (this.cap) this.cap.t += dt;
    if (this.cap && this.cap.t > 1.6) this.cap = null;
    if (this.say) { this.say.t -= dt; if (this.say.t <= 0) this.say = null; }
    const look = this.state === 'play' ? p.face * Math.min(80, Math.abs(p.vx) * 0.35) : 0;
    const target = G.clamp(p.x + PW / 2 - 230 + look, 0, this.L.cols * T - G.W);
    this.cam += (target - this.cam) * Math.min(1, dt * 8);
    this.draw(dt);
    if (!G.countdown(this, dt)) return;
    if (this.state === 'play') { this.update(dt); G.ui.drawParticles(dt); }
    else if (this.state === 'gate') this.drawGate(dt);
    else if (this.state === 'goal') {
      this.gt += dt;
      G.ui.caption('녹화 종료!', G.W / 2, 150, this.gt, { size: 34, color: G.ui.C.sun });
      G.ui.drawParticles(dt);
      if (this.gt > 1.6) G.finishGame(this);
    }
  };
})();
