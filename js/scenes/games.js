// 미니게임 3종: 퀴즈 · 줄넘기 · 눈치게임 (가로 640×360)
// 실제 게임에서는 이런 '틀'을 10~15종 만들고, 회차마다 데이터(문제·대사·난이도)만 바꿔 끼웁니다.
(function () {
  const D = () => G.data;

  // ================= 동전 퀴즈 =================
  const Q = (G.scenes.quiz = {});
  const GOOD = ['천재다!', '오~ 이걸 맞혀?', '분량 나왔다!', '박수 주세요!'];
  const BAD = ['그것도 몰라?!', '아 진짜~', '편집해 주세요…', '동전한테 사과해!'];
  Q.enter = function (arg) {
    this.stage = arg.stage; this.mod = arg.mod; this.cd = undefined; this.finished = false;
    this.t = 0; this.score = 0; this.i = 0;
    this.qs = G.shuffle(this.stage.quiz).slice(0, 5).map((q) => ({ q: q.q, ans: q.a[0], opts: G.shuffle(q.a) }));
    this.limit = 10 / this.mod.hard;
    this.ask();
  };
  Q.ask = function () { this.timer = this.limit; this.state = 'ask'; this.picked = null; this.react = null; };
  Q.answer = function (opt) {
    const q = this.qs[this.i];
    this.picked = opt; this.state = 'reveal'; this.rt = 0;
    const ok = opt === q.ans;
    if (ok) { this.score += 12 + Math.ceil((this.timer / this.limit) * 8); G.sfx('good'); }
    else { G.sfx('bad'); G.shake(0.2); }
    this.react = { id: G.pick(D().members), ok, line: G.pick(ok ? GOOD : BAD) };
  };
  Q.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    G.art.bg(ctx, this.stage.show === 'dora' ? 'dora_studio' : 'stage', this.t);
    D().members.forEach((id, k) => {
      const x = W / 2 + (k - 2) * 100;
      const r = this.react;
      const mood = r ? (r.ok ? 'happy' : r.id === id ? 'shock' : 'normal') : 'normal';
      G.art.char(ctx, D().cast[id], x, 350, 3, { t: this.t, mood, armsUp: r && r.ok && r.id === id, pose: r && r.ok && r.id === id ? 'cheer' : null });
    });
    if (this.react) {
      const k = D().members.indexOf(this.react.id);
      G.ui.bubble(this.react.line, W / 2 + (k - 2) * 100, 240, { size: 12 });
    }
    G.gameHud(this);
    if (!G.countdown(this, dt)) return;
    if (this.finished) return;

    const q = this.qs[this.i];
    G.ui.panel(40, 40, W - 80, 66, { fill: c.paper });
    G.ui.chip(52, 33, 'Q' + (this.i + 1) + ' / 5', { bg: c.coral, fg: '#fff', size: 11 });
    const lines = G.wrap(q.q, W - 120, 14);
    lines.forEach((ln, k) => G.text(ln, W / 2, 73 - (lines.length - 1) * 9 + k * 18, { size: 14, align: 'center', base: 'middle', color: c.navy, shadow: false, bold: true }));
    G.ui.bar(40, 110, W - 80, 8, this.timer / this.limit, { fill: this.timer < 3 ? c.coral : c.sun });

    q.opts.forEach((opt, k) => {
      let color;
      if (this.state === 'reveal') color = opt === q.ans ? '#8fe08a' : opt === this.picked ? '#ff9fb8' : '#cfc6b4';
      const bx = k % 2 === 0 ? 40 : W / 2 + 6, by = 126 + Math.floor(k / 2) * 44;
      const clicked = G.ui.button(bx, by, W / 2 - 46, 36, (k + 1) + '. ' + opt, { key: 'Digit' + (k + 1), color, variant: 'soft', size: 13 });
      if (clicked && this.state === 'ask') this.answer(opt);
    });

    if (this.state === 'ask') {
      this.timer -= dt;
      if (this.timer <= 0) { this.timer = 0; this.answer(null); this.react.line = '시간 초과!'; }
    } else {
      this.rt += dt;
      if (this.rt > 1.3) {
        this.i++;
        if (this.i >= this.qs.length) { this.i = this.qs.length - 1; G.finishGame(this); }
        else this.ask();
      }
    }
  };

  // ================= 줄넘기 =================
  const J = (G.scenes.jumprope = {});
  const GOAL = 25;
  J.enter = function (arg) {
    this.stage = arg.stage; this.mod = arg.mod; this.cd = undefined; this.finished = false;
    this.t = 0; this.score = 0; this.jumps = 0; this.lives = 3;
    this.theta = Math.PI; // 줄이 위에서 시작
    this.omega = ((Math.PI * 2) / 1.5) * this.mod.hard;
    this.jumpT = -1; this.pause = 0; this.mood = 'normal'; this.msg = null; this.msgT = 0;
  };
  J.jumpH = function () {
    if (this.jumpT < 0) return 0;
    const p = this.jumpT / 0.5;
    return 4 * 50 * p * (1 - p);
  };
  J.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, C = D().cast, c = G.ui.C;
    G.art.bg(ctx, 'field', this.t);
    const feet = 322, lx = 196, rx = W - 196;
    const hy = feet - 52;
    const jh = this.jumpH();
    // 줄: 양쪽 손에서 시작하는 곡선. θ=0이면 발밑, θ=π면 머리 위
    const cBottom = 2 * (feet + 6) - hy, cTop = hy - 270;
    const cc = (cBottom + cTop) / 2 + ((cBottom - cTop) / 2) * Math.cos(this.theta);
    const front = Math.sin(this.theta) < 0;
    const drawRope = () => {
      ctx.strokeStyle = c.navy; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(lx, hy); ctx.quadraticCurveTo(W / 2, cc, rx, hy); ctx.stroke();
      ctx.strokeStyle = c.coral; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, hy); ctx.quadraticCurveTo(W / 2, cc, rx, hy); ctx.stroke();
    };
    if (!front) drawRope();
    G.art.char(ctx, C.bomi, lx - 30, feet, 3, { t: this.t, mood: 'happy' });
    G.art.char(ctx, C.dochi, rx + 30, feet, 3, { t: this.t, flip: true, mood: this.lives < 3 ? 'happy' : 'normal' });
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(W / 2, feet, 20 - jh / 5, 5, 0, 0, Math.PI * 2); ctx.fill();
    G.art.char(ctx, C.maru, W / 2, feet - jh, 3, { t: this.t, mood: this.mood, still: jh > 0, pose: jh > 6 ? 'cheer' : null });
    if (front) drawRope();

    G.gameHud(this);
    G.ui.panel(12, 42, 150, 46);
    G.text(this.stage.ropeLabel || '줄넘기', 24, 50, { size: 10, color: c.sub, shadow: false, bold: true });
    G.outline(this.jumps + ' / ' + GOAL, 24, 72, { size: 20, color: c.sun, stroke: c.navy, sw: 4, align: 'left' });
    for (let i = 0; i < 3; i++) G.art.heart(W - 70 + i * 18, 54, i < this.lives ? c.coral : '#555');
    G.ui.hints([['Space', '점프'], ['', '줄이 발밑에 오기 직전에!']], { y: G.H - 18 });
    if (this.msg && this.msgT > 0) { this.msgT -= dt; G.ui.bubble(this.msg, W / 2, 150, { size: 13 }); }
    if (!G.countdown(this, dt)) return;

    if ((G.input.tap || G.pressed('Space', 'ArrowUp', 'KeyZ')) && this.jumpT < 0) { this.jumpT = 0; G.sfx('jump'); }
    if (this.jumpT >= 0) { this.jumpT += dt; if (this.jumpT > 0.5) this.jumpT = -1; }

    if (this.pause > 0) { this.pause -= dt; return; }
    const prev = this.theta;
    this.theta += this.omega * dt;
    const TWO = Math.PI * 2;
    if (Math.floor(prev / TWO) < Math.floor(this.theta / TWO)) {
      // 줄이 발밑을 지나는 순간
      if (this.jumpH() > 8) {
        this.jumps++; this.score += 4; this.mood = 'happy';
        this.omega = Math.min(this.omega * 1.035, TWO / 0.62);
        G.sfx('blip');
        if (this.jumps % 5 === 0) { this.msg = G.pick(['숙이 언니 미쳤다!', '무릎 괜찮아요?!', '이게 되네?!']); this.msgT = 1; }
      } else {
        this.lives--; this.mood = 'shock'; this.pause = 0.9;
        this.theta = Math.ceil(this.theta / TWO) * TWO - Math.PI;
        G.sfx('bad'); G.shake(0.3);
        this.msg = G.pick(['걸렸다!!', '아아악!', '다시 다시!']); this.msgT = 1;
      }
      if (this.jumps >= GOAL || this.lives <= 0) G.finishGame(this);
    }
  };

  // ================= 눈치게임 =================
  const N = (G.scenes.nunchi = {});
  const ROUNDS = 4, WINDOW = 0.3;
  N.enter = function (arg) {
    this.stage = arg.stage; this.mod = arg.mod; this.cd = undefined; this.finished = false;
    this.t = 0; this.score = 0; this.round = 0; this.wins = 0;
    this.newRound();
  };
  N.newRound = function () {
    this.round++;
    this.rt = 0; this.next = 1; this.state = 'play'; this.endT = 0; this.resultText = ''; this.loser = [];
    this.player = { called: false, time: 0, num: 0 };
    const npcs = ['maru', 'bomi', 'dochi', 'yoon'];
    let times;
    do {
      times = npcs.map(() => G.rand(0.9, 5.2) / this.mod.hard).sort((a, b) => a - b);
    } while (times.some((v, i) => i > 0 && v - times[i - 1] < 0.4));
    const order = G.shuffle(npcs);
    this.npcs = order.map((id, k) => {
      const callT = times[k];
      const tw = [callT - 0.4];
      const fakes = G.randi(0, 2);
      for (let f = 0; f < fakes; f++) tw.push(G.rand(0.3, Math.max(0.4, callT - 0.8)));
      return { id, callT, called: false, num: 0, twitches: tw };
    });
  };
  N.endRound = function (win, text) {
    this.state = 'end'; this.endT = 0; this.resultText = text;
    if (win) { this.wins++; this.score += 10 + this.player.num * 6; G.sfx('good'); }
    else { G.sfx('bad'); G.shake(0.3); }
  };
  N.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    G.art.bg(ctx, this.stage.show === 'dora' ? 'dora_studio' : 'stage', this.t);
    const seats = ['maru', 'bomi', 'dochi', 'yoon', 'haram'];
    const feet = 318;
    seats.forEach((id, k) => {
      const x = W / 2 + (k - 2) * 100;
      let up = 0, mood = 'normal', arms = false, num = 0;
      if (id === 'haram') {
        if (this.player.called) { up = 18; arms = true; num = this.player.num; mood = 'happy'; }
      } else {
        const n = this.npcs.find((v) => v.id === id);
        if (n.called) { up = 18; arms = true; num = n.num; mood = 'happy'; }
        else if (n.twitches.some((tt) => this.rt >= tt && this.rt < tt + 0.15)) up = 6;
      }
      if (this.state === 'end' && this.loser.includes(id)) mood = 'shock';
      G.ui.shape(x - 30, feet - 6, 60, 12, c.navy, 2); G.ui.shape(x - 28, feet - 4, 56, 8, id === 'haram' ? c.sun : '#c98a52', 2);
      G.art.char(ctx, D().cast[id], x, feet - up, 3, { t: this.t, mood, armsUp: arms, still: !arms, pose: arms ? 'cheer' : null });
      if (num) G.ui.bubble(num + '!', x, feet - up - G.art.height(D().cast[id], 3) - 2, { size: 14, fill: id === 'haram' ? '#fff1c1' : '#fff' });
      if (id === 'haram') G.ui.chip(x, feet + 10, '▲ 나', { align: 'center', bg: c.sun, size: 10 });
    });
    G.gameHud(this);
    G.ui.chip(12, 40, 'ROUND ' + Math.min(this.round, ROUNDS) + ' / ' + ROUNDS, { bg: c.purple, fg: '#fff', size: 11 });
    G.ui.hints([['Space', '일어나며 숫자 외치기'], ['', '겹치거나 꼴찌면 벌칙! 들썩임을 읽어라']], { y: G.H - 18 });
    if (!G.countdown(this, dt)) return;

    if (this.state === 'play') {
      G.ui.panel(W / 2 - 50, 40, 100, 84);
      G.text('다음 숫자', W / 2, 48, { size: 10, align: 'center', color: c.sub, shadow: false, bold: true });
      G.outline(String(this.next), W / 2, 92, { size: 44, color: c.coral, stroke: c.navy, sw: 6, align: 'center' });
      this.rt += dt;
      for (const n of this.npcs) {
        if (!n.called && this.rt >= n.callT) {
          n.called = true; n.num = this.next++; G.sfx('blip');
          if (this.player.called && Math.abs(this.player.time - n.callT) < WINDOW) {
            this.loser = ['haram', n.id];
            return this.endRound(false, '겹쳤다!! ' + D().cast[n.id].name + '랑 동시에!');
          }
        }
      }
      if (!this.player.called && (G.input.tap || G.pressed('Space', 'Enter', 'KeyZ'))) {
        const clash = this.npcs.find((n) => n.called && this.rt - n.callT < WINDOW);
        this.player.called = true; this.player.time = this.rt; this.player.num = this.next++;
        if (clash) {
          this.loser = ['haram', clash.id];
          return this.endRound(false, '겹쳤다!! ' + G.josa(D().cast[clash.id].name, '이랑', '랑') + ' 동시에!');
        }
      }
      if (!this.player.called && this.npcs.every((n) => n.called)) {
        this.loser = ['haram'];
        return this.endRound(false, '꼴찌!! 장우영 벌칙~');
      }
      if (this.player.called && this.rt - this.player.time > WINDOW) {
        return this.endRound(true, this.player.num + '번으로 살아남았다! +' + (10 + this.player.num * 6));
      }
    } else {
      this.endT += dt;
      G.ui.panel(150, 52, W - 300, 52, { fill: this.loser.length ? '#ffd9de' : '#fff1c1' });
      G.wrap(this.resultText, W - 330, 14).forEach((ln, k, arr) => G.text(ln, W / 2, 78 - (arr.length - 1) * 9 + k * 18, { size: 14, align: 'center', base: 'middle', color: '#1b1630', shadow: false, bold: true }));
      if (this.endT > 1.6) {
        if (this.round >= ROUNDS) G.finishGame(this);
        else this.newRound();
      }
    }
  };
})();
