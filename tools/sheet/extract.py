# 사용자 캐릭터 시트에서 특정 그림 하나를 잘라 배경(바둑판 무늬)을 지움
import sys
from PIL import Image
from collections import deque
import numpy as np
def is_bg(c):
    r,g,b=c[:3]; return min(r,g,b)>=228 and max(r,g,b)-min(r,g,b)<=10
def is_shadow(c):
    r,g,b=c[:3]; return 110<=min(r,g,b) and max(r,g,b)-min(r,g,b)<=14 and max(r,g,b)<228
def extract(path, pt, pad=6, drop_shadow=True):
    im=Image.open(path).convert('RGB'); a=np.array(im); H,W,_=a.shape
    mn=a.min(2); mx=a.max(2)
    bg=(mn>=228)&((mx.astype(int)-mn)<=10)
    # 바깥 배경: 가장자리에서 시작해 배경색으로 이어진 영역
    from scipy import ndimage
    lab,n=ndimage.label(bg)
    outer=np.isin(lab, np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
    fg=~outer
    if drop_shadow:
        sh=(mn>=110)&((mx.astype(int)-mn)<=14)&(mx<228)
        # 바깥 배경과 맞닿은 그림자만 제거
        grow=ndimage.binary_dilation(outer, iterations=1)
        lab2,_=ndimage.label(sh)
        touch=np.unique(lab2[grow & sh]); touch=touch[touch>0]
        fg &= ~np.isin(lab2,touch)
    lab3,_=ndimage.label(fg)
    k=lab3[pt[1],pt[0]]
    assert k>0, 'point not on figure'
    m=lab3==k
    m=ndimage.binary_fill_holes(m) & fg | (lab3==k)
    ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    rgba=np.dstack([a, (m*255).astype(np.uint8)])[y0:y1,x0:x1]
    return Image.fromarray(rgba,'RGBA')
if __name__=='__main__':
    path,x,y,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
    im=extract(path,(x,y)); im.save(out); print(out, im.size)
