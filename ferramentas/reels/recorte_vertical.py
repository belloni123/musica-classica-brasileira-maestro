# recorte vertical 9:16 que acompanha o regente (track.json), suavizado
import sys,json,subprocess,numpy as np
src,trk,out=sys.argv[1:4]; PROP=float(sys.argv[4]) if len(sys.argv)>4 else 9/16; SW,SH,FPS=1920,1080,24000/1001  # PROP: largura/altura do recorte
r=json.load(open(trk)); t=np.array([x[0] for x in r]); x=np.array([x[1] if x[1] is not None else np.nan for x in r])
x=np.where(np.isnan(x),np.nanmedian(x),x)
x=np.array([np.median(x[max(0,i-3):i+4]) for i in range(len(x))])      # tira saltos
k=np.exp(-np.linspace(-2,2,13)**2); k/=k.sum(); x=np.convolve(np.pad(x,6,mode='edge'),k,'valid')  # suaviza ~1,5 s
cw=int(SH*PROP)//2*2
dec=subprocess.Popen(['ffmpeg','-loglevel','error','-i',src,'-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
enc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{cw}x{SH}','-r','24000/1001','-i','-','-i',src,
  '-map','[v]','-map','1:a','-filter_complex',('[0:v]scale=1080:1920:flags=lanczos[v]' if PROP<=9/16+1e-3 else '[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=30,eq=brightness=-0.12[bg];[b]scale=1080:-2:flags=lanczos[fg];[bg][fg]overlay=0:(H-h)/2[v]'),'-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-shortest',out],stdin=subprocess.PIPE)
n=0
while True:
    b=dec.stdout.read(SW*SH*3)
    if len(b)<SW*SH*3: break
    fr=np.frombuffer(b,np.uint8).reshape(SH,SW,3)
    cx=np.interp(n/FPS,t,x)*SW; x0=int(min(max(cx-cw/2,0),SW-cw))
    enc.stdin.write(np.ascontiguousarray(fr[:,x0:x0+cw]).tobytes()); n+=1
enc.stdin.close(); enc.wait(); print('ok',n)
