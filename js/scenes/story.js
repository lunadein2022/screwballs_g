// 비주얼노벨식 대사 장면 (가로 640×360: 위쪽 무대, 아래쪽 대사창 + 말하는 사람 얼굴 카드)
(function () {
  const S = (G.scenes.story = {});
  const D = () => G.data;
  const BOX_X = 16, BOX_Y = 270, BOX_W = 608, BOX_H = 78, SIZE = 14, LINE = 20;

  S.enter = function (arg) {
    this.lines = D().scripts[arg.script] || [];
    this.next = arg.next || ['map'];
    this.i = -1; this.bg = 'black'; this.show = []; this.mood = {}; this.pose = {}; this.banner = null; this.t = 0;
    this.line = null; this.faceT = 0; this.pos = {}; this.auto = false; this.autoT = 0;
    this.advance();
  };

  S.advance = function () {
    this.i++;
    if (this.i >= this.lines.length) { G.go(this.next[0], this.next[1]); return; }
    const L = this.lines[this.i];
    if (L.bg) this.bg = L.bg;
    if (L.show) { this.show = L.show; this.mood = {}; this.pose = {}; this.enterRun = L.enter === 'run'; }
    if (L.mood) Object.assign(this.mood, L.mood);
    if (L.pose) Object.assign(this.pose, L.pose);
    if (L.banner !== undefined) this.banner = L.banner;
    if (L.sfx) G.sfx(L.sfx);
    if (L.shake) G.shake();
    if (L.who !== (this.line && this.line.who)) this.faceT = 0;
    this.line = L; this.chars = 0; this.autoT = 0;
    this.textW = L.who && D().cast[L.who] && D().cast[L.who].face ? BOX_W - 128 : BOX_W - 40;
    this.wrapped = G.wrap(L.text, this.textW, SIZE);
  };
  S.fullLen = function () { return this.wrapped.reduce((s, l) => s + l.length, 0); };

  S.frame = function (dt) {
    const ctx = G.ctx, W = G.W, c = G.ui.C;
    this.t += dt;
    G.art.bg(ctx, this.bg, this.t);

    // 전광판 (트럭 LED)
    if (this.banner) {
      G.rect(0, 112, W, 34, '#111'); G.rect(0, 116, W, 26, '#1b0d0d');
      for (let x = 0; x < W; x += 4) G.rect(x, 116, 1, 26, 'rgba(0,0,0,0.35)');
      ctx.font = `bold 16px ${G.FONT}`;
      const w = ctx.measureText(this.banner).width;
      G.text(this.banner, W - ((this.t * 60) % (w + W + 20)), 121, { size: 16, color: '#ff9f43', shadow: false, bold: true });
    }

    // 무대 위 인물: 새로 등장하는 사람은 가까운 화면 끝에서 걸어 들어오고, 자리가 바뀌면 걸어서 옮김
    const n = this.show.length, who = this.line && this.line.who;
    const gap = n >= 5 ? 92 : n <= 2 ? 190 : 120;
    this.show.forEach((id, k) => {
      const ch = D().cast[id];
      const tx = W / 2 + (k - (n - 1) / 2) * gap;
      let p = this.pos[id];
      if (!p) p = this.pos[id] = { x: this.t < 0.05 && this.i === 0 && !this.lines[0].walkIn ? tx : (tx < W / 2 ? -40 : W + 40), wt: 0 };
      const dx = tx - p.x, walking = Math.abs(dx) > 1;
      if (walking) { p.x += Math.sign(dx) * Math.min(Math.abs(dx), (this.enterRun ? 320 : 170) * dt); p.wt += dt; p.dir = dx < 0; }
      const cx = p.x;
      const talking = who === id && this.chars < this.fullLen();
      if (who === id && !walking) { ctx.fillStyle = 'rgba(255,210,63,0.45)'; ctx.beginPath(); ctx.ellipse(cx, G.art.FLOOR, 34, 7, 0, 0, Math.PI * 2); ctx.fill(); }
      G.art.char(ctx, ch, cx, G.art.FLOOR, 3, walking
        ? (this.enterRun ? { t: this.t, run: p.wt, flip: p.dir } : { t: this.t, walk: p.wt, flip: p.dir })
        : { t: this.t, mood: this.mood[id], pose: this.pose[id], talk: talking, flip: cx > W / 2 + 1 });
    });
    for (const id in this.pos) if (!this.show.includes(id)) delete this.pos[id];

    const L = this.line;
    if (!L) return;
    // 대사창
    const narr = !who;
    G.ui.panel(BOX_X, BOX_Y, BOX_W, BOX_H, { fill: narr ? '#efe9ff' : c.paper });
    let tx = BOX_X + 18;
    if (who) {
      const ch = D().cast[who];
      const name = ch ? ch.name : who;
      const face = G.art.face(ch, this.mood[who]);
      let nx = BOX_X + 14;
      if (face) {
        // 얼굴 카드: 대사창 왼쪽 위에 걸쳐 2배로, 화자가 바뀌면 톡 튀어나옴
        this.faceT += dt;
        const k = Math.min(1, this.faceT / 0.18), pop = Math.round((1 - k) * 12);
        const fw = face.width * 2, fh = face.height * 2;
        ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(face, BOX_X + 10, BOX_Y + BOX_H - 6 - fh + pop, fw, fh); ctx.restore();
        nx = BOX_X + 10 + fw + 6; tx = nx;
      }
      G.ui.chip(nx, BOX_Y - 11, name, { bg: c.sun, size: 12 });
    } else {
      G.ui.chip(BOX_X + 14, BOX_Y - 11, '내레이션', { bg: c.purple, fg: '#fff', size: 10 });
    }
    const before = Math.floor(this.chars);
    this.chars = Math.min(this.fullLen(), this.chars + dt * 34);
    if (Math.floor(this.chars) > before && Math.floor(this.chars) % 3 === 0) G.sfx('type');
    let left = Math.floor(this.chars);
    this.wrapped.forEach((ln, k) => {
      if (left <= 0) return;
      G.text(ln.slice(0, left), tx, BOX_Y + 14 + k * LINE, { size: SIZE, color: c.navy, shadow: false });
      left -= ln.length;
    });
    const done = this.chars >= this.fullLen();
    if (done && Math.sin(this.t * 6) > 0) {
      const ax = BOX_X + BOX_W - 22, ay = BOX_Y + BOX_H - 16;
      ctx.fillStyle = c.coral; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 10, ay); ctx.lineTo(ax + 5, ay + 6); ctx.fill();
    }

    // 오른쪽 위: 자동 · 건너뛰기
    if (G.ui.button(W - 160, 8, 70, 22, this.auto ? '자동 ON' : '자동', { variant: this.auto ? 'mint' : 'soft', size: 10, key: 'KeyA', noEnter: true })) this.auto = !this.auto;
    if (G.ui.button(W - 84, 8, 72, 22, '건너뛰기', { variant: 'dark', size: 10, key: 'Escape', noEnter: true })) { G.go(this.next[0], this.next[1]); return; }

    if (this.auto && done) { this.autoT += dt; if (this.autoT > 1.4) this.advance(); }
    if (G.input.tap || G.pressed('Enter', 'Space', 'KeyZ')) {
      G.input.tap = null;
      if (!done) this.chars = this.fullLen();
      else this.advance();
    }
  };
})();
