/* Trei Polonice: o singura scena, legata de derulare. Derularea ramane a browserului; butoanele, tastele si trasul cu mana doar o muta. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],H=document.documentElement;
const ziua=window.AZI,S=[...ziua.C.slice(ziua.k),...ziua.C.slice(0,ziua.k)],N=6; // incepem cu ciorba de azi (duminica, cu cea de luni), apoi in ordinea zilelor
const calm=matchMedia('(prefers-reduced-motion:reduce)'),tel=matchMedia('(max-width:700px)');
const fise=$('.fise'),disc=$('.disc'),zile=$('.zile'),ord=[0,1,2,3,4,5].map(i=>(i-ziua.k+N)%N);
S.forEach((s,i)=>{const a=document.createElement('article');if(s[6]==='perisoare')a.className='lung';a.innerHTML=`<p class="zi">${s[0]}</p><h3>${s[2].replace(/de \S+$/,'<span>$&</span>')}</h3><p class="ce">${s[3]}</p><dl>${s[4].map((p,k)=>`<div><dt>${['un polonic','două','trei'][k]}</dt><dd>${p} lei</dd></div>`).join('')}</dl><p class="al">Alergeni: ${s[5].replace('cu s','cu\u00a0s')}</p>`;fise.append(a);
 const m=new Image;m.alt='';m.width=m.height=1300;m.decoding='async';m.dataset.src=`img/${s[6]}-${tel.matches?700:1300}.webp`;disc.append(m)});
// bolurile de pe masa rotunda vin dupa prima imagine
const boluri=()=>$$('img[data-src]',disc).forEach(m=>{m.src=m.dataset.src;m.removeAttribute('data-src')});if(document.readyState==='complete')boluri();else addEventListener('load',()=>setTimeout(boluri,300));
ord.forEach(i=>{const b=document.createElement('button');b.type='button';b.textContent=S[i][1];b.setAttribute('aria-label',S[i][1]+', '+S[i][0].toLowerCase()+': '+S[i][2]);b.dataset.i=i;zile.append(b)});
const art=$$('article',fise),bz=$$('button',zile),im=$$('img',disc);
const place=()=>im.forEach((m,i)=>m.style.setProperty('--u',(tel.matches?90:180)-i*60+'deg'));place();
let cur=-1;const alege=i=>{if(i===cur)return;cur=i;art.forEach((a,k)=>a.classList.toggle('da',k===i));bz.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i))};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
/* ---- cadrele cu bolul care se goleste */
const cv=$('.cadre'),cx=cv.getContext('2d'),NF=24,F=[];let started=0,drawn=-1;
const load=()=>{if(started)return;started=1;const w=tel.matches?600:960;cv.width=cv.height=w;if(!ziua.bors)return pregateste();let k=0;const next=()=>{const i=k++;if(i>=NF)return;const m=new Image;m.src=`img/cadre/${tel.matches?'t':'d'}${String(i+1).padStart(2,'0')}.webp`;m.decode().then(()=>createImageBitmap(m)).catch(()=>m).then(b=>{F[i+1]=b;drawn=-1;kick();next()})};for(let j=0;j<4;j++)next()};
/* cadrele randate sunt cu bors. In celelalte zile poza ciorbei se strange in bolul gol (ultimul cadru), pe aceeasi curba, iar la fund se subtiaza */
const CV=[[0,.488],[1,.467],[6,.438],[12,.396],[16,.362],[20,.317],[22,.284],[24,.24]],raza=f=>{const i=Math.max(1,CV.findIndex(q=>q[0]>=f)),[a,p]=CV[i-1],[b,q]=CV[i];return p+(q-p)*(f-a)/(b-a)};let gol,zeama,umbra;
const pregateste=()=>{const m=$('#azi-bol'),g=new Image;g.src=`img/cadre/${tel.matches?'t':'d'}24.webp`;Promise.all([g.decode(),m.decode()]).then(()=>{const n=cv.width,q=m.naturalWidth,o=()=>{const c=document.createElement('canvas');c.width=c.height=n;return[c,c.getContext('2d')]},cerc=(x,d,a,b,r0,r1)=>{const k=x.createRadialGradient(n*(.5+d),n*(.5+d),n*r0,n*(.5+d),n*(.5+d),n*r1);k.addColorStop(0,a);k.addColorStop(1,b);x.fillStyle=k;x.fillRect(0,0,n,n)};
 let x;[zeama,x]=o();x.drawImage(m,q*.13,q*.13,q*.74,q*.74,0,0,n,n);x.globalCompositeOperation='destination-in';cerc(x,0,'#000','#0000',.484,.499);
 [umbra,x]=o();cerc(x,.07,'#3a140000','#3a1400a0',.43,.6);x.globalCompositeOperation='destination-in';cerc(x,0,'#000','#0000',.484,.499);gol=g;drawn=-1;kick()}).catch(()=>{})};
const scade=f=>{if(!gol)return void(cv.style.opacity=0);const w=cv.width,r=raza(f)*w,x=w*.49-r,y=w*.49-r;cx.globalAlpha=1;cx.clearRect(0,0,w,w);cx.drawImage(gol,0,0,w,w);cx.globalAlpha=1-ss(17,23.6,f);cx.drawImage(zeama,x,y,2*r,2*r);cx.globalAlpha*=ss(0,12,f);cx.drawImage(umbra,x,y,2*r,2*r);cv.style.opacity=Math.min(1,f)};
const deseneaza=f=>{if(Math.abs(f-drawn)<.004)return;drawn=f;if(f<.02){cv.style.opacity=0;return}if(!ziua.bors)return scade(f);const a=Math.floor(f),t=f-a,w=cv.width;const A=F[a],B=F[Math.min(NF,a+1)];cx.globalAlpha=1;cx.clearRect(0,0,w,w);let ok=0;if(A){cx.drawImage(A,0,0,w,w);ok=1}else if(a>0){for(let q=a;q>0;q--)if(F[q]){cx.drawImage(F[q],0,0,w,w);ok=1;break}}if(B&&t>.01){cx.globalAlpha=A||a===0&&!ok?t:t;cx.drawImage(B,0,0,w,w);ok=1}cv.style.opacity=ok?1:0};
/* ---- aburul */
const ab=$('.abur');let gl,U={},aburOn=0;const abur=()=>{gl=ab.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!gl)return;ab.width=ab.height=tel.matches?220:320;const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
 gl.attachShader(p,sh(35633,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}'));
 gl.attachShader(p,sh(35632,`precision mediump float;varying vec2 v;uniform float t,k;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}float f(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*n(p);p=p*2.03+7.1;w*=.5;}return a;}
 void main(){vec2 q=v*2.6;q+=vec2(-.10,-.22)*t;float a=f(q+1.6*vec2(f(q*1.1+t*.10),f(q*1.2-t*.08)));float r=length((v-vec2(.5,.47))*vec2(1.05,1.));float s=smoothstep(.50,.80,a)*smoothstep(.50,.12,r)*.62*k;gl_FragColor=vec4(vec3(1.,.985,.96)*s,s);}`));
 gl.linkProgram(p);gl.useProgram(p);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);gl.enableVertexAttribArray(0);gl.bindAttribLocation(p,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(p,'p'),2,5126,false,0,0);U={t:gl.getUniformLocation(p,'t'),k:gl.getUniformLocation(p,'k')};gl.viewport(0,0,ab.width,ab.height)};
/* ---- scena */
const pv=$('.poveste'),az=$('.azi'),ms=$('.masa'),fisa=$('.fisa'),mu=$('.musama'),h1=$('h1'),bol=$('.bol'),li=$$('.pasi li'),lg=$('.lingura'),bon=$('.bon'),nav=$$('header nav a[href^="#"]');
let W,V,T0,raf=0,over=null,geo={};
const E1=3.35,E2=4.55,PAS=.76,T=()=>E2+PAS*(N-1); // in inaltimi de ecran: masa plina pana la E1, masa rotunda de la E2
const masura=()=>{W=innerWidth;V=$('.scena').clientHeight;if(!H.classList.contains('misca'))return;const m=t=>{const o=[bol.style.transform];bol.style.transform='';const r=bol.getBoundingClientRect(),s=$('.scena').getBoundingClientRect();bol.style.transform=o[0];return{x:r.left-s.left+r.width/2,y:r.top-s.top+r.height/2,d:r.width}};geo.b=m();const e=im[0];geo.d=e.offsetWidth;const cs=disc.offsetWidth;geo.R=cs/2;geo.cx=disc.offsetLeft;geo.cy=disc.offsetTop;const r=geo.d/1.134*1.17;geo.tx=tel.matches?geo.cx:geo.cx-r;geo.ty=tel.matches?geo.cy+r:geo.cy};
const pasLin=x=>{const i=Math.floor(x),f=x-i;return i+ss(.22,.78,f)};
const arata=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
function scena(){const y=scrollY-pv.offsetTop,p=y/V;H.classList.toggle('jos',p>.25);
 if(p>.02){load();boluri()}
 // golirea in trei polonice
 const l=[ss(.42,.98,p),ss(1.32,1.88,p),ss(2.22,2.8,p)],go=(l[0]+l[1]+l[2])/3,plin=ss(E1+.1,E1+.75,p);
 deseneaza(NF*go*(1-plin));
 const out=ss(.12,.5,p);h1.style.transform=`translate3d(0,${-out*18}vh,0)`;h1.style.opacity=1-ss(.25,.48,p);
 li.forEach((e,i)=>{const a=.5+i*.9,b=a+.72,o=ss(a,a+.14,p)*(1-ss(b,b+.14,p));arata(e,o);e.style.transform=`translate3d(0,${(1-ss(a,a+.2,p))*7-ss(b,b+.16,p)*7}vh,0)`});
 // lingura intra si iese de trei ori
 const c=[.36,1.26,2.16].map(a=>{const q=clamp((p-a)/.72);return Math.sin(q*Math.PI)**1.3}),k=Math.max(...c),ie=1-ss(0,.95,k); // the CSS rotate turns these axes: minus is right and down
 lg.style.transform=tel.matches?`translate3d(${k*6-ie*78}vw,${-ie*20}vh,0) rotate(${k*14}deg)`:`translate3d(${k*11-ie*30}vw,${k*4-ie*24}vh,0) rotate(${k*16}deg)`;
 const bo=ss(.2,.46,p);bon.style.transform=`translate3d(${-bo*8}vw,${bo*60}vh,0)`;bon.style.visibility=bo>.99?'hidden':'visible';
 // musamaua se strange pana devine masa rotunda
 const z=ss(E1,E2-.25,p),f=ss(E2-.28,E2-.2,p),g=geo;
 if(z<=0)mu.style.clipPath='';else{const far=Math.hypot(Math.max(g.cx,W-g.cx),Math.max(Math.abs(g.cy),Math.abs(V-g.cy)))*1.02;mu.style.clipPath=`circle(${mix(far,g.R,z).toFixed(1)}px at ${g.cx}px ${g.cy}px)`}
 const s=mix(1,g.d/g.b.d,z);bol.style.transform=`translate3d(${(g.tx-g.b.x)*z}px,${(g.ty-g.b.y)*z}px,0) scale(${s})`;
 const pe=f>=1;bol.style.visibility=mu.style.visibility=lg.style.visibility=pe?'hidden':'visible';az.style.pointerEvents=pe?'none':'';if(pe){h1.style.opacity=0;bon.style.visibility='hidden';li.forEach(e=>e.style.visibility='hidden')}
 disc.style.opacity=z>.98?1:0;ms.classList.toggle('sus',pe);az.style.opacity=1-f;
 arata(fisa,ss(E2-.45,E2-.12,p));
 aburOn=p<E2?(1-ss(.2,1.6,p)*.75)*(1-z*.5):0;if(p>2.2&&p<E1)aburOn=0;
 // rotirea
 const x=clamp((p-E2)/PAS,0,N-1);if(over===null){disc.style.setProperty('--a',pasLin(x)*60);alege(Math.round(pasLin(x)))}
}
const undeE=i=>pv.offsetTop+(E2+i*PAS+.03)*V;
const spune=$('#spune');
function mergi(i,vb){i=(i+N)%N;if(vb)spune.textContent=`${S[i][0]}: ${S[i][2]}`;
 if(!H.classList.contains('misca')){disc.style.setProperty('--a',i*60);alege(i);return}
 const from=pasLin(clamp(((scrollY-pv.offsetTop)/V-E2)/PAS,0,N-1));roteste(over===null?from:over/60,i)}
let an=0;function roteste(a,b){cancelAnimationFrame(an);const t0=performance.now(),d=Math.min(1100,460+170*Math.abs(b-a));over=a*60;const go=t=>{const k=clamp((t-t0)/d),e=1-(1-k)**3.2;over=mix(a,b,e)*60;disc.style.setProperty('--a',over);alege(clamp(Math.round(over/60),0,N-1));if(k<1)an=requestAnimationFrame(go);else{over=null;scrollTo({top:undeE(b),behavior:'instant'})}};an=requestAnimationFrame(go)}
$$('.rot').forEach(b=>b.onclick=()=>{b.focus({preventScroll:true});mergi(cur+ +b.dataset.d,1)});bz.forEach(b=>b.onclick=()=>{b.focus({preventScroll:true});mergi(+b.dataset.i,1)});
$('.carma').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const n=(cur+d+N)%N,f=document.activeElement.closest('.zile');mergi(n,1);if(f)bz.find(b=>+b.dataset.i===n).focus({preventScroll:true})}});
/* trasul mesei cu mana sau cu mouse-ul */
let dr=null;const ung=e=>{const r=disc.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI};
disc.addEventListener('pointerdown',e=>{if(e.button)return;cancelAnimationFrame(an);const a=parseFloat(disc.style.getPropertyValue('--a'))||0;dr={u:ung(e),a,id:e.pointerId,n:0};disc.setPointerCapture(e.pointerId)});
disc.addEventListener('pointermove',e=>{if(!dr)return;let d=ung(e)-dr.u;if(d>180)d-=360;if(d<-180)d+=360;dr.n=Math.max(dr.n,Math.abs(d));if(dr.n<.6)return;over=clamp(dr.a+d,-14,(N-1)*60+14);disc.style.setProperty('--a',over);alege(clamp(Math.round(over/60),0,N-1))});
const lasa=()=>{if(!dr)return;const o=dr;dr=null;if(over===null)return;const d=over-o.a,i=clamp(Math.abs(d)>9?Math.round((o.a+Math.sign(d)*Math.max(60,Math.abs(d)))/60):Math.round(o.a/60),0,N-1);if(H.classList.contains('misca'))roteste(over/60,i);else{over=null;mergi(i,1)}};
disc.addEventListener('pointerup',lasa);disc.addEventListener('pointercancel',lasa);
/* meniul: arata sectiunea in care esti */
const tin=()=>[H.classList.contains('misca')?pv.offsetTop+(E2-.5)*V:ms.offsetTop+pv.offsetTop,$('#preturi').offsetTop,$('#program').offsetTop];let blocat=0;
const pune=k=>nav.forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
const meniu=()=>{if(blocat)return;const y=scrollY+innerHeight*.45,t=tin();let k=-1;t.forEach((v,i)=>{if(i?y>=v:(H.classList.contains('misca')?scrollY>=v:y>=v))k=i});if(scrollY+innerHeight>=H.scrollHeight-4)k=2;pune(k)};
let bt;const catre=(y,k)=>{pune(k);blocat=1;clearTimeout(bt);scrollTo({top:y,behavior:calm.matches?'instant':'smooth'});const gata=()=>{blocat=0;removeEventListener('scrollend',gata);meniu()};addEventListener('scrollend',gata);bt=setTimeout(gata,2600)};
$$('a[href="#masa"]').forEach(a=>a.onclick=e=>{e.preventDefault();const i=+a.dataset.i||0;if(!H.classList.contains('misca'))mergi(i);catre(H.classList.contains('misca')?undeE(i):ms.offsetTop+pv.offsetTop,0);if(!a.closest('header'))setTimeout(()=>$('.rot[data-d="1"]').focus({preventScroll:true}),calm.matches?0:1500)});
nav.slice(1).forEach((a,i)=>a.onclick=e=>{e.preventDefault();const s=$(a.hash);history.replaceState(null,'',a.hash);catre(s.offsetTop,i+1);s.tabIndex=-1;s.focus({preventScroll:true})});
$$('.nume,a[href="#azi"]').forEach(a=>a.onclick=e=>{e.preventDefault();catre(0,-1)});
$$('footer a[href="#preturi"],footer a[href="#borcan"],footer a[href="#program"]').forEach(a=>a.onclick=e=>{e.preventDefault();const s=$(a.hash);history.replaceState(null,'',a.hash);catre(s.offsetTop,a.hash==='#program'?2:1);s.tabIndex=-1;s.focus({preventScroll:true})});
/* bucla */
const kick=()=>{if(!raf)raf=requestAnimationFrame(cadru)};
function cadru(t){raf=0;if(H.classList.contains('misca'))scena();meniu();if(gl&&aburOn>.01&&!document.hidden){gl.uniform1f(U.t,t/1000%600);gl.uniform1f(U.k,aburOn);gl.drawArrays(4,0,3);ab.style.visibility='visible';kick()}else ab.style.visibility='hidden'}
const mod=()=>{const m=!calm.matches;H.classList.toggle('misca',m);$$('.azi,.azi>*,.masa,.fisa,.disc,.pasi li').forEach(e=>e.style.cssText='');over=null;if(m&&!gl)abur();place();if(!m){disc.style.setProperty('--a',0);cur=-1;alege(0);cv.style.opacity=0}masura();kick()};
addEventListener('scroll',kick,{passive:true});addEventListener('resize',()=>{masura();place();kick()});calm.onchange=mod;tel.onchange=mod;document.addEventListener('visibilitychange',kick);mod();document.fonts.ready.then(()=>{masura();kick()});
/* pagina ramasa deschisa peste miezul noptii (ora Romaniei) se reincarca, ca ziua sa fie cea buna */
const alta=()=>{if(!document.hidden&&ziua.zi()!==ziua.z)location.reload()};addEventListener('pageshow',alta);document.addEventListener('visibilitychange',alta);setInterval(alta,30000);
/* mararul cade in bol la deschidere, doar in borsul de miercuri */
const ma=$('.cade'),bi=$('#azi-bol');if(ziua.bors&&!calm.matches&&scrollY<40){const plin=bi.closest('picture'),gol=tel.matches?'img/azi-fara-900.webp':'img/azi-fara-1800.webp',g=new Image;g.src=gol;g.alt='';Promise.all([g.decode(),ma.decode(),bi.decode()]).then(()=>{if(scrollY>40)return;plin.after(g);const o={easing:'cubic-bezier(.45,0,.75,.6)',duration:760,delay:350,fill:'both'};ma.animate([{opacity:0,transform:'translate(-6%,-26%) scale(3.1) rotate(-70deg)'},{opacity:1,offset:.25},{opacity:1,transform:'none'}],o).finished.then(()=>{g.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'}).finished.then(()=>{g.remove();ma.getAnimations().forEach(a=>a.cancel())});bol.animate([{scale:1},{scale:1.012},{scale:1}],{duration:420,easing:'ease-out'})})}).catch(()=>{})}
if(location.hash==='#masa'||location.hash==='#preturi'||location.hash==='#program')setTimeout(()=>{const k=['#masa','#preturi','#program'].indexOf(location.hash);scrollTo({top:k?$(location.hash).offsetTop:(H.classList.contains('misca')?undeE(0):ms.offsetTop),behavior:'instant'})},50);
})();
