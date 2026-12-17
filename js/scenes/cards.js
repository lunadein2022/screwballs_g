// 중심 게임 시제품: 「동전 카드 녹화」 (EP.1) — 가로 640×360
// 녹화 1회 = 미션 5개. 매 미션마다 손패(멤버 카드 4장)에서 최대 3장을 내고 동전을 던짐.
//   카드의 면(앞/뒤)이 동전과 같으면 '행운': 웃음 ×2 (동전지갑)
//   다르면 '벌칙': 타이밍 한 번 — 성공하면 웃음 +2씩 (저금통), 실패하면 그 카드는 0
//   서로 다른 멤버를 함께 내면 '케미': 한 명 늘 때마다 웃음 +1
// 미션의 목표 웃음(6→14)을 넘기면 클리어, 못 넘기면 NG. NG 3번이면 녹화 중단. 벌칙 타이밍은 미션이 갈수록 좁고 빨라짐.
// 미션의 목표 웃음을 넘기면 클리어. 카드 능력·케미는 게임 규칙일 뿐, 실제 인물에 대한 설명이 아님. 대사는 모두 창작.
(function () {
  const D = () => G.data;
  const MISSIONS = [
    { title: '오프닝 인사', goal: 6 },
    { title: '동전 퀴즈 코너', goal: 8 },
    { title: '몸풀기 게임', goal: 10 },
    { title: '복불복 벌칙 타임', goal: 12 },
    { title: '클로징 한마디', goal: 14 },
  ];
  // 미션을 못 채우면 NG. NG가 3번이면 녹화 중단
  const NG_MAX = 3;
  // 멤버마다 두 장: 앞면 카드 하나, 뒷면 카드 하나 (웃음 값만 다름)
  const DECK = [
    ['maru', '앞', 2], ['maru', '뒤', 3], ['bomi', '앞', 3], ['bomi', '뒤', 2], ['dochi', '앞', 2], ['dochi', '뒤', 2],
    ['yoon', '앞', 1], ['yoon', '뒤', 3], ['haram', '앞', 3], ['haram', '뒤', 1],
  ];
  const LUCK = ['이게 되네?', '분량 챙겼다!', '오늘 좀 되는데?', '박수 주세요!'];
  const PEN = ['왜 나만!', '이건 편집해 줘…', '벌칙 각이다!', '잠깐, 다시 해!'];
  const PEN_OK = ['버텼다!', '웃음은 챙겼지?', '이게 예능이지!'];

  const faceName = (f) => (f === '앞' ? '앞면' : '뒷면');
  const K = (G.scenes.cards = {});
  K.enter = function (arg) {
    this.stage = arg.stage;
    this.mod = { type: 'luck', label: '미션 1/5', scoreMul: 1, hard: 1, fandom: 'A' };
    this.t = 0; this.cd = undefined; this.finished = false;
    this.score = 0; this.round = 0; this.luckN = 0; this.penN = 0; this.clearN = 0; this.ng = 0; this.aborted = false;
    this.draw = G.shuffle(DECK.map(([id, face, pow], i) => ({ id, face, pow, key: i })));
    this.discard = []; this.hand = [];
    this.refill();
    this.startRound();
  };
  K.refill = function () {
    while (this.hand.length < 4) {
      if (!this.draw.length) { this.draw = G.shuffle(this.discard); this.discard = []; }
      if (!this.draw.length) break;
      this.hand.push(this.draw.pop());
    }
  };
  K.startRound = function () {
    this.m = MISSIONS[this.round];
    this.state = 'pick'; this.st = 0;
    this.sel = []; this.played = []; this.laugh = 0; this.shown = 0; this.say = []; this.cap = null;
    this.mod.label = '미션 ' + (this.round + 1) + '/' + MISSIONS.length;
    G.ui.reset();
  };
  const chem = (cards) => Math.max(0, new Set(cards.map((c) => c.id)).size - 1);
  K.toggle = function (i) {
    const c = this.hand[i]; if (!c) return;
    const k = this.sel.indexOf(c);
    if (k >= 0) this.sel.splice(k, 1);
    else if (this.sel.length < 3) this.sel.push(c);
    else { G.sfx('bad'); return; }
    G.sfx('blip');
  };
  K.play = function () {
    this.played = this.sel.slice();
    this.hand = this.hand.filter((c) => !this.played.includes(c));
    this.coin = Math.random() < 0.5 ? '앞' : '뒤';
    this.state = 'flip'; this.st = 0; G.sfx('jump');
  };
  K.reveal = function () {
    const c = G.ui.C;
    this.luckCards = this.played.filter((x) => x.face === this.coin);
    this.penCards = this.played.filter((x) => x.face !== this.coin);
    this.laugh = this.luckCards.reduce((a, x) => a + x.pow * 2, 0) + this.penCards.reduce((a, x) => a + x.pow, 0) + chem(this.played);
    if (this.luckCards.length) this.luckN++;
    if (this.penCards.length) this.penN++;
    this.say = [];
    if (this.luckCards[0]) this.say.push({ id: this.luckCards[0].id, line: G.pick(LUCK) });
    if (this.penCards[0] && !this.say.some((x) => x.id === this.penCards[0].id)) this.say.push({ id: this.penCards[0].id, line: G.pick(PEN) });
    G.sfx(this.luckCards.length >= this.penCards.length ? 'good' : 'bad');
    if (this.penCards.length) G.shake(0.2);
    G.ui.burst(320, 128, 18, this.luckCards.length ? [c.sun, '#fff', c.mint] : [c.coral, c.purple, '#fff']);
    this.state = 'reveal'; this.st = 0;
  };
  K.startPenalty = function () {
    this.state = 'penalty'; this.st = 0;
    this.zoneW = 0.18 - this.round * 0.02; this.zone = G.rand(0.1, 0.9 - this.zoneW); this.pen = null;
    this.barSpeed = 0.9 + this.round * 0.25;
  };
  K.endPenalty = function (ok) {
    this.pen = ok;
    if (ok) {
      // 벌칙을 버티면: 벌칙 카드의 원래 웃음 + 장당 2
      this.laugh += this.penCards.length * 2;
      this.say = [{ id: this.penCards[0].id, line: G.pick(PEN_OK) }];
      G.sfx('good'); G.ui.burst(320, 170, 14, [G.ui.C.coral, '#fff']);
    } else {
      // 실패: 벌칙 카드 웃음은 날아감
      this.laugh = Math.max(0, this.laugh - this.penCards.reduce((a, x) => a + x.pow + 1, 0));
      G.sfx('bad'); G.shake(0.25);
    }
    this.state = 'tally'; this.st = 0; this.shown = 0;
  };
  K.finishRound = function () {
    const clear = this.laugh >= this.m.goal;
    if (clear) this.clearN++; else this.ng++;
    this.score += clear ? 10 + (this.laugh - this.m.goal) * 2 : this.laugh;
    this.discard.push(...this.played);
    this.round++;
    if (this.ng >= NG_MAX) this.aborted = true;
    if (this.round >= MISSIONS.length || this.aborted) {
      this.mod.type = this.penN > this.luckN ? 'penalty' : 'luck';
      this.mod.fandom = this.mod.type === 'penalty' ? 'B' : 'A';
      this.state = 'end'; this.st = 0; this.cap = null; this.say = []; G.sfx('win');
      return;
    }
    this.refill();
    this.startRound();
  };

  // ---------------- 그리기 ----------------
  K.drawCard = function (card, x, y, o = {}) {
    const c = G.ui.C, w = 92, h = 96;
    const lift = o.sel ? -10 : o.hover ? -4 : 0;
    const yy = y + lift;
    G.ui.panel(x, yy, w, h, { border: o.sel ? c.coral : c.navy, fill: o.dim ? '#e6e0d2' : c.paper, shadow: o.sel ? 5 : 3, header: card.face === '앞' ? c.sun : c.coral, headerH: 18 });
    G.art.coin(G.ctx, x + 13, yy + 11, 7, 0, card.face);
    G.text(faceName(card.face) + ' 카드', x + 24, yy + 6, { size: 9, color: card.face === '앞' ? c.navy : '#fff', shadow: false, bold: true });
    G.art.char(G.ctx, D().cast[card.id], x + w / 2, yy + 62, 1.0, { t: this.t, still: true });
    G.text(D().cast[card.id].name, x + w / 2, yy + 65, { size: 10, align: 'center', color: c.navy, shadow: false, bold: true });
    G.text('웃음 +' + card.pow, x + w / 2, yy + 85, { size: 9, align: 'center', base: 'middle', color: c.coralD, shadow: false, bold: true });
    if (o.num) { G.ui.shape(x + w - 16, yy + 2, 14, 14, c.navy, 2); G.text(o.num, x + w - 9, yy + 9, { size: 9, align: 'center', base: 'middle', color: '#fff', shadow: false, bold: true }); }
    if (o.tag) G.ui.chip(x + w / 2, yy - 20, o.tag, { align: 'center', bg: o.tagBg, fg: o.tagFg || c.navy, size: 9 });
  };

  K.frame = function (dt) {
    this.t += dt; this.st += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    G.art.bg(ctx, 'stage', this.t);
    // 무대 위 멤버: 낸 카드의 멤버가 앞으로 나와 반응
    const playedIds = this.played.map((x) => x.id);
    D().members.forEach((id, k) => {
      const x = 120 + k * 100;
      const on = playedIds.includes(id) && this.state !== 'pick';
      const lucky = on && this.luckCards && this.luckCards.some((x) => x.id === id);
      const pen = on && this.penCards && this.penCards.some((x) => x.id === id);
      const mood = this.state === 'reveal' || this.state === 'tally' ? (lucky ? 'happy' : pen ? 'shock' : 'normal') : 'normal';
      G.art.char(ctx, D().cast[id], x, on ? 236 : 226, 2.1, { t: this.t, mood, pose: lucky && this.state !== 'flip' ? 'cheer' : null });
    });
    G.gameHud(this);
    if (!G.countdown(this, dt)) return;

    // 미션 띠
    G.ui.panel(16, 40, 608, 30, { shadow: 3 });
    const mw = G.ui.chip(24, 46, '미션 ' + (this.round < MISSIONS.length ? this.round + 1 : MISSIONS.length) + '/' + MISSIONS.length, { bg: c.coral, fg: '#fff', size: 10 });
    G.text(this.m.title, 32 + mw, 49, { size: 13, color: c.navy, shadow: false, bold: true });
    G.text('목표 웃음 ' + this.m.goal, 612, 55, { size: 12, align: 'right', base: 'middle', color: c.coralD, shadow: false, bold: true });
    G.text('NG', 452, 55, { size: 10, align: 'right', base: 'middle', color: c.navy, shadow: false, bold: true });
    for (let i = 0; i < NG_MAX; i++) { G.ui.shape(458 + i * 14, 49, 11, 11, c.navy, 2); G.ui.shape(459 + i * 14, 50, 9, 9, i < this.ng ? c.coral : '#fff', 2); }

    // 웃음 막대
    const shownLaugh = this.state === 'tally' || this.state === 'end' ? this.shown : this.state === 'pick' ? 0 : this.laugh;
    const barMax = Math.max(this.m.goal + 4, this.laugh);
    G.ui.bar(16, 244, 608, 10, shownLaugh / barMax, { fill: shownLaugh >= this.m.goal ? c.mint : c.sun });
    const gx = 16 + Math.round(606 * (this.m.goal / barMax));
    G.rect(gx, 240, 2, 18, c.coral);
    G.text('웃음 ' + Math.floor(shownLaugh), 20, 230, { size: 10, color: c.navy, shadow: false, bold: true });

    if (this.state === 'pick') this.framePick(dt);
    else if (this.state === 'flip') this.frameFlip(dt);
    else if (this.state === 'reveal') this.frameReveal(dt);
    else if (this.state === 'penalty') this.framePenalty(dt);
    else if (this.state === 'tally') this.frameTally(dt);
    else if (this.state === 'end') {
      this.drawPlayed();
      G.ui.caption(this.aborted ? '녹화 중단!' : '녹화 종료!', W / 2, 150, this.st, { size: 34, color: this.aborted ? c.coral : c.sun });
      G.text(this.aborted ? 'NG ' + NG_MAX + '번… 오늘 녹화는 여기까지' : '미션 ' + this.clearN + ' / ' + MISSIONS.length + ' 클리어', W / 2, 184, { size: 12, align: 'center', color: '#fff', bold: true });
      if (this.st > 1.6) G.finishGame(this);
    }
    // 말풍선
    if (this.state === 'reveal' || this.state === 'tally') {
      this.say.forEach((s, i) => {
        const k = D().members.indexOf(s.id);
        G.ui.bubble(D().cast[s.id].name + ': ' + s.line, 120 + k * 100, 150 + i * 8, { size: 10 });
      });
    }
    if (this.cap) G.ui.caption(this.cap.str, W / 2, 112, this.st, { size: 26, color: this.cap.color });
    G.ui.drawParticles(dt);
  };

  K.framePick = function () {
    const c = G.ui.C, inp = G.input;
    this.hand.forEach((card, i) => {
      const x = 16 + i * 100, y = 262;
      const hover = G.hit(inp.pos, x, y - 10, 92, 106);
      const sel = this.sel.includes(card);
      this.drawCard(card, x, y, { sel, hover, num: String(i + 1) });
      if (G.hit(inp.tap, x, y - 10, 92, 106)) { inp.tap = null; this.toggle(i); }
      if (G.pressed('Digit' + (i + 1), 'Numpad' + (i + 1))) this.toggle(i);
    });
    // 예상 웃음 (동전 결과 전)
    const base = this.sel.reduce((a, x) => a + x.pow, 0), ch = chem(this.sel);
    G.ui.panel(424, 262, 200, 40, { shadow: 3 });
    G.text('고른 카드 ' + this.sel.length + '/3 · 케미 +' + ch, 524, 270, { size: 10, align: 'center', color: c.navy, shadow: false, bold: true });
    G.text('맞으면 ×2 · 다르면 벌칙 · 숫자 1~4', 524, 286, { size: 9, align: 'center', color: c.sub, shadow: false });
    if (G.ui.button(424, 310, 200, 40, this.sel.length ? '녹화! 동전 던지기 ▶' : '카드를 골라 주세요', { variant: 'accent', size: 13, disabled: !this.sel.length, key: 'Enter' })) this.play();
    if (!base) G.ui.caption('카드를 최대 3장 고르세요', 320, 112, this.st, { size: 18, color: '#fff' });
  };
  K.drawPlayed = function (tagFn) {
    const n = this.played.length, x0 = 320 - (n * 100 - 8) / 2;
    this.played.forEach((card, i) => {
      const t = tagFn ? tagFn(card) : null;
      this.drawCard(card, x0 + i * 100, 262, t ? { tag: t.str, tagBg: t.bg, tagFg: t.fg, dim: t.dim } : {});
    });
  };
  K.frameFlip = function (dt) {
    this.drawPlayed();
    const p = Math.min(1, this.st / 1.2);
    const spin = (1 - Math.pow(1 - p, 2)) * Math.PI * 12 + (this.coin === '뒤' ? Math.PI : 0);
    G.art.coin(G.ctx, 320, 128 - Math.sin(p * Math.PI) * 60, 30, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
    if (p >= 1) this.reveal();
  };
  K.frameReveal = function () {
    const c = G.ui.C;
    G.art.coin(G.ctx, 320, 128, 30, 0, this.coin);
    this.drawPlayed((card) => (card.face === this.coin ? { str: '행운 ×2', bg: c.sun } : { str: '벌칙!', bg: c.coral, fg: '#fff' }));
    G.ui.caption(faceName(this.coin) + '!', 320, 180, this.st, { size: 22, color: '#fff' });
    if (this.st > 1.3 || (this.st > 0.4 && (G.input.tap || G.pressed('Enter', 'Space')))) {
      G.input.tap = null;
      if (this.penCards.length) this.startPenalty(); else { this.state = 'tally'; this.st = 0; this.shown = 0; }
    }
  };
  K.framePenalty = function (dt) {
    const c = G.ui.C, W = G.W;
    G.rect(0, 32, W, G.H - 32, 'rgba(27,22,48,0.5)');
    G.ui.caption('벌칙 타임!', W / 2, 96, this.st, { size: 28, color: c.coral });
    G.text(this.penCards.map((x) => D().cast[x.id].name).join(' · ') + ' — 노란 칸에서 누르면 버티기 성공', W / 2, 126, { size: 11, align: 'center', color: '#fff', bold: true });
    const bx = 170, by = 150, bw = 300;
    G.ui.panel(bx - 6, by - 6, bw + 12, 30, { shadow: 3 });
    G.rect(bx, by, bw, 18, '#e9e2d0');
    G.rect(bx + this.zone * bw, by, this.zoneW * bw, 18, c.sun);
    const ph = (this.st * this.barSpeed) % 2, m = ph < 1 ? ph : 2 - ph;
    const mx = bx + m * bw;
    G.rect(mx - 2, by - 4, 4, 26, c.navy);
    G.text('Space · Enter · 화면 터치', W / 2, 184, { size: 10, align: 'center', color: '#fff', bold: true });
    if (this.st > 0.25 && (G.input.tap || G.pressed('Space', 'Enter'))) {
      G.input.tap = null;
      this.endPenalty(m >= this.zone && m <= this.zone + this.zoneW);
    } else if (this.st > 4) this.endPenalty(false);
  };
  K.frameTally = function (dt) {
    const c = G.ui.C;
    this.drawPlayed((card) => (card.face === this.coin ? { str: '행운 ×2', bg: c.sun } : this.pen ? { str: '버티기 +2', bg: c.mint } : { str: '편집됨', bg: '#b9b3c6', dim: true }));
    if (this.shown < this.laugh) this.shown = Math.min(this.laugh, this.shown + dt * 14);
    this.shown = Math.round(this.shown * 10) / 10;
    const done = this.shown >= this.laugh;
    if (done && !this.cap) {
      const clear = this.laugh >= this.m.goal;
      this.cap = { str: clear ? '미션 클리어!' : 'NG! 분량 실패…', color: clear ? c.sun : c.coral };
      this.st = 0; G.sfx(clear ? 'good' : 'bad');
    }
    if (this.cap && this.st > 1.2) {
      const lastOne = this.round + 1 >= MISSIONS.length || (this.ng + (this.laugh >= this.m.goal ? 0 : 1)) >= NG_MAX;
      if (G.ui.button(424, 310, 200, 40, !lastOne ? '다음 미션 ▶' : '녹화 마무리 ▶', { variant: 'primary', size: 12, key: ['Enter', 'Space'] })) this.finishRound();
    }
  };
  // 시뮬레이션용 (별 기준 맞추기)
  K._rules = { MISSIONS, DECK, chem };
})();
