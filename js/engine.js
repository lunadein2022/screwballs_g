// 엔진: 캔버스(가로 640×360, 스팀/PC용), 입력, 장면 전환, 그리기 헬퍼, 효과음, 저장
(function () {
  const G = (window.G = { W: 640, H: 360, t: 0, S: 1, scenes: {}, scene: null, fade: null });
  let canvas, ctx;
  const input = { tap: null, down: false, wheel: 0, pos: { x: -99, y: -99 }, keys: new Set(), pressed: new Set() };
  G.input = input;

  G.init = function (startScene, arg) {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    G.ctx = ctx;
    window.addEventListener('resize', resize);
    // 소리 풀기를 여러 사람 입력에서 시도 (아이폰은 touchend·click만 인정)
    for (const ev of ['touchend', 'click', 'mousedown']) window.addEventListener(ev, () => G.unlockAudio(), { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(resize, 200));
    resize();
    canvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const p = toLogical(e);
      input.tap = p; input.down = true; input.pos = p;
      G.unlockAudio(); G.mobileFullscreen();
    });
    canvas.addEventListener('pointermove', (e) => { input.pos = toLogical(e); });
    window.addEventListener('pointerup', () => { input.down = false; });
    window.addEventListener('pointercancel', () => { input.down = false; });
    canvas.addEventListener('pointermove', () => { input.mouseMoved = true; });
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); input.wheel += Math.sign(e.deltaY); }, { passive: false });
    window.addEventListener('keydown', (e) => {
      if (!input.keys.has(e.code)) input.pressed.add(e.code);
      input.keys.add(e.code);
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.code === 'F11' || (e.code === 'Enter' && e.altKey)) { e.preventDefault(); G.toggleFullscreen(); }
      G.unlockAudio();
    });
    window.addEventListener('keyup', (e) => input.keys.delete(e.code));
    G.save.load();
    setScene(startScene, arg);
    let last = performance.now();
    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      G.t += dt;
      try { frame(dt); } catch (err) { console.error(err); }
      input.tap = null;
      input.pressed.clear();
      input.mouseMoved = false;
      input.wheel = 0;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  };

  // 터치 기기(휴대폰·태블릿)인지: 안내 문구를 키보드 대신 터치 기준으로
  G.isTouch = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  // 창 크기에 맞춰 늘림. 세이프 에어리어(노치·홈 막대)는 body의 padding으로 빼고 그 안쪽 크기에 맞춤.
  // PC에서는 가능하면 정수 배율로(픽셀이 고르게), 휴대폰·태블릿에서는 화면을 꽉 채우도록 정수로 깎지 않음
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const cs = getComputedStyle(document.body);
    const aw = document.body.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = document.body.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    let fit = Math.min(aw / G.W, ah / G.H);
    if (fit >= 1 && !G.isTouch) fit = Math.max(1, Math.floor(fit * dpr) / dpr);
    G.S = Math.max(1, Math.round(fit * dpr));
    canvas.width = G.W * G.S;
    canvas.height = G.H * G.S;
    canvas.style.width = Math.floor(G.W * fit) + 'px';
    canvas.style.height = Math.floor(G.H * fit) + 'px';
  }
  G.toggleFullscreen = function () {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else { const r = document.documentElement.requestFullscreen(); if (r && r.catch) r.catch(() => {}); }
    } catch (e) { /* 전체 화면 미지원 */ }
  };
  // 휴대폰·태블릿: 첫 터치 때 한 번 전체 화면 + 가로 고정을 시도 (안드로이드 크롬 등 지원하는 브라우저만,
  // 아이폰 사파리는 지원하지 않으므로 '홈 화면에 추가'로 열면 주소창 없이 전체 화면이 됨)
  let triedFull = false;
  G.mobileFullscreen = function () {
    if (triedFull || !G.isTouch) return;
    triedFull = true;
    const standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    const el = document.documentElement;
    if (standalone || !el.requestFullscreen || document.fullscreenElement) return;
    try {
      const r = el.requestFullscreen({ navigationUI: 'hide' });
      if (r && r.then) r.then(() => { try { const o = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (o && o.catch) o.catch(() => {}); } catch (e) {} }).catch(() => {});
    } catch (e) { /* 미지원 */ }
  };

  function toLogical(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * G.W, y: ((e.clientY - r.top) / r.height) * G.H };
  }

  function setScene(name, arg) {
    G.scene = G.scenes[name];
    G.sceneName = name;
    if (!G.scene) throw new Error('scene not found: ' + name);
    if (G.ui) G.ui.reset();
    // 회차별 의상: 스테이지에 costume이 있거나, 대사 장면이 그 회차 대본이면 입힘
    if (G.art) { const a = arg || {}; G.art.costumeSet = (a.stage && a.stage.costume) || (a.script && G.data && G.data.scriptCostume && G.data.scriptCostume[a.script]) || null; }
    if (G.bgm) { const m = G.bgm.forScene[name]; if (m) G.bgm.play(m); else G.bgm.stop(); }
    if (G.scene.enter) G.scene.enter(arg || {});
  }

  G.go = function (name, arg) {
    if (G.fade) return;
    G.fade = { t: 0, dur: 0.32, name, arg, phase: 'out' };
  };
  // 장면 전환: 비스듬한 띠가 화면을 덮었다가 걷힘 (예능 화면 전환 느낌)
  function drawWipe(p, out) {
    const W = G.W, H = G.H, slant = 80;
    const edge = out ? -slant + p * (W + slant * 2) : -slant + p * (W + slant * 2);
    const poly = (x0, x1, c) => {
      ctx.fillStyle = c; ctx.beginPath();
      ctx.moveTo(x0, 0); ctx.lineTo(x1, 0); ctx.lineTo(x1 - slant, H); ctx.lineTo(x0 - slant, H); ctx.closePath(); ctx.fill();
    };
    if (out) { poly(-slant, edge + slant, '#1b1630'); poly(edge + slant - 14, edge + slant, '#ffd23f'); poly(edge + slant, edge + slant + 8, '#ff5a5f'); }
    else { poly(edge + slant, W + slant * 2, '#1b1630'); poly(edge + slant - 8, edge + slant, '#ff5a5f'); poly(edge + slant, edge + slant + 14, '#ffd23f'); }
  }

  function frame(dt) {
    ctx.setTransform(G.S, 0, 0, G.S, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (G.fade) { input.tap = null; input.pressed.clear(); }
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, G.W, G.H);
    if (G.shakeT > 0) {
      G.shakeT -= dt;
      ctx.translate(Math.round(G.rand(-2, 2)), Math.round(G.rand(-2, 2)));
    }
    if (G.ui) G.ui.begin();
    if (G.scene) G.scene.frame(dt);
    ctx.setTransform(G.S, 0, 0, G.S, 0, 0);
    if (G.ui) G.ui.end();
    if (G.fade) {
      const f = G.fade;
      f.t += dt;
      const p = Math.min(1, f.t / f.dur);
      const e = p * p * (3 - 2 * p);
      drawWipe(e, f.phase === 'out');
      if (f.t >= f.dur) {
        if (f.phase === 'out') { setScene(f.name, f.arg); f.phase = 'in'; f.t = 0; }
        else G.fade = null;
      }
    }
  }

  // ---------- 유틸 ----------
  G.rand = (a, b) => a + Math.random() * (b - a);
  G.randi = (a, b) => Math.floor(G.rand(a, b + 1));
  G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 받침 여부에 따라 조사 고르기 (예: 김숙이랑 / 조세호랑)
  G.josa = (w, withJ, noJ) => { const c = w.charCodeAt(w.length - 1); return w + ((c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28) ? withJ : noJ); };
  G.shake = (t) => { G.shakeT = t || 0.25; };
  G.hit = (p, x, y, w, h) => p && p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
  G.pressed = (...codes) => codes.some((c) => input.pressed.has(c));
  G.confirm = () => !!input.tap || G.pressed('Space', 'Enter', 'KeyZ');

  // ---------- 그리기 헬퍼 ----------
  G.FONT = '"Galmuri11", "Galmuri9", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
  G.rect = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  G.text = function (str, x, y, o = {}) {
    ctx.font = `${o.bold ? 'bold ' : ''}${o.size || 12}px ${G.FONT}`;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.base || 'top';
    if (o.shadow !== false) {
      ctx.fillStyle = o.shadowColor || 'rgba(0,0,0,0.55)';
      ctx.fillText(str, x + 1, y + 1);
    }
    ctx.fillStyle = o.color || '#fff';
    ctx.fillText(str, x, y);
  };
  // 두꺼운 외곽선 글자 (예능 자막풍). depth를 주면 아래로 입체 그림자
  G.outline = function (str, x, y, o = {}) {
    const size = o.size || 16;
    ctx.font = `${o.bold === false ? '' : 'bold '}${size}px ${o.font || G.FONT}`;
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.base || 'middle';
    ctx.lineJoin = 'round'; ctx.miterLimit = 2;
    const sw = o.sw || Math.max(3, Math.round(size / 6));
    if (o.depth) {
      ctx.strokeStyle = o.depthColor || '#1b1630'; ctx.lineWidth = sw;
      ctx.strokeText(str, x, y + o.depth);
      ctx.fillStyle = o.depthColor || '#1b1630'; ctx.fillText(str, x, y + o.depth);
    }
    ctx.strokeStyle = o.stroke || '#1b1630'; ctx.lineWidth = sw;
    ctx.strokeText(str, x, y);
    ctx.fillStyle = o.color || '#fff'; ctx.fillText(str, x, y);
  };
  G.wrap = function (str, maxW, size) {
    ctx.font = `${size || 12}px ${G.FONT}`;
    const out = [];
    for (const para of String(str).split('\n')) {
      let line = '';
      const words = para.split(' ');
      for (let wi = 0; wi < words.length; wi++) {
        const word = (wi ? ' ' : '') + words[wi];
        if (ctx.measureText(line + word).width <= maxW) { line += word; continue; }
        if (line) { out.push(line); line = ''; }
        // 단어 자체가 길면 글자 단위로 자르기
        for (const ch of word.trimStart()) {
          if (ctx.measureText(line + ch).width > maxW) { out.push(line); line = ''; }
          line += ch;
        }
      }
      out.push(line);
    }
    return out;
  };
  G.panel = function (x, y, w, h, o = {}) {
    G.rect(x + 2, y + 2, w, h, 'rgba(0,0,0,0.35)');
    G.rect(x, y, w, h, o.border || '#1b1630');
    G.rect(x + 2, y + 2, w - 4, h - 4, o.fill || '#fff8e7');
  };
  G.button = function (x, y, w, h, label, o = {}) {
    const hover = G.hit(input.pos, x, y, w, h);
    const disabled = !!o.disabled;
    const base = disabled ? '#8a8496' : o.color || '#ffcf4a';
    const down = hover && input.down && !disabled;
    const oy = down ? 1 : 0;
    G.rect(x, y + 2, w, h, '#1b1630');
    G.rect(x, y + oy, w, h, '#1b1630');
    G.rect(x + 2, y + 2 + oy, w - 4, h - 4, hover && !disabled ? lighten(base) : base);
    G.rect(x + 2, y + h - 5 + oy, w - 4, 3, 'rgba(0,0,0,0.15)');
    G.text(label, x + w / 2, y + h / 2 + oy, { size: o.size || 12, align: 'center', base: 'middle', color: o.textColor || '#1b1630', shadow: false, bold: o.bold });
    if (disabled) return false;
    const clicked = G.hit(input.tap, x, y, w, h) || (o.key && G.pressed(...[].concat(o.key)));
    if (clicked) { G.sfx('blip'); input.tap = null; }
    return clicked;
  };
  function lighten(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, (n >> 16) + 30), g = Math.min(255, ((n >> 8) & 255) + 30), b = Math.min(255, (n & 255) + 30);
    return `rgb(${r},${g},${b})`;
  }
  G.bubble = function (str, x, y, o = {}) {
    const size = o.size || 11;
    ctx.font = `${size}px ${G.FONT}`;
    const w = Math.ceil(ctx.measureText(str).width) + 12;
    const h = size + 10;
    const bx = G.clamp(Math.round(x - w / 2), 2, G.W - w - 2);
    const by = Math.round(y - h - 6);
    G.rect(bx, by, w, h, '#1b1630');
    G.rect(bx + 1, by + 1, w - 2, h - 2, o.fill || '#fff');
    G.rect(Math.round(x) - 2, by + h, 5, 3, '#1b1630');
    G.rect(Math.round(x) - 1, by + h - 1, 3, 2, o.fill || '#fff');
    G.text(str, bx + w / 2, by + h / 2 + 1, { size, align: 'center', base: 'middle', color: o.color || '#1b1630', shadow: false });
  };

  // ---------- 효과음 (WebAudio, 외부 파일 없음) ----------
  let ac = null;
  // 소리 풀기: 브라우저는 사람이 화면을 누르거나 키를 눌러야 소리를 허락함.
  // 아이폰 사파리는 '누르기 시작'(touchstart)이 아니라 '손을 뗄 때'(touchend)·클릭에서만 허락하므로 여러 이벤트에서 시도.
  // 무음 스위치가 켜져 있어도 게임 소리가 나도록 재생 모드로(지원하는 사파리) + 무음 오디오를 한 번 재생.
  const SILENT = 'data:audio/wav;base64,UklGRrQBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZABAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA';
  let silentDone = false;
  G.unlockAudio = function () {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback';
      if (!silentDone) { silentDone = true; const el = new Audio(SILENT); el.playsInline = true; const r = el.play(); if (r && r.catch) r.catch(() => { silentDone = false; }); }
    } catch (e) { /* 미지원 */ }
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      // 빈 소리를 한 번 재생해 오디오를 깨움 (예전 아이폰)
      if (!ac.__poked) { ac.__poked = true; const b = ac.createBuffer(1, 1, 22050), s0 = ac.createBufferSource(); s0.buffer = b; s0.connect(ac.destination); s0.start(0); }
      const kick = () => G.bgm && G.bgm.kick();
      if (ac.state === 'suspended') { const r = ac.resume(); if (r && r.then) r.then(kick, () => {}); } else kick();
    } catch (e) { /* 오디오 미지원 환경 */ }
  };
  G.audioContext = () => ac;
  G.audioOn = () => !!ac && ac.state === 'running';
  // 앱을 내리거나 화면이 꺼지면 소리를 멈추고, 돌아오면 다시
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    try { if (document.hidden) ac.suspend(); else { const r = ac.resume(); if (r && r.then) r.then(() => G.bgm && G.bgm.kick(), () => {}); } } catch (e) { /* 무시 */ }
  });
  function tone(freq, dur, type, vol, delay) {
    const t0 = ac.currentTime + (delay || 0);
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol || 0.05, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const SFX = {
    blip: [[660, 0.05]],
    type: [[520, 0.02, 'square', 0.015]],
    coin: [[988, 0.08], [1319, 0.25, 'square', 0.05, 0.08]],
    good: [[523, 0.08], [659, 0.08, 'square', 0.05, 0.08], [784, 0.15, 'square', 0.05, 0.16]],
    bad: [[220, 0.2, 'sawtooth', 0.05], [165, 0.25, 'sawtooth', 0.05, 0.12]],
    jump: [[400, 0.06, 'triangle', 0.08], [600, 0.06, 'triangle', 0.08, 0.04]],
    win: [[523, 0.1], [659, 0.1, 'square', 0.05, 0.1], [784, 0.1, 'square', 0.05, 0.2], [1047, 0.3, 'square', 0.05, 0.3]],
    heart: [[880, 0.06, 'triangle', 0.07], [1175, 0.12, 'triangle', 0.07, 0.06]],
    count: [[440, 0.1]],
    go: [[880, 0.25]],
  };
  // 설정(효과음 끄기 등)은 저장 데이터와 따로 보관
  G.settings = (() => { try { return Object.assign({ mute: false }, JSON.parse(localStorage.getItem('hongkimdora_settings') || '{}')); } catch (e) { return { mute: false }; } })();
  G.saveSettings = () => { try { localStorage.setItem('hongkimdora_settings', JSON.stringify(G.settings)); } catch (e) { /* 저장 불가 */ } };
  G.sfx = function (name) {
    if (!ac || !SFX[name] || G.settings.mute) return;
    for (const s of SFX[name]) tone(s[0], s[1], s[2], s[3], s[4]);
  };

  // ---------- 저장 ----------
  const KEY = 'hongkimdora_v1';
  G.save = {
    data: null,
    defaults() { return { cleared: {}, stars: {}, epRating: {}, fandomA: 0, fandomB: 0, fandomC: 0 }; },
    load() {
      try { this.data = Object.assign(this.defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); delete this.data.fandom; }
      catch (e) { this.data = this.defaults(); }
    },
    write() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* 저장 불가 */ } },
    reset() { this.data = this.defaults(); this.write(); },
  };
})();
