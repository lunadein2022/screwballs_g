# PixelLab 에셋 가이드

지금 화면의 캐릭터와 배경은 `js/art.js`에서 코드로 그린 **임시 픽셀아트**입니다. PixelLab에서 만든 PNG를 정해진 경로에 넣으면 코드 수정 없이 캐릭터가 교체됩니다.

## 캐릭터 교체 방법
1. PixelLab에서 캐릭터를 정면(또는 살짝 측면) 서 있는 자세로, **배경을 투명하게** 생성합니다.
2. `assets/characters/<id>.png`로 저장합니다.
3. 게임이 시작될 때 자동으로 읽어서, 같은 id의 코드 그림 대신 그립니다. 원래 비율을 유지한 채 캐릭터 키에 맞춰 크기가 조절됩니다.

| id | 캐릭터 | 키 비율 | 프롬프트 초안 (영문 권장) |
|---|---|---|---|
| `maru` | 마루 · 맏언니 리더 | 보통 | `cute chibi korean woman, short dark brown hair, pink sweater, navy pants, confident calm smile, pixel art, transparent background` |
| `bomi` | 봄이 · 분위기 메이커 | 보통 | `cute chibi korean woman, auburn bob hair, orange hoodie, blue jeans, big laughing face, pixel art, transparent background` |
| `dochi` | 도치 · 투덜 개그맨 | 보통 | `cute chibi korean man, short black hair, round glasses, green shirt, grumpy funny expression, pixel art, transparent background` |
| `yoon` | 윤 · 키다리 츤데레 | 큼 | `cute chibi very tall slim korean man, swept dark purple hair, blue jacket, cool expression, pixel art, transparent background` |
| `haram` | 하람 · 막내 | 보통 | `cute chibi young korean man, spiky blonde hair, white t-shirt, light blue pants, energetic grin, pixel art, transparent background` |
| `me` | 신입 PD (플레이어) | 보통 | `cute chibi tv producer, ponytail, purple jacket, headset, pixel art, transparent background` |
| `cp` | 오 CP | 보통 | `cute chibi middle-aged tv chief producer, gray short hair, glasses, gray cardigan, pixel art, transparent background` |

> 실존 인물의 얼굴이나 사진을 참고 이미지로 넣지 마세요. 가상 IP 버전의 전제가 깨집니다.

## 다음에 필요한 에셋 (우선순위 순)
1. 캐릭터 표정 4종: 기본, 웃음, 놀람, 눈물
2. 캐릭터 동작: 걷기, 점프, 손 흔들기, 만세
3. 배경: 회의실, 스튜디오, 시상식장, 눈 오는 방송국 앞, 회차 지도
4. UI: 동전 앞면·뒷면, 별, 하트, 버튼 틀
5. 시즌 2 의상 세트 (원정대 작업복)

## 권장 규격
- 캐릭터 한 프레임: 세로 48~64px, 투명 배경 PNG
- 배경: 480×270px (게임 기본 해상도)
- 팔레트: 멤버마다 대표 색 하나씩 유지 (마루 분홍, 봄이 주황, 도치 초록, 윤 파랑, 하람 흰색과 노랑)

PixelLab 사용법과 요금은 공식 사이트를 확인하세요: [pixellab.ai](https://www.pixellab.ai)
