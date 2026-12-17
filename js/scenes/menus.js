// 타이틀 · 섭외(튜토리얼) · 회차 지도
(function () {
  const D = () => G.data;
  const sv = () => G.save.data;

  // ---------------- 타이틀 ----------------
  const T = (G.scenes.title = {});
  T.enter = function () { this.t = 0; this.snow = []; };
  T.frame = function (dt) {
    this.t += dt;
    G.art.bg(G.ctx, 'studio', this.t);
    G.rect(0, 0, 480, 270, 'rgba(10,8,20,0.35)');
    const spin = this.t * 5;
    G.art.coin(G.ctx, 240, 70 + Math.sin(this.t * 2) * 4, 30, spin, Math.cos(spin) > 0 ? '앞' : '뒤');
    G.text('앞면뒷면', 240, 108, { size: 30, align: 'center', color: '#ffd95a', bold: true, shadowColor: '#7a3b00' });
    G.text('동전 하나로 시작된 예능 이야기', 240, 146, { size: 12, align: 'center', color: '#e8e0ff' });
    D().members.forEach((id, k) => G.art.char(G.ctx, D().cast[id], 120 + k * 60, 250, 2, { t: this.t }));
    const hasSave = Object.keys(sv().cleared).length > 0;
    if (G.button(180, 168, 120, 24, hasSave ? '이어하기' : '시작하기', { key: ['Space', 'Enter'], bold: true })) {
      if (hasSave) G.go('map');
      else G.go('story', { script: 'prologue', next: ['casting'] });
    }
    if (hasSave && G.button(190, 198, 100, 18, '처음부터', { size: 10, color: '#d8d0f0' })) {
      G.save.reset();
      G.go('story', { script: 'prologue', next: ['casting'] });
    }
    G.text('PROTOTYPE · 가상 IP · 임시 픽셀아트', 6, 258, { size: 9, color: '#9a90c0' });
  };

  // ---------------- 섭외 (튜토리얼) ----------------
  const C = (G.scenes.casting = {});
  C.enter = function () { this.t = 0; this.open = []; this.sel = null; };
  C.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx;
    G.art.bg(ctx, 'office', this.t);
    G.rect(0, 0, 480, 270, 'rgba(30,20,50,0.35)');
    G.panel(90, 6, 300, 24);
    G.text('튜토리얼 · 카드를 눌러 멤버를 섭외하세요  (' + this.open.length + '/5)', 240, 12, { size: 11, align: 'center', color: '#1b1630', shadow: false });

    const ids = D().members;
    ids.forEach((id, k) => {
      const x = 22 + k * 90, y = 40, w = 76, h = 106;
      const opened = this.open.includes(id);
      const hover = G.hit(G.input.pos, x, y, w, h);
      G.rect(x + 2, y + 3, w, h, 'rgba(0,0,0,0.35)');
      G.rect(x, y - (hover ? 2 : 0), w, h, '#1b1630');
      if (!opened) {
        G.rect(x + 2, y + 2 - (hover ? 2 : 0), w - 4, h - 4, '#7a6ad8');
        G.art.coin(ctx, x + w / 2, y + h / 2 - (hover ? 2 : 0), 16, Math.sin(this.t * 2 + k) * 0.4, '?');
      } else {
        const ch = D().cast[id];
        G.rect(x + 2, y + 2, w - 4, h - 4, this.sel === id ? '#fff1c1' : '#fff8e7');
        G.art.char(ctx, ch, x + w / 2, y + 86, 2.5, { t: this.t, mood: this.sel === id ? 'happy' : 'normal' });
        G.text(ch.name, x + w / 2, y + 89, { size: 12, align: 'center', color: '#1b1630', shadow: false, bold: true });
      }
      if (G.hit(G.input.tap, x, y, w, h)) {
        if (!opened) { this.open.push(id); G.sfx('coin'); }
        else G.sfx('blip');
        this.sel = id;
      }
    });
    if (G.pressed('Space', 'Enter') && this.open.length < 5) {
      const id = ids.find((i) => !this.open.includes(i));
      this.open.push(id); this.sel = id; G.sfx('coin');
    }

    if (this.sel) {
      const ch = D().cast[this.sel];
      G.panel(22, 156, 436, 66);
      G.text(ch.name + '  ·  ' + ch.role, 34, 164, { size: 13, color: '#c0335a', shadow: false, bold: true });
      G.text('"' + ch.quote + '"', 34, 184, { size: 12, color: '#1b1630', shadow: false });
      G.text(ch.desc, 34, 202, { size: 11, color: '#5a5470', shadow: false });
    }
    if (this.open.length === 5) {
      if (G.button(170, 232, 140, 26, '섭외 완료! ▶', { key: ['Space', 'Enter'], bold: true })) {
        G.go('story', { script: 'cast_outro', next: ['map'] });
      }
    }
  };

  // ---------------- 회차 지도 ----------------
  const M = (G.scenes.map = {});
  M.enter = function () { this.t = 0; };
  M.frame = function (dt) {
    this.t += dt;
    const ctx = G.ctx;
    G.art.bg(ctx, 'map', this.t);
    const s = sv();
    // 상단 상태바
    G.rect(0, 0, 480, 30, '#1b1630');
    G.text('앞면뒷면 · 시즌 1', 10, 8, { size: 13, color: '#ffd95a', bold: true });
    const aired = D().stages.filter((st) => s.epRating[st.id] !== undefined).pop();
    G.text('최근 시청률 ' + (aired ? s.epRating[aired.id].toFixed(1) + '%' : '-'), 150, 9, { size: 11, color: '#9fe0ff' });
    G.text('앞면단 ' + s.fandomA, 252, 9, { size: 11, color: '#ffe08a' });
    G.text('뒷면단 ' + s.fandomB, 330, 9, { size: 11, color: '#ff9fb8' });
    if (G.button(410, 5, 64, 20, '타이틀', { size: 10, color: '#d8d0f0' })) G.go('title');

    // 회차 카드
    const items = [{ id: 'prologue', no: 0, title: '프롤로그', sub: '기획 · 섭외', kind: 'story' }]
      .concat(D().stages.map((st) => Object.assign({ kind: 'stage' }, st)))
      .concat([Object.assign({ kind: 'special' }, D().special)]);
    let prevCleared = true;
    items.forEach((it, k) => {
      const col = k % 3, row = Math.floor(k / 3);
      const x = 20 + col * 150, y = 42 + row * 92, w = 140, h = 82;
      const cleared = it.kind === 'prologue' || it.kind === 'story' ? true : !!s.cleared[it.id];
      const unlocked = prevCleared;
      prevCleared = cleared;
      const hover = unlocked && G.hit(G.input.pos, x, y, w, h);
      G.rect(x + 2, y + 3, w, h, 'rgba(0,0,0,0.25)');
      G.rect(x, y - (hover ? 2 : 0), w, h, '#1b1630');
      const fill = !unlocked ? '#bdb5a6' : it.kind === 'special' ? '#d9e4f5' : '#fff8e7';
      G.rect(x + 2, y + 2 - (hover ? 2 : 0), w - 4, h - 4, fill);
      const yy = y - (hover ? 2 : 0);
      const label = it.kind === 'special' ? '특별' : it.no === 0 ? 'PROLOGUE' : 'EP. ' + it.no;
      G.rect(x + 8, yy + 8, 60, 14, it.kind === 'special' ? '#3b4a8a' : '#c0335a');
      G.text(label, x + 38, yy + 9, { size: 10, align: 'center', color: '#fff', shadow: false, bold: true });
      G.text(it.title, x + 10, yy + 28, { size: 13, color: '#1b1630', shadow: false, bold: true });
      G.text(it.sub, x + 10, yy + 46, { size: 10, color: '#5a5470', shadow: false });
      if (!unlocked) G.text('🔒 잠김', x + 10, yy + 62, { size: 10, color: '#5a5470', shadow: false });
      else if (it.kind === 'stage') {
        const st = s.stars[it.id] || 0;
        for (let i = 0; i < 3; i++) G.text('★', x + 12 + i * 14, yy + 60, { size: 12, color: i < st ? '#e0a526' : '#cfc6b4', shadow: false });
      } else if (it.kind === 'special' && cleared) G.text('✔ 감상 완료', x + 10, yy + 62, { size: 10, color: '#3b4a8a', shadow: false });
      if (unlocked && G.hit(G.input.tap, x, y, w, h)) {
        G.sfx('blip');
        if (it.no === 0) G.go('story', { script: 'prologue', next: ['casting'] });
        else if (it.kind === 'stage') G.flow.startStage(it);
        else G.go('story', { script: 'sp1_a', next: ['story', { script: 'sp1_b', next: ['snow'] }] });
      }
    });
    // 다음 시즌 예고 카드
    const x = 320, y = 134, w = 140, h = 82;
    G.rect(x, y, w, h, '#1b1630');
    G.rect(x + 2, y + 2, w - 4, h - 4, '#2c2550');
    G.text('COMING SOON', x + 10, y + 10, { size: 10, color: '#9a90c0', shadow: false, bold: true });
    G.text('보릿고개 →', x + 10, y + 28, { size: 12, color: '#e8e0ff', shadow: false });
    G.text('덜컹덜컹 원정대', x + 10, y + 46, { size: 12, color: '#ffd95a', shadow: false, bold: true });
    G.text('실제 게임: 시즌 1은 ' + D().SEASON1_EPISODES + '개 스테이지로 이어집니다', 240, 236, { size: 10, align: 'center', color: '#7a6a50', shadow: false });
  };
})();
