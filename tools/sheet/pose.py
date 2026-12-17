# 특수 동작 그림: 시트 아래쪽의 포즈(만세·확성기·노트북 등)를 잘라 멤버 그림과 같은 픽셀 크기로 줄임
# 실행: tools/sheet 폴더에서 python3 pose.py  →  assets/characters/pose/<id>_<pose>.png
# 크기 맞추기: 시트의 포즈 줄은 앞모습보다 크게 그려져 있어, 시트마다 격자 크기(P)를 하나로 정함
#   멤버: 밀짚모자 너비가 30픽셀(앞모습 그림과 같은 기준)이 되는 값 — 모자가 잘 보이는 포즈들에서 잰 값의 중간값
#   PD·작가님: 서 있는 포즈(가리키기·태블릿·무전기 등)의 키가 앞모습 그림 키(50)와 같아지는 값
# 반짝이·효과선·전구 같은 떨어진 효과는 빠지고, 몸에 붙은 소품(확성기·노트북)은 남음
import os, numpy as np
from PIL import Image
from scipy import ndimage
from walk import SRC, ROOT, cut, px, no_shadow
OUT = os.path.join(ROOT, 'assets', 'characters', 'pose')

def top_width(im, mask_fn):
    a = np.array(im).astype(int); al = a[..., 3] > 0
    m = mask_fn(a[..., 0], a[..., 1], a[..., 2]) & al
    lab, n = ndimage.label(ndimage.binary_closing(m, iterations=2))
    if not n: return None
    ys, xs = np.where(lab > 0); top = lab[ys.min(), xs[ys == ys.min()][0]]
    # 가장 위에 있는 덩어리(모자·머리) 중 가장 큰 것
    sizes = ndimage.sum(m, lab, range(1, n + 1)); k = int(np.argmax(sizes)) + 1
    cand = [k, top]; best = max(cand, key=lambda c: sizes[c - 1])
    yy, xx = np.where(lab == best); return xx.max() - xx.min() + 1
HAT = lambda r, g, b: (r > 170) & (g > 105) & (g < 215) & (b < 140) & (r - b > 70)
PD_HAIR = lambda r, g, b: (r < 75) & (g < 75) & (b < 75)
WR_HAIR = lambda r, g, b: (r > 80) & (r < 170) & (g > 55) & (g < 130) & (b > 45) & (b < 120) & (r - b > 15)

# id: (시트, 앞모습 위치, 머리 기준, {포즈: 위치})
JOBS = {
    'maru': ('01_kim_sook.png', None, HAT, {'shout': (77, 700, 333, 991), 'run': (389, 707, 682, 983), 'cheer': (818, 686, 1055, 961), 'work': (1149, 707, 1450, 989)}),
    'bomi': ('02_hong_jin_kyung.png', None, HAT, {'run': (751, 515, 885, 711), 'shout': (937, 516, 1077, 711), 'cheer': (1150, 519, 1301, 711), 'wink': (1331, 512, 1463, 711)}),
    'dochi': ('03_jo_se_ho.png', None, HAT, {'cheer': (156, 732, 348, 990), 'shout': (458, 741, 669, 987), 'idea': (793, 741, 988, 987), 'sleep': (1114, 790, 1407, 971)}),
    'haram': ('04_woo_young.png', None, HAT, {'cheer': (151, 683, 379, 947), 'run': (524, 704, 744, 997), 'map': (826, 699, 1068, 997), 'work': (1175, 686, 1439, 992)}),
    'yoon': ('05_joo_woo_jae.png', None, HAT, {'cheer': (58, 674, 285, 1005), 'run': (394, 700, 591, 993), 'shout': (656, 704, 896, 1003), 'work': (950, 703, 1203, 993), 'camera': (1262, 715, 1479, 1004)}),
    'me': ('06_pd.png', (401, 15, 614, 482), PD_HAIR, {'shout': (31, 750, 231, 1007), 'point': (252, 754, 443, 1007), 'clap': (459, 747, 639, 1008), 'work': (654, 771, 879, 983), 'tablet': (901, 751, 1054, 996), 'radio': (1091, 750, 1235, 996), 'camera': (1279, 754, 1513, 1000)}),
    'cp': ('07_writer.png', (386, 17, 644, 492), WR_HAIR, {'work': (24, 767, 361, 1004), 'write': (372, 769, 608, 1006), 'tablet': (624, 769, 862, 1007), 'radio': (877, 768, 1095, 1011), 'sleep': (1108, 807, 1505, 1004)}),
}
def main_only(im):
    # 줄일 때 생긴 떨어진 부스러기(먼지·효과선 조각) 제거: 큰 덩어리만 남김
    a = np.array(im); lab, n = ndimage.label(a[..., 3] > 0, structure=np.ones((3, 3)))
    if n > 1:
        sz = ndimage.sum(np.ones(lab.shape), lab, range(1, n + 1)); keep = [i + 1 for i, v in enumerate(sz) if v >= 0.15 * sz.max()]
        a[~np.isin(lab, keep)] = 0
    o = Image.fromarray(a, 'RGBA'); return o.crop(o.getbbox())
P = {'maru': 6.1, 'bomi': 3.7, 'dochi': 4.97, 'haram': 6.4, 'yoon': 6.2, 'me': 4.95, 'cp': 5.0}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for id, (sheet, front, head, poses) in JOBS.items():
        for name, bb in poses.items():
            raw = cut(sheet, bb); p = P[id]
            w = top_width(raw, head) if head is HAT else None  # 확인용: 모자 너비로 잰 값
            o = main_only(no_shadow(px(raw, p))); o.save(os.path.join(OUT, f'{id}_{name}.png')); print(id, name, raw.size, '->', o.size, 'hat-p', w and round(w / 30, 2))
