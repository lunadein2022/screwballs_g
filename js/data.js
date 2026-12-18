// 게임 데이터: 캐릭터, 대사, 스테이지.
// 비공식 팬메이드. 프로그램·멤버 실명 사용 (제작진 측 양해를 받았다고 사용자가 전달, 2026-12-17).
// 대사는 모두 새로 쓴 것이며 실제 방송 발언을 옮기지 않습니다. 제작진은 직함(PD, 작가님)으로만 부릅니다.
(function () {
  const D = (G.data = {});

  D.cast = {
    // 캐릭터 그림: 사용자가 준 캐릭터 시트(밀짚모자·파란 조끼 단체복)에서 잘라 씀
    // 외모 특징(헤어·체형)은 사용자가 정해 준 내용: 김숙(단발·키 작음), 홍진경(짧은 머리·키 아주 큼·마름),
    // 조세호(키 작음·통통), 주우재(마름·키 아주 큼), 장우영(보통 체형·키 큰 편)
    maru:  { id: 'maru',  name: '김숙', role: '멤버', hair: '#2b1d14', hairStyle: 'bob', tall: -2, top: '#e85d75', bottom: '#3a3a5a', phase: 0,
             quote: '이제 바지를 좀 사려고요.', desc: '단발 · 키 작음',
             face: { prefix: 'kim', map: { normal: 'happy', happy: 'happy', shock: 'shock', sad: 'sad', love: 'love' } } },
    bomi:  { id: 'bomi',  name: '홍진경', role: '멤버', hair: '#8a3b22', hairStyle: 'short', tall: 6, top: '#ffb13b', bottom: '#4a5a8a', phase: 1,
             quote: '피디님이 그러셨잖아요. 다리좀 움직이라고..', desc: '짧은 머리 · 키 아주 큼 · 마름',
             face: { prefix: 'hong', map: { normal: 'happy', happy: 'happy', shock: 'shock', sad: 'sad', wink: 'wink' } } },
    dochi: { id: 'dochi', name: '조세호', role: '멤버', hair: '#151515', hairStyle: 'short', glasses: true, tall: -2, top: '#5aa469', bottom: '#2e2e3a', phase: 2,
             quote: '대단히 반갑습니다 상당히 고맙습니다', desc: '키 작음 · 통통',
             face: { prefix: 'jo', map: { normal: 'smug', happy: 'happy', shock: 'shock', sad: 'sad' } } },
    yoon:  { id: 'yoon',  name: '주우재', role: '멤버', hair: '#3b2a4a', hairStyle: 'swept', tall: 6, top: '#3f6fd8', bottom: '#22223a', phase: 3,
             quote: '진짜 운에 맡기는 거잖아요.', desc: '마름 · 키 아주 큼',
             face: { prefix: 'joo', map: { normal: 'normal', happy: 'happy', shock: 'puzzled', sad: 'normal', smug: 'smug' } } },
    haram: { id: 'haram', name: '장우영', role: '멤버', hair: '#f0c84a', hairStyle: 'spiky', tall: 3, top: '#ffffff', bottom: '#5a8ad8', phase: 4,
             quote: '전체적인 콘셉이 복잡하지가 않아서.. 좋았어요.', desc: '보통 체형 · 키 큰 편',
             face: { prefix: 'woo', map: { normal: 'normal', happy: 'happy', shock: 'shock', sad: 'puzzled' } } },
    // 제작진: PD(나)와 작가님 — 사용자가 준 시트 그림 사용, 이름은 직함으로만
    me:    { id: 'me',    name: '나 (PD)', hair: '#4a2e1e', hairStyle: 'short', glasses: true, top: '#222', bottom: '#333', headset: true, phase: 5,
             face: { prefix: 'pd', map: { normal: 'cool', happy: 'happy', shock: 'shock', sad: 'sad', puzzled: 'puzzled' } } },
    cp:    { id: 'cp',    name: '작가님', hair: '#6b4a3a', hairStyle: 'bob', top: '#6b6b6b', bottom: '#333', phase: 6,
             face: { prefix: 'writer', map: { normal: 'think', happy: 'happy', shock: 'shock', sad: 'sad', sparkle: 'sparkle' } } },
  };
  D.members = ['maru', 'bomi', 'dochi', 'yoon', 'haram'];

  // 대사 스크립트
  // bg: 배경 / show: 화면에 세울 인물 / who: 말하는 사람(없으면 내레이션) / mood: {id: 표정}
  // pose: {id: 특수 동작(cheer·shout·idea 등, 'back'은 뒷모습), null이면 원래 모습} — show가 바뀔 때까지 유지
  // enter: 'run'이면 새로 나오는 인물이 걷지 않고 뛰어 들어옴
  // sfx: 효과음 / shake: 화면 흔들림 / banner: 전광판 문구
  D.scripts = {
    prologue: [
      { bg: 'office', show: ['me'], pose: { me: 'back' }, text: '어느 날의 KBS 예능국.\n회의실 화이트보드엔 아직 아무것도 적혀 있지 않다.' },
      { show: ['cp', 'me'], who: 'cp', pose: { cp: 'tablet', me: null }, text: 'PD님, 새 예능 기획안 이번 주까지래요. 뭐 있어요?' },
      { who: 'me', pose: { me: 'point' }, text: '…동전이요.' },
      { who: 'cp', mood: { cp: 'shock' }, pose: { cp: null }, text: '동전?' },
      { who: 'me', mood: { cp: 'normal' }, pose: { me: null }, text: '출연자가 뭘 하든, 마지막 결정은 동전이 하는 거예요. 앞면이냐, 뒷면이냐.' },
      { sfx: 'coin', text: '테이블 위로 굴러간 동전 하나가, 회의실 공기를 바꿨다.' },
      { who: 'cp', text: '운에 맡기는 예능이라… 좋은데요? 멤버는요?' },
      { who: 'me', mood: { me: 'happy' }, text: '다섯 명이요. 각자도 너무 재밌지만, 함께 있으면 세상에서 제일 웃긴 사람들.' },
      { who: 'cp', mood: { cp: 'happy' }, pose: { cp: 'write' }, text: '좋아요. 섭외부터 시작할까요!' },
    ],
    cast_outro: [
      // 멤버 대사 다섯 줄은 KBS2 「홍김동전」 방송 속 실제 대사(사용자 확인, 2026-12-18, 출처 회차: 홍김동전 비긴즈). 멤버들이 비긴즈 분장(백운도사·양반·미래에서 온 홍길동)으로 등장하는 장면이라 비긴즈 세트·의상으로 보여 줌
      { bg: 'beginz', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], text: '첫 녹화 날. 스튜디오 조명이 켜졌다.' },
      { who: 'bomi', mood: { bomi: 'happy' }, pose: { bomi: 'wink' }, text: '안녕하세요~ 어 여기 계셨어요 피디님? 나 봐봐.. 은근 곱지 않아요?' },
      { who: 'maru', mood: { maru: 'shock', bomi: 'normal' }, pose: { bomi: null }, text: '아니.. 사람을.. 사람을.. 이게 뭐하자는 거야~ 저는 오늘 백운도사입니다.' },
      { who: 'dochi', mood: { maru: 'normal' }, pose: { dochi: 'idea' }, text: '아잇.. 괜찮으세요? 아 이 시계와 금붙이는 뺄 수가 없습니다. 근데 멤버가 누구예요?' },
      { who: 'yoon', pose: { dochi: null }, text: '자고로 양반이라 함은.. 항시 매사에 어떤 일이 있어도 서두르지 않아.. 어 저 누나 왜 저래 ㅋㅋㅋ' },
      { who: 'haram', mood: { haram: 'happy' }, pose: { haram: 'cheer' }, text: '2PM 우영입니다. 저는 미래에서 온 홍길동입니다.' },
      { pose: { haram: null }, mood: { haram: 'normal' }, text: '그렇게 다섯 명과 동전 하나가 모였다.\n아무도 몰랐다. 이 동전이 몇 번이나 공중에서 돌게 될지.' },
    ],
    ep0_intro: [
      { bg: 'beginz', show: [], text: '홍김동전, 그 시작.\n붉은 벽돌 방에 의자 다섯 개가 놓였다.' },
      { show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], enter: 'run', text: '그리고 — 처음 보는 조합의 다섯 사람이 앉았다.' },
      { who: 'dochi', mood: { dochi: 'happy' }, text: '자, 첫 게임 갑니다! 이름하여 조세호 게임, 언행불일치!' },
      { who: 'yoon', mood: { yoon: 'shock', dochi: 'normal' }, text: '게임 이름에 본인 이름을 붙인다고요?' },
      { who: 'dochi', text: '앞사람이 손가락으로 보여 준 숫자를 말하고, 내 손가락은 다른 숫자! 말이랑 손이 같으면 탈락!' },
      { who: 'bomi', mood: { bomi: 'happy', yoon: 'normal' }, text: '헷갈리라고 만든 거지? 좋아, 나 이거 잘해. 해 보자!' },
    ],
    ep0_mid: [
      { bg: 'beginz', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'haram', mood: { haram: 'happy' }, text: '다음은 제 게임입니다. 장우영 게임 — 탐관오리를 잡아라!' },
      { who: 'yoon', mood: { yoon: 'shock', haram: 'normal' }, text: '탐관오리요? 오리… 아, 고무 오리?' },
      { who: 'haram', text: '탁자 위 오리를 전부 밖으로 떨어뜨리면 됩니다. 기회는 열 번!' },
      { who: 'dochi', mood: { dochi: 'happy' }, text: '이건 내가 해 볼게. 동전 하나만 줘 봐!' },
    ],
    ep0_outro: [
      { bg: 'beginz', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'maru', mood: { maru: 'happy' }, text: '처음 만난 날인데 벌써 정신이 하나도 없네.' },
      { who: 'haram', mood: { haram: 'happy' }, text: '근데… 재밌는데요?' },
      { text: '어색함은 손가락 숫자 사이로 사라졌다.\n이 다섯이라면 — 뭔가 될 것 같았다.' },
    ],
    // EP.1 오프닝: 다섯 멤버가 각자 다른 장소에서 시작(장우영 → 홍진경 → 조세호 → 주우재 → 김숙). 드레스코드 '레드'
    // 아래 대사는 사용자가 준 1화 대사(원작 대사 — 홍김동전 1화, 사용자 제공). 장소 소개 내레이션만 창작
    ep1_intro: [
      { bg: 'ep1_haram', show: ['haram'], text: '1화의 드레스코드는 레드. 다섯 멤버는 서로 다른 곳에서 녹화를 시작했다.' },
      { bg: 'ep1_bomi', show: ['bomi'], text: '각자의 자리에서, 오늘의 첫 미션이 공개된다.' },
      { bg: 'ep1_dochi', show: ['dochi'], who: 'me', text: '첫 번째 미션입니다. 구개념 버라이어티의 끝판왕. 번지점프 VS 간주점프입니다.' },
      { who: 'dochi', mood: { dochi: 'shock' }, text: '가세요. 딴 멤버 찾아봐요.' },
      { bg: 'ep1_yoon', show: ['yoon'], who: 'yoon', mood: { yoon: 'shock' }, text: '미쳤다' },
      { bg: 'ep1_bomi', show: ['bomi'], who: 'bomi', mood: { bomi: 'sad' }, text: '피할 기회가 세 번은 있었는데.. 내가 왜 여기 있지..?' },
      { bg: 'ep1_haram', show: ['haram'], who: 'me', text: '여기서 중요한 게 있습니다. 저희는 한 팀이 되었잖아요 다른 출연자들도 각각 다른 장소에서 동전을 던지실 거예요.' },
      { bg: 'ep1_maru', show: ['maru'], who: 'me', text: '과반 3명이 앞면일 경우 번지점프, 과반 3명이 뒷면일 경우 간주점프입니다.' },
    ],
    ep1_outro: [
      { bg: 'studio', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'maru', mood: { maru: 'happy' }, text: '생각보다… 재밌네?' },
      { who: 'dochi', pose: { dochi: 'idea' }, text: '생각보다라뇨. 제가 있는데.' },
      { pose: { dochi: null }, text: '첫 방송이 나갔다. 숫자는 작았지만, 댓글창이 조금씩 시끄러워지기 시작했다.' },
      { bg: 'office_night', show: ['cp', 'me'], pose: { cp: 'work', me: 'work' }, text: '편집실의 밤. PD는 같은 장면을 몇 번이고 돌려 보고 있었다.\n옆자리 작가님도 자막을 고치느라 퇴근을 잊었다.' },
    ],
    ep2_intro: [
      { bg: 'field', show: ['me'], who: 'me', pose: { me: 'radio' }, text: '야외 촬영 준비됐나요? …네, 출발하세요!' },
      { show: ['bomi', 'maru', 'dochi'], enter: 'run', text: '저 멀리서 세 사람이 뛰어왔다.' },
      { who: 'me', text: '오늘은 단체 줄넘기! 진경 님, 세호 님이 줄을 돌리고 숙 님이 뜁니다.' },
      { who: 'maru', mood: { maru: 'shock' }, text: '내가 뛰는 거야? 내 무릎이 이 날을 기억할 텐데.' },
      { who: 'dochi', pose: { dochi: 'idea' }, text: '누나, 줄 박자만 보세요. 발밑에 오기 직전!' },
      { who: 'bomi', mood: { bomi: 'happy', maru: 'normal' }, pose: { dochi: null, bomi: 'shout' }, text: '안 돼~ 숙이 언니 뛰는 거 꼭 봐야 돼!' },
    ],
    ep2_outro: [
      { bg: 'field', show: ['bomi', 'maru', 'dochi'], who: 'maru', mood: { maru: 'sad' }, text: '…나 내일 출근 못 할 것 같아.' },
      { who: 'bomi', mood: { bomi: 'happy' }, pose: { bomi: 'cheer' }, text: '언니 오늘 레전드였어!' },
      { who: 'dochi', pose: { bomi: null, dochi: 'sleep' }, text: '…줄 돌리는 것도 운동이네요. 저 잠깐만 누워 있을게요.' },
      { who: 'maru', mood: { maru: 'happy' }, text: '세호야, 거기 운동장 한가운데야.' },
      { pose: { bomi: null }, text: '그 주, \'숙이 언니 줄넘기\' 클립이 처음으로 여기저기 공유되기 시작했다.' },
    ],
    ep3_intro: [
      { bg: 'studio', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'me', text: '오늘은 눈치게임! 숫자를 외치며 일어나되, 겹치거나 꼴찌면 벌칙입니다.' },
      { who: 'haram', pose: { haram: 'map' }, text: '(지도를 접으며) 다행이다, 녹화장 제대로 찾아왔네요.' },
      { who: 'bomi', mood: { bomi: 'happy' }, pose: { haram: null }, text: '우영아, 여기 매주 오는 데잖아~' },
      { who: 'yoon', text: '이건 눈치가 아니라 심리전이죠.' },
      { who: 'dochi', text: '우영아, 형 얼굴 보지 마. 표정 다 읽힌다.' },
      { who: 'haram', mood: { haram: 'happy' }, pose: { haram: 'cheer' }, text: '저 이번엔 진짜 안 져요! (장우영을 조작합니다)' },
    ],
    ep3_outro: [
      { bg: 'studio', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'haram', mood: { haram: 'happy' }, pose: { haram: 'cheer' }, text: '봤죠?! 봤죠?!' },
      { who: 'yoon', pose: { haram: null }, text: '…운이었어.' },
      { who: 'yoon', pose: { yoon: 'camera' }, text: '그래도 이건 찍어 둬야겠다. 장우영이 이긴 날.' },
      { who: 'haram', mood: { haram: 'happy' }, pose: { yoon: null, haram: 'cheer' }, text: '형! 잘 나오게 찍어 주세요!' },
      { who: 'maru', mood: { maru: 'happy' }, text: '운도 실력이야. 우리 프로가 원래 그런 프로잖아.' },
    ],
    ep4_intro: [
      { bg: 'field', show: ['me'], who: 'me', pose: { me: 'point' }, text: '오늘은 운동회 특집! 첫 종목은 5인6각입니다.' },
      { show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], enter: 'run', pose: { me: null }, text: '다섯 사람의 발목이 끈 하나로 묶였다.' },
      { who: 'yoon', mood: { yoon: 'shock' }, pose: { yoon: 'shout' }, text: '제 다리가 제일 긴데, 이거 공정한 거 맞아요?' },
      { who: 'bomi', pose: { yoon: null, bomi: 'shout' }, text: '구령은 내가 한다! 하나, 둘! 하나, 둘!' },
      { who: 'dochi', mood: { dochi: 'shock' }, pose: { bomi: 'run', dochi: 'shout' }, text: '누나, 그 박자면 저 날아가요.' },
      { who: 'haram', mood: { haram: 'happy' }, pose: { bomi: null, dochi: null, maru: 'run', yoon: 'run', haram: 'run' }, text: '빨리 가는 것보다 같이 가는 게 중요하대요!' },
    ],
    ep4_outro: [
      { bg: 'field', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'maru', mood: { maru: 'sad' }, text: '…끈 풀어 줘. 다리에 감각이 없어.' },
      { who: 'yoon', text: '결승선에서 다섯 명이 동시에 넘어진 건 처음 봐요.' },
      { who: 'bomi', mood: { bomi: 'happy' }, pose: { bomi: 'cheer' }, text: '그래도 같이 넘어졌잖아! 그게 팀이지!' },
      { pose: { bomi: null }, text: '방송이 나간 뒤, 다섯 명이 한꺼번에 넘어지는 장면이 짤로 돌기 시작했다.' },
    ],
    ep5_intro: [
      { bg: 'studio', show: ['cp', 'me'], who: 'cp', pose: { cp: 'tablet' }, text: 'PD님, 물풍선 몇 개 준비할까요?' },
      { who: 'me', pose: { cp: null, me: 'shout' }, text: '많이요. 아주 많이요.' },
      { show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'me', pose: { me: null }, text: '벌칙 걸린 분은 물벼락 피하기! 그림자를 잘 보세요.' },
      { who: 'maru', mood: { maru: 'shock' }, text: '나야? 나 오늘 머리 하고 왔는데!' },
      { who: 'dochi', pose: { dochi: 'idea' }, text: '누나, 위 말고 바닥을 보세요. 그림자가 먼저 와요.' },
      { who: 'haram', pose: { dochi: null, haram: 'cheer' }, text: '누나! 동전 떨어지면 꼭 받으세요!' },
    ],
    ep5_outro: [
      { bg: 'studio', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'maru', mood: { maru: 'sad' }, text: '…머리 다시 하러 가야겠다.' },
      { who: 'bomi', mood: { bomi: 'happy' }, text: '언니, 젖은 머리도 잘 어울려~' },
      { who: 'yoon', pose: { yoon: 'camera' }, text: '이건 기록으로 남겨야 돼요.' },
      { who: 'maru', mood: { maru: 'shock' }, pose: { yoon: null }, text: '우재야, 너 그거 지워.' },
    ],
    ep6_intro: [
      { bg: 'studio', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'me', text: '오늘은 텔레파시 게임! 숙 님이 순서를 부르면, 손 든 순서를 그대로 따라 하세요.' },
      { who: 'maru', pose: { maru: 'shout' }, text: '내가 진행이야? 좋아, 다들 집중!' },
      { who: 'yoon', pose: { maru: null }, text: '순서 외우는 거면 쉽죠. 머리 쓰는 건 제 쪽이니까.' },
      { who: 'dochi', text: '우재야, 지난주에 너 리모컨 어디 뒀는지도 까먹었잖아.' },
      { who: 'bomi', mood: { bomi: 'happy' }, pose: { bomi: 'wink' }, text: '우리 이제 눈빛만 봐도 알잖아. 그치?' },
    ],
    ep6_outro: [
      { bg: 'studio', show: ['maru', 'bomi', 'dochi', 'yoon', 'haram'], who: 'haram', mood: { haram: 'happy' }, pose: { haram: 'cheer' }, text: '우리 진짜 통했어요!' },
      { who: 'maru', mood: { maru: 'happy' }, pose: { haram: null }, text: '통하긴 뭘 통해. 우영이 너 세 번 틀렸어.' },
      { who: 'bomi', mood: { bomi: 'happy' }, text: '그래도 마지막엔 맞혔잖아~' },
      { text: '회차가 쌓였다. 웃음도, 팬도.\n그리고 매주 같은 시간을 기다려 주는 사람들도.' },
    ],
    // 특별 챕터: 폐지 → 연말 시상식 → 눈 오던 밤
    sp1_a: [
      { bg: 'office_night', show: ['cp', 'me'], pose: { cp: 'sleep', me: 'work' }, text: '1년 반이 지난 12월. 다음 개편 편성표가 나왔다.' },
      { pose: { cp: null }, text: '아무리 찾아도, 거기에 \'홍김동전\'은 없었다.' },
      { show: ['cp', 'me'], who: 'cp', mood: { cp: 'sad' }, text: '…PD님, 들었어요? 위에서 결정이 났대요.' },
      { who: 'me', pose: { me: 'tablet' }, text: '시청률 때문이에요?' },
      { who: 'cp', text: '그것만은 아니래요. 회사 사정이… 다들 어렵대요.' },
      { show: ['cp', 'me'], pose: { cp: 'back', me: 'back' }, text: '복도에서 다른 PD들과 마주쳤다. 아무도 먼저 말을 꺼내지 못했다.\n눈이 마주치면, 그냥 같이 울었다.' },
      { bg: 'night', banner: '홍김동전을 지켜주세요. 우리는 아직 더 웃고 싶어요.', text: '그 주, 방송국 앞에 트럭 한 대가 섰다.\n전광판엔 팬들이 보낸 문장이 밤새 흘렀다.' },
      { text: '동전은 아직 공중에 있었다. 다만, 떨어질 곳이 정해져 있을 뿐.' },
    ],
    sp1_b: [
      { bg: 'hall', show: ['maru', 'bomi', 'yoon', 'dochi', 'haram'], pose: { maru: 'back', bomi: 'back', yoon: 'back', dochi: 'back', haram: 'back' }, text: '그리고 연말. KBS 연예대상.\n다섯 사람은 나란히 무대를 바라보고 있었다.' },
      { sfx: 'win', text: '"우수상… 홍김동전, 주우재!"' },
      { show: ['yoon'], who: 'yoon', mood: { yoon: 'shock' }, text: '…어. 저요?' },
      { who: 'yoon', mood: { yoon: 'sad' }, text: '아… 진짜 안 울려고 했는데.' },
      { who: 'yoon', text: '저 원래 이런 거 안 어울리는 사람인 거, 다들 아시잖아요.' },
      { who: 'yoon', text: '근데 이 사람들 만난 게… 제 인생에서 제일 운 좋은 동전이었어요.' },
      { show: ['maru', 'bomi', 'yoon', 'dochi', 'haram'], mood: { maru: 'sad', bomi: 'sad', dochi: 'sad', haram: 'sad', yoon: 'sad' }, who: 'yoon', text: '숙이 누나, 진경이 누나, 세호 형, 우영아.\n우리… 진짜, 진짜 잘했어요.' },
      { text: '객석 어딘가에서 누군가 먼저 울기 시작했다.\n그리고 아무도, 멈추지 못했다.' },
    ],
    sp1_snow_intro: [
      { bg: 'night', show: [], text: '시상식이 끝나고 밖으로 나오자, 눈이 내리고 있었다.' },
      { text: '건물 앞엔 몇 시간을 기다린 팬들이 서 있었다.\n손이 빨갛게 얼어 있었다.' },
      { show: ['maru'], who: 'maru', text: '…다들 왜 아직 여기 있어. 춥잖아.' },
      { who: 'maru', text: '잠깐만. 인사는 하고 가야지.' },
    ],
    sp1_c: [
      { bg: 'night', show: ['maru'], who: 'maru', text: '얼른 들어가. 감기 걸린다.' },
      { text: '팬들은 쉽게 돌아가지 않았다.\n숙이 언니도 쉽게 들어가지 않았다.' },
      { who: 'maru', mood: { maru: 'happy' }, text: '…우리 또 봐요. 동전, 아직 안 떨어졌거든.' },
      { pose: { maru: 'back' }, text: '숙이 언니는 몇 번이고 뒤를 돌아보며 손을 흔들었다.' },
      { show: [], text: '그날 밤, 눈이 아주 많이 왔다.' },
      { text: '— 다음 이야기: 「보릿고개」\n그리고 새로운 이름, 「도라이버」 —' },
    ],
  };

  // 스테이지(회차) 정의 — 실제 게임에선 이 배열이 회차 수만큼 늘어납니다.
  // 대본별 의상 (회차 의상: js/art.js의 COSTUMES)
  D.scriptCostume = { cast_outro: 'beginz', ep0_intro: 'beginz', ep0_mid: 'beginz', ep0_outro: 'beginz', ep1_intro: 'red', ep1_outro: 'red' };
  // 섭외 인터뷰: 사용자가 전달한 멤버별 섭외·참여 이유 대사(2026-12-18, 출처 회차: 홍김동전 비긴즈 — 사용자 확인). 글자는 받은 그대로.
  // who: 말하는 사람(me = PD, caption = 자막) · act: 화면 연출
  D.interviews = {
    maru: [
      { who: 'me', act: 'upper', text: '저희 기획안에 정확히 이렇게 적혀있어요. 김숙. 방송에서 하반신을 잃었다.' },
      { who: 'caption', act: 'upper', text: '(관찰예능.. 스튜디오 예능의 반복출연으로 상반신만 방송에 나옴..)' },
      { who: 'maru', act: 'legs', text: '저도 이제 생각을 해봤어요. 드디어 나갈 때가 됐다. 이제 바지를 좀 사려고요.' },
      { who: 'maru', act: 'happy', text: '근데 힘들면 중도하차 할 수도 있어. 진경이랑 애들 노는걸 스튜디오에서 제가 좀 볼게요.' },
    ],
    bomi: [
      { who: 'bomi', act: 'walk', text: '피디님이 그러셨잖아요. 다리좀 움직이라고.. 야외예능좀 하자고..' },
    ],
    yoon: [
      { who: 'yoon', act: 'reason', text: '숙이 누나가 하신다고 하니까... 그리고 제가 본 기획안 중에 제일 성의 없는 기획안이었어요.' },
      { who: 'yoon', act: 'ppt', text: '고등학생이 PPT로 만들어도..이것보단..잘 만들겠는데 하는 그런..PPT를..' },
      { who: 'yoon', act: 'ppt', text: '근데 그걸 보니까 이거 이렇게 성의 없어도 될 만한 내용이구나! (?)' },
      { who: 'yoon', act: 'happy', text: '진짜 예능적인 예능이라고 해야하나? 진짜 운에 맡기는 거잖아요.' },
    ],
    haram: [
      { who: 'haram', act: 'happy', text: '예능이라는게.. 저는 참 어렵거든요.., 근데 전체적인 콘셉이 복잡하지가 않아서.. 좋았어요.' },
    ],
    dochi: [
      { who: 'dochi', act: 'bow', text: '대단히 반갑습니다 상당히 고맙습니다' },
      { who: 'dochi', act: 'normal', text: '프로그램에 제 이름은 없지만 제목보다는 함께하는 분들이 누구냐에 더..솔깃해서 이 프로그램을 시작하게 됐고..' },
      { who: 'dochi', act: 'title', text: '사실 "하겠습니다!" 하고 나서 제가.. 프로그램 제목을 들었어요.' },
      { who: 'dochi', act: 'title2', text: '그리고는 아 조금! 놀랐습니다. 약간의 아쉬움이 있던 것도 사실이죠!' },
    ],
  };
  D.stages = [
    // 0화 「홍김동전 비긴즈」: 사용자 제공 정보(1화 전, 영화 같은 느낌의 회차). 방송 화면 자막의 코너 이름을 따름. 원작 시청률 자료가 없어 시청률은 매기지 않음
    { id: 'ep0', no: 0, label: '비긴즈', title: '홍김동전 비긴즈', sub: '언행불일치 · 탐관오리를 잡아라', game: 'eonhaeng', games: ['eonhaeng', 'tamgwan'], mids: ['ep0_mid'], coinInLevel: true, noRating: true, costume: 'beginz', intro: 'ep0_intro', outro: 'ep0_outro', stars: [150, 230, 300] },
    { id: 'ep1', no: 1, title: '첫 녹화', sub: '번지점프 VS 간주점프', game: 'ep1coin', coinInLevel: true, costume: 'red', intro: 'ep1_intro', outro: 'ep1_outro', stars: [55, 80, 95],
      quiz: [
        // 동전 도안 출처: 한국은행 화폐 안내 (README 참고)
        { q: '100원 동전 앞면에 새겨진 인물은?', a: ['이순신 장군', '세종대왕', '신사임당', '율곡 이이'] },
        { q: '500원 동전에 그려진 새는?', a: ['학', '까치', '독수리', '비둘기'] },
        { q: '10원 동전에 그려진 탑은?', a: ['다보탑', '석가탑', '첨성대', '숭례문'] },
        { q: '50원 동전에 그려진 것은?', a: ['벼 이삭', '무궁화', '소나무', '거북선'] },
      ] },
    { id: 'ep2', no: 2, title: '줄넘기 대소동', sub: '타이밍 액션', game: 'jumprope', intro: 'ep2_intro', outro: 'ep2_outro', stars: [30, 60, 90] },
    { id: 'ep3', no: 3, title: '눈치 한 판', sub: '심리전', game: 'nunchi', intro: 'ep3_intro', outro: 'ep3_outro', stars: [40, 80, 120] },
    { id: 'ep4', no: 4, title: '운동회 대작전', sub: '5인6각 레이스', game: 'race', intro: 'ep4_intro', outro: 'ep4_outro', stars: [40, 100, 150] },
    { id: 'ep5', no: 5, title: '물벼락 주의보', sub: '물풍선 피하기', game: 'dodge', intro: 'ep5_intro', outro: 'ep5_outro', stars: [50, 90, 125] },
    { id: 'ep6', no: 6, title: '텔레파시 통했다', sub: '순서 기억', game: 'memory', intro: 'ep6_intro', outro: 'ep6_outro', stars: [40, 90, 140] },
  ];
  // 시즌 1 회차별 '기준 시청률'(%) — 원작 1~70회 시청률 곡선 (docs/reference/season1_ratings.csv 참고)
  // 실제 게임에서 시즌 1은 70개 스테이지. 플레이 결과(별)에 따라 기준값 위에 보너스가 붙음.
  D.ratingCurve = [1.7, 1.7, 1.5, 1.2, 2.0, 1.6, 1.8, 1.7, 1.6, 2.1, 1.3, 2.4, 1.1, 1.5, 1.1, 1.5, 3.0, 2.7, 2.3, 1.5,
    2.0, 1.8, 1.6, 2.4, 1.3, 1.6, 2.2, 1.8, 1.4, 2.1, 1.9, 1.3, 1.8, 1.9, 1.9, 1.4, 1.1, 1.9, 1.3, 1.4,
    1.4, 1.4, 1.4, 1.7, 1.6, 1.4, 1.9, 1.2, 1.3, 1.2, 1.4, 1.6, 1.7, 1.5, 1.1, 0.8, 1.3, 1.5, 2.1, 1.4,
    1.2, 1.5, 2.1, 1.6, 1.2, 1.7, 1.6, 1.2, 1.1, 1.6];
  D.SEASON1_EPISODES = 70;

  D.special = { id: 'sp1', title: '눈 오던 밤', sub: '특별 챕터' };

  D.fanLines = [
    '기다릴게요, 진짜로!', '감기 조심하세요!', '홍김동전 최고예요', '덕분에 1년 반 행복했어요',
    '꼭 다시 만나요!', '울지 마세요 언니…', '우리 아직 안 끝났어요', '고마워요, 진짜 고마워요',
  ];
})();
