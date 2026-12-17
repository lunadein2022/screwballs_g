// 아트: PixelLab 스프라이트(assets/characters/*.png)가 있으면 그걸 쓰고,
// 없으면 코드로 그린 임시 픽셀아트로 대신합니다. 교체 규칙은 docs/PIXELLAB.md 참고.
// 화면 기준: 세로 270 × 480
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
  A.char = function (ctx, ch, cx, feetY, s, o = {}) {
    const img = A.images[ch.id];
    if (img) return drawSprite(ctx, img, ch, cx, feetY, s, o);
    drawCoded(ctx, ch, cx, feetY, s, o);
  };

  function drawSprite(ctx, img, ch, cx, feetY, s, o) {
    const t = o.t || 0;
    const k = (s / 3) * baseK(img);
    const w = Math.round(img.width * k), h = Math.round(img.height * k);
    let bob = 0;
    if (!o.still) bob = Math.round(Math.sin(t * 3 + (ch.phase || 0)) * 0.7);
    if (o.talk) bob -= Math.round(Math.abs(Math.sin(t * 12)) * 1.5);
    if (o.wave || o.armsUp) bob -= Math.round(Math.abs(Math.sin(t * 8)) * 3);
    if (o.mood === 'happy') bob -= Math.round(Math.abs(Math.sin(t * 6)) * 2);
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
  A.coin = function (ctx, cx, cy, r, phase, face) {
    const c = Math.cos(phase);
    const w = Math.max(1, Math.abs(c) * r);
    ctx.fillStyle = '#8a5a00';
    ctx.beginPath(); ctx.ellipse(cx + 1, cy + 2, w, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0a526';
    ctx.beginPath(); ctx.ellipse(cx, cy, w, r, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd95a';
    ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.82, r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
    if (w > r * 0.45 && face) {
      ctx.save();
      ctx.translate(cx, cy); ctx.scale(Math.abs(c), 1);
      G.text(face, 0, 1, { size: Math.round(r * 0.9), align: 'center', base: 'middle', color: '#8a5a00', shadow: false, bold: true });
      ctx.restore();
    }
  };

  A.heart = function (x, y, c) {
    const p = (dx, dy, w, h) => G.rect(x + dx, y + dy, w, h, c || '#ff5f7e');
    p(1, 0, 2, 1); p(4, 0, 2, 1); p(0, 1, 7, 2); p(1, 3, 5, 1); p(2, 4, 3, 1); p(3, 5, 1, 1);
  };

  // ---------- 배경 (270 × 480) ----------
  // 실제 게임에선 회차마다 원작의 장소 유형에 맞춘 PixelLab 배경으로 바뀝니다.
  A.FLOOR = 350; // 인물이 서는 바닥선
  A.bg = function (ctx, name, t) {
    const R = G.rect, W = G.W, H = G.H, F = A.FLOOR;
    switch (name) {
      case 'office':
      case 'office_night': {
        R(0, 0, W, H, '#d8f3ea');
        for (let y = 0; y < F - 20; y += 20) R(0, y, W, 1, '#c6ebde');
        R(0, F - 20, W, H, '#e8b878');
        for (let x = 0; x < W; x += 30) R(x, F - 20, 1, H, '#d6a464');
        R(16, 40, 100, 90, '#5b4a3a'); R(20, 44, 92, 82, '#9fd0ef');
        R(64, 44, 2, 82, '#5b4a3a'); R(20, 84, 92, 2, '#5b4a3a');
        R(130, 36, 126, 104, '#8f8a84'); R(134, 40, 118, 96, '#fdfdf8');
        G.text('새 예능 기획안', 142, 50, { size: 12, color: '#2a4a8a', shadow: false });
        G.text('???', 142, 72, { size: 18, color: '#c33', shadow: false, bold: true });
        R(20, F - 34, 230, 12, '#6e4f33'); R(20, F - 34, 230, 3, '#8a6644');
        if (name === 'office_night') { R(20, 44, 92, 82, '#1b2346'); R(0, 0, W, H, 'rgba(20,16,50,0.5)'); }
        break;
      }
      case 'studio':
      case 'stage': {
        // 밝은 실내 버라이어티 세트
        R(0, 0, W, H, '#7fd3ff');
        for (let y = 0; y < F - 10; y += 16) R(0, y, W, 8, '#8fdaff');
        const panels = [['#ffd84a', 8, 40, 70, 120], ['#ff7aa0', 92, 24, 86, 96], ['#7be0b0', 192, 40, 70, 120]];
        for (const [c, x, y, w, h] of panels) { R(x + 3, y + 3, w, h, 'rgba(0,0,0,0.12)'); R(x, y, w, h, c); R(x + 4, y + 4, w - 8, 4, 'rgba(255,255,255,0.5)'); }
        for (let i = 0; i < 9; i++) { const x = 10 + i * 30; R(x, 6, 8, 8, i % 2 ? '#fff' : '#ffef9a'); if (Math.sin(t * 4 + i) > 0) R(x + 2, 8, 4, 4, '#ff9f43'); }
        // 체크무늬 바닥
        for (let y = F - 10; y < H; y += 14) for (let x = (Math.floor((y - F) / 14) % 2) * 14; x < W; x += 28) { R(x, y, 14, 14, '#ffc94a'); R(x + 14, y, 14, 14, '#ffb02e'); }
        R(0, F - 10, W, 3, '#ff8a3d');
        if (name === 'studio') {
          A.coin(ctx, W / 2, 110, 30, Math.sin(t * 0.8) * 0.35, '앞');
          G.text('홍김동전', W / 2, 150, { size: 18, align: 'center', color: '#ffffff', bold: true, shadowColor: '#e2455a' });
        }
        break;
      }
      case 'field': {
        // 밝은 야외 녹화장
        R(0, 0, W, H, '#6cc8ff');
        R(0, 0, W, 60, '#58bdf8');
        ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(220, 50, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffe14a'; ctx.beginPath(); ctx.arc(220, 50, 16, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 3; i++) {
          const x = ((i * 110 + t * 8) % (W + 80)) - 60, y = 70 + i * 34;
          R(x, y, 48, 12, '#ffffff'); R(x + 10, y - 8, 26, 10, '#ffffff'); R(x + 4, y + 12, 40, 2, '#dff1ff');
        }
        R(0, F - 70, W, 40, '#8fd16a');
        for (let x = 0; x < W; x += 36) { R(x + 6, F - 96, 22, 30, '#3f9a5a'); R(x + 14, F - 70, 6, 12, '#7a5030'); }
        R(0, F - 30, W, H, '#7cc95a');
        for (let y = F - 30; y < H; y += 10) for (let x = (y / 10) % 2 ? 0 : 6; x < W; x += 12) R(x, y, 2, 3, '#69b84a');
        // 촬영 깃발
        R(18, F - 64, 2, 40, '#555'); R(20, F - 64, 22, 14, '#ff5f7e'); G.text('KBS', 31, F - 62, { size: 8, align: 'center', color: '#fff', shadow: false, bold: true });
        break;
      }
      case 'hall': {
        R(0, 0, W, H, '#3a0f1c');
        for (let x = 0; x < W; x += 20) R(x, 0, 10, F, '#5a1729');
        R(0, 0, W, 24, '#7a1e33');
        R(0, F - 10, W, H, '#2a1a10');
        R(60, F - 60, 150, 50, '#c79a2e'); R(60, F - 60, 150, 4, '#ffe08a');
        G.text('KBS 연예대상', W / 2, 36, { size: 14, align: 'center', color: '#ffe08a', bold: true });
        for (let i = 0; i < 26; i++) {
          const x = (i * 53 + t * 20) % W, y = (i * 37) % (F - 40);
          if (Math.sin(t * 3 + i) > 0.6) R(x, y, 2, 2, '#ffe08a');
        }
        break;
      }
      case 'night': {
        const grd = ctx.createLinearGradient(0, 0, 0, H);
        grd.addColorStop(0, '#0b1030'); grd.addColorStop(1, '#2b3566');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
        R(20, 70, W - 40, F - 70, '#1a1d3a');
        for (let y = 86; y < F - 60; y += 24) for (let x = 34; x < W - 40; x += 26) {
          R(x, y, 12, 12, (x * 7 + y * 3) % 5 !== 0 ? '#f5d77a' : '#2c3160');
        }
        R(W / 2 - 34, F - 60, 68, 60, '#f5d77a'); R(W / 2 - 2, F - 60, 4, 60, '#1a1d3a');
        G.text('KBS', W / 2, 52, { size: 14, align: 'center', color: '#9fb4ff', bold: true });
        R(0, F, W, H, '#d9e4f5');
        break;
      }
      case 'map': {
        R(0, 0, W, H, '#f6e7c8');
        for (let y = 0; y < H; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < W; x += 12) R(x, y, 1, 1, '#e5d0a8');
        break;
      }
      default:
        R(0, 0, W, H, '#14101f');
    }
  };
})();
