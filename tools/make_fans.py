# 팬 8명: staff_11의 팬 두 명을 바탕으로 코트·비니 색과 머리색을 바꾸고, 멤버와 얼굴 크기를 맞추려 0.8배로 줄임
from PIL import Image
import colorsys
im=Image.open('staff_11.png').convert('RGBA'); H=im.height
segs=[(213, 278), (299, 358)]
def unshadow(im):
    px=im.load(); w,h=im.size
    for y in range(h-5,h):
        for x in range(w):
            r,g,b,a=px[x,y]
            if a and abs(r-160)<22 and abs(g-158)<22 and abs(b-160)<22 and max(r,g,b)-min(r,g,b)<14: px[x,y]=(0,0,0,0)
    return im.crop(im.getbbox())
def shrink(im, phase):
    w,h=im.size
    xs=[x for x in range(w) if (x+phase)%5!=0]; ys=[y for y in range(h) if (y+phase)%5!=0]
    out=Image.new('RGBA',(len(xs),len(ys))); sp=im.load(); dp=out.load()
    for j,y in enumerate(ys):
        for i,x in enumerate(xs): dp[i,j]=sp[x,y]
    return out
def best_shrink(f): return max((shrink(f,ph) for ph in range(5)), key=lambda o: sum(1 for p in o.get_flattened_data() if p[3] and sum(p[:3])<120))
parts=[]
for s,e in segs:
    c=im.crop((s,0,e,H)); parts.append(unshadow(c.crop(c.getbbox())))
hues=[0,48,160,215,320,25,110,270]; hair=[None,None,'brown',None,None,'brown',None,'brown']
for n in range(8):
    f=parts[n%2].copy(); px=f.load(); w,h=f.size
    for y in range(h):
        for x in range(w):
            r,g,b,al=px[x,y]
            if not al: continue
            face = h*0.27<y<h*0.49 and w*0.06<x<w*0.94
            hh,s,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
            if not face and s>0.35 and (hh<0.06 or hh>0.93) and v>0.25:
                k=0.85 if hues[n] in (48,160) else 1
                rr,gg,bb=colorsys.hsv_to_rgb(hues[n]/360,s*k,min(1,v*(2-k))); px[x,y]=(int(rr*255),int(gg*255),int(bb*255),al)
            elif hair[n] and 0.08<v<0.3 and s<0.45 and y<h*0.55 and not (abs(r-g)<3 and r<20):
                rr,gg,bb=colorsys.hsv_to_rgb(0.07,0.55,min(1,v*2.0)); px[x,y]=(int(rr*255),int(gg*255),int(bb*255),al)
    best_shrink(f).save(f'v4s_fan{n}.png')
ims=[Image.open(f'v4s_fan{n}.png') for n in range(8)]
Wt=sum(i.width+4 for i in ims); Ht=max(i.height for i in ims)
s=Image.new('RGBA',(Wt,Ht+2),(240,240,240,255)); x=0
for i in ims: s.paste(i,(x,Ht-i.height),i); x+=i.width+4
s.resize((s.width*3,s.height*3),Image.NEAREST).save('v4s_fans.png')
