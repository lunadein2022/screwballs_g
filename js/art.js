// 임시 픽셀아트 (코드로 그림). PixelLab 에셋이 준비되면 assets/ 아래 PNG로 교체됩니다.
// 교체 규칙은 docs/PIXELLAB.md 참고.
(function () {
  const A = (G.art = { images: {} });

  // PixelLab PNG가 있으면 그걸 쓰고, 없으면 코드 픽셀아트로 그림
  A.loadOverrides = function (ids) {
    for (const id of ids) {
      const img = new Image();
      img.onload = () => { A.images[id] = img; };
      img.onerror = () => {};
      img.src = `assets/characters/${id}.png`;
    }
  };

  const EYE = '#2a1e1e', MOUTH = '#a0524b', BLUSH = '#f3a3a3', TEAR = '#7fc8ff', SHOE = '#2b2433';

  // ch: {skin, hair, hairStyle, top, bottom, tall, glasses, cap}
  // cx: 가운데 x, feetY: 발 y, s: 픽셀 배율
  A.char = function (ctx, ch, cx, feetY, s, o = {}) {
    const t = o.t || 0;
    const mood = o.mood || 'normal';
    const tall = ch.tall || 0;
    const H = 24 + tall;
    const img = A.images[ch.id];
    if (img) {
      const h = H * s, w = (img.width / img.height) * h;
      ctx.save();
      if (o.flip) { ctx.translate(cx, 0); ctx.scale(-1, 1); ctx.translate(-cx, 0); }
      ctx.drawImage(img, Math.round(cx - w / 2), Math.round(feetY - h), Math.round(w), Math.round(h));
      ctx.restore();
      return;
    }
    const bob = o.still ? 0 : Math.round(Math.sin(t * 4 + (ch.phase || 0)) * 0.6 + (o.talk ? Math.abs(Math.sin(t * 12)) * 0.8 : 0));
    const ox = Math.round(cx - 8 * s);
    const oy = Math.round(feetY - H * s);
    const fx = (x, w) => (o.flip ? 16 - x - w : x);
    const p = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(ox + fx(x, w) * s, oy + y * s, w * s, h * s); };
    const u = (x, y, w, h, c) => p(x, y + bob, w, h, c);
    const skin = ch.skin || '#f2c9a0';
    const hc = ch.hair;

    // 다리
    const legH = H - 19;
    p(5, 18, 2, legH, ch.bottom);
    p(9, 18, 2, legH, ch.bottom);
    p(4, H - 1, 3, 1, SHOE);
    p(9, H - 1, 3, 1, SHOE);
    // 몸통/팔
    u(4, 11, 8, 7, ch.top);
    u(7, 10, 2, 1, skin);
    if (ch.coat) { u(4, 11, 1, 7, ch.coat); u(11, 11, 1, 7, ch.coat); }
    u(3, 11, 1, 5, ch.top);
    u(3, 16, 1, 1, skin);
    if (o.wave) {
      const up = Math.sin(t * 10) > 0 ? 0 : 1;
      u(12, 8 + up, 1, 3, ch.top);
      u(13, 6 + up, 1, 3, ch.top);
      u(13, 5 + up, 1, 1, skin);
    } else if (o.armsUp) {
      u(2, 6, 1, 5, ch.top); u(2, 5, 1, 1, skin);
      u(13, 6, 1, 5, ch.top); u(13, 5, 1, 1, skin);
    } else {
      u(12, 11, 1, 5, ch.top);
      u(12, 16, 1, 1, skin);
    }
    // 머리
    u(4, 3, 8, 7, skin);
    // 눈
    if (mood === 'happy') { u(6, 6, 1, 1, EYE); u(9, 6, 1, 1, EYE); u(5, 6, 1, 1, skin); }
    else if (mood === 'shock') { u(6, 5, 1, 2, EYE); u(9, 5, 1, 2, EYE); }
    else { u(6, 6, 1, 1, EYE); u(9, 6, 1, 1, EYE); }
    if (ch.glasses) {
      const g = '#5a5a7a';
      u(5, 5, 3, 1, g); u(5, 7, 3, 1, g); u(5, 6, 1, 1, g); u(7, 6, 1, 1, g);
      u(8, 5, 3, 1, g); u(8, 7, 3, 1, g); u(10, 6, 1, 1, g);
    }
    u(5, 8, 1, 1, BLUSH); u(10, 8, 1, 1, BLUSH);
    // 입
    if (mood === 'happy') { u(6, 8, 4, 1, MOUTH); u(7, 9, 2, 1, '#e7837b'); }
    else if (mood === 'sad') { u(7, 9, 2, 1, MOUTH); u(6, 7, 1, 2, TEAR); u(9, 7, 1, 2, TEAR); }
    else if (mood === 'shock') { u(7, 8, 2, 2, '#5a2a2a'); }
    else if (o.talk && Math.sin(t * 14) > 0) { u(7, 8, 2, 2, MOUTH); }
    else { u(7, 8, 2, 1, MOUTH); }
    // 머리카락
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
  };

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

  // ---------- 배경 ----------
  A.bg = function (ctx, name, t) {
    const R = G.rect;
    switch (name) {
      case 'office': {
        R(0, 0, 480, 270, '#e9dcc4');
        R(0, 190, 480, 80, '#a9825c');
        for (let x = 0; x < 480; x += 40) R(x, 190, 1, 80, '#987250');
        R(30, 30, 130, 90, '#5b4a3a'); R(34, 34, 122, 82, '#9fd0ef');
        R(94, 34, 2, 82, '#5b4a3a'); R(34, 74, 122, 2, '#5b4a3a');
        R(50, 90, 30, 26, '#cfe9f7');
        R(250, 28, 190, 100, '#8f8a84'); R(254, 32, 182, 92, '#fdfdf8');
        G.text('새 예능 기획안', 264, 40, { size: 12, color: '#2a4a8a', shadow: false });
        G.text('???', 264, 60, { size: 16, color: '#c33', shadow: false, bold: true });
        R(80, 178, 320, 14, '#6e4f33'); R(80, 178, 320, 3, '#8a6644');
        break;
      }
      case 'office_night': {
        A.bg(ctx, 'office', t);
        R(34, 34, 122, 82, '#1b2346');
        R(0, 0, 480, 270, 'rgba(20,16,50,0.45)');
        break;
      }
      case 'studio': {
        R(0, 0, 480, 270, '#1f1a33');
        R(0, 196, 480, 74, '#3a2c5c');
        R(0, 196, 480, 3, '#5b4690');
        for (let i = 0; i < 4; i++) {
          const x = 60 + i * 120;
          ctx.fillStyle = 'rgba(255,230,140,0.08)';
          ctx.beginPath(); ctx.moveTo(x - 6, 0); ctx.lineTo(x + 6, 0); ctx.lineTo(x + 50, 200); ctx.lineTo(x - 50, 200); ctx.fill();
          R(x - 6, 0, 12, 8, '#555');
        }
        A.coin(ctx, 240, 70, 34, Math.sin(t * 0.8) * 0.35, '앞');
        G.text('앞면뒷면', 240, 112, { size: 16, align: 'center', color: '#ffd95a', bold: true });
        break;
      }
      case 'hall': {
        R(0, 0, 480, 270, '#3a0f1c');
        for (let x = 0; x < 480; x += 24) R(x, 0, 12, 200, '#5a1729');
        R(0, 0, 480, 24, '#7a1e33');
        R(0, 196, 480, 74, '#2a1a10');
        R(140, 150, 200, 46, '#c79a2e'); R(140, 150, 200, 4, '#ffe08a');
        G.text('한빛방송 연예대상', 240, 34, { size: 14, align: 'center', color: '#ffe08a', bold: true });
        for (let i = 0; i < 30; i++) {
          const x = (i * 53 + t * 20) % 480, y = (i * 37) % 180;
          if (Math.sin(t * 3 + i) > 0.6) R(x, y, 2, 2, '#ffe08a');
        }
        break;
      }
      case 'night': {
        const grd = ctx.createLinearGradient(0, 0, 0, 270);
        grd.addColorStop(0, '#0b1030'); grd.addColorStop(1, '#2b3566');
        ctx.fillStyle = grd; ctx.fillRect(0, 0, 480, 270);
        R(60, 40, 360, 180, '#1a1d3a');
        for (let y = 56; y < 200; y += 22) for (let x = 76; x < 410; x += 28) {
          if ((x * 7 + y * 3) % 5 !== 0) R(x, y, 12, 10, '#f5d77a');
          else R(x, y, 12, 10, '#2c3160');
        }
        R(200, 170, 80, 50, '#f5d77a'); R(238, 170, 4, 50, '#1a1d3a');
        G.text('HBS', 240, 26, { size: 14, align: 'center', color: '#9fb4ff', bold: true });
        R(0, 220, 480, 50, '#d9e4f5');
        break;
      }
      case 'map': {
        R(0, 0, 480, 270, '#f6e7c8');
        for (let y = 0; y < 270; y += 12) for (let x = (y / 12) % 2 ? 6 : 0; x < 480; x += 12) R(x, y, 1, 1, '#e5d0a8');
        break;
      }
      default:
        R(0, 0, 480, 270, '#14101f');
    }
  };
})();
