// 비긴즈 게임: 「조세호 게임 – 언행불일치」 (가로 640×360, 휴대폰 터치 우선)
// 규칙(사용자가 보낸 방송 화면 자막에서 읽은 것): 차례대로 돌아가며
//   ① 앞사람이 손가락으로 보여 준 숫자를 입으로 말하고 ② 내 손가락은 그와 '다른' 숫자를 편다.
//   말한 숫자와 손가락 숫자가 같거나(언행일치), 앞사람 손가락 숫자를 잘못 말하거나, 늦으면 탈락.
// 플레이어는 조세호 자리. 「운명 뒤집기 1회권」(방송 화면 자막의 이름)은 이 게임에서 '한 번 실수를 없던 일로' 하는 규칙으로 씀.
// 시작 구호 음성: 사용자가 보낸 화면 녹화에서 잘라 낸 것 (README 출처). 대사는 모두 창작.
(function () {
  const D = () => G.data;
  const ME = 'dochi', GOAL = 10, NG_MAX = 3;
  const AI_FAIL = ['아 잠깐!', '헷갈려!', '손이 먼저 나갔어!', '이건 무효야!'];
  const MY_OK = ['무소유 정신!', '이 정도야 뭐~', '언행불일치 장인!'];
  const MY_NG = ['아 이건 아니지…', '손가락이 말을 안 들어!', '다시! 다시!'];

  const E = (G.scenes.eonhaeng = {});
  E.enter = function (arg) {
    this.stage = arg.stage;
    this.mod = { type: 'luck', label: '언행불일치', scoreMul: 1, hard: 1, fandom: 'A' };
    this.t = 0; this.st = 0; this.cd = 1; this.finished = false;
    this.score = 0; this.myOk = 0; this.ng = 0; this.turns = 0; this.ticket = true; this.aiFails = 0;
    this.seat = 0; this.need = null; this.marks = {}; this.cap = null; this.say = null;
    this.state = 'intro';
    if (G.voice) G.voice.play('assets/audio/ep0_start.mp3');
  };
  const name = (id) => D().cast[id].name;
  // 앉는 순서: 사용자가 보낸 방송 화면 그대로 (왼쪽부터 김숙·장우영·조세호·홍진경·주우재)
  const SEATS = ['maru', 'haram', 'dochi', 'bomi', 'yoon'];
  const seats = () => SEATS;
  const other = (n) => { let f; do f = G.randi(1, 5); while (f === n); return f; };

  E.nextTurn = function () {
    this.seat = (this.seat + 1) % seats().length;
    this.beginTurn();
  };
  E.beginTurn = function () {
    this.turns++;
    this.st = 0; this.pick = { say: null, fin: null };
    const id = seats()[this.seat];
    if (id === ME) {
      this.state = 'mine';
      this.limit = Math.max(1.7, 3.4 - this.myOk * 0.17);
    } else {
      this.state = 'ai';
      this.aiT = Math.max(0.6, 1.15 - this.turns * 0.025);
    }
  };
  // 실수하면 다음 사람부터 새로 시작 (첫 사람은 아무 숫자나 말해도 됨)
  E.restartFrom = function () { this.need = null; this.marks = {}; };
  E.show = function (id, say, fin, ok) { this.marks[id] = { say, fin, ok, t: 0 }; };

  E.aiAct = function () {
    const id = seats()[this.seat];
    const pf = Math.min(0.22, 0.04 + this.turns * 0.008);
    let say = this.need === null ? G.randi(1, 5) : this.need, fin = other(say);
    let fail = Math.random() < pf;
    if (fail) { if (Math.random() < 0.5) fin = say; else say = other(say); }
    this.show(id, say, fin, !fail);
    if (fail) {
      this.aiFails++; G.sfx('bad'); G.shake(0.2);
      this.cap = { str: name(id) + (fin === say ? ' 언행일치! 땡!' : ' 틀렸다! 땡!'), t: 0, color: G.ui.C.coral };
      this.say = { id, line: G.pick(AI_FAIL), t: 1.4 };
      this.state = 'pause'; this.st = 0; this.after = () => { this.restartFrom(); this.nextTurn(); };
    } else {
      G.sfx('blip'); this.need = fin;
      this.state = 'pause'; this.st = 0; this.after = () => this.nextTurn();
    }
  };
  E.myAct = function (say, fin, timeout) {
    const c = G.ui.C;
    const ok = !timeout && (this.need === null || say === this.need) && fin !== say;
    if (!timeout) this.show(ME, say, fin, ok);
    if (ok) {
      this.myOk++;
      const bonus = Math.max(0, Math.round((this.limit - this.st) * 3));
      this.score += 10 + bonus; this.need = fin;
      G.sfx('good'); G.ui.burst(this.seatX(this.seat), 150, 12, [c.sun, '#fff', c.mint]);
      this.say = { id: ME, line: G.pick(MY_OK), t: 1.2 };
      this.state = 'pause'; this.st = 0;
      this.after = () => (this.myOk >= GOAL ? this.finish() : this.nextTurn());
      return;
    }
    const why = timeout ? '시간 초과!' : fin === say ? '언행일치! 땡!' : '앞사람 손가락은 ' + this.need + '!';
    if (this.ticket) {
      // 운명 뒤집기 1회권: 이번 실수는 없던 일로, 내 차례를 다시
      this.ticket = false; G.sfx('coin');
      this.cap = { str: '운명 뒤집기 1회권 사용!', t: 0, color: c.mint };
      this.say = { id: ME, line: '휴… 살았다!', t: 1.4 };
      this.state = 'pause'; this.st = 0; this.after = () => { this.seat = (this.seat + seats().length - 1) % seats().length; this.turns--; this.nextTurn(); };
      return;
    }
    this.ng++; G.sfx('bad'); G.shake(0.3);
    this.cap = { str: why, t: 0, color: c.coral };
    this.say = { id: ME, line: G.pick(MY_NG), t: 1.4 };
    this.state = 'pause'; this.st = 0;
    this.after = () => { if (this.ng >= NG_MAX) return this.finish(); this.restartFrom(); this.nextTurn(); };
  };
  E.finish = function () {
    this.state = 'end'; this.st = 0; G.sfx(this.ng >= NG_MAX ? 'bad' : 'win');
    this.mod.type = this.ng > 0 ? 'penalty' : 'luck'; this.mod.fandom = this.mod.type === 'penalty' ? 'B' : 'A';
  };
  E.seatX = (k) => 104 + k * 108;

  // 손 그림: n개의 손가락을 편 손 (픽셀)
  function hand(x, y, n, col) {
    const R = G.rect, skin = '#ffd9b8', line = '#1b1630';
    R(x - 1, y + 7, 14, 11, line); R(x, y + 8, 12, 9, skin);
    for (let i = 0; i < Math.min(4, n); i++) { R(x + i * 3 - 1, y - 1, 4, 10, line); R(x + i * 3, y, 2, 9, skin); }
    if (n >= 5) { R(x + 11, y + 5, 6, 4, line); R(x + 12, y + 6, 4, 2, skin); }
    G.outline(String(n), x + 6, y + 30, { size: 16, color: col || '#3ccfb4', stroke: line, sw: 4 });
  }

  E.frame = function (dt) {
    this.t += dt; this.st += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    G.art.bg(ctx, 'beginz', this.t);
    // 의자에 나란히 앉은 다섯 명
    seats().forEach((id, k) => {
      const x = this.seatX(k), turn = k === this.seat && (this.state === 'mine' || this.state === 'ai');
      G.rect(x - 22, 214, 44, 6, '#c9a26a'); G.rect(x - 20, 220, 4, 22, '#a8834f'); G.rect(x + 16, 220, 4, 22, '#a8834f');
      const m = this.marks[id];
      const mood = m ? (m.ok ? 'happy' : 'shock') : 'normal';
      G.art.char(ctx, D().cast[id], x, 238, 2.0, { t: this.t, mood });
      if (turn) { G.ui.chip(x, 106, id === ME ? '내 차례!' : '차례', { align: 'center', bg: id === ME ? c.coral : c.sun, fg: id === ME ? '#fff' : c.navy, size: 10 }); }
      G.text(name(id), x, 244, { size: 10, align: 'center', color: c.navy, shadow: false, bold: true });
      if (m) {
        m.t += dt;
        G.outline(String(m.say), x - 14, 124, { size: 24, color: '#fff', stroke: c.navy, sw: 5 });
        hand(x + 6, 116, m.fin, m.ok ? c.mint : c.coral);
      }
    });
    G.gameHud(this);
    this.mod.label = '성공 ' + this.myOk + '/' + GOAL;
    // NG · 운명 뒤집기
    G.text('NG', 18, 42, { size: 10, color: c.navy, shadow: false, bold: true });
    for (let i = 0; i < NG_MAX; i++) { G.ui.shape(38 + i * 14, 40, 11, 11, c.navy, 2); G.ui.shape(39 + i * 14, 41, 9, 9, i < this.ng ? c.coral : '#fff', 2); }
    G.ui.chip(88, 38, this.ticket ? '운명 뒤집기 1회권' : '운명 뒤집기 사용함', { bg: this.ticket ? c.mint : '#b9b3c6', size: 9 });

    if (this.state === 'intro') {
      G.rect(0, 32, W, G.H - 32, 'rgba(27,22,48,0.45)');
      G.ui.caption('♪ 무소유 조세호 언행불일치 ♪', W / 2, 150, this.st, { size: 24, color: c.mint });
      G.text('앞사람 손가락 숫자를 말하고, 내 손가락은 다른 숫자!', W / 2, 186, { size: 12, align: 'center', color: '#fff', bold: true });
      if (this.st > 3.8 || (this.st > 0.8 && (G.input.tap || G.pressed('Enter', 'Space')))) { G.input.tap = null; this.seat = 0; this.beginTurn(); }
    } else if (this.state === 'ai') {
      if (this.st >= this.aiT) this.aiAct();
    } else if (this.state === 'mine') this.frameMine();
    else if (this.state === 'pause') {
      if (this.st > 0.55 && this.after) { const f = this.after; this.after = null; f(); }
    } else if (this.state === 'end') {
      G.rect(0, 32, W, G.H - 32, 'rgba(27,22,48,0.4)');
      G.ui.caption(this.ng >= NG_MAX ? '조세호 탈락!' : '언행불일치 성공!', W / 2, 150, this.st, { size: 30, color: this.ng >= NG_MAX ? c.coral : c.sun });
      G.text('성공 ' + this.myOk + '번 · 다른 멤버 실수 ' + this.aiFails + '번', W / 2, 184, { size: 12, align: 'center', color: '#fff', bold: true });
      if (this.st > 1.8) G.finishGame(this);
    }
    if (this.say) { this.say.t -= dt; const k = seats().indexOf(this.say.id); if (this.say.t > 0) G.ui.bubble(name(this.say.id) + ': ' + this.say.line, this.seatX(k), 96, { size: 10 }); else this.say = null; }
    if (this.cap) { this.cap.t += dt; G.ui.caption(this.cap.str, W / 2, 60, this.cap.t, { size: 20, color: this.cap.color }); if (this.cap.t > 1.4) this.cap = null; }
    G.ui.drawParticles(dt);
  };

  E.frameMine = function () {
    const c = G.ui.C, W = G.W;
    const left = Math.max(0, this.limit - this.st);
    // 아래 조작판: 말하기 1~5 / 손가락 1~5 (휴대폰에서 엄지로 누르기 좋게 큼직하게)
    G.ui.panel(8, 252, 624, 104, { shadow: 3 });
    G.ui.bar(16, 258, 608, 6, left / this.limit, { fill: left < 0.8 ? c.coral : c.mint });
    G.text(this.need === null ? '첫 사람: 아무 숫자나 말하기' : '말하기 (앞사람 손가락 = ' + this.need + ')', 18, 270, { size: 10, color: c.navy, shadow: false, bold: true });
    G.text('손가락 (말한 숫자와 다르게)', 330, 270, { size: 10, color: c.navy, shadow: false, bold: true });
    const row = (x0, key) => {
      for (let n = 1; n <= 5; n++) {
        const x = x0 + (n - 1) * 58, y = 286, sel = this.pick[key] === n;
        if (G.ui.button(x, y, 52, 56, String(n), { variant: sel ? (key === 'say' ? 'primary' : 'mint') : 'soft', size: 22, noEnter: true })) { this.pick[key] = n; G.sfx('blip'); }
      }
    };
    row(18, 'say'); row(330, 'fin');
    // 키보드: 숫자 두 번 (첫 번째 = 말하기, 두 번째 = 손가락)
    for (let n = 1; n <= 5; n++) if (G.pressed('Digit' + n, 'Numpad' + n)) { if (this.pick.say === null) this.pick.say = n; else this.pick.fin = n; G.sfx('blip'); }
    if (this.pick.say !== null && this.pick.fin !== null) return this.myAct(this.pick.say, this.pick.fin, false);
    if (left <= 0) return this.myAct(null, null, true);
    G.text(left.toFixed(1) + '초', W - 18, 270, { size: 10, align: 'right', color: left < 0.8 ? c.coralD : c.navy, shadow: false, bold: true });
  };
})();
