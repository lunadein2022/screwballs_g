# 투명 배경 시트(PD·작가)에서 그림을 잘라 멤버와 같은 크기의 픽셀 그림으로
import numpy as np
from PIL import Image
from scipy import ndimage
from grid import downsample
from norm import best_offset
def comp(path, pt, alpha_min=40):
    a=np.array(Image.open(path).convert('RGBA'))
    m=a[...,3]>=alpha_min
    lab,_=ndimage.label(m); k=lab[pt[1],pt[0]]; assert k, (path,pt)
    mm=lab==k
    ys,xs=np.where(mm); out=a.copy(); out[...,3]=np.where(mm,255,0)
    return Image.fromarray(out[ys.min():ys.max()+1, xs.min():xs.max()+1],'RGBA')
def boxcrop(raw):
    al=np.array(raw)[...,3]>0; cc=al.sum(0); rr=al.sum(1)
    xs=np.where(cc>0.5*cc.max())[0]; ys=np.where(rr>0.5*rr.max())[0]
    return raw.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
def px(raw, p):
    ox,oy=best_offset(np.array(raw),p); return downsample(raw,p,ox,oy)
S={'pd':('../up1/staff5.png',(780,190),[('happy',(730,370)),('puzzled',(900,370)),('shock',(1075,370)),('sad',(1245,370)),('cool',(1420,370))]),
   'writer':('../up1/staff6.png',(750,190),[('happy',(745,400)),('shock',(910,400)),('sad',(1075,400)),('think',(1240,400)),('sparkle',(1405,400))])}
for n,(f,body,faces) in S.items():
    raw=comp(f,body); raw.save(f'raw_{n}.png')
    o=px(raw, raw.height/50); o.save(f'final_{n}.png'); print(n,'body',raw.size,'->',o.size)
    for mood,pt in faces:
        r=boxcrop(comp(f,pt)); o=px(r, r.width/40); o.save(f'face_{n}_{mood}.png'); print(' ',mood,r.size,'->',o.size)
