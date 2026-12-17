# 단체 사진(lineup_11)에서 자른 캐릭터의 키·체형만 조절. 머리(얼굴) 부분은 건드리지 않음.
from PIL import Image
def rows(im): return [[im.getpixel((x,y)) for x in range(im.width)] for y in range(im.height)]
def build(R):
    h=len(R); w=len(R[0]); im=Image.new('RGBA',(w,h))
    for y,r in enumerate(R):
        for x,p in enumerate(r): im.putpixel((x,y),p)
    return im
def stretch(R, a, b, n):
    """구간 [a,b)에서 n>0이면 줄 n개를 고르게 복제, n<0이면 고르게 삭제"""
    band=list(range(a,b)); k=abs(n)
    pick=set(band[int((i+0.5)*len(band)/k)] for i in range(k)) if k else set()
    out=[]
    for y,r in enumerate(R):
        if n<0 and y in pick: continue
        out.append(r)
        if n>0 and y in pick: out.append(list(r))
    return out
def widen(R, y0, n, nh=0):
    """y0 아래(몸)는 n픽셀, 위(머리)는 nh픽셀만큼 가운데 열을 복제해 넓힘"""
    w=len(R[0]); cx=w//2; out=[]
    for y,r in enumerate(R):
        k = n if y>=y0 else nh
        row=r[:cx]+[r[cx]]*k+r[cx:]
        pad=n-k; out.append([(0,0,0,0)]*(pad//2)+row+[(0,0,0,0)]*(pad-pad//2))
    return out
def unshadow(im):
    px=im.load(); w,h=im.size
    for y in range(h-5,h):
        for x in range(w):
            r,g,b,a=px[x,y]
            if a and abs(r-160)<22 and abs(g-158)<22 and abs(b-160)<22 and max(r,g,b)-min(r,g,b)<14: px[x,y]=(0,0,0,0)
    return im.crop(im.getbbox())
# (출처 조각, id, [(구간a, 구간b, 줄 수)...], 넓힐 픽셀)
SPEC=[(0,'maru',[(96,110,-8),(56,76,-5)],0),     # 김숙: 키 작음
      (1,'bomi',[(100,118,+13),(60,88,+7)],0),   # 홍진경: 키 아주 큼, 마름
      (3,'dochi',[(88,100,-3)],7),               # 조세호: 키 작음, 통통
      (2,'yoon',[(104,118,+16),(56,84,+8)],0),   # 주우재: 키 아주 큼, 마름
      (4,'haram',[(96,110,+7),(56,78,+3)],0)]    # 장우영: 키 큰 편
for src,cid,ops,wd in SPEC:
    im=unshadow(Image.open(f'L_{src}.png').convert('RGBA'))
    R=rows(im)
    for a,b,n in sorted(ops, key=lambda o:-o[0]): R=stretch(R,a,b,n)   # 아래 구간부터 처리해 위쪽 좌표 유지
    if wd: R=widen(R,44,wd,3)
    out=build(R); out.save(f'v4_{cid}.png'); print(cid,out.size)
