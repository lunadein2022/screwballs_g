// 비주얼노벨식 대사 장면
(function () {
  const S = (G.scenes.story = {});
  const D = () => G.data;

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
    this.line = L;
    this.chars = 0;
    this.wrapped = G.wrap(L.text, 420, 13);
  };

  S.frame = function (dt) {
    const ctx = G.ctx;
    this.t += dt;
    G.art.bg(ctx, this.bg, this.t);

    // 전광판
    if (this.banner) {
      G.rect(0, 14, 480, 22, '#111');
      G.rect(0, 16, 480, 18, '#1b0d0d');
      ctx.font = `13px ${G.FONT}`;
      const w = ctx.measureText(this.banner).width + 80;
      const x = 480 - ((this.t * 50) % (w + 480));
      G.text(this.banner, x, 18, { size: 13, color: '#ff9f43', shadow: false });
    }

    // 인물
    const n = this.show.length;
    const who = this.line && this.line.who;
    this.show.forEach((id, k) => {
      const ch = D().cast[id];
      const cx = n === 1 ? 240 : 70 + (340 / Math.max(1, n - 1)) * k;
      const talking = who === id && this.chars < this.fullLen();
      G.art.char(ctx, ch, cx, 200 - (who === id ? 2 : 0), 3, { t: this.t, mood: this.mood[id], talk: talking, flip: cx > 260 });
    });

    // 대사창
    const L = this.line;
    if (!L) return;
    G.panel(14, 196, 452, 68, { fill: who ? '#fff8e7' : '#efe6ff' });
    if (who) {
      const name = D().cast[who] ? D().cast[who].name : who;
      ctx.font = `bold 12px ${G.FONT}`;
      const nw = ctx.measureText(name).width + 16;
      G.rect(24, 186, nw, 18, '#1b1630');
      G.rect(26, 188, nw - 4, 14, '#ffcf4a');
      G.text(name, 32, 189, { size: 12, color: '#1b1630', shadow: false, bold: true });
    }
    const before = Math.floor(this.chars);
    this.chars = Math.min(this.fullLen(), this.chars + dt * 38);
    if (Math.floor(this.chars) > before && Math.floor(this.chars) % 3 === 0) G.sfx('type');
    let left = Math.floor(this.chars);
    this.wrapped.forEach((ln, k) => {
      if (left <= 0) return;
      const part = ln.slice(0, left);
      left -= ln.length;
      G.text(part, 28, 208 + k * 17, { size: 13, color: '#1b1630', shadow: false });
    });
    if (this.chars >= this.fullLen() && Math.sin(this.t * 6) > 0) G.text('▼', 448, 246, { size: 10, color: '#1b1630', shadow: false });

    // 건너뛰기
    if (G.button(408, 6, 66, 20, 'SKIP ▶▶', { size: 10, color: '#d8d0f0' })) { G.go(this.next[0], this.next[1]); return; }

    if (G.confirm()) {
      if (this.chars < this.fullLen()) this.chars = this.fullLen();
      else this.advance();
    }
  };

  S.fullLen = function () { return this.wrapped.reduce((s, l) => s + l.length, 0); };
})();
