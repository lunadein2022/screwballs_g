from PIL import Image, ImageDraw
K = (24, 20, 28, 255)  # outline
SKIN = (246, 212, 182, 255); SKIN_D = (226, 180, 150, 255)
def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)
def shade(c, f): return tuple(max(0, min(255, int(v * f))) for v in c[:3]) + (255,)

def make(spec):
    W = 40; legs = spec['legs']; H = 44 + legs
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    hair, top, bottom = hexc(spec['hair']), hexc(spec['top']), hexc(spec['bottom'])
    wide = spec.get('wide', 0)
    # 머리 영역 (x 7..32, y 2..25)
    hx0, hx1, hy0, hy1 = 7, 32, 3, 25
    by0 = hy1 + 1
    # 몸통
    bw0, bw1 = 12 - wide, 27 + wide
    body_h = 8 + spec.get('torso', 0)
    d.rectangle([bw0, by0, bw1, by0 + body_h], fill=top, outline=K)
    d.rectangle([bw0 + 1, by0 + body_h - 1, bw1 - 1, by0 + body_h - 1], fill=shade(top, 0.8))
    # 팔
    d.rectangle([bw0 - 3, by0 + 1, bw0, by0 + body_h - 1], fill=top, outline=K)
    d.rectangle([bw1, by0 + 1, bw1 + 3, by0 + body_h - 1], fill=top, outline=K)
    d.rectangle([bw0 - 2, by0 + body_h - 1, bw0 - 1, by0 + body_h], fill=SKIN, outline=K)
    d.rectangle([bw1 + 1, by0 + body_h - 1, bw1 + 2, by0 + body_h], fill=SKIN, outline=K)
    # 다리
    ly0 = by0 + body_h + 1; ly1 = ly0 + 5 + legs
    d.rectangle([14 - wide // 2, ly0 - 1, 19, ly1], fill=bottom, outline=K)
    d.rectangle([20, ly0 - 1, 25 + wide // 2, ly1], fill=bottom, outline=K)
    d.rectangle([13 - wide // 2, ly1, 19, ly1 + 2], fill=K)
    d.rectangle([20, ly1, 26 + wide // 2, ly1 + 2], fill=K)
    # 얼굴
    d.rounded_rectangle([hx0, hy0 + 3, hx1, hy1], radius=6, fill=SKIN, outline=K)
    # 머리카락 (스타일별)
    st = spec['style']
    hd = shade(hair, 0.78)
    if st in ('bob', 'pixie', 'short', 'swept', 'spiky', 'ponytail', 'long'):
        d.rounded_rectangle([hx0 - 1, hy0, hx1 + 1, hy0 + 10], radius=7, fill=hair, outline=K)
        # 앞머리
        for x in range(hx0 + 2, hx1 - 1, 4): d.polygon([(x, hy0 + 9), (x + 4, hy0 + 9), (x + 2, hy0 + 12)], fill=hair)
    if st == 'bob':
        d.rectangle([hx0 - 2, hy0 + 6, hx0 + 2, hy1 - 2], fill=hair, outline=K)
        d.rectangle([hx1 - 2, hy0 + 6, hx1 + 2, hy1 - 2], fill=hair, outline=K)
    if st == 'long':
        d.rectangle([hx0 - 2, hy0 + 6, hx0 + 2, hy1 + 8], fill=hair, outline=K)
        d.rectangle([hx1 - 2, hy0 + 6, hx1 + 2, hy1 + 8], fill=hair, outline=K)
    if st == 'ponytail':
        d.rectangle([hx1, hy0 + 6, hx1 + 4, hy0 + 18], fill=hair, outline=K)
    if st == 'spiky':
        for x in range(hx0, hx1, 5): d.polygon([(x, hy0 + 2), (x + 5, hy0 + 2), (x + 2, hy0 - 3)], fill=hair, outline=K)
    if st == 'swept':
        d.polygon([(hx0, hy0 + 4), (hx1 + 2, hy0 - 1), (hx1 + 1, hy0 + 8)], fill=hair, outline=K)
    if st == 'beanie':
        d.rounded_rectangle([hx0 - 1, hy0 - 1, hx1 + 1, hy0 + 9], radius=6, fill=hexc(spec.get('hat', '#222222')), outline=K)
        d.rectangle([hx0 - 1, hy0 + 7, hx1 + 1, hy0 + 9], fill=shade(hexc(spec.get('hat', '#222222')), 1.4), outline=K)
    # 얼굴 아래 그림자, 눈, 볼
    ey = hy0 + 14
    d.rectangle([13, ey, 14, ey + 2], fill=K); d.rectangle([25, ey, 26, ey + 2], fill=K)
    d.point([(13, ey), (25, ey)], fill=(255, 255, 255, 255))
    d.rectangle([11, ey + 4, 12, ey + 4], fill=(240, 150, 150, 255)); d.rectangle([27, ey + 4, 28, ey + 4], fill=(240, 150, 150, 255))
    d.rectangle([19, ey + 5, 20, ey + 5], fill=(150, 70, 70, 255))
    if spec.get('glasses'):
        for x0 in (11, 23):
            d.rectangle([x0, ey - 1, x0 + 5, ey + 3], outline=K)
        d.line([(17, ey), (22, ey)], fill=K)
    if spec.get('headset'):
        d.rectangle([hx0 - 2, hy0 + 10, hx0, hy0 + 15], fill=K)
    if spec.get('scarf'):
        sc = hexc(spec['scarf']); d.rectangle([bw0, by0, bw1, by0 + 2], fill=sc, outline=K); d.rectangle([bw1 - 5, by0 + 2, bw1 - 2, by0 + 6], fill=sc, outline=K)
    return im

SPECS = {
 'maru':  dict(style='bob', hair='#3a2418', top='#e86a86', bottom='#33365c', legs=0),
 'bomi':  dict(style='pixie', hair='#9a4a2a', top='#ffa733', bottom='#3f5a96', legs=6, torso=2),
 'dochi': dict(style='short', hair='#1a1a1a', top='#4fa35f', bottom='#2a2a33', legs=0, wide=2, glasses=True),
 'yoon':  dict(style='swept', hair='#4a3066', top='#2f4f9a', bottom='#1f1f2a', legs=6, torso=2),
 'haram': dict(style='spiky', hair='#f2c94a', top='#f4f4f4', bottom='#6a9ad8', legs=4, torso=1),
 'me':    dict(style='ponytail', hair='#5a3a26', top='#7a5ad0', bottom='#2a2a33', legs=2, headset=True),
 'cp':    dict(style='short', hair='#9a9a9a', top='#77777c', bottom='#2a2a33', legs=2, glasses=True),
 'fanf':  dict(style='long', hair='#1e1a1a', top='#222228', bottom='#222228', legs=2, scarf='#d9364a', torso=2),
 'fanm':  dict(style='beanie', hair='#1e1a1a', hat='#2a2a2a', top='#222228', bottom='#222228', legs=2, scarf='#f2c94a', torso=2),
}
if __name__ == '__main__':
    import os; os.makedirs('tpl', exist_ok=True)
    sheet = Image.new('RGBA', (len(SPECS) * 46 * 3, 56 * 3 + 10), (240, 240, 240, 255))
    for i, (k, s) in enumerate(SPECS.items()):
        im = make(s); im.save(f'tpl/{k}.png')
        big = im.resize((im.width * 3, im.height * 3), Image.NEAREST); sheet.paste(big, (i * 138, sheet.height - big.height - 4), big)
    sheet.save('tpl_sheet.png')
