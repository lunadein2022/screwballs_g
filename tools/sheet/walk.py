# 걷기 프레임 만들기: 사용자 시트에서 옆모습·걷기 그림을 잘라 멤버 그림과 같은 픽셀 크기로 줄임
# 실행: tools/sheet 폴더에서 python3 walk.py  →  assets/characters/walk/<id>_<frame>.png
# - 홍진경·조세호·PD·작가님: 시트에 그려진 걷기 4프레임 (한 묶음은 같은 격자 크기로 줄여 키가 흔들리지 않게)
# - 김숙·장우영·주우재: 시트에 걷기 프레임이 없어, 옆모습 1장 + 다리 부분을 1픽셀 벌린 보폭 1장
import os, numpy as np
from PIL import Image
from scipy import ndimage
from extract import extract
from grid import downsample
from norm import best_offset
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = os.path.join(ROOT, 'docs', 'art_source')
OUT = os.path.join(ROOT, 'assets', 'characters', 'walk')
HAT = {'kim': 154, 'jo': 136, 'joo': 169}

def px(im, p):
    ox, oy = best_offset(np.array(im), p); return downsample(im, p, ox, oy)
def point(a, bb, alpha=False):
    x0, y0, x1, y1 = bb; cx = (x0 + x1) // 2
    for y in range((y0 + y1) // 2, y1):
        c = a[y, cx]
        if (alpha and c[3] >= 40) or (not alpha and not (c[:3].min() >= 228 and int(c[:3].max()) - c[:3].min() <= 10)): return (cx, y)
def alpha_comp(path, pt):
    a = np.array(Image.open(path).convert('RGBA')); lab, _ = ndimage.label(a[..., 3] >= 40)
    m = lab == lab[pt[1], pt[0]]; ys, xs = np.where(m); out = a.copy(); out[..., 3] = np.where(m, 255, 0)
    return Image.fromarray(out[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')
def cut(sheet, bb):
    path = os.path.join(SRC, sheet); a = np.array(Image.open(path).convert('RGBA'))
    if a[..., 3].min() == 0: return alpha_comp(path, point(a, bb, True))   # 투명 배경 시트
    return extract(path, point(a, bb))                                      # 바둑판 배경 시트
def no_shadow(im):
    b = np.array(im).astype(int); H = b.shape[0]
    for y in range(H - 8, H):
        for x in range(b.shape[1]):
            r, g, bl, al = b[y, x]
            if al and max(r, g, bl) - min(r, g, bl) <= 40 and 90 <= min(r, g, bl) <= 215: b[y, x, 3] = 0
    o = Image.fromarray(b.astype(np.uint8), 'RGBA'); return o.crop(o.getbbox())
def stride(im, rows):
    a = np.array(im); H, W, _ = a.shape; legs = a[H - rows:].copy()
    cols = np.where(legs[..., 3].max(0) > 0)[0]; mid = (cols.min() + cols.max() + 1) // 2
    out = a.copy(); out[H - rows:] = 0; out = np.pad(out, ((0, 0), (1, 1), (0, 0)))
    out[H - rows:, 0:mid] = np.where(legs[:, :mid, 3:] > 0, legs[:, :mid], out[H - rows:, 0:mid])
    out[H - rows:, mid + 2:W + 2] = np.where(legs[:, mid:, 3:] > 0, legs[:, mid:], out[H - rows:, mid + 2:W + 2])
    return Image.fromarray(out, 'RGBA')

FOUR = {  # id: (시트, 4프레임 위치, 목표 키)
    'bomi': ('02_hong_jin_kyung.png', [(40, 788, 143, 949), (158, 785, 256, 949), (271, 792, 369, 949), (389, 787, 489, 949)], 52),
    'dochi': ('03_jo_se_ho.png', [(67, 487, 192, 681), (228, 487, 352, 681), (389, 487, 513, 678), (549, 488, 672, 678)], 49),
    'me': ('06_pd.png', [(64, 500, 179, 701), (223, 500, 345, 702), (385, 501, 498, 702), (545, 504, 661, 701)], 50),
    'cp': ('07_writer.png', [(27, 512, 173, 731), (191, 511, 335, 731), (358, 512, 498, 731), (521, 511, 661, 730)], 50),
}
SIDE = {  # id: (시트, 오른쪽을 보는 옆모습 위치, 격자 크기, 다리 줄 수)
    'maru': ('01_kim_sook.png', (824, 94, 969, 360), HAT['kim'] / 30, 7),
    'haram': ('04_woo_young.png', (784, 61, 1007, 398), 7.36, 7),   # 앞모습(키 46)과 같은 키가 되도록
    'yoon': ('05_joo_woo_jae.png', (961, 117, 1137, 401), HAT['joo'] / 30, 8),
}
RUN = {  # 달리기 4프레임 (걷기와 같은 줄에 같은 크기로 그려져 있어 걷기 묶음과 같은 격자 크기를 씀)
    'bomi': ('02_hong_jin_kyung.png', [(534, 787, 640, 949), (658, 788, 761, 949), (775, 788, 879, 949), (887, 788, 993, 949)]),
    'dochi': ('03_jo_se_ho.png', [(816, 488, 947, 670), (984, 487, 1123, 669), (1168, 489, 1297, 669), (1328, 490, 1477, 673)]),
}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for id, (sheet, bbs, h) in FOUR.items():
        raws = [cut(sheet, bb) for bb in bbs]; p = max(r.height for r in raws) / h
        for k, r in enumerate(raws): o = no_shadow(px(r, p)); o.save(os.path.join(OUT, f'{id}_walk{k}.png')); print(id, k, o.size)
        if id in RUN:
            for k, bb in enumerate(RUN[id][1]): o = no_shadow(px(cut(RUN[id][0], bb), p)); o.save(os.path.join(OUT, f'{id}_run{k}.png')); print(id, 'run', k, o.size)
    for id, (sheet, bb, p, rows) in SIDE.items():
        s = no_shadow(px(cut(sheet, bb), p)); s.save(os.path.join(OUT, f'{id}_side.png')); stride(s, rows).save(os.path.join(OUT, f'{id}_step.png')); print(id, s.size)
