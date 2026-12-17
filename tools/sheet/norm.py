import numpy as np
from PIL import Image
from grid import downsample
P={'kim':5.78,'hong':4.94,'jo':4.46,'woo':6.82,'joo':6.08}
HAT={'kim':154,'hong':157,'jo':136,'woo':236,'joo':169}
TARGET=30
def best_offset(a,p):
    g=a[...,:3].astype(float); al=a[...,3]; best=None
    for ox in np.arange(0,p,p/8):
        for oy in np.arange(0,p,p/8):
            xs=np.arange(ox+p/2,a.shape[1],p).astype(int); ys=np.arange(oy+p/2,a.shape[0],p).astype(int)
            xi=np.clip(((np.arange(a.shape[1])-ox)//p).astype(int),0,len(xs)-1); yi=np.clip(((np.arange(a.shape[0])-oy)//p).astype(int),0,len(ys)-1)
            rec=g[np.ix_(ys,xs)][np.ix_(yi,xi)]; err=np.abs(rec-g).sum(2)[al>0].mean()
            if best is None or err<best[0]: best=(err,ox,oy)
    return best[1],best[2]
if __name__=="__main__":
 for n in P:
     im=Image.open(f"raw_{n}.png").convert('RGBA'); a=np.array(im)
     # A: 공통 칸 크기로 바로 줄이기
     pA=HAT[n]/TARGET; ox,oy=best_offset(a,pA); downsample(im,pA,ox,oy).save(f'A_{n}.png')
     # B: 원래 격자로 맞춘 뒤 가장 가까운 픽셀로 크기 조정
     ox,oy=best_offset(a,P[n]); nat=downsample(im,P[n],ox,oy)
     k=TARGET/(HAT[n]/P[n]); nat.resize((round(nat.width*k),round(nat.height*k)),Image.NEAREST).save(f'B_{n}.png')
     print(n, Image.open(f'A_{n}.png').size, Image.open(f'B_{n}.png').size)
def sheet(prefix,out):
    ims=[Image.open(f'{prefix}_{n}.png') for n in P]
    W=sum(i.width+4 for i in ims); H=max(i.height for i in ims)
    s=Image.new('RGBA',(W,H),(235,235,235,255)); x=0
    for i in ims: s.paste(i,(x,H-i.height),i); x+=i.width+4
    s.resize((W*5,H*5),Image.NEAREST).save(out)
if __name__=='__main__': sheet('A','sheetA.png'); sheet('B','sheetB.png')
