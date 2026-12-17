// 스테이지 흐름: 인트로 대사 → 동전 던지기 → 미니게임 → 결과 → 아웃트로 대사 → 지도 (세로 화면)
(function () {
  const D = () => G.data;
  G.flow = {
    startStage(stage) { G.go('story', { script: stage.intro, next: ['coin', { stage }] }); },
  };

  // ---------------- 운명의 동전 ----------------
  // 고른 면이 나오면 '행운'(점수 ×1.5, 동전지갑), 아니면 '벌칙'(난이도↑, 클리어 시 저금통 크게)
  const C = (G.scenes.coin = {});
  C.enter = function (arg) {
    this.stage = arg.stage; this.t = 0; this.state = 'choose'; this.call = null; this.face = null; this.ft = 0;
  };
  C.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'stage', this.t);
    G.rect(0, 0, W, G.H, 'rgba(255,255,255,0.15)');
    G.text('EP.' + this.stage.no + '  ' + this.stage.title, W / 2, 24, { size: 17, align: 'center', color: '#ffffff', bold: true, shadowColor: '#e2455a' });
    G.text('운명의 동전', W / 2, 48, { size: 12, align: 'center', color: '#1b1630', shadow: false, bold: true });
    G.art.char(ctx, D().cast.dochi, W / 2, 330, 3, { t: this.t, armsUp: this.state === 'flip', mood: this.state === 'done' ? (this.mod.type === 'luck' ? 'happy' : 'shock') : 'normal' });

    if (this.state === 'choose') {
      G.art.coin(ctx, W / 2, 150, 36, Math.sin(this.t * 1.5) * 0.5, '?');
      G.panel(16, 352, W - 32, 50);
      G.text('어느 면이 나올까요?', W / 2, 360, { size: 13, align: 'center', color: '#1b1630', shadow: false, bold: true });
      G.text('맞히면 행운(동전지갑 ♥) · 틀리면 벌칙(저금통 ♥♥)', W / 2, 381, { size: 10, align: 'center', color: '#5a5470', shadow: false });
      const pick = (f) => { this.call = f; this.state = 'flip'; this.ft = 0; this.face = Math.random() < 0.5 ? '앞' : '뒤'; G.sfx('jump'); };
      if (G.button(20, 414, 110, 40, '앞면', { key: ['ArrowLeft', 'KeyA'], bold: true, size: 15 })) pick('앞');
      if (G.button(140, 414, 110, 40, '뒷면', { key: ['ArrowRight', 'KeyD'], bold: true, size: 15, color: '#9fd0ef' })) pick('뒤');
    } else if (this.state === 'flip') {
      this.ft += dt;
      const p = Math.min(1, this.ft / 1.4);
      const y = 150 - Math.sin(p * Math.PI) * 80;
      const spin = (1 - Math.pow(1 - p, 2)) * Math.PI * 14 + (this.face === '뒤' ? Math.PI : 0);
      G.art.coin(ctx, W / 2, y, 36, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
      if (p >= 1) {
        this.state = 'done';
        this.mod = this.call === this.face
          ? { type: 'luck', label: '행운! 점수 ×1.5', scoreMul: 1.5, hard: 1, fandom: 'A' }
          : { type: 'penalty', label: '벌칙! 난이도 UP', scoreMul: 1, hard: 1.25, fandom: 'B' };
        G.sfx(this.mod.type === 'luck' ? 'good' : 'bad');
        if (this.mod.type === 'penalty') G.shake(0.3);
      }
    } else {
      G.art.coin(ctx, W / 2, 150, 36, 0, this.face);
      const luck = this.mod.type === 'luck';
      G.panel(16, 352, W - 32, 50, { fill: luck ? '#fff1c1' : '#ffd9de' });
      G.text(this.face + '면! ' + (luck ? '맞혔다!' : '빗나갔다…'), W / 2, 360, { size: 14, align: 'center', color: '#1b1630', shadow: false, bold: true });
      G.text(luck ? '행운: 점수 ×1.5 · 동전지갑 응원' : '벌칙: 난이도 UP · 이겨내면 저금통 열광', W / 2, 382, { size: 10, align: 'center', color: luck ? '#a06a00' : '#c0335a', shadow: false });
      if (G.button(45, 414, 180, 40, '녹화 시작! ▶', { key: ['Space', 'Enter'], bold: true, size: 15 })) {
        G.go(this.stage.game, { stage: this.stage, mod: this.mod });
      }
    }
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
    this.base = D().ratingCurve[this.stage.no - 1] || 1.5;
    this.epRating = +(this.base + 0.1 * this.star).toFixed(1);
    if (this.star > 0) {
      s.cleared[this.stage.id] = true;
      if (this.star > prev) {
        s.stars[this.stage.id] = this.star;
        s.epRating[this.stage.id] = this.epRating;
      }
      // 시즌1 팬덤은 둘: 행운을 사랑하는 '동전지갑', 벌칙의 웃음을 사랑하는 '저금통'
      // (시즌2에서는 하나의 팬덤으로 합쳐짐 — docs/DESIGN.md)
      const main = this.mod.fandom === 'B' ? 'B' : 'A';
      this.gainA = this.star * (main === 'A' ? 10 : 3);
      this.gainB = this.star * (main === 'B' ? 20 : 3);
      s.fandomA += this.gainA;
      s.fandomB += this.gainB;
      G.save.write();
    }
    G.sfx(this.star > 0 ? 'win' : 'bad');
  };
  R.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'stage', this.t);
    G.rect(0, 0, W, G.H, 'rgba(255,255,255,0.15)');
    G.panel(12, 30, W - 24, 200);
    G.text('EP.' + this.stage.no + ' 녹화 종료', W / 2, 44, { size: 15, align: 'center', color: '#1b1630', shadow: false, bold: true });
    G.text('점수 ' + Math.round(this.score), W / 2, 68, { size: 22, align: 'center', color: '#c0335a', shadow: false, bold: true });
    for (let i = 0; i < 3; i++) {
      const on = i < this.star && this.t > 0.3 + i * 0.3;
      const sc = on ? 1 + Math.max(0, 0.6 - (this.t - 0.3 - i * 0.3)) : 1;
      G.text('★', W / 2 + (i - 1) * 44, 120, { size: Math.round(30 * sc), align: 'center', base: 'middle', color: on ? '#e0a526' : '#cfc6b4', shadow: false });
    }
    if (this.star > 0) {
      G.text('이번 회 시청률 ' + this.epRating.toFixed(1) + '%', W / 2, 148, { size: 13, align: 'center', color: '#1b1630', shadow: false, bold: true });
      G.text('(기준 ' + this.base.toFixed(1) + '% + 별 보너스)', W / 2, 166, { size: 10, align: 'center', color: '#5a5470', shadow: false });
      G.text('동전지갑 +' + this.gainA + '   저금통 +' + this.gainB, W / 2, 184, { size: 12, align: 'center', color: '#1b1630', shadow: false });
      G.text(this.mod.type === 'penalty' ? '벌칙을 이겨냈다! 저금통 열광' : '행운의 회차! 동전지갑 환호', W / 2, 204, { size: 11, align: 'center', color: '#c0335a', shadow: false });
    } else {
      G.text('편집으로도 못 살리겠다…', W / 2, 160, { size: 13, align: 'center', color: '#1b1630', shadow: false });
      G.text('재촬영!', W / 2, 182, { size: 13, align: 'center', color: '#c0335a', shadow: false, bold: true });
    }
    D().members.forEach((id, k) => G.art.char(ctx, D().cast[id], W / 2 + (k - 2) * 50, 360, 3, { t: this.t, mood: this.star > 0 ? 'happy' : 'sad' }));
    if (this.star > 0 && G.button(35, 378, 200, 40, '방송 내보내기 ▶', { key: ['Space', 'Enter'], bold: true, size: 15 })) {
      G.go('story', { script: this.stage.outro, next: ['map'] });
    }
    if (G.button(75, this.star > 0 ? 428 : 390, 120, 32, '다시 찍기', { color: '#d8d0f0', key: this.star > 0 ? null : ['Space', 'Enter'] })) G.go('coin', { stage: this.stage });
  };

  // 미니게임 공통 상단 HUD (두 줄)
  G.gameHud = function (sc) {
    const W = G.W;
    G.rect(0, 0, W, 38, '#ff5f7e'); G.rect(0, 36, W, 2, '#1b1630');
    G.text('EP.' + sc.stage.no + ' ' + sc.stage.title, 8, 5, { size: 12, color: '#ffffff', bold: true });
    G.text('점수 ' + Math.round(sc.score * sc.mod.scoreMul), W - 8, 5, { size: 12, align: 'right', color: '#fff' });
    G.text(sc.mod.label, 8, 22, { size: 10, color: sc.mod.type === 'luck' ? '#fff3a0' : '#ffffff' });
  };
  // 카운트다운이 끝나면 true
  G.countdown = function (sc, dt) {
    if (sc.cd === undefined) sc.cd = 3.6;
    if (sc.cd <= 0) return true;
    const before = Math.ceil(sc.cd - 0.6);
    sc.cd -= dt;
    const now = Math.ceil(sc.cd - 0.6);
    if (now !== before) G.sfx(now > 0 ? 'count' : 'go');
    G.rect(0, 0, G.W, G.H, 'rgba(255,255,255,0.25)');
    G.text(now > 0 ? String(now) : '큐!', G.W / 2, 200, { size: 48, align: 'center', base: 'middle', color: '#ff5f7e', bold: true, shadowColor: '#1b1630' });
    return false;
  };
  G.finishGame = function (sc) {
    if (sc.finished) return;
    sc.finished = true;
    G.go('result', { stage: sc.stage, mod: sc.mod, score: sc.score * sc.mod.scoreMul });
  };
})();
