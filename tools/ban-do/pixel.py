# Vẽ lại tranh nền: cd tools/ban-do && node ve.cjs && python3 pixel.py (cần playwright, numpy, Pillow)
# Đổi ảnh vẽ tay (gấp 2 khung thiết kế) thành pixel hạt 1,5 px, giới hạn bảng màu; xuất cả hai kiểu.
import numpy as np, os
from PIL import Image
C=3
for n in ['ngang','doc']:
    im=Image.open(f'goc-{n}.png').convert('RGBA')
    a=np.asarray(im).astype(float); h,w=a.shape[0]//C*C,a.shape[1]//C*C; a=a[:h,:w].reshape(h//C,C,w//C,C,4).transpose(0,2,1,3,4).reshape(h//C,w//C,C*C,4)
    al=a[...,3].mean(-1)>150; rgb=a[...,:3]; lum=rgb@[.3,.59,.11]
    mean=rgb.mean(2); dark=np.take_along_axis(rgb,np.argsort(lum,-1)[...,:3,None],2).mean(2)
    k=np.clip((mean@[.3,.59,.11]-dark@[.3,.59,.11]-22)/60,0,1)[...,None]*.72
    p=mean*(1-k)+dark*k
    g=p@[.3,.59,.11]; p=np.clip(g[...,None]+(p-g[...,None])*1.1,0,255)
    b=np.array([[0,2],[3,1]])/4-.375; p=np.clip(p+np.tile(b,(p.shape[0]//2+1,p.shape[1]//2+1))[:p.shape[0],:p.shape[1],None]*7,0,255)
    pal=np.array(Image.fromarray(p.astype('uint8')).quantize(56,method=Image.Quantize.MEDIANCUT,kmeans=3).getpalette()[:168]).reshape(-1,3)
    # Màu nhấn ít điểm ảnh nên phải giữ tay: hồng, tím, đỏ, xanh ngọc, vàng
    acc=[[int(c[i:i+2],16) for i in (0,2,4)] for c in 'ff94b0 d8608a ffcfda b483ec a06ad6 ff8fbc 5fdcec ee4f3c d8402f 2f5f7a ffd45a e2552b f7b84a 4166c4 7a4fc0 2fa798 ffb84a a99de0 9d7fc4 33234f 8f78b8 ffffff 5fb6e8 ee6f5c a5e6cf 3fae8c ff8a2a fff0a0 6f7596 b9c0da b3a7c0 c4e0c8 b4d2c0 a4c8b8'.split()]
    pal=np.vstack([pal,acc]).astype(float); f=p.reshape(-1,3); idx=np.concatenate([((f[i:i+40000,None]-pal[None])**2).sum(-1).argmin(1) for i in range(0,len(f),40000)]); q=pal[idx].reshape(p.shape)
    o=np.dstack([np.asarray(q),al*255]).astype('uint8'); Image.fromarray(o).resize((o.shape[1]*4,o.shape[0]*4),0).save('../../src/map/'+{'ngang':'wide','doc':'tall'}[n]+'.webp',lossless=True,method=6)
    v=Image.new('RGB',(o.shape[1]*3,o.shape[0]*3),'#fff0c2'); i=Image.fromarray(o).resize(v.size,0); v.paste(i,(0,0),i); v.save(f'xem-{n}.png'); print(n,o.shape)
