# segue o regente pela cor de pele na faixa de cima da imagem (fundo escuro); saída [[t,x_norm,peso]]
import sys,subprocess,json,numpy as np
src,out=sys.argv[1],sys.argv[2]; W,H=480,270
p=subprocess.Popen(['ffmpeg','-loglevel','error','-i',src,'-vf',f'fps=4,scale={W}:{H}','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
res=[];n=0
while True:
    b=p.stdout.read(W*H*3)
    if len(b)<W*H*3: break
    f=np.frombuffer(b,np.uint8).reshape(H,W,3).astype(int)[int(H*.04):int(H*.44)]
    r,g,bb=f[...,0],f[...,1],f[...,2]
    m=(r>80)&(r>g+8)&(g>bb)&(r-bb>25)
    import cv2
    mm=cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8))
    k,lab,st,cen=cv2.connectedComponentsWithStats(mm)
    if k>1:
        i=1+int(np.argmax(st[1:,cv2.CC_STAT_AREA]))
        res.append([n/4,float(cen[i][0])/W,int(st[i,cv2.CC_STAT_AREA])])
    else: res.append([n/4,None,0])
    n+=1
json.dump(res,open(out,'w'))
ok=[x for x in res if x[1] is not None]; print(len(ok),'/',len(res))
print(' '.join(f"{x[0]:.0f}:{x[1]:.2f}" for x in res[::40] if x[1] is not None))
