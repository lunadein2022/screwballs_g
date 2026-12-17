// 타이틀 · 섭외(튜토리얼) · 회차 지도 — 세로 화면
(function () {
  const D = () => G.data;
  const sv = () => G.save.data;

  // ---------------- 타이틀 ----------------
  const T = (G.scenes.title = {});
  T.enter = function () { this.t = 0; };
  T.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'studio', this.t);
    G.rect(0, 0, W, G.H, 'rgba(10,8,20,0.45)');
    const spin = this.t * 5;
    G.art.coin(ctx, W / 2, 96 + Math.sin(this.t * 2) * 4, 34, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
    G.text('앞면뒷면', W / 2, 146, { size: 34, align: 'center', color: '#ffd95a', bold: true, shadowColor: '#7a3b00' });
    G.text('동전 하나로 시작된 예능 이야기', W / 2, 190, { size: 12, align: 'center', color: '#e8e0ff' });
    D().members.forEach((id, k) => G.art.char(ctx, D().cast[id], W / 2 + (k - 2) * 50, 330, 3, { t: this.t }));
    const hasSave = Object.keys(sv().cleared).length > 0;
    if (G.button(55, 356, 160, 34, hasSave ? '이어하기' : '시작하기', { key: ['Space', 'Enter'], bold: true, size: 14 })) {
      if (hasSave) G.go('map');
      else G.go('story', { script: 'prologue', next: ['casting'] });
    }
    if (hasSave && G.button(80, 400, 110, 24, '처음부터', { size: 11, color: '#d8d0f0' })) {
      G.save.reset();
      G.go('story', { script: 'prologue', next: ['casting'] });
    }
    G.text('PROTOTYPE · 팬메이드 · 비상업', W / 2, 456, { size: 10, align: 'center', color: '#9a90c0' });
  };

  // ---------------- 섭외 (튜토리얼) ----------------
  const C = (G.scenes.casting = {});
  const CARD_W = 78, CARD_H = 124;
  const cardPos = (k) => (k < 3 ? { x: 9 + k * 87, y: 52 } : { x: 52 + (k - 3) * 87, y: 184 });
  C.enter = function () { this.t = 0; this.open = []; this.sel = null; };
  C.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'office', this.t);
    G.rect(0, 0, W, G.H, 'rgba(30,20,50,0.4)');
    G.panel(8, 8, W - 16, 36);
    G.text('튜토리얼 · 카드를 눌러 섭외하기', W / 2, 13, { size: 12, align: 'center', color: '#1b1630', shadow: false, bold: true });
    G.text('멤버 ' + this.open.length + ' / 5', W / 2, 28, { size: 10, align: 'center', color: '#5a5470', shadow: false });

    const ids = D().members;
    ids.forEach((id, k) => {
      const { x, y } = cardPos(k);
      const opened = this.open.includes(id);
      const hover = G.hit(G.input.pos, x, y, CARD_W, CARD_H);
      const yy = y - (hover ? 2 : 0);
      G.rect(x + 2, y + 3, CARD_W, CARD_H, 'rgba(0,0,0,0.35)');
      G.rect(x, yy, CARD_W, CARD_H, '#1b1630');
      if (!opened) {
        G.rect(x + 2, yy + 2, CARD_W - 4, CARD_H - 4, '#7a6ad8');
        G.art.coin(ctx, x + CARD_W / 2, yy + CARD_H / 2, 18, Math.sin(this.t * 2 + k) * 0.4, '?');
      } else {
        const ch = D().cast[id];
        G.rect(x + 2, yy + 2, CARD_W - 4, CARD_H - 4, this.sel === id ? '#fff1c1' : '#fff8e7');
        ctx.save(); ctx.beginPath(); ctx.rect(x + 2, yy + 2, CARD_W - 4, CARD_H - 22); ctx.clip();
        G.art.char(ctx, ch, x + CARD_W / 2, yy + CARD_H - 22, 2.7, { t: this.t, mood: this.sel === id ? 'happy' : 'normal' });
        ctx.restore();
        G.rect(x + 2, yy + CARD_H - 20, CARD_W - 4, 18, '#1b1630');
        G.text(ch.name, x + CARD_W / 2, yy + CARD_H - 17, { size: 12, align: 'center', color: '#ffd95a', shadow: false, bold: true });
      }
      if (G.hit(G.input.tap, x, y, CARD_W, CARD_H)) {
        if (!opened) { this.open.push(id); G.sfx('coin'); } else G.sfx('blip');
        this.sel = id;
      }
    });
    if (G.pressed('Space', 'Enter') && this.open.length < 5) {
      const id = ids.find((i) => !this.open.includes(i));
      this.open.push(id); this.sel = id; G.sfx('coin');
    }

    if (this.sel) {
      const ch = D().cast[this.sel];
      G.panel(8, 318, W - 16, 92);
      G.text(ch.name + ' · ' + ch.role, 20, 328, { size: 13, color: '#c0335a', shadow: false, bold: true });
      G.wrap('"' + ch.quote + '"', W - 40, 12).forEach((ln, k) => G.text(ln, 20, 349 + k * 17, { size: 12, color: '#1b1630', shadow: false }));
      G.text(ch.desc, 20, 388, { size: 11, color: '#5a5470', shadow: false });
    }
    if (this.open.length === 5) {
      if (G.button(55, 424, 160, 34, '섭외 완료! ▶', { key: ['Space', 'Enter'], bold: true, size: 14 })) {
        G.go('story', { script: 'cast_outro', next: ['map'] });
      }
    }
  };

  // ---------------- 회차 지도 ----------------
  const M = (G.scenes.map = {});
  M.enter = function () { this.t = 0; };
  M.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx, W = G.W;
    G.art.bg(ctx, 'map', this.t);
    const s = sv();
    G.rect(0, 0, W, 56, '#1b1630');
    G.text('앞면뒷면 · 시즌 1', 10, 8, { size: 14, color: '#ffd95a', bold: true });
    if (G.button(W - 62, 6, 54, 20, '타이틀', { size: 10, color: '#d8d0f0' })) G.go('title');
    const aired = D().stages.filter((st) => s.epRating[st.id] !== undefined).pop();
    G.text('시청률 ' + (aired ? s.epRating[aired.id].toFixed(1) + '%' : '-'), 10, 34, { size: 11, color: '#9fe0ff' });
    G.text('앞면단 ' + s.fandomA, 110, 34, { size: 11, color: '#ffe08a' });
    G.text('뒷면단 ' + s.fandomB, 186, 34, { size: 11, color: '#ff9fb8' });

    const items = [{ id: 'prologue', no: 0, title: '프롤로그', sub: '기획 회의 · 멤버 섭외', kind: 'story' }]
      .concat(D().stages.map((st) => Object.assign({ kind: 'stage' }, st)))
      .concat([Object.assign({ kind: 'special' }, D().special)]);
    let prevCleared = true;
    items.forEach((it, k) => {
      const x = 12, y = 66 + k * 64, w = W - 24, h = 56;
      const cleared = it.kind === 'story' ? true : !!s.cleared[it.id];
      const unlocked = prevCleared;
      prevCleared = cleared;
      const hover = unlocked && G.hit(G.input.pos, x, y, w, h);
      const yy = y - (hover ? 2 : 0);
      G.rect(x + 2, y + 3, w, h, 'rgba(0,0,0,0.25)');
      G.rect(x, yy, w, h, '#1b1630');
      G.rect(x + 2, yy + 2, w - 4, h - 4, !unlocked ? '#bdb5a6' : it.kind === 'special' ? '#d9e4f5' : '#fff8e7');
      const label = it.kind === 'special' ? '특별' : it.no === 0 ? '프롤로그' : 'EP.' + it.no;
      G.rect(x + 8, yy + 8, 56, 16, it.kind === 'special' ? '#3b4a8a' : '#c0335a');
      G.text(label, x + 36, yy + 10, { size: 10, align: 'center', color: '#fff', shadow: false, bold: true });
      G.text(it.title, x + 72, yy + 8, { size: 13, color: '#1b1630', shadow: false, bold: true });
      G.text(it.sub, x + 72, yy + 28, { size: 10, color: '#5a5470', shadow: false });
      if (!unlocked) G.text('잠김', x + w - 12, yy + 20, { size: 10, align: 'right', color: '#5a5470', shadow: false });
      else if (it.kind === 'stage') {
        const st = s.stars[it.id] || 0;
        for (let i = 0; i < 3; i++) G.text('★', x + 10 + i * 15, yy + 30, { size: 13, color: i < st ? '#e0a526' : '#cfc6b4', shadow: false });
      } else if (it.kind === 'special' && cleared) G.text('감상 완료', x + w - 12, yy + 20, { size: 10, align: 'right', color: '#3b4a8a', shadow: false });
      if (unlocked && G.hit(G.input.tap, x, y, w, h)) {
        G.sfx('blip');
        if (it.no === 0) G.go('story', { script: 'prologue', next: ['casting'] });
        else if (it.kind === 'stage') G.flow.startStage(it);
        else G.go('story', { script: 'sp1_a', next: ['story', { script: 'sp1_b', next: ['snow'] }] });
      }
    });
    const y = 66 + items.length * 64;
    G.rect(12, y, W - 24, 56, '#1b1630');
    G.rect(14, y + 2, W - 28, 52, '#2c2550');
    G.text('COMING SOON  ·  보릿고개 →', 24, y + 9, { size: 10, color: '#9a90c0', shadow: false, bold: true });
    G.text('덜컹덜컹 원정대', 24, y + 27, { size: 13, color: '#ffd95a', shadow: false, bold: true });
    G.text('실제 게임: 시즌 1은 ' + D().SEASON1_EPISODES + '개 스테이지', W / 2, G.H - 18, { size: 10, align: 'center', color: '#7a6a50', shadow: false });
  };
})();
