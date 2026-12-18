// EP.1 첫 미션 — 번지점프 VS 간주점프 (사용자 제공 규칙)
// 다섯 멤버가 각자 다른 장소에서 차례로 동전을 던짐(장우영 → 홍진경 → 조세호 → 주우재 → 김숙).
// 던진 동전은 손으로 덮인 채 착지 → 한 번 뒤집을 기회 → '오픈!'으로 공개.
// 앞면 = 번지점프, 뒷면 = 간주점프. 과반(3명) 이상 같은 면이 나오면 그 게임으로 감.
(function () {
  const D = () => G.data;
  const ORDER = ['haram', 'bomi', 'dochi', 'yoon', 'maru'];
  const NEED = 3;
  const GAME = { 앞: { name: '번지점프', scene: 'ep1_bungee' }, 뒤: { name: '간주점프', scene: 'ep1_ganju' } };
  const S = (G.scenes.ep1coin = {});

  S.enter = function (arg) {
    this.stage = arg.stage; this.t = 0;
    this.k = 0; this.faces = []; this.startMember();
  };
  S.startMember = function () {
    this.state = 'ready'; this.st = 0; this.face = null; this.flipped = false;
  };
  S.tally = function (f) { return this.faces.filter((x) => x === f).length; };

  S.frame = function (dt) {
    const ctx = G.ctx, W = G.W, c = G.ui.C, F = G.art.FLOOR;
    this.t += dt; this.st += dt;
    const id = ORDER[this.k], ch = D().cast[id];
    G.art.bg(ctx, 'ep1_' + id, this.t);
    G.header(G.flow.label(this.stage) + '  ' + this.stage.title, '번지점프 VS 간주점프', { tag: '첫 번째 미션' });

    // 집계판: 다섯 칸 (이름 + 결과)
    G.ui.panel(118, 52, 404, 40);
    ORDER.forEach((m, i) => {
      const x = 158 + i * 81, f = this.faces[i];
      const cur = i === this.k && this.state !== 'decided';
      if (cur) G.rect(x - 36, 55, 72, 34, 'rgba(255,210,63,0.45)');
      G.text(D().cast[m].name, x, 58, { size: 10, align: 'center', color: c.navy, shadow: false, bold: cur });
      G.text(f ? (f === '앞' ? '앞 · 번지' : '뒤 · 간주') : cur ? '…' : '?', x, 73, { size: 11, align: 'center', color: f === '앞' ? '#2e9e6a' : f === '뒤' ? '#c98a00' : c.sub, shadow: false, bold: true });
    });
    G.ui.chip(320, 98, '앞면 ' + this.tally('앞') + ' : ' + this.tally('뒤') + ' 뒷면', { align: 'center', size: 10 });

    // 멤버 (오른쪽) + 동전 (왼쪽 가운데)
    const happy = this.state === 'open' && this.st > 0.3;
    G.art.char(ctx, ch, 470, F + 40, 3, { t: this.t, mood: happy ? (this.face === '앞' ? 'shock' : 'happy') : null });
    const cx = 250, cy = 190;

    if (this.state === 'ready') {
      G.art.coin(ctx, cx, cy, 34, Math.sin(this.t * 1.5) * 0.4, '앞');
      G.ui.caption(ch.name + '의 동전', cx, 132, this.st, { size: 22, rot: -0.04 });
      if (G.ui.button(cx - 90, 250, 180, 40, '동전 던지기!', { variant: 'accent', size: 16, key: 'Space' }) || (G.input.tap && G.input.pos.y < 240 && G.input.pos.y > 104)) {
        this.face = Math.random() < 0.5 ? '앞' : '뒤';
        this.state = 'toss'; this.st = 0; G.sfx('jump');
      }
    } else if (this.state === 'toss') {
      const p = Math.min(1, this.st / 1.2);
      const y = cy - Math.sin(p * Math.PI) * 110;
      G.art.coin(ctx, cx, y, 34, p * Math.PI * 12, Math.cos(p * Math.PI * 12) > 0 ? '앞' : '뒤');
      if (p >= 1) { this.state = 'covered'; this.st = 0; G.sfx('count'); G.shake(0.1); }
    } else if (this.state === 'covered' || this.state === 'flipping') {
      // 손으로 덮은 동전
      let lift = 0, spin = 0;
      if (this.state === 'flipping') {
        const p = Math.min(1, this.st / 0.6); lift = Math.sin(p * Math.PI) * 40; spin = p * Math.PI;
        if (p >= 1) { this.state = 'covered'; this.st = 0; }
      }
      ctx.fillStyle = 'rgba(27,22,48,0.25)'; ctx.beginPath(); ctx.ellipse(cx, cy + 34, 36, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (this.state === 'flipping') G.art.coin(ctx, cx, cy - lift, 34, spin, '?');
      else { G.art.coin(ctx, cx, cy, 34, 0, '?'); G.ui.chip(cx, cy + 46, '손으로 덮었다', { align: 'center', size: 10 }); }
      G.ui.caption(this.flipped ? '뒤집었다! 이제 공개만 남았다' : '착지! 뒤집을까, 그대로 갈까?', cx, 132, this.st, { size: 18 });
      if (this.state === 'covered') {
        if (!this.flipped) {
          if (G.ui.button(cx - 150, 250, 140, 40, '뒤집기', { size: 15, key: 'ArrowLeft', hint: '←' })) {
            this.face = this.face === '앞' ? '뒤' : '앞'; this.flipped = true; this.state = 'flipping'; this.st = 0; G.sfx('jump');
          }
          if (G.ui.button(cx + 10, 250, 140, 40, '오픈!', { variant: 'accent', size: 16, key: 'Space', hint: 'Space' })) this.open();
        } else if (G.ui.button(cx - 90, 250, 180, 40, '오픈!', { variant: 'accent', size: 16, key: 'Space' })) this.open();
      }
    } else if (this.state === 'open') {
      G.art.coin(ctx, cx, cy, 34, 0, this.face);
      const g = GAME[this.face];
      G.ui.caption((this.face === '앞' ? '앞면!' : '뒷면!') + ' ' + g.name + '에 한 표', cx, 132, this.st, { size: 20, color: this.face === '앞' ? c.mint : c.sun });
      const win = this.tally('앞') >= NEED ? '앞' : this.tally('뒤') >= NEED ? '뒤' : null;
      if (this.st > 0.5) {
        if (win) {
          if (G.ui.button(cx - 100, 250, 200, 40, '결과 보기 ▶', { variant: 'accent', size: 15, key: 'Space' })) { this.win = win; this.state = 'decided'; this.st = 0; G.sfx('good'); G.ui.burst(320, 180, 30, [c.sun, '#fff', c.mint]); }
        } else if (G.ui.button(cx - 100, 250, 200, 40, '다음 멤버 ▶', { size: 15, key: 'Space' })) { this.k++; this.startMember(); }
      }
    } else if (this.state === 'decided') {
      G.rect(0, 104, W, 150, 'rgba(27,22,48,0.55)');
      const g = GAME[this.win];
      G.ui.caption('과반 ' + this.tally(this.win) + '명 ' + (this.win === '앞' ? '앞면' : '뒷면') + '!', 320, 140, this.st, { size: 20, color: '#fff' });
      G.ui.caption(g.name + ' 확정!', 320, 182, this.st - 0.3, { size: 34, color: this.win === '앞' ? c.mint : c.sun, rot: -0.03 });
      if (this.st > 0.8 && G.ui.button(230, 262, 180, 40, g.name + ' 하러 가기 ▶', { variant: 'accent', size: 14, key: 'Space' })) {
        G.go(g.scene, { stage: this.stage, faces: this.faces.slice() });
      }
    }
    G.ui.drawParticles(dt);
    G.ui.hints([['Space', '던지기 · 오픈'], ['←', '뒤집기']]);
  };
  S.open = function () {
    this.faces[this.k] = this.face; this.state = 'open'; this.st = 0;
    G.sfx(this.face === '앞' ? 'good' : 'coin');
    G.ui.burst(250, 190, 18, this.face === '앞' ? [G.ui.C.mint, '#fff'] : [G.ui.C.sun, '#fff']);
  };

  // 다음 게임(번지점프 · 간주점프): 아직 만들기 전이라 결과만 보여 주고 편성표로 돌아감
  for (const [key, name] of [['ep1_bungee', '번지점프'], ['ep1_ganju', '간주점프']]) {
    const P = (G.scenes[key] = {});
    P.enter = function (arg) { this.stage = arg.stage; this.faces = arg.faces || []; this.t = 0; };
    P.frame = function (dt) {
      this.t += dt;
      const c = G.ui.C;
      G.art.bg(G.ctx, 'stage', this.t);
      G.header(G.flow.label(this.stage) + '  ' + this.stage.title, name + ' 게임', { tag: '첫 번째 미션' });
      G.ui.caption(name + ' 게임', 320, 130, this.t, { size: 32, rot: -0.03 });
      G.ui.panel(170, 170, 300, 50);
      G.text('이 게임은 아직 만드는 중이에요.', 320, 180, { size: 13, align: 'center', color: c.navy, shadow: false, bold: true });
      G.text('동전 결과: ' + this.faces.map((f) => (f === '앞' ? '앞' : '뒤')).join(' · '), 320, 200, { size: 11, align: 'center', color: c.sub, shadow: false });
      if (G.ui.button(230, 250, 180, 40, '편성표로', { size: 15, key: 'Space' })) G.go('map');
    };
  }
})();
