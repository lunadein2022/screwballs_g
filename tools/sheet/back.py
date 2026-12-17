# 뒷모습 그림: 시트의 '4방향' 줄에서 뒷모습을 잘라 앞모습 그림과 같은 키로 줄임
# 실행: tools/sheet 폴더에서 python3 back.py  →  assets/characters/back/<id>.png
# 크기 맞추기: 결과 키가 앞모습 그림(assets/characters/<id>.png) 키와 같아지는 격자 크기(P)를 찾아 씀
import os
from PIL import Image
from walk import ROOT, cut, px, no_shadow
from pose import main_only
OUT = os.path.join(ROOT, 'assets', 'characters', 'back')
BACK = {  # id: (시트, 뒷모습 위치)
    'maru': ('01_kim_sook.png', (990, 90, 1150, 365)),
    'bomi': ('02_hong_jin_kyung.png', (1140, 110, 1290, 385)),
    'dochi': ('03_jo_se_ho.png', (1100, 40, 1245, 260)),
    'haram': ('04_woo_young.png', (1035, 80, 1250, 345)),
    'yoon': ('05_joo_woo_jae.png', (1150, 125, 1330, 425)),
    'me': ('06_pd.png', (1070, 40, 1215, 300)),
    'cp': ('07_writer.png', (1060, 30, 1205, 300)),
}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for id, (sheet, bb) in BACK.items():
        target = Image.open(os.path.join(ROOT, 'assets', 'characters', id + '.png')).getbbox()
        th = target[3] - target[1]; raw = cut(sheet, bb); best = None
        for k in range(0, 60):
            p = raw.height / (th + 4) * (0.85 + k * 0.005)
            o = main_only(no_shadow(px(raw, p)))
            if best is None or abs(o.height - th) < abs(best[1].height - th): best = (p, o)
            if o.height == th: break
        best[1].save(os.path.join(OUT, id + '.png')); print(id, raw.size, 'p', round(best[0], 2), best[1].size, 'front h', th)
