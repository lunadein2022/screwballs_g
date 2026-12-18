// 게임 속 대사를 한 문서로 모음: node tools/export_script.js > docs/SCRIPT.md
// 대본(D.scripts) · 섭외 인터뷰 · 미니게임 말풍선 · 도라이버 대사 틀을 플레이 순서대로 정리
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const G = { shuffle: (a) => a.slice(), pick: (a) => a[0], rand: () => 0 };
const ctx = vm.createContext({ G, window: {}, console });
for (const f of ['js/data.js', 'js/dora.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const D = G.data, name = (id) => (id === 'me' ? 'PD' : id === 'cp' ? '작가님' : id === 'caption' ? '자막' : D.cast[id] ? D.cast[id].name : id);
const out = [];
const P = (s = '') => out.push(s);
const lineOf = (l) => (l.who ? '**' + name(l.who) + '**: ' : '*(내레이션)* ') + String(l.text).replace(/\n/g, ' / ');
const script = (key, title) => { const s = D.scripts[key]; if (!s) return; P('### ' + title + ' `' + key + '`'); s.forEach((l, i) => P((i + 1) + '. ' + lineOf(l))); P(); };
const consts = (file, names) => {
  const src = fs.readFileSync(path.join(root, file), 'utf8'), r = {};
  for (const n of names) { const m = new RegExp('const ' + n + ' = (\\[[\\s\\S]*?\\]);').exec(src); if (m) r[n] = vm.runInNewContext(m[1]); }
  return r;
};
const msgs = (file) => [...new Set([...fs.readFileSync(path.join(root, file), 'utf8').matchAll(/this\.msg = (?:G\.pick\()?\[?'([^']+)'/g)].map((m) => m[1]))];

P('# 홍김동전 도라와 주우세호 — 대사 모음');
P();
P('게임 코드에서 자동으로 뽑은 목록입니다(`node tools/export_script.js > docs/SCRIPT.md`). 대사는 모두 새로 쓴 창작이고, **[원작 대사]** 표시가 붙은 것만 사용자가 출처와 함께 준 방송 속 대사입니다(README 출처 참고).');
P();
P('## 1. 프롤로그');
script('prologue', '기획 회의');
P('### 섭외 인터뷰 [원작 대사 — 홍김동전 비긴즈, 사용자 제공] `D.interviews`');
for (const id of D.members) { P('- **' + name(id) + '**'); (D.interviews[id] || []).forEach((l) => P('  - ' + (l.who ? name(l.who) + ': ' : '') + l.text + '  *(연출: ' + l.act + ')*')); }
P();
P('### 섭외 카드 프로필 한 줄 (인터뷰에서 발췌)');
D.members.forEach((id) => P('- **' + name(id) + '**: ' + D.cast[id].quote));
P();
script('cast_outro', '섭외 끝 [멤버 대사 다섯 줄은 원작 대사 — 홍김동전 비긴즈, 사용자 확인]');
P('## 2. 0화 홍김동전 비긴즈');
script('ep0_intro', '시작'); script('ep0_mid', '두 게임 사이'); script('ep0_outro', '끝');
const eo = consts('js/scenes/eonhaeng.js', ['AI_FAIL', 'MY_OK', 'MY_NG']);
P('### 게임 ① 조세호 게임 – 언행불일치 (말풍선)');
P('- 다른 멤버가 틀렸을 때: ' + eo.AI_FAIL.join(' / '));
P('- 조세호 성공: ' + eo.MY_OK.join(' / '));
P('- 조세호 실패: ' + eo.MY_NG.join(' / '));
P('- 운명 뒤집기 1회권 사용: 휴… 살았다!');
P('- 시작 구호: ♪ 무소유 조세호 언행불일치 ♪ [원작 음성 — 사용자 제공 녹화]');
P();
const tg = consts('js/scenes/tamgwan.js', ['CHEER', 'MINE', 'MISS']);
P('### 게임 ② 장우영 게임 – 탐관오리를 잡아라 (말풍선)');
P('- 응원 [원작 대사 — 사용자 제공 녹화 자막]: ' + tg.CHEER.map(([id, l]) => name(id) + ' 「' + l + '」').join(' / '));
P('- 조세호가 잡았을 때: ' + tg.MINE.join(' / '));
P('- 동전이 떨어졌을 때: ' + tg.MISS.join(' / '));
P();
P('## 3. 홍김동전 회차');
for (const st of D.stages.filter((s) => s.no >= 1)) { P('### EP.' + st.no + ' ' + st.title); script(st.intro, st.id === 'ep1' ? '시작 [PD·조세호·주우재·홍진경 대사는 원작 대사 — 홍김동전 1화, 사용자 제공. 내레이션 두 줄만 창작]' : '시작'); script(st.outro, '끝'); }
const cd = consts('js/scenes/cards.js', ['LUCK', 'PEN', 'PEN_OK']);
P('### EP.1 동전 카드 녹화 (말풍선)');
P('- 행운: ' + cd.LUCK.join(' / ')); P('- 벌칙: ' + cd.PEN.join(' / ')); P('- 벌칙 버팀: ' + cd.PEN_OK.join(' / '));
P();
const qz = consts('js/scenes/games.js', ['GOOD', 'BAD']);
P('### 미니게임 공통 말풍선');
P('- 퀴즈 정답: ' + qz.GOOD.join(' / ')); P('- 퀴즈 오답: ' + qz.BAD.join(' / '));
const m = [...new Set(msgs('js/scenes/games.js').concat(msgs('js/scenes/games2.js')))];
if (m.length) P('- 그 밖의 미니게임 한마디: ' + m.join(' / '));
P();
P('## 4. 특별 챕터 · 폐지 이후');
const SPN = { sp1_a: '특별 챕터 ①', sp1_b: '특별 챕터 ②', sp1_snow_intro: '눈 오던 밤 · 시작', sp1_c: '특별 챕터 ③', dora_open: '보릿고개 → 새 프로그램 도라이버' };
for (const k of Object.keys(D.scripts).filter((k) => /^(sp1|award|gap|dora_open|cut|end)/.test(k))) script(k, SPN[k] || k);
P('### 눈 오던 밤 · 팬 인사');
D.fanLines.forEach((l) => P('- ' + l));
P('- 마지막: …고마워요. 진짜로.');
P();
P('## 5. 도라이버 (회차마다 같은 틀에 회차 정보만 바꿔 끼움)');
const sample = D.doraStages[0];
if (sample) { script(sample.intro, '예시 — 시즌' + sample.season + ' ' + sample.no + '화 시작'); script(sample.outro, '예시 — 끝'); }
const dsrc = fs.readFileSync(path.join(root, 'js/dora.js'), 'utf8');
const lm = /const LINES = (\{[\s\S]*?\n  \});/.exec(dsrc), om = /const OUTRO = (\[[\s\S]*?\n  \]);/.exec(dsrc);
if (lm) { P('### 회차 시작 때 멤버 한마디 (게임 종류별로 하나)'); const L = vm.runInNewContext('(' + lm[1] + ')'); const GN = { quiz: '퀴즈', nunchi: '눈치게임', jumprope: '줄넘기', race: '5인6각', dodge: '물풍선 피하기', memory: '순서 기억' }; for (const g in L) P('- ' + (GN[g] || g) + ': ' + L[g].map(([id, t]) => name(id) + ' 「' + t + '」').join(' / ')); P(); }
if (om) { P('### 회차 끝 한마디 (돌아가며)'); vm.runInNewContext(om[1]).forEach(([id, , t]) => P('- ' + name(id) + ': ' + t)); P(); }
for (const k of Object.keys(D.scripts).filter((k) => /^dora_(end|close)/.test(k))) script(k, '도라이버 엔딩');
const rest = Object.keys(D.scripts).filter((k) => !out.join('\n').includes('`' + k + '`') && !/^d\d+_\d+_(in|out)$/.test(k));
if (rest.length) { P('## 6. 그 밖의 대본'); rest.forEach((k) => script(k, k)); }
process.stdout.write(out.join('\n') + '\n');
