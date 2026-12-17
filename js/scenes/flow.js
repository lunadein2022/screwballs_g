// 스테이지 흐름: 인트로 대사 → 동전 던지기 → 미니게임 → 결과 → 아웃트로 대사 → 지도
(function () {
  const D = () => G.data;
  G.flow = {
    startStage(stage) { G.go('story', { script: stage.intro, next: ['coin', { stage }] }); },
  };

  // ---------------- 운명의 동전 ----------------
  // 고른 면이 나오면 '행운'(점수 ×1.5), 아니면 '벌칙'(난이도↑, 대신 클리어 시 팬덤 ×2)
  const C = (G.scenes.coin = {});
  C.enter = function (arg) {
    this.stage = arg.stage; this.t = 0; this.state = 'choose'; this.call = null; this.face = null; this.ft = 0;
  };
  C.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx;
    G.art.bg(ctx, 'studio', this.t);
    G.rect(0, 0, 480, 270, 'rgba(10,8,20,0.55)');
    G.text('EP.' + this.stage.no + '  ' + this.stage.title, 240, 14, { size: 14, align: 'center', color: '#ffd95a', bold: true });
    G.art.char(ctx, D().cast.dochi, 90, 250, 3, { t: this.t, armsUp: this.state === 'flip', mood: this.state === 'done' ? 'happy' : 'normal' });

    if (this.state === 'choose') {
      G.art.coin(ctx, 240, 100, 32, Math.sin(this.t * 1.5) * 0.5, '?');
      G.panel(110, 150, 260, 44);
      G.text('운명의 동전! 어느 면이 나올까요?', 240, 157, { size: 12, align: 'center', color: '#1b1630', shadow: false, bold: true });
      G.text('맞히면 행운(앞면단 ♥) · 틀리면 벌칙(뒷면단 ♥♥)', 240, 175, { size: 10, align: 'center', color: '#5a5470', shadow: false });
      const pick = (f) => { this.call = f; this.state = 'flip'; this.ft = 0; this.face = Math.random() < 0.5 ? '앞' : '뒤'; G.sfx('jump'); };
      if (G.button(140, 206, 90, 28, '앞면 (←)', { key: ['ArrowLeft', 'KeyA'], bold: true })) pick('앞');
      if (G.button(250, 206, 90, 28, '뒷면 (→)', { key: ['ArrowRight', 'KeyD'], bold: true, color: '#9fd0ef' })) pick('뒤');
    } else if (this.state === 'flip') {
      this.ft += dt;
      const p = Math.min(1, this.ft / 1.4);
      const y = 100 - Math.sin(p * Math.PI) * 70;
      const spin = (1 - Math.pow(1 - p, 2)) * Math.PI * 14 + (this.face === '뒤' ? Math.PI : 0);
      G.art.coin(ctx, 240, y, 32, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
      if (p >= 1) {
        this.state = 'done';
        this.mod = this.call === this.face
          ? { type: 'luck', label: '행운! 점수 ×1.5 · 앞면단 응원', scoreMul: 1.5, hard: 1, fandom: 'A' }
          : { type: 'penalty', label: '벌칙! 난이도 UP · 뒷면단 열광 ×2', scoreMul: 1, hard: 1.25, fandom: 'B' };
        G.sfx(this.mod.type === 'luck' ? 'good' : 'bad');
        if (this.mod.type === 'penalty') G.shake(0.3);
      }
    } else {
      G.art.coin(ctx, 240, 100, 32, 0, this.face);
      const luck = this.mod.type === 'luck';
      G.panel(100, 150, 280, 44, { fill: luck ? '#fff1c1' : '#ffd9de' });
      G.text(this.face + '면! ' + (this.call === this.face ? '맞혔다!' : '빗나갔다…'), 240, 157, { size: 13, align: 'center', color: '#1b1630', shadow: false, bold: true });
      G.text(this.mod.label, 240, 176, { size: 11, align: 'center', color: luck ? '#a06a00' : '#c0335a', shadow: false });
      if (G.button(180, 206, 120, 28, '녹화 시작! ▶', { key: ['Space', 'Enter'], bold: true })) {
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
      // 시즌1 팬덤은 둘: 행운을 사랑하는 '앞면단', 벌칙의 웃음을 사랑하는 '뒷면단'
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
    const ctx = G.ctx;
    G.art.bg(ctx, 'studio', this.t);
    G.rect(0, 0, 480, 270, 'rgba(10,8,20,0.6)');
    G.panel(90, 24, 300, 180);
    G.text('EP.' + this.stage.no + ' 녹화 종료', 240, 36, { size: 14, align: 'center', color: '#1b1630', shadow: false, bold: true });
    G.text('점수 ' + Math.round(this.score), 240, 60, { size: 20, align: 'center', color: '#c0335a', shadow: false, bold: true });
    for (let i = 0; i < 3; i++) {
      const on = i < this.star && this.t > 0.3 + i * 0.3;
      const sc = on ? 1 + Math.max(0, 0.6 - (this.t - 0.3 - i * 0.3)) : 1;
      G.text('★', 200 + i * 40, 98, { size: Math.round(26 * sc), align: 'center', base: 'middle', color: on ? '#e0a526' : '#cfc6b4', shadow: false });
    }
    if (this.star > 0) {
      G.text('이번 회 시청률 ' + this.epRating.toFixed(1) + '%  (기준 ' + this.base.toFixed(1) + '% + 별 보너스)', 240, 120, { size: 11, align: 'center', color: '#1b1630', shadow: false });
      G.text('앞면단 +' + this.gainA + '   뒷면단 +' + this.gainB, 240, 134, { size: 11, align: 'center', color: '#5a5470', shadow: false });
      G.text(this.mod.type === 'penalty' ? '벌칙을 이겨냈다! 뒷면단이 열광한다' : '행운의 회차! 앞면단이 환호한다', 240, 148, { size: 11, align: 'center', color: '#c0335a', shadow: false });
      D().members.forEach((id, k) => G.art.char(ctx, D().cast[id], 150 + k * 45, 200, 1.5, { t: this.t, mood: 'happy' }));
    } else {
      G.text('편집으로도 못 살리겠다… 재촬영!', 240, 132, { size: 12, align: 'center', color: '#1b1630', shadow: false });
      D().members.forEach((id, k) => G.art.char(ctx, D().cast[id], 150 + k * 45, 200, 1.5, { t: this.t, mood: 'sad' }));
    }
    if (G.button(110, 218, 120, 26, '다시 찍기', { color: '#d8d0f0' })) G.go('coin', { stage: this.stage });
    if (this.star > 0 && G.button(250, 218, 120, 26, '방송 내보내기 ▶', { key: ['Space', 'Enter'], bold: true })) {
      G.go('story', { script: this.stage.outro, next: ['map'] });
    }
  };

  // 미니게임 공통: 카운트다운 + 상단 HUD
  G.gameHud = function (sc) {
    G.rect(0, 0, 480, 22, 'rgba(15,10,30,0.8)');
    G.text('EP.' + sc.stage.no + ' ' + sc.stage.title, 8, 5, { size: 11, color: '#ffd95a', bold: true });
    G.text(sc.mod.label, 240, 5, { size: 10, align: 'center', color: sc.mod.type === 'luck' ? '#ffe08a' : '#ff9fb8' });
    G.text('점수 ' + Math.round(sc.score * sc.mod.scoreMul), 472, 5, { size: 11, align: 'right', color: '#fff' });
  };
  // 카운트다운이 끝나면 true
  G.countdown = function (sc, dt) {
    if (sc.cd === undefined) sc.cd = 3.6;
    if (sc.cd <= 0) return true;
    const before = Math.ceil(sc.cd - 0.6);
    sc.cd -= dt;
    const now = Math.ceil(sc.cd - 0.6);
    if (now !== before) G.sfx(now > 0 ? 'count' : 'go');
    const label = now > 0 ? String(now) : '큐!';
    G.rect(0, 0, 480, 270, 'rgba(10,8,20,0.35)');
    G.text(label, 240, 120, { size: 40, align: 'center', base: 'middle', color: '#ffd95a', bold: true, shadowColor: '#7a3b00' });
    return false;
  };
  G.finishGame = function (sc) {
    if (sc.finished) return;
    sc.finished = true;
    G.go('result', { stage: sc.stage, mod: sc.mod, score: sc.score * sc.mod.scoreMul });
  };
})();
