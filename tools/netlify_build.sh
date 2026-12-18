#!/bin/sh
# Netlify 빌드: 게임에 필요한 파일만 dist/로 복사 (문서·도구·데스크톱 설정은 올리지 않음)
# 환경 변수 HK_TEST_UNLOCK: "true"(기본) = 모든 회차 열림(테스트), "false" = 차례대로 열림(공개)
set -e
rm -rf dist
mkdir -p dist
cp index.html manifest.webmanifest dist/
cp -r assets js dist/
if [ "${HK_TEST_UNLOCK:-true}" = "false" ]; then
  sed -i 's/G.TEST_UNLOCK_ALL = true;/G.TEST_UNLOCK_ALL = false;/' dist/js/scenes/menus.js
  echo "공개 빌드: 회차 잠금 켬"
else
  echo "테스트 빌드: 모든 회차 열림"
fi
grep -c "G.TEST_UNLOCK_ALL = " dist/js/scenes/menus.js >/dev/null
