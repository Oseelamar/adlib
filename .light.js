// node light.js in.raw W H out.raw strokePx  : re-inks a doodle with fine even lines and smooth pale shading
const fs=require('fs');const [,,inp,w,h,out,sw,opt]=process.argv;const W=+w,H=+h,N=W*H,o=Object.assign({thr:.74,prune:22,shade:.42,ink:[43,42,64],tone:[176,174,222],sig:170,blob:0,cell:1.75,dens:.95,grain:[74,72,112]},JSON.parse(opt||'{}'));
const A=fs.readFileSync(inp);const D=new Float32Array(N),al=new Uint8Array(N);
for(let i=0;i<N;i++){const a=A[i*4+3]/255,l=(A[i*4]*.3+A[i*4+1]*.59+A[i*4+2]*.11)/255;al[i]=A[i*4+3];D[i]=a*(1-l)/.933}
function blur(s,sg){const r=Math.ceil(sg*2.6),k=[];let t=0;for(let i=-r;i<=r;i++){const v=Math.exp(-i*i/(2*sg*sg));k.push(v);t+=v}
 const a=new Float32Array(N),b=new Float32Array(N);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let i=-r;i<=r;i++){const X=x+i<0?0:x+i>=W?W-1:x+i;v+=s[y*W+X]*k[i+r]}a[y*W+x]=v/t}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let i=-r;i<=r;i++){const Y=y+i<0?0:y+i>=H?H-1:y+i;v+=a[Y*W+x]*k[i+r]}b[y*W+x]=v/t}return b}
const B=blur(D,1.2),B2=blur(D,2.2);let M=new Uint8Array(N);
{const NA=16,Ln=o.len||8,of=o.off||10,P=[];for(let k=0;k<NA;k++){const t=Math.PI*k/NA,c=Math.cos(t),q=Math.sin(t),m=[],l=[],r=[];for(let u=-Ln;u<=Ln;u+=2){m.push(Math.round(u*q)*W+Math.round(u*c));l.push(Math.round(u*q+of*c)*W+Math.round(u*c-of*q));r.push(Math.round(u*q-of*c)*W+Math.round(u*c+of*q))}P.push([m,l,r])}
 const pad=Ln+of+2;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(B[i]<.5)continue;if(x<pad||y<pad||x>=W-pad||y>=H-pad){M[i]=B[i]>o.thr?1:0;continue}
  for(const [m,l,r] of P){let v=0;for(const d of m)v+=B[i+d];if(v/m.length<o.thr)continue;let e=0,f=0;for(let k=0;k<l.length;k++){e+=B[i+l[k]];f+=B[i+r[k]]}if(Math.min(e,f)/l.length<(o.side||.42)){M[i]=1;break}}}}
// eyes and other small round marks, and solid blacks
const dots=new Uint8Array(N),solid=new Uint8Array(N);
{const T=new Uint8Array(N),seen=new Uint8Array(N);for(let i=0;i<N;i++)T[i]=B2[i]>.5?1:0;for(let i=0;i<N;i++){if(!T[i]||seen[i])continue;const px=[i];seen[i]=1;let x0=W,x1=0,y0=H,y1=0,mx=0;for(let q=0;q<px.length;q++){const p=px[q],x=p%W,y=p/W|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);mx=Math.max(mx,B2[p]);for(const d of [-1,1,-W,W]){const j=p+d;if(j>=0&&j<N&&T[j]&&!seen[j]){seen[j]=1;px.push(j)}}}
  const w=x1-x0+1,h=y1-y0+1;if(mx>.85&&w>7&&h>7&&w<90&&h<90&&w/h<1.9&&h/w<1.9&&px.length/(w*h)>.6&&px.length>70)for(const p of px)dots[p]=1}
 if(o.blob){const c=new Uint8Array(N);for(let i=0;i<N;i++)c[i]=B2[i]>.9?1:0;const inv=dist2(c);const core=new Uint8Array(N);for(let i=0;i<N;i++)core[i]=inv[i]>o.blob?0:1;const dd=dist2(core);for(let i=0;i<N;i++)if(c[i]&&dd[i]<o.blob)solid[i]=1}}
function dist2(m){const d=new Float32Array(N);for(let i=0;i<N;i++)d[i]=m[i]?1e4:0;const s=Math.SQRT2;for(let y=1;y<H;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(d[i])d[i]=Math.min(d[i],d[i-1]+1,d[i-W]+1,d[i-W-1]+s,d[i-W+1]+s)}for(let y=H-2;y>=0;y--)for(let x=W-2;x>0;x--){const i=y*W+x;if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+W]+1,d[i+W+1]+s,d[i+W-1]+s)}return d}
for(let i=0;i<N;i++)if(dots[i])M[i]=0;
const n8=[-W-1,-W,-W+1,-1,1,W-1,W,W+1];
function comps(m,min){const L=new Int32Array(N),st=[];let c=0;for(let i=0;i<N;i++)if(m[i]&&!L[i]){c++;const px=[i];L[i]=c;for(let q=0;q<px.length;q++)for(const d of n8){const j=px[q]+d;if(j>=0&&j<N&&m[j]&&!L[j]){L[j]=c;px.push(j)}}if(px.length<min)for(const p of px)m[p]=0}}
comps(M,o.min||110);
// fill pinholes inside lines
{const inv=new Uint8Array(N);for(let i=0;i<N;i++)inv[i]=1-M[i];const keep=inv.slice();comps(keep,40);for(let i=0;i<N;i++)if(inv[i]&&!keep[i])M[i]=1}
const inP=(P,x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
for(const P of (o.erase||[])){const Q=P.length==4&&typeof P[0]=='number'?[[P[0],P[1]],[P[2],P[1]],[P[2],P[3]],[P[0],P[3]]]:P;const xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]);for(let y=Math.max(0,Math.min(...ys));y<=Math.min(H-1,Math.max(...ys));y++)for(let x=Math.max(0,Math.min(...xs));x<=Math.min(W-1,Math.max(...xs));x++)if(inP(Q,x,y)){const i=(y|0)*W+(x|0);M[i]=0;solid[i]=0}}
// distance inside mask (chamfer)
function dist(m){const d=new Float32Array(N);for(let i=0;i<N;i++)d[i]=m[i]?1e4:0;const s=Math.SQRT2;
 for(let y=1;y<H;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(d[i])d[i]=Math.min(d[i],d[i-1]+1,d[i-W]+1,d[i-W-1]+s,d[i-W+1]+s)}
 for(let y=H-2;y>=0;y--)for(let x=W-2;x>0;x--){const i=y*W+x;if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+W]+1,d[i+W+1]+s,d[i+W-1]+s)}return d}
const dm=dist(M);
// Zhang-Suen skeleton
const K=M.slice();for(let i=0;i<W;i++){K[i]=K[N-1-i]=0}for(let y=0;y<H;y++)K[y*W]=K[y*W+W-1]=0;
let act=[];for(let i=0;i<N;i++)if(K[i])act.push(i);
for(let ch=true;ch;){ch=false;for(let s=0;s<2;s++){const rm=[];for(const i of act){if(!K[i])continue;const p=[K[i-W],K[i-W+1],K[i+1],K[i+W+1],K[i+W],K[i+W-1],K[i-1],K[i-W-1]];let b=0,a=0;for(let k=0;k<8;k++){b+=p[k];if(!p[k]&&p[(k+1)&7])a++}
 if(b<2||b>6||a!=1)continue;if(s?(p[0]*p[2]*p[6]||p[0]*p[4]*p[6]):(p[0]*p[2]*p[4]||p[2]*p[4]*p[6]))continue;rm.push(i)}
 for(const i of rm)K[i]=0;if(rm.length)ch=true}act=act.filter(i=>K[i])}
// prune short spurs
for(let r=0;r<2;r++){const deg=i=>{let c=0;for(const d of n8)c+=K[i+d];return c};const kill=[];
 for(const i of act){if(!K[i]||deg(i)!=1)continue;const path=[i];let p=-1,c=i,hit=false;while(path.length<=o.prune){let nx=-1,cnt=0;for(const d of n8){const j=c+d;if(K[j]&&j!=p&&!path.includes(j)){cnt++;if(nx<0)nx=j}}if(!cnt)break;if(deg(nx)>2){hit=true;break}p=c;c=nx;path.push(c)}
  if(hit&&path.length<=o.prune)kill.push(...path)}
 for(const i of kill)K[i]=0}
// trace the skeleton into paths, smooth them, bridge small gaps, redraw as an even stroke
const R=+sw/2,ink=new Float32Array(N);const nb=i=>{const r=[];for(const d of [-W,1,W,-1])if(K[i+d])r.push(i+d);for(const [d,e,f] of [[-W-1,-W,-1],[-W+1,-W,1],[W-1,W,-1],[W+1,W,1]])if(K[i+d]&&!K[i+e]&&!K[i+f])r.push(i+d);return r};
const used=new Uint8Array(N),paths=[];const go2=(a,b)=>{const p=[a,b];used[b]=1;let pr=a,c=b;for(;;){const n=nb(c);if(n.length!=2)break;const x=n[0]==pr?n[1]:n[0];if(x==p[0]){p.push(x);break}if(used[x]&&nb(x).length==2)break;pr=c;c=x;used[c]=1;p.push(c)}return p};
const nodes=act.filter(i=>K[i]&&nb(i).length!=2);const es=new Set();
for(const i of nodes){for(const j of nb(i)){if(nb(j).length==2&&used[j])continue;if(nb(j).length!=2){const k=i<j?i+'_'+j:j+'_'+i;if(es.has(k))continue;es.add(k);paths.push([i,j]);continue}paths.push(go2(i,j))}}
for(const i of act)if(K[i]&&!used[i]&&nb(i).length==2){used[i]=1;const p=go2(i,nb(i)[0]);paths.push(p)}
let V=paths.map(p=>{const P=p.map(i=>[i%W,i/W|0]),n=P.length,cl=p[0]==p[n-1]&&n>8,sg=Math.min(o.sm||3.5,n/5);if(n<5)return{P,e0:nb(p[0]).length==1,e1:nb(p[n-1]).length==1,n};const r=Math.ceil(sg*2.5),Q=[];for(let k=0;k<n;k++){let X=0,Y=0,t=0;const m=cl?r:Math.min(r,k,n-1-k);for(let u=-m;u<=m;u++){const v=Math.exp(-u*u/(2*sg*sg)),q=P[cl?((k+u)%(n-1)+(n-1))%(n-1):k+u];X+=q[0]*v;Y+=q[1]*v;t+=v}Q.push([X/t,Y/t])}return{P:Q,e0:nb(p[0]).length==1,e1:nb(p[n-1]).length==1,n}});
V=V.filter(v=>!(v.e0&&v.e1&&v.n<(o.minlen||18)));V=V.filter(v=>!(v.e0!=v.e1&&v.n<(o.tick||20)));
{const E=[];for(const v of V){const P=v.P,n=P.length,g=Math.min(n-1,10);if(v.e0)E.push({p:P[0],d:[P[0][0]-P[g][0],P[0][1]-P[g][1]],v});if(v.e1)E.push({p:P[n-1],d:[P[n-1][0]-P[n-1-g][0],P[n-1][1]-P[n-1-g][1]],v})}
 const C=[];for(let a=0;a<E.length;a++)for(let b=a+1;b<E.length;b++){const e=E[a],f=E[b],dx=f.p[0]-e.p[0],dy=f.p[1]-e.p[1],l=Math.hypot(dx,dy);if(l>(o.gap||46)||l<.5)continue;const c1=(e.d[0]*dx+e.d[1]*dy)/(l*Math.hypot(...e.d)||1),c2=-(f.d[0]*dx+f.d[1]*dy)/(l*Math.hypot(...f.d)||1);if(l<7||(c1>.8&&c2>.8))C.push([l,e,f])}
 C.sort((a,b)=>a[0]-b[0]);for(const [l,e,f] of C){if(e.u||f.u)continue;e.u=f.u=1;V.push({P:[e.p,f.p],n:9})}}
const stamp=(x,y,rr)=>{const X0=Math.max(0,Math.floor(x-rr-1)),X1=Math.min(W-1,Math.ceil(x+rr+1)),Y0=Math.max(0,Math.floor(y-rr-1)),Y1=Math.min(H-1,Math.ceil(y+rr+1));for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){const v=Math.min(1,rr+.5-Math.hypot(X-x,Y-y));if(v>ink[Y*W+X])ink[Y*W+X]=v}};
for(const v of V)for(let k=0;k+1<v.P.length;k++){const [a,b]=[v.P[k],v.P[k+1]],l=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2));for(let u=0;u<=l;u++)stamp(a[0]+(b[0]-a[0])*u/l,a[1]+(b[1]-a[1])*u/l,R)}
const cr=P=>{const Q=[];for(let k=0;k+1<P.length;k++){const p0=P[k?k-1:0],p1=P[k],p2=P[k+1],p3=P[Math.min(P.length-1,k+2)],n=Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])*2);for(let u=0;u<=n;u++){const t=u/n,f=i=>.5*(2*p1[i]+(p2[i]-p0[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t*t+(3*p1[i]-p0[i]-3*p2[i]+p3[i])*t*t*t);Q.push([f(0),f(1)])}}return Q};
for(const P of (o.add||[]))for(const q of cr(P))stamp(q[0],q[1],R);
for(const P of (o.fill||[])){const Q=cr([...P,P[0]]);for(let y=0;y<H;y++){const ys=P.map(p=>p[1]);if(y<Math.min(...ys)-4||y>Math.max(...ys)+4)continue;for(let x=0;x<W;x++)if(inP(Q,x,y))ink[y*W+x]=1}for(const q of Q)stamp(q[0],q[1],1.5)}
for(const [x,y,r] of (o.dots||[]))stamp(x,y,r);
for(const [x,y,r] of (o.rings||[]))for(let t=0;t<6.29;t+=.4/r)stamp(x+r*Math.cos(t),y+r*Math.sin(t),R*.85);
for(let i=0;i<N;i++)if(solid[i])ink[i]=1;else if(dots[i])ink[i]=Math.max(ink[i],Math.min(1,(B2[i]-.5)*6));
// smooth the traced edge
const I2=blur(ink,1.1);
// inside / outside, split along the middle of each line
const lab=new Int8Array(N),sh=new Float32Array(N);const cond=new Uint8Array(N);const md=new Uint8Array(N);
for(let i=0;i<N;i++){md[i]=M[i]||dots[i]||solid[i]?1:0}
for(let k=0;k<(o.grow||2);k++){const c=md.slice();for(let i=W;i<N-W;i++)if(c[i]||c[i-1]||c[i+1]||c[i-W]||c[i+W])md[i]=1}
for(let i=0;i<N;i++)cond[i]=md[i]?0:1;
let q=[];for(let i=0;i<N;i++){const l=A[i*4];if(al[i]>200&&l>128)lab[i]=1;else if(al[i]<60)lab[i]=2;if(lab[i]&&!M[i]&&!dots[i])q.push(i);else lab[i]=0}
for(let h=0;h<q.length;h++){const i=q[h];for(const d of [-1,1,-W,W]){const j=i+d;if(j>=0&&j<N&&!lab[j]){lab[j]=lab[i];q.push(j)}}}
{let fr=[];for(let i=0;i<N;i++)if(lab[i]==2)fr.push(i);for(let k=0;k<(o.trim||7);k++){const nx=[];for(const i of fr)for(const d of [-1,1,-W,W]){const j=i+d;if(j>=0&&j<N&&lab[j]==1&&ink[j]<.5&&I2[j]<.45){lab[j]=2;nx.push(j)}}fr=nx}}
// grain -> smooth tone, diffusing but never across a line
let s=new Float32Array(N),t=new Float32Array(N);for(let i=0;i<N;i++)s[i]=cond[i]?D[i]:0;
for(let k=0;k<o.sig;k++){for(let y=1;y<H-1;y++)for(let i=y*W+1,e=y*W+W-1;i<e;i++){if(!cond[i])continue;const c=s[i];t[i]=c+.22*((cond[i-1]?s[i-1]-c:0)+(cond[i+1]?s[i+1]-c:0)+(cond[i-W]?s[i-W]-c:0)+(cond[i+W]?s[i+W]-c:0))}[s,t]=[t,s]}
const f=cond.slice();q=[];for(let i=0;i<N;i++)if(f[i])q.push(i);for(let h=0;h<q.length;h++){const i=q[h];for(const d of [-1,1,-W,W]){const j=i+d;if(j>=0&&j<N&&!f[j]){f[j]=1;s[j]=s[i];q.push(j)}}}
s=blur(s,1.6);const inside=new Float32Array(N);for(let i=0;i<N;i++)inside[i]=lab[i]==1?1:0;const bo=blur(inside,1);
// light dusting: tiny soft particles, spaced out, thicker toward the shaded edge and thinning into the white
const dust=new Float32Array(N);if(o.k){const k=o.k,cell=Math.max(2,k*o.cell),wide=blur(s,3.2*k);let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let cy=0;cy<H/cell;cy++)for(let cx=0;cx<W/cell;cx++){const x=(cx+.1+rnd()*.8)*cell,y=(cy+.1+rnd()*.8)*cell,r1=rnd(),r2=rnd(),r3=rnd();if(x>=W||y>=H)continue;const i=(y|0)*W+(x|0);
  if(I2[i]>.03)continue;const inb=lab[i]==1&&bo[i]>.9;if(!inb&&!(o.ground&&y>o.ground))continue;if((o.nodust||[]).some(z=>x>z[0]&&y>z[1]&&x<z[2]&&y<z[3]))continue;const d=inb?Math.min(1,s[i]*.75+wide[i]*.45):Math.min(1,s[i]*1.15);if(d<.035||r1>Math.pow(d,.8)*o.dens)continue;
  const rr=k*(.26+.2*r2),op=.45+.45*r3,q=Math.ceil(rr+1);for(let Y=-q;Y<=q;Y++)for(let X=-q;X<=q;X++){const xx=(x|0)+X,yy=(y|0)+Y;if(xx<0||yy<0||xx>=W||yy>=H)continue;const v=Math.min(1,Math.max(0,rr+.5-Math.hypot(xx-x,yy-y)))*op,j=yy*W+xx;if(v>dust[j])dust[j]=v}}}
const O=Buffer.alloc(N*4);
for(let i=0;i<N;i++){let v=Math.min(1,Math.max(0,(s[i]-.03)/.62));v=v*v*(3-2*v)*.5+v*.5;const sa=v*o.shade*(1+0),ia=Math.min(1,Math.max(0,I2[i]*1.25-.1)),b=bo[i];
 // body white, tone, ink
 let a=b,c=[255,255,255];const ov=(col,x)=>{const na=x+a*(1-x);if(na>0)c=c.map((p,k)=>(col[k]*x+p*a*(1-x))/na);a=na};ov(o.tone,sa*(b+(1-b)*.8)/1);if(dust[i])ov(o.grain,dust[i]*(1-ia));ov(o.ink,ia);
 O[i*4]=c[0];O[i*4+1]=c[1];O[i*4+2]=c[2];O[i*4+3]=a*255}
fs.writeFileSync(out,O);
