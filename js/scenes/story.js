// 비주얼노벨식 대사 장면 (세로 화면: 위쪽 무대, 아래쪽 대사창)
(function () {
  const S = (G.scenes.story = {});
  const D = () => G.data;
  const BOX_Y = 362, BOX_H = 108, TEXT_W = 230, SIZE = 13, LINE = 19;

  S.enter = function (arg) {
    this.lines = D().scripts[arg.script] || [];
    this.next = arg.next || ['map'];
    this.i = -1;
    this.bg = 'black';
    this.show = [];
    this.mood = {};
    this.banner = null;
    this.t = 0;
    this.advance();
  };

  S.advance = function () {
    this.i++;
    if (this.i >= this.lines.length) { G.go(this.next[0], this.next[1]); return; }
    const L = this.lines[this.i];
    if (L.bg) this.bg = L.bg;
    if (L.show) { this.show = L.show; this.mood = {}; }
    if (L.mood) Object.assign(this.mood, L.mood);
    if (L.banner !== undefined) this.banner = L.banner;
    if (L.sfx) G.sfx(L.sfx);
    if (L.shake) G.shake();
    if (L.who !== (this.line && this.line.who)) this.faceT = 0;
    this.line = L;
    this.chars = 0;
    this.wrapped = G.wrap(L.text, TEXT_W, SIZE);
  };

  S.fullLen = function () { return this.wrapped.reduce((s, l) => s + l.length, 0); };

  S.frame = function (dt) {
    const ctx = G.ctx;
    this.t += dt;
    G.art.bg(ctx, this.bg, this.t);

    // 전광판
    if (this.banner) {
      G.rect(0, 190, G.W, 26, '#111');
      G.rect(0, 193, G.W, 20, '#1b0d0d');
      ctx.font = `13px ${G.FONT}`;
      const w = ctx.measureText(this.banner).width;
      const x = G.W - ((this.t * 45) % (w + G.W + 20));
      G.text(this.banner, x, 196, { size: 13, color: '#ff9f43', shadow: false });
    }

    // 인물: 최대 5명이 한 줄로
    const n = this.show.length;
    const who = this.line && this.line.who;
    const gap = n >= 5 ? 50 : 62;
    this.show.forEach((id, k) => {
      const ch = D().cast[id];
      const cx = G.W / 2 + (k - (n - 1) / 2) * gap;
      const talking = who === id && this.chars < this.fullLen();
      G.art.char(ctx, ch, cx, G.art.FLOOR, 3, { t: this.t, mood: this.mood[id], talk: talking, flip: cx > G.W / 2 + 1 });
      if (who === id) G.rect(cx - 3, G.art.FLOOR + 3, 6, 3, '#ffcf4a');
    });

    const L = this.line;
    if (!L) return;
    // 대사창
    G.panel(8, BOX_Y, G.W - 16, BOX_H, { fill: who ? '#fff8e7' : '#efe6ff' });
    if (who) {
      const ch = D().cast[who];
      const name = ch ? ch.name : who;
      // 말하는 사람 얼굴 카드: 대사창 왼쪽 위에 걸쳐 2배로 (바뀔 때 살짝 튀어나옴)
      const face = G.art.face(ch, this.mood[who]);
      let nx = 16;
      if (face) {
        this.faceT = (this.faceT || 0) + dt;
        const k = Math.min(1, this.faceT / 0.18), pop = Math.round((1 - k) * 10);
        const fw = face.width * 2, fh = face.height * 2;
        ctx.save(); ctx.imageSmoothingEnabled = false;
        ctx.drawImage(face, 12, BOX_Y + 6 - fh + pop, fw, fh);
        ctx.restore();
        nx = 12 + fw + 4;
      }
      ctx.font = `bold 12px ${G.FONT}`;
      const nw = ctx.measureText(name).width + 16;
      G.rect(nx, BOX_Y - 12, nw, 18, '#1b1630');
      G.rect(nx + 2, BOX_Y - 10, nw - 4, 14, '#ffcf4a');
      G.text(name, nx + 8, BOX_Y - 9, { size: 12, color: '#1b1630', shadow: false, bold: true });
    }
    const before = Math.floor(this.chars);
    this.chars = Math.min(this.fullLen(), this.chars + dt * 30);
    if (Math.floor(this.chars) > before && Math.floor(this.chars) % 3 === 0) G.sfx('type');
    let left = Math.floor(this.chars);
    this.wrapped.forEach((ln, k) => {
      if (left <= 0) return;
      G.text(ln.slice(0, left), 20, BOX_Y + 14 + k * LINE, { size: SIZE, color: '#1b1630', shadow: false });
      left -= ln.length;
    });
    if (this.chars >= this.fullLen() && Math.sin(this.t * 6) > 0) G.text('▼', G.W - 26, BOX_Y + BOX_H - 20, { size: 10, color: '#1b1630', shadow: false });

    if (G.button(G.W - 70, 8, 62, 22, 'SKIP ▶▶', { size: 10, color: '#d8d0f0' })) { G.go(this.next[0], this.next[1]); return; }

    if (G.confirm()) {
      if (this.chars < this.fullLen()) this.chars = this.fullLen();
      else this.advance();
    }
  };
})();
