# AI가 크게 그린 '가짜 픽셀아트'를 원래 픽셀 격자로 되돌림: 격자 크기·시작점을 찾아 칸마다 대표색 하나로
import sys, numpy as np
from PIL import Image
def find_grid(a, alpha):
    best=None
    g=a.astype(float)
    for p in np.arange(4.0, 10.01, 0.1):
        for ox in np.arange(0, p, p/4):
            for oy in np.arange(0, p, p/4):
                xs=np.arange(ox+p/2, a.shape[1], p).astype(int); ys=np.arange(oy+p/2, a.shape[0], p).astype(int)
                if len(xs)<4 or len(ys)<4: continue
                samp=g[np.ix_(ys,xs)]
                # 다시 키워서 원본과 비교
                xi=np.clip(((np.arange(a.shape[1])-ox)//p).astype(int),0,len(xs)-1)
                yi=np.clip(((np.arange(a.shape[0])-oy)//p).astype(int),0,len(ys)-1)
                rec=samp[np.ix_(yi,xi)]
                err=np.abs(rec-g).sum(2)[alpha>0].mean()
                if best is None or err<best[0]: best=(err,p,ox,oy)
    return best
def downsample(im, p, ox, oy):
    a=np.array(im); H,W,_=a.shape
    nx=int(np.ceil((W-ox)/p)); ny=int(np.ceil((H-oy)/p))
    out=np.zeros((ny,nx,4),np.uint8)
    for j in range(ny):
        for i in range(nx):
            x0=int(round(ox+i*p)); x1=int(round(ox+(i+1)*p)); y0=int(round(oy+j*p)); y1=int(round(oy+(j+1)*p))
            cell=a[max(0,y0):min(H,y1), max(0,x0):min(W,x1)].reshape(-1,4)
            if len(cell)==0: continue
            op=cell[cell[:,3]>0]
            if len(op) < len(cell)*0.5: continue
            # 칸 안 가운데 값(중앙값)을 대표색으로
            out[j,i,:3]=np.median(op[:,:3],0); out[j,i,3]=255
    o=Image.fromarray(out,'RGBA'); return o.crop(o.getbbox())
if __name__=='__main__':
    for name in sys.argv[1:]:
        im=Image.open(f'raw_{name}.png').convert('RGBA'); a=np.array(im)
        err,p,ox,oy=find_grid(a[:,:,:3], a[:,:,3])
        o=downsample(im,p,ox,oy); o.save(f'px_{name}.png'); print(name,'pixel',round(p,2),'err',round(err,1),'->',o.size)
