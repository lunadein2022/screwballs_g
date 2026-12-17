# 대기 동작: 홍진경 시트의 '대기 (4프레임)'을 잘라 앞모습 그림과 같은 키로 줄임 (4장 모두 같은 격자 크기)
# 실행: tools/sheet 폴더에서 python3 idle.py  →  assets/characters/idle/bomi_idle<k>.png
import os
from PIL import Image
from walk import ROOT, cut, px, no_shadow
from pose import main_only
OUT = os.path.join(ROOT, 'assets', 'characters', 'idle')
IDLE = {'bomi': ('02_hong_jin_kyung.png', [(1025, 788, 1130, 950), (1145, 788, 1250, 950), (1258, 788, 1363, 950), (1380, 788, 1485, 950)])}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for id, (sheet, bbs) in IDLE.items():
        th = (lambda b: b[3] - b[1])(Image.open(os.path.join(ROOT, 'assets', 'characters', id + '.png')).getbbox())
        raws = [cut(sheet, bb) for bb in bbs]; ref = max(raws, key=lambda r: r.height); best = None
        for k in range(60):
            p = ref.height / (th + 4) * (0.85 + k * 0.005); h = main_only(no_shadow(px(ref, p))).height
            if best is None or abs(h - th) < abs(best[1] - th): best = (p, h)
            if h == th: break
        for k, r in enumerate(raws):
            o = main_only(no_shadow(px(r, best[0]))); o.save(os.path.join(OUT, f'{id}_idle{k}.png')); print(id, k, r.size, 'p', round(best[0], 2), o.size)
