import subprocess,sys,json
from PIL import Image
A='/Users/mac/Desktop/Portfolio website/adlib/assets/doodles/'
# name: (shown width on desktop css px, stroke css px)
J={'hero-megaphone':(246,1.25),'p-agency':(103,1.0),'p-growth':(151,1.0),'p-performance':(162,1.0),'s-judges':(380,1.15),'s-reclaim':(557,1.35),'s-lean':(62,.6)}
opt=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
names=sys.argv[2:] or list(J)
X=json.load(open('fix.json'))
ps=[]
for n in names:
    m=Image.open(A+n+'.webp').convert('RGBA');w,h=m.size
    open(f'raw/{n}.raw','wb').write(m.tobytes());sw=J[n][1]*w/J[n][0]
    ps.append((n,w,h,subprocess.Popen(['node','light.js',f'raw/{n}.raw',str(w),str(h),f'out/{n}.raw',str(round(sw,2)),json.dumps({**X.get(n,{}),'k':w/J[n][0],**opt})])));print(n,round(sw,2))
for n,w,h,p in ps:
    assert p.wait()==0; Image.frombytes('RGBA',(w,h),open(f'out/{n}.raw','rb').read()).save(f'out/{n}.png')
