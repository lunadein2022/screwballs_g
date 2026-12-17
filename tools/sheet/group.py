import numpy as np
from PIL import Image
from scipy import ndimage
from grid import downsample
from norm import best_offset
a=np.array(Image.open('../up1/group.png').convert('RGB')).astype(int)
bgc=np.array([253,247,240])
d=np.abs(a-bgc).sum(2)
bg=d<=24
lab,_=ndimage.label(bg)
outer=np.isin(lab,np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))
fg=~outer
# 발밑 그림자(옅은 회갈색) 제거: 바깥 배경과 이어진 옅은 무채색
mn=a.min(2); mx=a.max(2)
sh=(mn>=120)&((mx-mn)<=24)&(d>24)
lab2,_=ndimage.label(sh)
touch=np.unique(lab2[ndimage.binary_dilation(outer)&sh]); touch=touch[touch>0]
fg&=~np.isin(lab2,touch)
# 작은 부스러기 제거
lab3,n=ndimage.label(fg); sizes=ndimage.sum(fg,lab3,range(1,n+1))
keep=np.isin(lab3,[i+1 for i,s in enumerate(sizes) if s>=40])
ys,xs=np.where(keep); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
rgba=np.dstack([a.astype(np.uint8),(keep*255).astype(np.uint8)])[y0:y1,x0:x1]
im=Image.fromarray(rgba,'RGBA'); im.save('raw_group.png'); print('raw',im.size)
g=rgba[...,:3].astype(float)
gx=np.abs(np.diff(g,axis=1)).sum(2).sum(0); gy=np.abs(np.diff(g,axis=0)).sum(2).sum(1)
res=[]
for p in np.arange(3.0,14.0,0.02):
    s=np.abs((gx*np.exp(2j*np.pi*np.arange(len(gx))/p)).sum())/gx.sum()+np.abs((gy*np.exp(2j*np.pi*np.arange(len(gy))/p)).sum())/gy.sum()
    res.append((s,p))
res.sort(reverse=True); print([(round(p,2),round(s,3)) for s,p in res[:5]])
