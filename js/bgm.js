// 배경음악: 8비트(고전 게임기) 느낌의 짧은 반복곡을 WebAudio로 직접 연주 — 외부 음악 파일 없음
// 곡은 모두 이 게임을 위해 새로 쓴 것(방송 음악을 옮기지 않음).
// 채널: 멜로디(사각파) · 화음 아르페지오(사각파, 작게) · 베이스(삼각파) · 드럼(노이즈)
(function () {
  const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const hz = (n) => { const m = /^([A-G]#?)(\d)$/.exec(n); return 440 * Math.pow(2, (NOTE[m[1]] + (+m[2] + 1) * 12 - 69) / 12); };
  const CHORD = { C: ['C4', 'E4', 'G4'], G: ['B3', 'D4', 'G4'], Am: ['C4', 'E4', 'A4'], F: ['C4', 'F4', 'A4'], Dm: ['D4', 'F4', 'A4'], Em: ['B3', 'E4', 'G4'] };
  const ROOT = { C: 'C3', G: 'G2', Am: 'A2', F: 'F2', Dm: 'D3', Em: 'E3' };

  // 곡 데이터: bpm, 마디마다 화음 두 개(앞 반·뒤 반), 멜로디는 8분음표 8칸('-'는 쉼, '~'는 앞 음 늘이기)
  const SONGS = {
    // 타이틀: 밝고 통통 튀는 C장조, 8마디 반복
    title: {
      bpm: 150,
      chords: [['C', 'C'], ['G', 'G'], ['Am', 'Am'], ['F', 'F'], ['C', 'C'], ['G', 'G'], ['F', 'G'], ['C', 'C']],
      lead: [
        ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', '-'],
        ['D5', 'G5', 'B5', 'G5', 'A5', 'G5', 'D5', '-'],
        ['C5', 'E5', 'A5', 'E5', 'G5', 'E5', 'C5', 'E5'],
        ['F5', 'A5', 'C6', 'A5', 'G5', 'F5', 'E5', 'D5'],
        ['E5', '-', 'E5', 'G5', 'C6', '-', 'B5', 'C6'],
        ['D6', '~', 'B5', 'G5', 'A5', 'B5', 'G5', '-'],
        ['A5', 'C6', 'A5', 'F5', 'G5', 'B5', 'D6', 'B5'],
        ['C6', '~', 'G5', '-', 'C6', '~', '~', '-'],
      ],
    },
  };

  // 음원 파일이 있는 곡은 파일을 반복 재생(불러오지 못하면 위의 8비트 곡으로 대신)
  const FILES = { title: 'assets/audio/title.mp3' };
  let ac = null, out = null, noise = null, timer = null, cur = null, want = null, step = 0, nextT = 0;
  let fileOut = null, src = null; const bufs = {}, loading = {}, failed = {};
  const B = (G.bgm = {});
  function ctx() { return G.audioContext && G.audioContext(); }
  function setup() {
    ac = ctx(); if (!ac) return false;
    if (!out) {
      out = ac.createGain(); out.gain.value = 0.2; out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return true;
  }
  function osc(type, f, t, dur, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  function drum(kind, t) {
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    s.buffer = noise;
    if (kind === 'kick') {
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      og.gain.setValueAtTime(0.9, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(og); og.connect(out); o.start(t); o.stop(t + 0.16);
      return;
    }
    f.type = kind === 'hat' ? 'highpass' : 'bandpass';
    f.frequency.value = kind === 'hat' ? 7000 : 1800;
    const dur = kind === 'hat' ? 0.04 : 0.12, vol = kind === 'hat' ? 0.18 : 0.45;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.02);
  }
  function schedule(until) {
    if (!cur || !ac) return;
    if (until === undefined) until = ac.currentTime + 0.15;
    const song = SONGS[cur], sx = 60 / song.bpm / 4; // 16분음표 길이
    const total = song.lead.length * 16;
    while (nextT < until) {
      const bar = Math.floor(step / 16) % song.lead.length, s = step % 16, t = nextT;
      const chord = song.chords[bar][s < 8 ? 0 : 1];
      // 멜로디: 8분음표마다, '~'가 이어지면 그만큼 길게
      if (s % 2 === 0) {
        const k = s / 2, n = song.lead[bar][k];
        if (n !== '-' && n !== '~') {
          let len = 1; while (k + len < 8 && song.lead[bar][k + len] === '~') len++;
          osc('square', hz(n), t, sx * 2 * len * 0.92, 0.22);
        }
        // 베이스: 8분음표로 뿌리음 · 옥타브 위 번갈아
        const r = hz(ROOT[chord]) * (k % 2 ? 2 : 1);
        osc('triangle', r, t, sx * 1.8, 0.55);
      }
      // 화음 아르페지오: 16분음표로 작게
      const ch = CHORD[chord]; osc('square', hz(ch[s % 3]), t, sx * 0.9, 0.05);
      // 드럼: 1·3박 킥, 2·4박 스네어, 8분 뒷박 하이햇
      if (s === 0 || s === 8) drum('kick', t);
      if (s === 4 || s === 12) drum('snare', t);
      if (s % 4 === 2) drum('hat', t);
      step = (step + 1) % total; nextT += sx;
    }
  }
  function loadFile(name) {
    if (loading[name]) return; loading[name] = true;
    // 파일을 더블클릭해 연 경우(file://)에는 브라우저가 음원을 읽지 못하므로 8비트 곡으로 대신
    if (location.protocol === 'file:') { failed[name] = true; return start(); }
    fetch(FILES[name]).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => ac.decodeAudioData(ab, res, rej)))
      .then((b) => { bufs[name] = b; if (want === name) start(); })
      .catch(() => { failed[name] = true; if (want === name) start(); });
  }
  function halt() {
    cur = null;
    if (timer) { clearInterval(timer); timer = null; }
    if (src) { try { src.stop(); } catch (e) { /* 이미 멈춤 */ } src = null; }
  }
  function start() {
    if (!want || G.settings.mute || !setup() || ac.state !== 'running') return;
    if (cur === want) return;
    if (FILES[want] && !failed[want]) {
      if (!bufs[want]) return loadFile(want);
      halt(); cur = want;
      if (!fileOut) { fileOut = ac.createGain(); fileOut.gain.value = 0.8; fileOut.connect(ac.destination); }
      src = ac.createBufferSource(); src.buffer = bufs[want]; src.loop = true; src.connect(fileOut); src.start();
      return;
    }
    if (!SONGS[want]) return;
    halt(); cur = want; step = 0; nextT = ac.currentTime + 0.05;
    timer = setInterval(() => schedule(), 25);
  }
  B.play = function (name) { if (!SONGS[name] && !FILES[name]) return B.stop(); if (want === name && cur === name) return; want = name; halt(); start(); };
  B.stop = function () { want = null; halt(); };
  B.status = () => ({ want, cur, file: !!src, chip: !!timer });
  B.kick = start;
  // 미리 듣기용: 곡을 오프라인으로 렌더링해 AudioBuffer로 돌려줌 (개발 도구)
  B.render = function (name, secs) {
    const sr = 44100, off = new OfflineAudioContext(1, Math.ceil(sr * secs), sr);
    const saved = [ac, out, noise, cur, step, nextT];
    ac = off; out = off.createGain(); out.gain.value = 0.2; out.connect(off.destination);
    noise = off.createBuffer(1, sr * 0.3, sr); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    cur = name; step = 0; nextT = 0.05; schedule(secs - 0.3);
    [ac, out, noise, cur, step, nextT] = saved;
    return off.startRendering();
  }; // 첫 터치로 소리가 풀렸을 때 다시 시도
  B.refresh = function () { if (G.settings.mute) { const w = want; B.stop(); want = w; } else start(); };
  // 짧은 음성(멤버 목소리 등) 재생: 파일을 한 번 불러와 두고 재생. file://에서는 조용히 건너뜀
  const voiceBufs = {};
  G.voice = {
    play(url) {
      if (G.settings.mute || location.protocol === 'file:') return;
      const go = () => {
        if (!setup() || ac.state !== 'running' || !voiceBufs[url] || voiceBufs[url] === 'loading') return false;
        const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 0.95;
        s.buffer = voiceBufs[url]; s.connect(g); g.connect(ac.destination); s.start();
        // 목소리가 나오는 동안 배경음악을 줄임
        if (fileOut) { fileOut.gain.setValueAtTime(0.25, ac.currentTime); fileOut.gain.setValueAtTime(0.8, ac.currentTime + s.buffer.duration); }
        return true;
      };
      if (voiceBufs[url] && voiceBufs[url] !== 'loading') return go();
      if (!setup()) return;
      voiceBufs[url] = 'loading';
      fetch(url).then((r) => r.arrayBuffer()).then((ab) => new Promise((res, rej) => ac.decodeAudioData(ab, res, rej)))
        .then((b) => { voiceBufs[url] = b; go(); }).catch(() => { delete voiceBufs[url]; });
    },
  };
  // 장면별 배경음악 (회차별 곡은 정해지는 대로 추가)
  B.forScene = { title: 'title', settings: 'title', map: 'title' };
})();
