// 스테이지 흐름: 인트로 대사 → 동전 던지기 → 미니게임 → 결과 → 아웃트로 대사 → 지도 (가로 640×360)
(function () {
  const D = () => G.data;
  G.flow = {
    startStage(stage) {
      const s = G.save.data;
      // 도라이버 첫 회차: 보릿고개 → 새 프로그램 이야기를 먼저 보여 줌
      if (stage.id === 'd1_1' && !s.cleared.dora_open) {
        s.cleared.dora_open = true; G.save.write();
        return G.go('story', { script: 'dora_open', next: ['story', { script: stage.intro, next: G.flow.firstStep(stage) }] });
      }
      G.go('story', { script: stage.intro, next: G.flow.firstStep(stage) });
    },
    // 동전을 코스 안에서 던지는 회차(녹화장 런)는 동전 화면을 건너뛰고 바로 게임으로
    firstStep: (stage) => (stage.coinInLevel ? [stage.game, { stage }] : ['coin', { stage }]),
    retry(stage) { const [n, a] = G.flow.firstStep(stage); G.go(n, a); },
    label: (st) => st.label || 'EP.' + st.no,
  };

  // ---------------- 운명의 동전 ----------------
  // 고른 면이 나오면 '행운'(점수 ×1.5, 동전지갑), 아니면 '벌칙'(난이도↑, 클리어 시 저금통 크게)
  const C = (G.scenes.coin = {});
  C.enter = function (arg) {
    this.stage = arg.stage; this.t = 0; this.state = 'choose'; this.call = null; this.face = null; this.ft = 0;
  };
  C.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    G.art.bg(ctx, this.stage.show === 'dora' ? 'dora_studio' : 'stage', this.t);
    G.header(G.flow.label(this.stage) + '  ' + this.stage.title, '운명의 동전');
    const done = this.state === 'done';
    const luck = done && this.mod.type === 'luck';
    G.art.char(ctx, D().cast.dochi, 540, G.art.FLOOR, 3, { t: this.t, armsUp: this.state === 'flip', flip: true, mood: done ? (luck ? 'happy' : 'shock') : 'normal', pose: this.state === 'choose' ? 'idea' : done && luck ? 'cheer' : null });
    G.ui.caption('운명의 동전', 160, 70, this.t, { size: 26, rot: -0.05 });

    if (this.state === 'choose') {
      G.art.coin(ctx, 320, 140, 46, Math.sin(this.t * 1.5) * 0.5, '?');
      G.ui.panel(150, 214, 340, 44);
      G.text('어느 면이 나올까요?', 320, 222, { size: 14, align: 'center', color: c.navy, shadow: false, bold: true });
      G.text(this.stage.show === 'dora' ? '맞히면 행운(점수 ×1.5) · 틀리면 벌칙(공구박스 ♥♥)' : '맞히면 행운(동전지갑 ♥) · 틀리면 벌칙(저금통 ♥♥)', 320, 241, { size: 10, align: 'center', color: c.sub, shadow: false });
      const pick = (f) => { this.call = f; this.state = 'flip'; this.ft = 0; this.face = Math.random() < 0.5 ? '앞' : '뒤'; G.sfx('jump'); };
      if (G.ui.button(176, 274, 136, 40, '앞면', { key: 'ArrowLeft', ownsKey: ['ArrowLeft', 'ArrowRight'], size: 16, hint: '←' })) pick('앞');
      if (G.ui.button(328, 274, 136, 40, '뒷면', { key: 'ArrowRight', ownsKey: ['ArrowLeft', 'ArrowRight'], size: 16, variant: 'accent', hint: '→' })) pick('뒤');
    } else if (this.state === 'flip') {
      this.ft += dt;
      const p = Math.min(1, this.ft / 1.4);
      const y = 140 - Math.sin(p * Math.PI) * 90;
      const spin = (1 - Math.pow(1 - p, 2)) * Math.PI * 14 + (this.face === '뒤' ? Math.PI : 0);
      G.art.coin(ctx, 320, y, 46, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
      if (p >= 1) {
        this.state = 'done'; this.dt0 = this.t;
        this.mod = this.call === this.face
          ? { type: 'luck', label: '행운! 점수 ×1.5', scoreMul: 1.5, hard: 1, fandom: 'A' }
          : { type: 'penalty', label: '벌칙! 난이도 UP', scoreMul: 1, hard: 1.25, fandom: 'B' };
        G.sfx(this.mod.type === 'luck' ? 'good' : 'bad');
        if (this.mod.type === 'penalty') G.shake(0.3);
        G.ui.burst(320, 140, 22, this.mod.type === 'luck' ? [c.sun, '#fff', c.mint] : [c.coral, c.purple, '#fff']);
      }
    } else {
      G.art.coin(ctx, 320, 140, 46, 0, this.face);
      G.ui.caption((this.face === '앞' ? '앞면' : '뒷면') + '! ' + (luck ? '맞혔다!' : '빗나갔다…'), 320, 214, this.t - this.dt0, { size: 24, color: luck ? c.sun : c.coral });
      G.ui.chip(320, 236, luck ? (this.stage.show === 'dora' ? '행운: 점수 ×1.5' : '행운: 점수 ×1.5 · 동전지갑 응원') : (this.stage.show === 'dora' ? '벌칙: 난이도 UP · 이겨내면 공구박스 열광' : '벌칙: 난이도 UP · 이겨내면 저금통 열광'), { align: 'center', bg: luck ? c.sun : c.coral, fg: luck ? c.navy : '#fff', size: 11 });
      if (G.ui.button(230, 276, 180, 40, '녹화 시작! ▶', { variant: 'accent', size: 15, key: 'Space' })) {
        G.go(this.stage.game, { stage: this.stage, mod: Object.assign({}, this.mod, { hard: this.mod.hard * (this.stage.hardBase || 1) }) });
      }
    }
    G.ui.drawParticles(dt);
    G.ui.hints([['←/→', '고르기'], ['Enter', '결정']]);
  };

  // ---------------- 결과 ----------------
  const R = (G.scenes.result = {});
  R.enter = function (arg) {
    Object.assign(this, arg);
    this.t = 0;
    const th = this.stage.stars;
    this.star = this.score >= th[2] ? 3 : this.score >= th[1] ? 2 : this.score >= th[0] ? 1 : 0;
    const s = G.save.data;
    const prev = s.stars[this.stage.id] || 0;
    this.gainA = 0; this.gainB = 0;
    // 이번 회 시청률 = 원작 곡선의 기준값 + 별 보너스(별 하나당 +0.1%p)
    this.dora = this.stage.show === 'dora';
    this.base = D().ratingCurve[this.stage.no - 1] || 1.5;
    this.epRating = +(this.base + 0.1 * this.star).toFixed(1);
    if (this.star > 0) {
      s.cleared[this.stage.id] = true;
      if (this.star > prev) {
        s.stars[this.stage.id] = this.star;
        if (!this.dora && !this.stage.noRating) s.epRating[this.stage.id] = this.epRating;
      }
      // 시즌1 팬덤은 둘: 행운을 사랑하는 '동전지갑', 벌칙의 웃음을 사랑하는 '저금통'
      // (시즌2에서는 하나의 팬덤으로 합쳐짐 — docs/DESIGN.md)
      if (this.dora) {
        // 도라이버의 팬덤은 하나: 공구박스 (벌칙을 이겨내면 더 크게)
        this.gainC = this.star * (this.mod.fandom === 'B' ? 15 : 10);
        s.fandomC = (s.fandomC || 0) + this.gainC;
      } else {
        const main = this.mod.fandom === 'B' ? 'B' : 'A';
        this.gainA = this.star * (main === 'A' ? 10 : 3);
        this.gainB = this.star * (main === 'B' ? 20 : 3);
        s.fandomA += this.gainA;
        s.fandomB += this.gainB;
      }
      G.save.write();
    }
    G.sfx(this.star > 0 ? 'win' : 'bad');
  };
  R.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    G.art.bg(ctx, this.stage.show === 'dora' ? 'dora_studio' : 'stage', this.t);
    D().members.forEach((id, k) => G.art.char(ctx, D().cast[id], W / 2 + (k - 2) * 100, 352, 3, { t: this.t, mood: this.star > 0 ? 'happy' : 'sad', armsUp: this.star >= 2 && k % 2 === 0, pose: this.star >= 3 || (this.star === 2 && k % 2 === 0) ? 'cheer' : null }));
    const k = G.ui.ease(this.t / 0.35);
    const py = Math.round(12 + (1 - k) * -60);
    G.ui.panel(150, py, 340, 180, { header: c.navy, headerH: 24 });
    G.text(G.flow.label(this.stage) + ' 녹화 종료', W / 2, py + 8, { size: 13, align: 'center', color: c.sun, shadow: false, bold: true });
    G.outline('점수 ' + Math.round(this.score), W / 2, py + 48, { size: 24, color: c.coral, stroke: c.navy, sw: 5, align: 'center' });
    for (let i = 0; i < 3; i++) {
      const at = 0.4 + i * 0.3, on = i < this.star && this.t > at;
      if (on && !this['s' + i]) { this['s' + i] = 1; G.sfx('blip'); G.ui.burst(W / 2 + (i - 1) * 52, py + 92, 10, [c.sun, '#fff']); }
      G.ui.star(W / 2 + (i - 1) * 52, py + 92, 20, on, on ? 1 + Math.max(0, 0.5 - (this.t - at)) : 1);
    }
    if (this.star > 0 && this.dora) {
      G.text('「' + this.stage.title + '」', W / 2, py + 122, { size: 11, align: 'center', color: c.navy, shadow: false, bold: true });
      G.ui.chip(W / 2, py + 140, '공구박스 +' + this.gainC, { align: 'center', bg: c.mint, size: 11 });
      G.text(this.mod.type === 'penalty' ? '벌칙을 이겨냈다! 공구박스 열광' : '행운의 회차! 공구박스 환호', W / 2, py + 166, { size: 10, align: 'center', color: c.coralD, shadow: false });
    } else if (this.star > 0) {
      // 원작 시청률 자료가 없는 회차(비긴즈)는 시청률을 매기지 않음
      G.text(this.stage.noRating ? G.flow.label(this.stage) + ' · 시청률 기록이 없는 회차' : '이번 회 시청률 ' + this.epRating.toFixed(1) + '%  (기준 ' + this.base.toFixed(1) + '% + 별 보너스)', W / 2, py + 122, { size: 11, align: 'center', color: c.navy, shadow: false, bold: true });
      G.ui.chip(W / 2 - 6, py + 140, '동전지갑 +' + this.gainA, { align: 'right', bg: c.sun, size: 11 });
      G.ui.chip(W / 2 + 6, py + 140, '저금통 +' + this.gainB, { bg: c.coral, fg: '#fff', size: 11 });
      G.text(this.mod.type === 'penalty' ? '벌칙을 이겨냈다! 저금통 열광' : '행운의 회차! 동전지갑 환호', W / 2, py + 166, { size: 10, align: 'center', color: c.coralD, shadow: false });
    } else {
      G.text('편집으로도 못 살리겠다…', W / 2, py + 126, { size: 13, align: 'center', color: c.navy, shadow: false });
      G.outline('재촬영!', W / 2, py + 156, { size: 18, color: c.coral, stroke: c.navy, sw: 4, align: 'center' });
    }
    if (this.star > 0) {
      if (G.ui.button(W / 2 - 194, 200, 200, 36, '방송 내보내기 ▶', { variant: 'accent', size: 14 })) G.go('story', { script: this.stage.outro, next: this.stage.next || ['map'] });
      if (G.ui.button(W / 2 + 18, 200, 176, 36, '다시 찍기', { variant: 'soft', size: 13 })) G.flow.retry(this.stage);
    } else {
      if (G.ui.button(W / 2 - 194, 200, 200, 36, '다시 찍기 ▶', { variant: 'accent', size: 14 })) G.flow.retry(this.stage);
      if (G.ui.button(W / 2 + 18, 200, 176, 36, '편성표로', { variant: 'soft', size: 13, key: 'Escape' })) G.go('map');
    }
    G.ui.drawParticles(dt);
  };

  // 미니게임 공통 상단 HUD
  G.gameHud = function (sc) {
    const W = G.W, c = G.ui.C;
    G.rect(0, 0, W, 30, c.navy); G.rect(0, 30, W, 2, c.sun);
    const lw = G.ui.chip(8, 7, G.flow.label(sc.stage), { bg: c.sun, size: 10 });
    G.text(sc.stage.title, 14 + lw, 9, { size: 12, color: '#fff', shadow: false, bold: true });
    G.ui.chip(W / 2, 7, sc.mod.label, { align: 'center', bg: sc.mod.type === 'luck' ? c.mint : c.coral, fg: sc.mod.type === 'luck' ? c.navy : '#fff', size: 10 });
    const sc0 = String(Math.round(sc.score * sc.mod.scoreMul));
    G.outline(sc0, W - 12, 16, { size: 18, color: c.sun, stroke: c.navy, sw: 4, align: 'right' });
    G.ctx.font = `bold 18px ${G.FONT}`;
    G.text('점수', W - 18 - G.ctx.measureText(sc0).width, 10, { size: 10, color: '#cfc8e8', shadow: false, align: 'right' });
  };
  // 카운트다운이 끝나면 true
  G.countdown = function (sc, dt) {
    if (sc.cd === undefined) sc.cd = 3.6;
    if (sc.cd <= 0) return true;
    const before = Math.ceil(sc.cd - 0.6);
    sc.cd -= dt;
    const now = Math.ceil(sc.cd - 0.6);
    if (now !== before) G.sfx(now > 0 ? 'count' : 'go');
    G.rect(0, 32, G.W, G.H - 32, 'rgba(27,22,48,0.35)');
    const frac = (sc.cd - 0.6) - Math.floor(sc.cd - 0.6);
    G.ui.caption(now > 0 ? String(now) : '큐!', G.W / 2, G.H / 2 - 20, 1 - frac, { size: 64, color: now > 0 ? G.ui.C.sun : G.ui.C.coral, sw: 9 });
    return false;
  };
  G.finishGame = function (sc) {
    if (sc.finished) return;
    sc.finished = true;
    // 게임이 여러 개인 회차(비긴즈): 다음 게임으로 넘어가며 점수를 더함, 사이에 짧은 대사
    const st = sc.stage, gi = sc.gi || 0, total = (sc.acc || 0) + sc.score * sc.mod.scoreMul;
    if (st.games && gi < st.games.length - 1) {
      return G.go('story', { script: st.mids[gi], next: [st.games[gi + 1], { stage: st, gi: gi + 1, acc: total }] });
    }
    G.go('result', { stage: sc.stage, mod: sc.mod, score: total });
  };
})();
