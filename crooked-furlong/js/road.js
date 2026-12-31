/* Crooked Furlong. One scroll value drives the walk: camera, folds of the map, sky and captions. The scroll itself stays the browser's. */
(()=>{
const earcut=window.earcut.default||window.earcut;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],H=document.documentElement,D=window.CF,{P,N}=D;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)'),tall=()=>innerWidth/innerHeight<.8;
const road=y=>2.5*Math.sin(y*.155+.5)+1.1*Math.sin(y*.31+2);
/* ---------- stops of the walk: p = screens of scroll, Y = place on the road, look = point looked at, h = eye height, b = steps back */
const field=n=>D.names.find(q=>q[0]===n);
const at=(n,o={})=>{const f=field(n);return{Y:f[2]-1.6,look:[f[1]<0?mix(f[1],road(f[2]),.55):mix(f[1],road(f[2]),.30),f[2]+1.4,.5],h:4.6,b:6.4,...o}};
let POSE;const poses=()=>{const t=tall(),s=(p,o)=>({p,...o});
 const hero=t?{Y:0,look:[.7,9,4.5+Math.max(0,innerWidth/innerHeight-.47)*14],h:6.7,b:5.5,x:1.15}:{Y:0,look:[.2,9,3.95],h:4.0,b:6,x:.7};
 const T=t?{h:6.6,b:7.6}:{},L=n=>{const f=field(n);return t?{...at(n,T),look:[f[1]*.92,f[2]-1.2,-1.4]}:at(n)};
 const LV={...L('Labour in Vain'),...(t?{}:{h:5.2,b:7.8})};if(!t)LV.look=[field('Labour in Vain')[1]*.36,54.6,.1];else LV.look=[-3.9,52.2,-1.4];
 POSE=[s(0,hero),s(.25,hero),s(1.5,L('Cuckoo Pen')),s(2.15,L('Cuckoo Pen')),s(3.4,L('Six Day Math')),s(4.05,L('Six Day Math')),s(5.4,LV),s(8.9,{...LV,h:t?6:4.6,b:t?7:7}),s(10.2,L('Botany Bay')),s(11,L('Botany Bay'))]};
const END=11;
const pose=p=>{let i=0;while(i<POSE.length-2&&p>POSE[i+1].p)i++;const a=POSE[i],b=POSE[i+1],k=ss(a.p,b.p,p),long=Math.abs(b.Y-a.Y)>8,m=(u,v)=>mix(u,v,k),Y=m(a.Y,b.Y);
 // on the way the eye returns to the road
 const w=long?Math.sin(Math.PI*k)**1.4:0,lx=mix(m(a.look[0],b.look[0]),road(Y+7),w),ly=mix(m(a.look[1],b.look[1]),Y+8,w),lz=mix(m(a.look[2],b.look[2]),1.4,w*.7);
 const xa=a.x??road(a.Y-a.b)*.55+a.look[0]*.2,xb=b.x??road(b.Y-b.b)*.55+b.look[0]*.2,bk=m(a.b,b.b);
 return{eye:[mix(mix(xa,xb,k),road(Y-bk),w*.8),Y-bk,m(a.h,b.h)-w*.5],look:[lx,ly,lz],Y}};
/* ---------- folds: panels lie flat near you and climb with distance */
const OP=[[0,1],[27,1],[37,.88],[47,.60],[57,.50],[67,.30],[80,.22]];const opened=d=>{if(d<=0)return 1;for(let i=1;i<OP.length;i++)if(d<OP[i][0])return mix(OP[i-1][1],OP[i][1],(d-OP[i-1][0])/(OP[i][0]-OP[i-1][0]));return .22};
const FO=()=>{const a=innerWidth/innerHeight;return a<.8?clamp(.56-(a-.46)*3.2,.2,.56):.30};let intro=1,hush=0;const folds=eyeY=>{const f=new Float32Array(N*4),R=1.396;let y=0,z=0;for(let k=0;k<N;k++){const o=1-(1-opened(k*P-eyeY-1))*FO();const e=(1-o)*R*(k===N-1?.9:k%2?-.22:1),c=Math.cos(e),s=Math.sin(e);f.set([y,z,c,s],k*4);y+=P*c;z+=P*s}return f};
/* ---------- geometry */
const WV=(x,y)=>1+.42*Math.sin(x*1.31+y*.37+1)*Math.sin(y*1.13-x*.41)+.20*Math.sin(x*3.1-y*2.3);
const lin=h=>[1,3,5].map(i=>{const c=parseInt(h.substr(i,2),16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}),enc=v=>Math.round(clamp(v**(1/2.2))*255),PAL=D.pal.map(h=>lin(h).map(enc)),CORE=lin('#fffaf0').map(enc);
const SUN=[.70,.34,-.62],sn=Math.hypot(...SUN),shade=(x,y,z)=>clamp((Math.max(0,-(x*SUN[0]+y*SUN[1]+z*SUN[2])/sn)*1.114+.34+.18*z)/2);
const ring=(r,s)=>{const o=[];let x=0,y=0;for(let i=0;i<r.length;i+=2){x+=r[i];y+=r[i+1];o.push([x/s,y/s])}return o};
class Mesh{constructor(){this.v=[];this.i=[]}
 pt(x,y,z,c,a){this.v.push(x,y,z,c[0],c[1],c[2],a);return this.v.length/7-1}
 // a: 0 = lit by the baked light, 1..255 = fixed light
 prism(rs,a,b,col,core,top,fz,flip,topA=0){const flat=[],holes=[];rs.forEach((r,k)=>{if(k)holes.push(flat.length/2);r.forEach(q=>flat.push(q[0],q[1]))});
  if(top){const i0=this.v.length/7;for(let i=0;i<flat.length;i+=2)this.pt(flat[i],flat[i+1],fz(flat[i],flat[i+1],b),col,topA);for(const t of earcut(flat,holes))this.i.push(i0+t)}
  for(const r of rs)for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1,s=flip?[dy/l,0,-dx/l]:[dy/l,-dx/l,0];const A=Math.max(1,Math.round(shade(...s)*255)),i0=this.pt(p[0],p[1],fz(p[0],p[1],b),core,A);this.pt(q[0],q[1],fz(q[0],q[1],b),core,A);this.pt(q[0],q[1],fz(q[0],q[1],a),core,A);this.pt(p[0],p[1],fz(p[0],p[1],a),core,A);this.i.push(i0,i0+1,i0+2,i0,i0+2,i0+3)}}
 pack(){const n=this.v.length/7,b=new ArrayBuffer(n*16),f=new Float32Array(b),u=new Uint8Array(b);for(let i=0;i<n;i++){for(let k=0;k<3;k++)f[i*4+k]=this.v[i*7+k];for(let k=0;k<4;k++)u[i*16+12+k]=this.v[i*7+3+k]}return{b,i:new Uint32Array(this.i)}}}
const ccw=r=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}return a>0?r:r.reverse()};
/* ---------- webgl */
const cv=$('#map');let gl,PL,PC,land=[],cuts=[],texL=[],texC,texG,ready=0;
const VL=`#version 300 es
in vec3 p;in vec4 c;uniform vec4 F;uniform mat4 M;uniform float q;out vec4 vc;out vec2 uv;out vec2 g;out float d;
void main(){float t=p.y-q*${P}.;vec3 w=vec3(p.x,F.x+t*F.z-p.z*F.w,F.y+t*F.w+p.z*F.z);gl_Position=M*vec4(w,1);vc=c;uv=vec2((p.x+8.5)/17.,1.-t/${P}.);g=p.xy;d=gl_Position.w;}`;
const VC=`#version 300 es
in vec3 p;in vec4 c;in vec4 a;in vec2 b;uniform vec4 F[${N}];uniform mat4 M;uniform vec2 cell;uniform vec3 pop;uniform float turn,gain;out vec4 vc;out vec2 uv;out vec2 g;out float d;
void main(){vec4 f=F[int(b.x)];float t=a.y-b.x*${P}.;vec3 o=vec3(a.x,f.x+t*f.z-a.w*f.w,f.y+t*f.w+a.w*f.z);float r=pop.y>0.?1.-smoothstep(21.5,25.,o.y-pop.x):1.;if(pop.y>0.&&o.y-pop.x<pop.z)r=0.;float ct=cos(turn),st=sin(turn);float z=a.z*gain;vec3 w=o+vec3(p.x*z*b.y,(p.z*ct-p.y*st)*z,(p.y*ct+p.z*st)*z*r-(1.-r)*.4);gl_Position=M*vec4(w,1);vc=c;uv=vec2((cell.x*2.6+p.x+1.3)/15.6,(1.78+cell.y*1.9-p.y)/7.6);g=p.xy*a.z+a.xy;d=gl_Position.w;}`;
const FS=`#version 300 es
precision highp float;in vec4 vc;in vec2 uv;in vec2 g;in float d;uniform sampler2D L,G;uniform vec3 sky;uniform float tilt,flat0;out vec4 o;
void main(){vec3 a=pow(vc.rgb,vec3(2.2));float gr=texture(G,g*.62).r+texture(G,g*2.3).r-1.;vec3 l;
if(vc.a<.002)l=flat0>0.?vec3(flat0)*vec3(1.,.985,.95):pow(texture(L,uv).rgb,vec3(2.2))*2.03;else l=vec3(vc.a*2.)*vec3(.99,.985,1.);
l*=tilt;vec3 k=a*l*(1.+gr*.62)+gr*.018;k=mix(k,sky,smoothstep(30.,110.,d)*.30);o=vec4(pow(clamp(k,0.,1.),vec3(1./2.2)),1.);}`;
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[35633,v],[35632,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}['p','c','a','b'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return p},uni=p=>{if(!gl.getProgramParameter(p,35714))throw Error('program '+gl.getProgramInfoLog(p));const u={};for(let i=0;i<gl.getProgramParameter(p,35718);i++){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}return{p,u}};
const buf=m=>{const{b,i}=m.pack(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,b,35044);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,5126,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,5121,true,16,12);gl.bindBuffer(34963,gl.createBuffer());gl.bufferData(34963,i,35044);return{va,n:i.length}};
const tex=(src,mip,rep)=>{const t=gl.createTexture();gl.bindTexture(3553,t);if(src)gl.texImage2D(3553,0,6408,6408,5121,src);else gl.texImage2D(3553,0,6408,1,1,0,6408,5121,new Uint8Array([150,150,152,255]));if(mip)gl.generateMipmap(3553);gl.texParameteri(3553,10241,mip?9987:9729);gl.texParameteri(3553,10240,9729);const w=rep?10497:33071;gl.texParameteri(3553,10242,w);gl.texParameteri(3553,10243,w);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e&&mip)gl.texParameterf(3553,e.TEXTURE_MAX_ANISOTROPY_EXT,8);return t};
const grain=()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),im=x.createImageData(n,n);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;const a=new Float32Array(n*n).map(()=>r()-.5),b=new Float32Array(n*n);const w=(i,j)=>a[((j+n)%n)*n+(i+n)%n];for(let j=0;j<n;j++)for(let i=0;i<n;i++)b[j*n+i]=.5*w(i,j)+.35*(w(i+1,j)+w(i,j+1)+w(i-1,j)+w(i,j-1))/2+.5*(w(i>>2,j>>2))*.6;for(let i=0;i<n*n;i++){const v=128+b[i]*92;im.data.set([v,v,v,255],i*4)}x.putImageData(im,0,0);x.lineWidth=.7;for(let i=0;i<240;i++){const X=r()*n,Y=r()*n,q=r()*6.3,l=5+r()*12;x.strokeStyle=r()>.5?'#ffffff40':'#00000030';x.beginPath();x.moveTo(X,Y);x.quadraticCurveTo(X+Math.cos(q)*l*.5+r()*3,Y+Math.sin(q)*l*.5,X+Math.cos(q)*l,Y+Math.sin(q)*l);x.stroke()}return c};
const SIGN={'Prospect Field':[6.02,6.85],'Canaan':[6.88,7.65],'Field 7B':[7.68,8.45]};
// built in slices, so the page answers while the paper is being cut
function* build(){gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return 0;const par=gl.getExtension('KHR_parallel_shader_compile'),pr=[prog(VL,FS),prog(VC,FS)];yield 1;
 const ms=[...Array(N)].map(()=>new Mesh),fz=(x,y,z)=>z>0?z*WV(x,y):z;let n=0;for(const[q,k,a,b,c,rs]of D.p){if(!(++n%12))yield;ms[q].prism(rs.map(r=>ccw(ring(r,200))),a/1e3,b/1e3,PAL[c],k<2?CORE:PAL[c],k!==4,fz)}for(const m of ms){land.push(buf(m));yield}for(const q of pr){if(par)while(!gl.getProgramParameter(q,37297))yield 1;const o=uni(q);if(!PL)PL=o;else PC=o;yield}
 const by={};for(const[k,x,y,s,f,z]of D.t)(by[k]??=[]).push(x,y,s*(k[1]===':'?1:1.35),z||.05,Math.min(N-1,Math.floor(y/P)),f?-1:1);
 for(const k in by){yield;const m=new Mesh,w=k[1]===':',big=w&&D.names.some(q=>q[0]===k.slice(2)),sg=k[0]==='s'?SIGN[k.slice(2)]:null,flat=w||k==='peak';D.k[k].forEach(([c,ps],i)=>ps.forEach(r=>m.prism(r.map(h=>ccw(ring(h,500))),0,1,PAL[c],k[0]==='w'?PAL[c].map(v=>Math.min(255,v+26)):CORE,1,(x,y,z)=>-i*.045-(z?.024:0),1,0)));const o=buf(m),d=new Float32Array(by[k]);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,d,35044);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,4,5126,false,24,0);gl.vertexAttribDivisor(2,1);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,5126,false,24,16);gl.vertexAttribDivisor(3,1);const j=D.kn.indexOf(k);cuts.push({...o,c:d.length/6,cell:[Math.max(0,j)%6,Math.floor(Math.max(0,j)/6)],flat:flat?.80:0,w:k[0]==="w",nm:k.slice(2),x:d[0],y:d[1],s:d[2],z:d[3],q:d[4],wd:w?D.k[k].flatMap(e=>e[1]).reduce((m,r)=>{let x=0;for(let i=0;i<r[0].length;i+=2){x+=r[0][i];m=Math.max(m,Math.abs(x)/500)}return m},0):0,big,sg})}
 yield;const gr=grain();yield;texG=tex(gr,1,1);yield;texL=[...Array(N)].map(()=>tex());texC=tex();
 const L=(i,f)=>{const m=new Image;m.onload=()=>{gl.pixelStorei(37440,false);const t=tex(m,1);if(i<0)texC=t;else texL[i]=t;kick(1)};m.src='img/'+f};window.LIGHT?(LIGHT.forEach((s,i)=>{const m=new Image;m.onload=()=>{const t=tex(m,1);if(i===N)texC=t;else texL[i]=t;got++;kick(1)};m.src=s})):0;return 1}
let got=0;
/* ---------- drawing */
// phone: a name is never shown smaller than MINPX; one that is too far to be read lies flat until you come nearer
const MINPX=18,MAXG=1.6;let shown=[];const reading=(c,M,F,w,h,hf)=>{const q=c.q*4,t=c.y-c.q*P,Y=F[q]+t*F[q+2]-c.z*F[q+3],Z=F[q+1]+t*F[q+3]+c.z*F[q+2],d=M[3]*c.x+M[7]*Y+M[11]*Z+M[15],px=d>.3?c.s*w/(2*hf*d):0,need=px?MINPX/px:0,g=Math.max(1,Math.min(MAXG,need)),up=d<=.3?1:1-ss(MAXG,MAXG*1.16,need);
 return{g,up,px:px*g,x:(M[0]*c.x+M[4]*Y+M[8]*Z+M[12])/d*w/2+w/2,y:h/2-(M[1]*c.x+M[5]*Y+M[9]*Z+M[13])/d*h/2,half:c.wd*c.s*g*w/(2*hf*d)}};
const SKY=[[0,'spring'],[1,'summer'],[2,'autumn'],[3,'winter']].map(q=>getComputedStyle(H).getPropertyValue('--'+q[1]).trim()),SK=SKY.map(h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)));
const skyAt=Y=>{const x=Y<13?0:Y<20?ss(13,20,Y):Y<36?1:Y<45?1+ss(36,45,Y):Y<57?2:2+ss(57,66,Y),i=Math.min(2,Math.floor(x)),f=x-i;return SK[i].map((v,k)=>Math.round(mix(v,SK[i+1][k],f)))};
const persp=(eye,at,hf,as)=>{const n=.3,f=260,sub=(a,b)=>a.map((v,i)=>v-b[i]),nr=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=nr(sub(at,eye)),x=nr(cr(z,[0,0,1])),y=cr(x,z),tx=1/hf,ty=as/hf,A=(f+n)/(f-n),B=-2*f*n/(f-n),t=[-dt(x,eye),-dt(y,eye),-dt(z,eye)];return new Float32Array([x[0]*tx,y[0]*ty,z[0]*A,z[0],x[1]*tx,y[1]*ty,z[1]*A,z[1],x[2]*tx,y[2]*ty,z[2]*A,z[2],t[0]*tx,t[1]*ty,t[2]*A+B,t[2]])};
let dpr=Math.min(devicePixelRatio||1,2),mx=0,my=0,cx=0,cy=0,cur=0;
function draw(p){const w=cv.clientWidth,h=cv.clientHeight,W=Math.round(w*dpr),Hh=Math.round(h*dpr);if(cv.width!==W||cv.height!==Hh){cv.width=W;cv.height=Hh}
 const near=Math.max(...HOLD.map(([a,b])=>ss(a-.9,a,p)*(1-ss(b,b+.6,p)))),still=Math.max(...HOLD.map(([a,b])=>ss(a-.45,a-.1,p)*(1-ss(b,b+.35,p)))),o=pose(p),as=w/h,hf=as<.8?mix(.40,.315,near):.60*Math.max(1,(as/1.6)**.55),e=o.eye.slice();e[0]+=cx*.35;e[2]+=cy*.18;const M=persp(e,o.look,hf,as),lift=as<.8?0:near*clamp((900-h)/900*1.6+(1280-w)/1280*.35,0,.34),F=folds(o.eye[1]),s=skyAt(o.Y),sl=s.map(v=>(v/255)**2.2);
 // smaller laptop windows: at a stop the map moves up a little, so the card and the fingerpost stay off the name
 if(lift)for(let i=0;i<16;i+=4)M[i+1]+=lift*M[i+3];
 if(H.dataset.sky!==s.join()){H.dataset.sky=s.join();H.style.setProperty('--sky',`rgb(${s})`)}
 gl.viewport(0,0,W,Hh);gl.clearColor(0,0,0,0);gl.clear(16640);gl.enable(2929);gl.disable(2884);
 gl.useProgram(PL.p);gl.uniformMatrix4fv(PL.u.M,false,M);gl.uniform3fv(PL.u.sky,sl);gl.uniform1i(PL.u.L,0);gl.uniform1i(PL.u.G,1);gl.uniform1f(PL.u.flat0,0);gl.activeTexture(33985);gl.bindTexture(3553,texG);gl.activeTexture(33984);
 for(let k=0;k<N;k++){if((k+1)*P<o.eye[1]-1)continue;gl.bindTexture(3553,texL[k]);gl.uniform4fv(PL.u.F,F.subarray(k*4,k*4+4));gl.uniform1f(PL.u.q,k);gl.uniform1f(PL.u.tilt,1-Math.abs(F[k*4+3])*.10);gl.bindVertexArray(land[k].va);gl.drawElements(4,land[k].n,5125,0)}
 gl.useProgram(PC.p);gl.uniformMatrix4fv(PC.u.M,false,M);gl.uniform3fv(PC.u.sky,sl);gl.uniform1i(PC.u.L,0);gl.uniform1i(PC.u.G,1);gl.uniform1f(PC.u.tilt,1.12);gl.uniform4fv(PC.u.F,F);gl.bindTexture(3553,texC);
 shown=[];const small=as<.8;for(const c of cuts){let turn=0,gain=1;if(c.w){if(hush)continue;if(intro<1){const r=clamp((c.y-4)/12)*.6,u=clamp((intro-r)/.4);if(u<=0)continue;turn=-1.45*(1-u)**3+.16*Math.sin(u*Math.PI)*u}}let sm=c.w&&!c.big?1-still:1;if(c.w&&small){const q=reading(c,M,F,w,h,hf);if(q.up<=0)continue;gain=q.g;if(q.up<1)turn=-1.45*(1-q.up);if(sm>.02&&intro>=1&&c.y-o.eye[1]<(p<.3&&h<720?12:23))shown.push({n:c.nm,up:q.up,px:q.px,x:q.x,y:q.y,half:q.half})}else if(c.w&&sm>.02&&c.big&&c.y>o.eye[1]+1){const q=reading(c,M,F,w,h,hf);shown.push({n:c.nm,up:1,px:q.px/(q.g||1),x:q.x,y:q.y,half:q.half/(q.g||1)})}if(c.sg){const[a,b]=c.sg;if(p<a-.02||p>9.6)continue;const u=ss(a,a+.16,p),k=clamp((p-b+.12)/.2);turn=-(1-u)*1.5+(k*k*1.55)}
 gl.uniform2fv(PC.u.cell,c.cell);gl.uniform1f(PC.u.turn,turn);gl.uniform1f(PC.u.gain,gain);gl.uniform1f(PC.u.flat0,c.flat);gl.uniform3f(PC.u.pop,o.eye[1],c.w?1:0,sm<.02?99:p<.3&&(as<.8?h<720:w<1240)?12:0);gl.bindVertexArray(c.va);gl.drawElementsInstanced(4,c.n,5125,0,c.c)}}
/* ---------- page */
const walk=$('.walk'),h1=$('h1'),go=$('.go'),caps=$$('.cap'),nav=$$('nav[aria-label=Main] a[href^="#"]');
const HOLD=[[1.5,2.15],[3.4,4.05],[5.4,8.9],[10.2,20]];const S=caps.map(c=>[+c.dataset.a,+c.dataset.b]);
const page=p=>{const o=ss(.12,.62,p);h1.style.transform=`translate3d(0,${-o*22}vh,0)`;h1.style.opacity=1-ss(.2,.6,p);H.classList.toggle('off',p>.3);
 caps.forEach((c,i)=>{const[a,b]=S[i],v=ss(a,a+.12,p)*(1-ss(b-.1,b,p));c.style.opacity=v;c.style.visibility=v>.01?'visible':'hidden';c.style.transform=`translate3d(0,${(1-ss(a,a+.14,p))*26-ss(b-.1,b,p)*18}px,0)`})};
const now=()=>clamp((scrollY-walk.offsetTop)/innerHeight,0,END);
let raf=0,dirty=1,last=0,slow=0,t0=0;const kick=d=>{if(d)dirty=1;if(!raf)raf=requestAnimationFrame(tick)};
function tick(t){raf=0;const dt=Math.min(60,t-last||16);last=t;const moving=H.classList.contains('live');let on=0;
 if(moving){const g=now();const k=1-Math.exp(-dt/70);if(Math.abs(g-cur)>.0004){cur=Math.abs(g-cur)>2.5?g:mix(cur,g,k);on=1}else if(cur!==g){cur=g;dirty=1}
  if(Math.abs(mx-cx)+Math.abs(my-cy)>.002){cx=mix(cx,mx,1-Math.exp(-dt/220));cy=mix(cy,my,1-Math.exp(-dt/220));on=1}
  if(intro<1){if(got>N){intro=Math.min(1,intro+dt/1700)}on=1}
  page(cur);if(ready>0&&(on||dirty)&&(got>N||t-t0>6000)&&walk.getBoundingClientRect().bottom>0){draw(cur);dirty=0;H.classList.add('drawn')}
  if(on&&dt>30&&++slow>40&&dpr>1.1){dpr=Math.max(1,dpr*.8);slow=0}}
 menu();if(on)kick()}
/* fingerpost: shows where you are */
let lock=0,bt;const set=k=>nav.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
const menu=()=>{if(lock)return;const y=scrollY+innerHeight*.5;let k=-1;if(H.classList.contains('live')?now()>.85:y>$('#road').offsetTop)k=0;if(y>=$('#names').offsetTop)k=1;if(y>=$('#walks').offsetTop)k=2;if(y>=$('#about').offsetTop)k=-1;set(k)};
const to=(y,k)=>{set(k);lock=1;clearTimeout(bt);scrollTo({top:y,behavior:calm.matches?'instant':'smooth'});const f=()=>{lock=0;removeEventListener('scrollend',f);menu()};addEventListener('scrollend',f);bt=setTimeout(f,2600)};
const stop=p=>walk.offsetTop+p*innerHeight;
nav.forEach((a,i)=>a.onclick=e=>{e.preventDefault();const s=$(a.hash);if(!i&&H.classList.contains('live'))to(stop(1.75),0);else{to(s.offsetTop,i);s.tabIndex=-1;s.focus({preventScroll:true})}history.replaceState(null,'',a.hash)});
$$('.foot a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();nav.find(n=>n.hash===a.hash).click()});
$('.brand').onclick=e=>{e.preventDefault();to(0,-1)};
$$('[data-to]').forEach(a=>a.addEventListener('click',e=>{if(!H.classList.contains('live'))return;e.preventDefault();to(stop(+a.dataset.to),0);const c=$('#'+a.getAttribute('href').slice(1));if(c)setTimeout(()=>{c.tabIndex=-1;c.focus({preventScroll:true})},calm.matches?0:1300)}));
let making=0;const mode=()=>{poses();const live=!calm.matches&&ready>=0;if(live&&!ready&&!making){making=1;const g=build(),go=()=>{const t=performance.now();let q;try{do q=g.next();while(!q.done&&!q.value&&performance.now()-t<7)}catch(e){console.warn(e.message);q={done:1,value:0}}if(q.done){ready=q.value||-1;ready<0?mode():kick(1)}else setTimeout(go,q.value?16:0)};go()}H.classList.toggle('live',!!live);$$('.cap,h1').forEach(e=>e.style.cssText='');if(live){walk.style.height=(END+1)*100+'svh';cur=now()}else walk.style.height='';kick(1)};
if(!calm.matches&&scrollY<60){intro=0;t0=performance.now()}
try{mode()}catch(e){console.warn(e.message);H.classList.remove('live')}
addEventListener('scroll',()=>kick(),{passive:true});addEventListener('resize',()=>{poses();kick(1)});calm.onchange=mode;
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2;kick()},{passive:true});
window.__walk={draw:(p,h)=>{intro=1;hush=h||0;cur=p;draw(p)},pose,names:p=>{intro=1;cur=p;draw(p);return shown}};
})();
