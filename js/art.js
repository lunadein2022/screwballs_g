// 아트: PixelLab 스프라이트(assets/characters/*.png)가 있으면 그걸 쓰고,
// 없으면 코드로 그린 임시 픽셀아트로 대신합니다. 교체 규칙은 docs/PIXELLAB.md 참고.
// 화면 기준: 가로 640 × 360
(function () {
  const A = (G.art = { images: {}, faces: {} });

  A.loadOverrides = function (ids) {
    for (const id of ids) {
      const img = new Image();
      img.onload = () => { A.images[id] = img; };
      img.onerror = () => {};
      img.src = `assets/characters/${id}.png`;
    }
  };
  // 대화창 얼굴(표정 카드): assets/faces/<prefix>_<표정>.png
  A.loadFaces = function (cast) {
    for (const ch of Object.values(cast)) {
      if (!ch.face) continue;
      for (const file of new Set(Object.values(ch.face.map))) {
        const img = new Image();
        img.onload = () => { A.faces[ch.face.prefix + '_' + file] = img; };
        img.src = `assets/faces/${ch.face.prefix}_${file}.png`;
      }
    }
  };
  // 걷기 프레임 (사용자 시트에서 자름, 모두 오른쪽을 봄 — 왼쪽은 좌우 반전)
  // 홍진경·조세호·PD·작가님: 시트에 그려진 걷기 4프레임 / 김숙·장우영·주우재: 시트에 걷기 프레임이 없어 옆모습 + 보폭 2프레임
  A.walk = {};
  const WALK = { bomi: ['walk0', 'walk1', 'walk2', 'walk3'], dochi: ['walk0', 'walk1', 'walk2', 'walk3'], maru: ['side', 'step'], haram: ['side', 'step'], yoon: ['side', 'step'], me: ['walk0', 'walk1', 'walk2', 'walk3'], cp: ['walk0', 'walk1', 'walk2', 'walk3'] };
  // 달리기: 홍진경·조세호는 시트의 달리기 4프레임, 나머지는 달리기 포즈 1장을 통통 튀게
  A.run = {};
  A.loadWalk = function () {
    for (const id of ['bomi', 'dochi']) {
      const frames = [];
      for (let k = 0; k < 4; k++) {
        const img = new Image();
        img.onload = () => { frames[k] = img; if (frames.filter(Boolean).length === 4) A.run[id] = frames; };
        img.src = `assets/characters/walk/${id}_run${k}.png`;
      }
    }
    for (const id in WALK) {
      const frames = [];
      WALK[id].forEach((f, k) => {
        const img = new Image();
        img.onload = () => { frames[k] = img; if (frames.filter(Boolean).length === WALK[id].length) A.walk[id] = frames; };
        img.src = `assets/characters/walk/${id}_${f}.png`;
      });
    }
  };
  // 특수 동작 (사용자 시트의 포즈 줄에서 자름: tools/sheet/pose.py)
  // cheer 만세 · shout 확성기 · run 달리기 · work 노트북 · back 뒷모습 · 그 밖에 멤버별 포즈
  A.poses = {};
  const POSES = {
    maru: ['cheer', 'shout', 'run', 'work'], bomi: ['cheer', 'shout', 'run', 'wink'], dochi: ['cheer', 'shout', 'idea', 'sleep'],
    haram: ['cheer', 'run', 'map', 'work'], yoon: ['cheer', 'shout', 'run', 'work', 'camera'],
    me: ['shout', 'point', 'clap', 'work', 'tablet', 'radio', 'camera'], cp: ['work', 'write', 'tablet', 'radio', 'sleep'],
  };
  A.loadPoses = function () {
    for (const id in POSES) for (const ps of POSES[id]) {
      const img = new Image();
      img.onload = () => { A.poses[id + '_' + ps] = img; };
      img.src = `assets/characters/pose/${id}_${ps}.png`;
    }
    // 뒷모습 (시트의 4방향 줄: tools/sheet/back.py) — pose: 'back'으로 씀
    for (const id in POSES) {
      const img = new Image();
      img.onload = () => { A.poses[id + '_back'] = img; };
      img.src = `assets/characters/back/${id}.png`;
    }
  };
  // 대기 동작 (시트의 '대기 4프레임': tools/sheet/idle.py) — 가만히 서 있을 때 숨쉬기·눈 깜빡임
  A.idle = {};
  const IDLE = { bomi: 4 };
  A.loadIdle = function () {
    for (const id in IDLE) {
      const frames = [];
      for (let k = 0; k < IDLE[id]; k++) {
        const img = new Image();
        img.onload = () => { frames[k] = img; if (frames.filter(Boolean).length === IDLE[id]) A.idle[id] = frames; };
        img.src = `assets/characters/idle/${id}_idle${k}.png`;
      }
    }
  };
  A.hasPose = (ch, pose) => !!(pose && A.poses[ch.id + '_' + pose]);
  A.face = function (ch, mood) {
    if (!ch || !ch.face) return null;
    const f = ch.face.map[mood || 'normal'] || ch.face.map.normal;
    return A.faces[ch.face.prefix + '_' + f] || null;
  };

  const EYE = '#2a1e1e', MOUTH = '#a0524b', BLUSH = '#f3a3a3', TEAR = '#7fc8ff', SHOE = '#2b2433';

  // 캐릭터 키(픽셀). s=3이 기본 크기(스프라이트 원본 크기)
  A.height = function (ch, s) {
    const img = A.images[ch.id];
    return img ? Math.round(img.height * baseK(img) * s / 3) : (24 + (ch.tall || 0)) * s;
  };

  const baseK = (img) => (img.height < 70 ? 2 : 1);

  // ch: 캐릭터 데이터 / cx: 가운데 x / feetY: 발 y / s: 배율(3 = 기본)
  // o: { t, mood: normal|happy|sad|shock, talk, wave, armsUp, flip, still }
  // o.walk: 걷기 시간(초). 값이 있으면 걷기 프레임으로 그림
  A.char = function (ctx, ch, cx, feetY, s, o = {}) {
    if (o.run !== undefined) {
      const rf = A.run[ch.id], rp = A.poses[ch.id + '_run'];
      const base = Object.assign({}, o, { still: true, mood: null, pose: null });
      if (rf) return drawSprite(ctx, rf[Math.floor(o.run * 12) % 4], ch, cx, feetY, s, base);
      if (rp) return drawSprite(ctx, rp, ch, cx, feetY, s, Object.assign(base, { lift: Math.floor(o.run * 10) % 2 ? 2 : 0 }));
      o = Object.assign({}, o, { walk: o.run });
    }
    const wf = o.walk !== undefined && A.walk[ch.id];
    if (wf) {
      const n = wf.length, k = Math.floor(o.walk * (n === 4 ? 8 : 6)) % n;
      return drawSprite(ctx, wf[k], ch, cx, feetY, s, Object.assign({}, o, { still: true, mood: o.mood === 'happy' ? null : o.mood, lift: n === 2 && k === 1 ? 1 : 0 }));
    }
    const pimg = o.pose && A.poses[ch.id + '_' + o.pose];
    if (pimg) return drawSprite(ctx, pimg, ch, cx, feetY, s, Object.assign({}, o, { armsUp: false, wave: false, still: o.pose === 'sleep' || o.still, mood: o.pose === 'back' ? null : o.mood }));
    const idf = A.idle[ch.id];
    if (idf) {
      const k = o.still ? 0 : Math.floor((o.t || 0) * 2.5 + (ch.phase || 0) * 4) % idf.length;
      return drawSprite(ctx, idf[k], ch, cx, feetY, s, Object.assign({}, o, { still: true }));
    }
    const img = A.images[ch.id];
    if (img) return drawSprite(ctx, img, ch, cx, feetY, s, o);
    drawCoded(ctx, ch, cx, feetY, s, o);
  };

  // ---------- 회차별 의상: 기존 스프라이트의 옷 색·모자를 바꿔 입힘 (그림은 사용자가 준 시트 그대로, 색만 바꿈) ----------
  // 비긴즈(사용자가 보낸 방송 화면 기준, 왼쪽부터 김숙·장우영·조세호·홍진경·주우재):
  //   김숙 회색 두루마기 + 흰 가발·흰 수염 / 장우영 검은 가죽 옷 / 조세호 파란 쾌자 + 청바지 + 검은 허리띠
  //   홍진경 파란 쾌자 + 흰 바지 + 파란 허리띠 / 주우재 연보라빛 회색 한복 + 회색 바지 + 검은 관(모자)
  const COSTUMES = {
    beginz: {
      maru: { vest: '#9c9ca8', shirt: '#cfcfd6', pants: '#b8b8c2', sash: '#8a8a96', noHat: true, band: '#d6d6dc', hair: '#d2d2da', head: 'sage' },
      haram: { vest: '#26262f', shirt: '#30303b', pants: '#1f1f27', sash: '#26262f', noHat: true, head: 'slick' },
      dochi: { pants: '#6f8fc8', sash: '#26262f', noHat: true, head: 'gat' },
      bomi: { sash: '#3a4bd0' },
      yoon: { vest: '#aaa6c0', pants: '#8c8c98', sash: '#aaa6c0', noHat: true, head: 'gwan' },
    },
  };
  A.costumeSet = null;
  const costumeCache = new Map();
  function hsv(r, g, b) {
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    return [h, mx ? d / mx : 0, mx / 255];
  }
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  // 픽셀 도구: 빈 칸에만 칠하기(behind) 또는 덮어 칠하기, 칠한 모양 둘레에 윤곽선
  function mkPix(d, W, H) {
    const P = {
      W, H,
      empty: (x, y) => x < 0 || y < 0 || x >= W || y >= H || d[(y * W + x) * 4 + 3] === 0,
      set(x, y, c, behind) {
        x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return;
        const j = (y * W + x) * 4; if (behind && d[j + 3] > 0) return;
        const [r, g, b] = hex(c); d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255;
      },
      // 모양(fn(x,y)→색 또는 null)을 칠하고, 바깥 둘레에 윤곽선
      shape(x0, y0, x1, y1, fn, behind, line = '#1b1630') {
        const on = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && !!fn(x, y);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = fn(x, y); if (c) P.set(x, y, c, behind); }
        for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
          if (on(x, y) || !P.empty(x, y) && !behind) continue;
          if (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1)) P.set(x, y, line, true);
        }
      },
    };
    return P;
  }
  // 회차 의상의 머리 모양 (g: 얼굴 왼쪽 L · 오른쪽 R · 머리 맨 위 top · 턱 chin, 스프라이트 픽셀 단위)
  const HEADS = {
    // 김숙: 흰 가발(정수리 + 어깨까지 내려오는 긴 머리) + 큰 흰 수염
    sage(P, g) {
      const cx = (g.L + g.R) / 2, rx = (g.R - g.L) / 2 + 3;
      P.shape(Math.floor(cx - rx), g.top - 5, Math.ceil(cx + rx), g.top + 3, (x, y) => (((x - cx) / rx) ** 2 + ((y - g.top - 2) / 7) ** 2 <= 1 ? (y < g.top - 2 ? '#f0f0f4' : '#dcdce3') : null), true);
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? g.L - 4 : g.R + 1, x1 = side < 0 ? g.L - 1 : g.R + 4;
        P.shape(x0, g.top, x1, g.chin + 8, (x, y) => { const k = (y - g.top) / (g.chin + 8 - g.top); const w = 4 - Math.floor(k * 2); const inner = side < 0 ? x1 - x : x - x0; return inner < w ? (inner === 0 ? '#bdbdc8' : '#e4e4ea') : null; }, true);
      }
      const bw = Math.max(8, Math.round((g.R - g.L) * 0.8));
      P.shape(Math.floor(cx - bw / 2), g.chin - 4, Math.ceil(cx + bw / 2), g.chin + 9, (x, y) => {
        const k = y - (g.chin - 4), w = k < 2 ? bw * 0.7 : bw - Math.max(0, k - 6) * 1.6;
        return Math.abs(x - cx) <= w / 2 ? (k === 0 ? '#e9e9ee' : (x + y) % 5 === 0 ? '#e4e4ea' : '#f8f8fa') : null;
      }, false, '#8a8a94');
    },
    // 장우영: 뒤로 넘긴 검은 머리(앞머리가 높게 솟은 올백), 윤기 두 줄
    slick(P, g) {
      const cx = (g.L + g.R) / 2, rx = (g.R - g.L) / 2 + 1;
      P.shape(Math.floor(cx - rx), g.top - 7, Math.ceil(cx + rx), g.top + 3, (x, y) => {
        const k = (x - (cx - rx)) / (2 * rx); // 왼쪽(앞)이 높고 뒤로 갈수록 낮게
        const topY = g.top - 5 + Math.round(k * 3) + Math.round(Math.abs(x - cx) > rx - 2 ? 2 : 0);
        return y >= topY ? '#1e1922' : null;
      }, true);
      for (let i = 0; i < 2; i++) for (let x = Math.round(cx - rx + 2); x <= Math.round(cx + 1); x++) P.set(x, g.top - 3 + i * 2 + Math.round(((x - (cx - rx)) / (2 * rx)) * 3), i ? '#3e3850' : '#625a74');
    },
    // 주우재: 짧은 검은 머리 위에 높은 검은 관(두 단, 위가 뾰족한 산 모양, 망사 무늬)
    gwan(P, g) {
      const cx = (g.L + g.R) / 2, rx = (g.R - g.L) / 2 + 1;
      P.shape(Math.floor(cx - rx), g.top - 2, Math.ceil(cx + rx), g.top + 3, (x, y) => (((x - cx) / rx) ** 2 + ((y - g.top - 1) / 4) ** 2 <= 1 ? '#2b2026' : null), true);
      const b = g.top - 1, w1 = Math.max(5, Math.round(rx * 0.72)), w2 = Math.max(4, Math.round(rx * 0.52));
      const mesh = (x, y) => ((x + y) % 2 ? '#22202c' : '#3e3b4c');
      P.shape(Math.floor(cx - rx + 2), b - 1, Math.ceil(cx + rx - 2), b, () => '#15131b');
      P.shape(Math.floor(cx - w1), b - 9, Math.ceil(cx + w1), b - 2, (x, y) => (y < b - 6 && Math.abs(x - cx) > w1 - (b - 2 - y) + 1 ? null : mesh(x, y)));
      P.shape(Math.floor(cx - w2), b - 17, Math.ceil(cx + w2), b - 10, (x, y) => {
        const peak = Math.abs(x - cx) < 1.5 ? b - 17 : Math.abs(Math.abs(x - cx) - w2 + 1) < 1.5 ? b - 16 : b - 14;
        return y >= peak ? mesh(x, y) : null;
      });
    },
    // 조세호: 금발(앞머리까지) 위에 작게 얹은 밀짚 갓
    gat(P, g) {
      const cx = (g.L + g.R) / 2, rx = (g.R - g.L) / 2 + 2, hy = g.top - 3;
      P.shape(Math.floor(cx - rx), hy - 4, Math.ceil(cx + rx), g.top + 1, (x, y) => (((x - cx) / rx) ** 2 + ((y - hy) / 5) ** 2 <= 1 || (y >= hy && Math.abs(x - cx) <= rx) ? ((x * 3 + y) % 5 === 0 ? '#f3d76a' : '#fff0a8') : null), true);
      const bw = Math.round(rx * 1.35), cw = Math.round(rx * 0.8), b = hy - 3;
      P.shape(Math.floor(cx - bw), b - 1, Math.ceil(cx + bw), b, (x, y) => (y === b ? '#b9864a' : '#dcaa5e'));
      P.shape(Math.floor(cx - cw / 2), b - 6, Math.ceil(cx + cw / 2), b - 2, (x, y) => (y === b - 2 ? '#a5773e' : (x + y) % 3 === 0 ? '#d29e55' : '#e6b96c'));
    },
  };
  function dress(img, id, set) {
    const cos = COSTUMES[set] && COSTUMES[set][id];
    if (!cos) return img;
    const key = img.src + '|' + set;
    if (costumeCache.has(key)) return costumeCache.get(key);
    let out = img, geom = null;
    try {
      // 위쪽에 여백을 두어 높은 관 같은 모자가 잘리지 않게 (배율 기준 70px 미만은 유지)
      const pad = img.height < 70 ? Math.max(0, Math.min(16, 69 - img.height)) : 16;
      const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height + pad;
      const x2 = cv.getContext('2d'); x2.drawImage(img, 0, pad);
      const W = cv.width, H = cv.height, im = x2.getImageData(0, 0, W, H), d = im.data;
      // 그림 안에서 몸이 차지하는 세로 범위(투명 아닌 부분)
      let top = H, bot = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 0) { if (y < top) top = y; if (y > bot) bot = y; }
      const fy = (y) => (y - top) / Math.max(1, bot - top);
      const paint = (i, c, v, ref) => { const [r, g, b] = hex(c), k = Math.max(0.55, Math.min(1.25, v / ref)); d[i] = Math.min(255, r * k); d[i + 1] = Math.min(255, g * k); d[i + 2] = Math.min(255, b * k); };
      let skinB = 0, skinL = W, skinR = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4; if (d[i + 3] === 0) continue;
        const [h, sa, v] = hsv(d[i], d[i + 1], d[i + 2]), f = fy(y);
        if (f < 0.6 && h >= 12 && h <= 38 && sa > 0.12 && sa < 0.38 && v > 0.85) { if (y > skinB) skinB = y; if (f > 0.12 && f < 0.5) { if (x < skinL) skinL = x; if (x > skinR) skinR = x; } continue; }
        if (h >= 200 && h <= 260 && sa > 0.35 && f > 0.45) { if (cos.vest) paint(i, cos.vest, v, 0.75); continue; }
        if ((h <= 15 || h >= 340) && sa > 0.45 && v > 0.35 && f > 0.5) { if (cos.sash) paint(i, cos.sash, v, 0.8); continue; }
        if (sa < 0.16 && v > 0.72 && f > 0.48) { const c = f > 0.8 ? cos.pants : cos.shirt; if (c) paint(i, c, v, 0.95); continue; }
        if (sa < 0.16 && v > 0.8 && f < 0.48) { if (cos.band) paint(i, cos.band, v, 0.95); continue; }
        if (h >= 15 && h <= 55 && sa >= 0.38 && v > 0.38 && f < 0.42) { if (cos.noHat) { d[i + 3] = 0; continue; } if (cos.hat) paint(i, cos.hat, v, 0.85); continue; }
        // 머리카락(어두운 갈색·검정, 윤곽선보다 밝음): 가발 색으로
        if (cos.hair && f < 0.5 && v > 0.12 && v < 0.5 && !(h >= 200 && h <= 260)) { paint(i, cos.hair, v + 0.45, 0.85); continue; }
      }
      // 모자를 벗기면 남는 모자 윤곽선(머리·얼굴과 닿지 않은 어두운 점)을 지움
      if (cos.noHat) {
        // 머리 높이에서 얼굴보다 한참 바깥(모자 챙 자리)은 지움
        if (skinR > skinL) for (let y = 0; y < H; y++) { if (fy(y) >= 0.4) break; for (let x = 0; x < W; x++) if (x < skinL - 3 || x > skinR + 3) d[(y * W + x) * 4 + 3] = 0; }
        const dark = (j) => d[j + 3] > 0 && Math.max(d[j], d[j + 1], d[j + 2]) < 80;
        const kept = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return false; const j = (y * W + x) * 4; return d[j + 3] > 0 && !dark(j); };
        for (let pass = 0; pass < 2; pass++) {
          const kill = [];
          for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
            const j = (y * W + x) * 4; if (!dark(j) || fy(y) > 0.45) continue;
            let near = false; for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && kept(x + dx, y + dy)) { near = true; break; }
            if (!near) kill.push(j);
          }
          for (const j of kill) d[j + 3] = 0;
        }
        // 몸과 이어지지 않은 조각(모자 챙 부스러기)은 지우고, 가장 큰 덩어리만 남김
        const lab = new Int32Array(W * H).fill(-1); let best = -1, bestN = 0, id2 = 0;
        for (let y0 = 0; y0 < H; y0++) for (let x0 = 0; x0 < W; x0++) {
          const p0 = y0 * W + x0; if (d[p0 * 4 + 3] === 0 || lab[p0] >= 0) continue;
          let n = 0; const st = [p0]; lab[p0] = id2;
          while (st.length) { const q = st.pop(); n++; const qx = q % W, qy = (q / W) | 0;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = qx + dx, ny = qy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const r = ny * W + nx; if (lab[r] < 0 && d[r * 4 + 3] > 0) { lab[r] = id2; st.push(r); } } }
          if (n > bestN) { bestN = n; best = id2; } id2++;
        }
        for (let q = 0; q < W * H; q++) if (d[q * 4 + 3] > 0 && lab[q] !== best) d[q * 4 + 3] = 0;
        // 모자에 가려 잘렸던 정수리를 머리카락으로 둥글게 채움
        let hTop = H; for (let y = 0; y < H && hTop === H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 0) { hTop = y; break; }
        geom = { L: skinL, R: skinR, top: hTop, chin: skinB };
        if (skinR > skinL && !cos.head) {
          const hc = hex(cos.hair || cos.capHair || '#2e2228'), cxh = (skinL + skinR) / 2, rx = (skinR - skinL) / 2 + 3, ry = 6, cyh = hTop + 3;
          const isIn = (x, y) => ((x - cxh) / rx) ** 2 + ((y - cyh) / ry) ** 2 <= 1 && y <= hTop + 2;
          for (let y = Math.max(0, cyh - ry); y <= hTop + 2; y++) for (let x = 0; x < W; x++) {
            const j = (y * W + x) * 4; if (!isIn(x, y) || d[j + 3] > 0) continue;
            d[j] = hc[0]; d[j + 1] = hc[1]; d[j + 2] = hc[2]; d[j + 3] = 255;
          }
          for (let y = Math.max(0, cyh - ry - 1); y <= hTop + 2; y++) for (let x = 0; x < W; x++) {
            const j = (y * W + x) * 4; if (d[j + 3] > 0 || isIn(x, y)) continue;
            if (isIn(x + 1, y) || isIn(x - 1, y) || isIn(x, y + 1)) { d[j] = 27; d[j + 1] = 22; d[j + 2] = 48; d[j + 3] = 255; }
          }
        }
      }
      if (cos.head && geom && geom.R > geom.L) HEADS[cos.head](mkPix(d, W, H), geom);
      x2.putImageData(im, 0, 0);
      out = cv;
    } catch (e) { out = img; /* 파일을 바로 연 경우 등 픽셀을 읽을 수 없으면 원래 옷 그대로 */ }
    costumeCache.set(key, out);
    return out;
  }

  function drawSprite(ctx, img, ch, cx, feetY, s, o) {
    if (A.costumeSet && img.src) img = dress(img, ch.id, A.costumeSet);
    const t = o.t || 0;
    const k = (s / 3) * baseK(img);
    const w = Math.round(img.width * k), h = Math.round(img.height * k);
    let bob = 0;
    if (!o.still) bob = Math.round(Math.sin(t * 3 + (ch.phase || 0)) * 0.7);
    if (o.talk) bob -= Math.round(Math.abs(Math.sin(t * 12)) * 1.5);
    if (o.wave || o.armsUp) bob -= Math.round(Math.abs(Math.sin(t * 8)) * 3);
    if (o.mood === 'happy') bob -= Math.round(Math.abs(Math.sin(t * 6)) * 2);
    if (o.lift) bob -= Math.round(o.lift * k);
    const x = Math.round(cx - w / 2), y = Math.round(feetY - h + bob);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (o.flip) { ctx.translate(Math.round(cx) * 2, 0); ctx.scale(-1, 1); }
    ctx.drawImage(img, o.flip ? Math.round(cx - w / 2) : x, y, w, h);
    ctx.restore();
    emote(o.mood, cx, y, w, h, t);
  }

  // 스프라이트 위에 감정 표시 (PixelLab 표정 세트가 생기기 전까지 쓰는 방식)
  function emote(mood, cx, top, w, h, t) {
    const R = G.rect;
    if (mood === 'sad') {
      // 눈물: 얼굴 양옆으로 떨어지는 물방울
      for (const side of [-1, 1]) {
        const ph = (t * 1.4 + (side > 0 ? 0.5 : 0)) % 1;
        const x = Math.round(cx + side * w * 0.22), y = Math.round(top + h * 0.3 + ph * h * 0.18);
        R(x, y, 2, 3, TEAR); R(x, y - 1, 1, 1, TEAR);
      }
    } else if (mood === 'shock') {
      const x = Math.round(cx + w * 0.45), y = Math.round(top - 4);
      R(x, y, 3, 8, '#ffd95a'); R(x, y + 10, 3, 3, '#ffd95a');
      R(x - 1, y - 1, 5, 1, '#1b1630');
    } else if (mood === 'happy') {
      if (Math.sin(t * 5) > -0.2) A.heart(Math.round(cx + w * 0.4), Math.round(top - 2 - Math.abs(Math.sin(t * 3)) * 3), '#ff7fa0');
    }
  }

  function drawCoded(ctx, ch, cx, feetY, s, o) {
    const t = o.t || 0;
    const mood = o.mood || 'normal';
    const tall = ch.tall || 0;
    const H = 24 + tall;
    const bob = o.still ? 0 : Math.round(Math.sin(t * 4 + (ch.phase || 0)) * 0.6 + (o.talk ? Math.abs(Math.sin(t * 12)) * 0.8 : 0));
    const ox = Math.round(cx - 8 * s);
    const oy = Math.round(feetY - H * s);
    const fx = (x, w) => (o.flip ? 16 - x - w : x);
    const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(ox + fx(x, w) * s, oy + y * s, w * s, h * s); };
    const u = (x, y, w, h, c) => p(x, y + bob, w, h, c);
    const skin = ch.skin || '#f2c9a0';
    const hc = ch.hair;
    const legH = H - 19;
    p(5, 18, 2, legH, ch.bottom); p(9, 18, 2, legH, ch.bottom);
    p(4, H - 1, 3, 1, SHOE); p(9, H - 1, 3, 1, SHOE);
    u(4, 11, 8, 7, ch.top); u(7, 10, 2, 1, skin);
    if (ch.coat) { u(4, 11, 1, 7, ch.coat); u(11, 11, 1, 7, ch.coat); }
    u(3, 11, 1, 5, ch.top); u(3, 16, 1, 1, skin);
    if (o.wave) {
      const up = Math.sin(t * 10) > 0 ? 0 : 1;
      u(12, 8 + up, 1, 3, ch.top); u(13, 6 + up, 1, 3, ch.top); u(13, 5 + up, 1, 1, skin);
    } else if (o.armsUp) {
      u(2, 6, 1, 5, ch.top); u(2, 5, 1, 1, skin); u(13, 6, 1, 5, ch.top); u(13, 5, 1, 1, skin);
    } else { u(12, 11, 1, 5, ch.top); u(12, 16, 1, 1, skin); }
    u(4, 3, 8, 7, skin);
    if (mood === 'happy') { u(6, 6, 1, 1, EYE); u(9, 6, 1, 1, EYE); }
    else if (mood === 'shock') { u(6, 5, 1, 2, EYE); u(9, 5, 1, 2, EYE); }
    else { u(6, 6, 1, 1, EYE); u(9, 6, 1, 1, EYE); }
    if (ch.glasses) {
      const g = '#5a5a7a';
      u(5, 5, 3, 1, g); u(5, 7, 3, 1, g); u(5, 6, 1, 1, g); u(7, 6, 1, 1, g);
      u(8, 5, 3, 1, g); u(8, 7, 3, 1, g); u(10, 6, 1, 1, g);
    }
    u(5, 8, 1, 1, BLUSH); u(10, 8, 1, 1, BLUSH);
    if (mood === 'happy') { u(6, 8, 4, 1, MOUTH); u(7, 9, 2, 1, '#e7837b'); }
    else if (mood === 'sad') { u(7, 9, 2, 1, MOUTH); u(6, 7, 1, 2, TEAR); u(9, 7, 1, 2, TEAR); }
    else if (mood === 'shock') { u(7, 8, 2, 2, '#5a2a2a'); }
    else if (o.talk && Math.sin(t * 14) > 0) { u(7, 8, 2, 2, MOUTH); }
    else { u(7, 8, 2, 1, MOUTH); }
    u(4, 2, 8, 2, hc); u(3, 3, 1, 3, hc); u(12, 3, 1, 3, hc); u(4, 4, 3, 1, hc); u(9, 4, 3, 1, hc);
    switch (ch.hairStyle) {
      case 'bob': u(3, 6, 1, 4, hc); u(12, 6, 1, 4, hc); u(4, 4, 8, 1, hc); break;
      case 'long': u(3, 6, 1, 9, hc); u(12, 6, 1, 9, hc); break;
      case 'spiky': u(4, 1, 1, 1, hc); u(7, 1, 1, 1, hc); u(10, 1, 1, 1, hc); u(6, 0, 1, 1, hc); break;
      case 'swept': u(5, 1, 7, 1, hc); u(11, 4, 1, 1, hc); break;
      case 'ponytail': u(12, 4, 2, 2, hc); u(13, 6, 1, 4, hc); break;
      default: break;
    }
    if (ch.cap) { u(4, 1, 8, 2, ch.cap); u(9, 3, 5, 1, ch.cap); }
    if (ch.headset) { u(3, 5, 1, 2, '#333'); u(4, 9, 3, 1, '#333'); }
    if (ch.scarf) { u(4, 10, 8, 2, ch.scarf); u(9, 12, 2, 3, ch.scarf); }
  }

  // 동전: phase에 따라 회전하는 것처럼 가로폭이 변함
  // 동전: 500원 동전 느낌(은색). 앞면 = 날아가는 학, 뒷면 = 숫자 500 (도안 출처: 한국은행 화폐 안내, README 참고)
  // face: '앞' | '뒤' | '?' | '' (빈 면). 게임 규칙의 앞/뒤는 그대로 쓰고, 그림만 500원 동전으로 보여 줌
  A.coin = function (ctx, cx, cy, r, phase, face) {
    const c = Math.cos(phase);
    const w = Math.max(1, Math.abs(c) * r);
    ctx.fillStyle = '#4f5763';
    ctx.beginPath(); ctx.ellipse(cx + 1, cy + 2, w, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9aa3ae';
    ctx.beginPath(); ctx.ellipse(cx, cy, w, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dfe4ea';
    ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.84, r * 0.84, 0, 0, Math.PI * 2); ctx.fill();
    if (r >= 12) { ctx.strokeStyle = 'rgba(79,87,99,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.72, r * 0.72, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(cx - w * 0.35, cy - r * 0.4, w * 0.18, r * 0.12, -0.6, 0, Math.PI * 2); ctx.fill();
    if (w <= r * 0.45 || !face) return;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(Math.abs(c), 1);
    const ink = '#5d6570';
    if (face === '앞') {
      // 날아가는 학
      const k = r / 10;
      ctx.scale(k, k); ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = 'round';
      // 날개 두 장 (넓게 펼친 V자, 끝은 깃털처럼 들쭉날쭉)
      ctx.beginPath(); ctx.moveTo(-0.6, 0.2); ctx.lineTo(-3.2, -3.4); ctx.lineTo(-4.8, -6.6); ctx.lineTo(-5.6, -5.2); ctx.lineTo(-6.6, -5.8); ctx.lineTo(-6.0, -3.6); ctx.lineTo(-3.4, 0.8); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0.6, -0.1); ctx.lineTo(2.0, -3.6); ctx.lineTo(2.6, -7.0); ctx.lineTo(3.6, -5.8); ctx.lineTo(4.6, -6.6); ctx.lineTo(4.4, -4.2); ctx.lineTo(2.4, 0.2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-0.6, 0.7, 3.4, 1.7, -0.12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-3.6, 0.6); ctx.lineTo(-5.6, 1.8); ctx.lineTo(-3.2, 1.6); ctx.closePath(); ctx.fill();
      ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(2.4, 0.2); ctx.lineTo(5.6, -1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(5.9, -1.8, 0.9, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(6.6, -1.7); ctx.lineTo(8.4, -1.2); ctx.stroke();
      ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(-3.2, 1.3); ctx.lineTo(-7.4, 3.0); ctx.moveTo(-3.0, 1.7); ctx.lineTo(-7.0, 3.8); ctx.stroke();
      ctx.fillStyle = '#c9373d'; ctx.beginPath(); ctx.arc(5.9, -2.5, 0.45, 0, Math.PI * 2); ctx.fill();
    } else if (face === '뒤') {
      G.text('500', 0, 1, { size: Math.max(6, Math.round(r * 0.62)), align: 'center', base: 'middle', color: ink, shadow: false, bold: true });
    } else {
      G.text(face, 0, 1, { size: Math.round(r * 0.9), align: 'center', base: 'middle', color: ink, shadow: false, bold: true });
    }
    ctx.restore();
  };


  A.heart = function (x, y, c) {
    const p = (dx, dy, w, h) => G.rect(x + dx, y + dy, w, h, c || '#ff5f7e');
    p(1, 0, 2, 1); p(4, 0, 2, 1); p(0, 1, 7, 2); p(1, 3, 5, 1); p(2, 4, 3, 1); p(3, 5, 1, 1);
  };

  // ---------- 배경 (640 × 360) ----------
  // 인물은 FLOOR 선에 발을 딛고, 그 아래는 대사창·안내가 들어갈 자리
  A.FLOOR = 262;
  A.bg = function (ctx, name, t) {
    const R = G.rect, W = G.W, H = G.H, F = A.FLOOR;
    const sunburst = (cx, cy, c1, c2, n, spd) => {
      R(0, 0, W, H, c1);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * spd); ctx.fillStyle = c2;
      for (let i = 0; i < n; i++) { ctx.rotate((Math.PI * 2) / n); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-70, -900); ctx.lineTo(70, -900); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    };
    switch (name) {
      case 'office':
      case 'office_night': {
        R(0, 0, W, H, '#d8f3ea');
        for (let y = 0; y < F - 40; y += 16) R(0, y, W, 1, '#c8ecdf');
        R(0, F - 40, W, 4, '#9bd6c4'); R(0, F - 36, W, 36, '#bfe8d9');
        for (let x = 0; x < W; x += 40) R(x, F - 36, 2, 36, '#a9dccb');
        R(0, F, W, H - F, '#e8b878'); for (let x = 0; x < W; x += 48) R(x, F, 2, H - F, '#d6a464'); R(0, F, W, 3, '#c08a4c');
        // 창문
        R(36, 40, 140, 110, '#5b4a3a'); R(40, 44, 132, 102, name === 'office_night' ? '#1b2346' : '#9fd0ef');
        if (name !== 'office_night') { R(46, 52, 30, 8, '#fff'); R(110, 70, 40, 8, '#fff'); }
        R(104, 44, 4, 102, '#5b4a3a'); R(40, 94, 132, 4, '#5b4a3a');
        // 화이트보드
        R(226, 30, 196, 132, '#8f8a84'); R(230, 34, 188, 124, '#fdfdf8'); R(232, 156, 184, 6, '#b8b2aa');
        G.text('새 예능 기획안', 244, 46, { size: 13, color: '#2a4a8a', shadow: false, bold: true });
        G.text('???', 244, 70, { size: 24, color: '#d33', shadow: false, bold: true });
        G.text('- 동전 하나로 정한다?', 244, 108, { size: 11, color: '#555', shadow: false });
        // 책장
        R(468, 52, 136, 172, '#7a5a3a'); for (let k = 0; k < 4; k++) { R(474, 58 + k * 42, 124, 36, '#5a4028'); for (let b = 0; b < 9; b++) R(478 + b * 13, 64 + k * 42 + (b % 3), 10, 30 - (b % 3), ['#ff8a8d', '#ffd23f', '#59b7ff', '#3ccfb4', '#8e7cf0'][(b + k) % 5]); }
        // 회의 테이블
        R(150, F - 26, 340, 10, '#6e4f33'); R(150, F - 26, 340, 3, '#8a6644'); R(170, F - 16, 8, 16, '#5a4028'); R(462, F - 16, 8, 16, '#5a4028');
        if (name === 'office_night') R(0, 0, W, H, 'rgba(20,16,60,0.5)');
        break;
      }
      case 'studio':
      case 'dora_studio':
      case 'stage': {
        // 밝은 실내 버라이어티 세트
        const dora = name === 'dora_studio';
        // 도라이버 세트: 같은 구성, 민트·보라 색 패널
        if (dora) sunburst(W / 2, 120, '#9be8d6', '#b3f0e2', 18, 0.05); else sunburst(W / 2, 120, '#7fd3ff', '#97dcff', 18, 0.05);
        const panels = dora ? [['#8e7cf0', 30, 46, 120, 150], ['#ffd23f', 170, 26, 120, 120], ['#ff8aa8', 350, 26, 120, 120], ['#8e7cf0', 490, 46, 120, 150]]
          : [['#ffd23f', 30, 46, 120, 150], ['#ff8aa8', 170, 26, 120, 120], ['#3ccfb4', 350, 26, 120, 120], ['#ffd23f', 490, 46, 120, 150]];
        for (const [c, x, y, w, h] of panels) { R(x + 4, y + 4, w, h, 'rgba(27,22,48,0.18)'); R(x, y, w, h, c); R(x + 6, y + 6, w - 12, 5, 'rgba(255,255,255,0.55)'); }
        for (let i = 0; i < 21; i++) { const x = 8 + i * 31; R(x, 6, 10, 10, i % 2 ? '#fff' : '#ffef9a'); if (Math.sin(t * 4 + i) > 0) R(x + 3, 9, 4, 4, '#ff9f43'); }
        R(0, F - 14, W, 14, '#ff8a3d'); R(0, F - 14, W, 3, '#ffb36b');
        for (let y = F; y < H; y += 16) for (let x = (Math.floor((y - F) / 16) % 2) * 16; x < W; x += 32) { R(x, y, 16, 16, '#ffc94a'); R(x + 16, y, 16, 16, '#ffb02e'); }
        if (name === 'studio') {
          A.coin(ctx, W / 2, 66, 26, Math.sin(t * 0.8) * 0.35, '앞');
          G.outline('홍김동전', W / 2, 108, { size: 22, color: '#fff', stroke: '#1b1630', sw: 6, depth: 3 });
        }
        if (dora) G.outline('도라이버', W / 2, 64, { size: 22, color: '#ffd23f', stroke: '#1b1630', sw: 6, depth: 3 });
        break;
      }
      case 'beginz': {
        // 홍김동전 비긴즈 세트(사용자가 보낸 방송 화면 참고): 붉은 벽돌 벽, 오른쪽 세로 나무 벽, 밝은 회색 바닥, 흰 천장
        const F = 238; // 이 세트는 바닥선을 조금 높게 (의자에 앉은 다섯 명이 조작판에 가리지 않게)
        R(0, 0, W, H, '#b8694b');
        for (let y = 22, row = 0; y < F; y += 8, row++) {
          const off = (row % 2) * 9;
          for (let x = -18 + off; x < W; x += 18) {
            const h = ((x * 7 + row * 13) % 11 + 11) % 11;
            R(x, y, 17, 7, ['#c0704f', '#b3603f', '#c97c5c', '#a95a3c', '#d08a6a'][h % 5]);
            if (h === 3) R(x + 2, y + 1, 6, 2, '#e0b39a');
          }
          R(0, y + 7, W, 1, '#d9c2b0');
        }
        // 천장 · 조명
        R(0, 0, W, 22, '#ece6dc'); R(0, 22, W, 2, '#cfc6b8');
        for (const x of [120, 300, 470]) { R(x, 4, 70, 12, '#ffffff'); R(x + 2, 16, 66, 2, '#e2dccf'); }
        // 오른쪽 나무 벽
        R(548, 0, W - 548, F, '#b57a43');
        for (let x = 548; x < W; x += 8) { R(x, 0, 5, F, ((x / 8) % 2) ? '#c98d55' : '#d39a62'); R(x + 5, 0, 1, F, '#8f5a2c'); }
        // 왼쪽 모서리 기둥 · 벽 조명
        R(70, 22, 3, F - 22, '#d7d2cb');
        // 바닥
        R(0, F, W, H - F, '#e7e7ea'); R(0, F, W, 3, '#c9c9cf');
        for (let y = F + 14; y < H; y += 18) R(0, y, W, 1, '#dcdce1');
        break;
      }
      case 'field': {
        // 밝은 야외 녹화장
        R(0, 0, W, H, '#6cc8ff'); R(0, 0, W, 50, '#58bdf8');
        ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(560, 58, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(560, 58, 20, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 4; i++) {
          const x = ((i * 190 + t * 10) % (W + 120)) - 80, y = 40 + (i % 2) * 40;
          R(x, y, 64, 14, '#fff'); R(x + 14, y - 10, 34, 12, '#fff'); R(x + 6, y + 14, 52, 3, '#dff1ff');
        }
        ctx.fillStyle = '#9ad87a'; ctx.beginPath(); ctx.moveTo(0, F - 70); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, F - 76 - Math.sin(x / 90) * 18); ctx.lineTo(W, F); ctx.lineTo(0, F); ctx.fill();
        for (let x = 10; x < W; x += 56) { R(x + 6, F - 88, 30, 38, '#3f9a5a'); R(x + 12, F - 96, 18, 10, '#4fb06a'); R(x + 18, F - 52, 6, 14, '#7a5030'); }
        R(0, F - 40, W, H, '#7cc95a');
        for (let y = F - 40; y < H; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < W; x += 12) R(x, y, 2, 3, '#69b84a');
        // 촬영 깃발
        R(26, F - 80, 2, 50, '#555'); R(28, F - 80, 30, 18, '#ff5a5f'); R(28, F - 80, 30, 3, '#ff8a8d');
        break;
      }
      case 'hall': {
        R(0, 0, W, H, '#3a0f1c');
        for (let x = 0; x < W; x += 24) R(x, 0, 12, F, '#5a1729');
        R(0, 0, W, 30, '#7a1e33'); for (let x = 0; x < W; x += 24) R(x, 30, 12, 6, '#7a1e33');
        // 조명
        for (const lx of [140, 500]) { ctx.fillStyle = 'rgba(255,240,180,0.10)'; ctx.beginPath(); ctx.moveTo(lx - 10, 0); ctx.lineTo(lx + 10, 0); ctx.lineTo(lx + 90 + Math.sin(t) * 20, F); ctx.lineTo(lx - 90 + Math.sin(t) * 20, F); ctx.fill(); }
        R(0, F - 12, W, H, '#2a1a10');
        R(170, F - 70, 300, 58, '#c79a2e'); R(170, F - 70, 300, 5, '#ffe08a');
        G.outline('KBS 연예대상', W / 2, 52, { size: 20, color: '#ffe08a', stroke: '#2a0a12', sw: 5 });
        for (let i = 0; i < 40; i++) { const x = (i * 53 + t * 20) % W, y = (i * 37) % (F - 40); if (Math.sin(t * 3 + i) > 0.6) R(x, y, 2, 2, '#ffe08a'); }
        break;
      }
      case 'night': {
        const grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#0b1030'); grd.addColorStop(1, '#2b3566');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        R(150, 56, 340, F - 56, '#1a1d3a');
        for (let y = 72; y < F - 60; y += 24) for (let x = 166; x < 478; x += 26) R(x, y, 12, 12, (x * 7 + y * 3) % 5 !== 0 ? '#f5d77a' : '#2c3160');
        R(W / 2 - 40, F - 58, 80, 58, '#f5d77a'); R(W / 2 - 2, F - 58, 4, 58, '#1a1d3a');
        G.outline('KBS', W / 2, 40, { size: 18, color: '#9fb4ff', stroke: '#0b1030', sw: 4 });
        R(0, F, W, H, '#d9e4f5');
        break;
      }
      case 'title': {
        sunburst(200, 130, '#ffd23f', '#ffc21a', 16, 0.08);
        break;
      }
      case 'map': {
        R(0, 0, W, H, '#fff1d0');
        for (let y = 0; y < H; y += 14) for (let x = (y / 14) % 2 ? 7 : 0; x < W; x += 14) R(x, y, 2, 2, '#f6e2b4');
        break;
      }
      default:
        R(0, 0, W, H, '#14101f');
    }
  };
})();
