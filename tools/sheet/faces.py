# 표정 아이콘(보라색 카드)을 잘라 대화창 얼굴로: 너비 40픽셀 격자로 줄임
import numpy as np
from PIL import Image
from extract import extract
from grid import downsample
from norm import best_offset
F={ # 파일, {표정: (x,y)}
 'kim':('01_kim_sook.png',{'happy':(370,545),'shock':(640,545),'sad':(905,545),'love':(1170,545)}),
 'hong':('02_hong_jin_kyung.png',{'happy':(118,610),'shock':(282,610),'wink':(445,610),'sad':(605,610)}),
 'jo':('03_jo_se_ho.png',{'happy':(790,370),'shock':(975,370),'sad':(1160,370),'smug':(1355,370)}),
 'woo':('04_woo_young.png',{'normal':(260,555),'shock':(590,555),'happy':(920,555),'puzzled':(1250,555)}),
 'joo':('05_joo_woo_jae.png',{'normal':(625,560),'happy':(865,560),'puzzled':(1105,560),'smug':(1360,560)}),
}
for n,(f,em) in F.items():
    for mood,pt in em.items():
        raw=extract('../up1/'+f,pt,drop_shadow=False)
        al=np.array(raw)[...,3]>0
        cc=al.sum(0); rr=al.sum(1)
        xs=np.where(cc>0.5*cc.max())[0]; ys=np.where(rr>0.5*rr.max())[0]
        raw=raw.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
        p=raw.width/40; a=np.array(raw); ox,oy=best_offset(a,p)
        o=downsample(raw,p,ox,oy); o.save(f'face_{n}_{mood}.png'); print(n,mood,raw.size,'->',o.size)
