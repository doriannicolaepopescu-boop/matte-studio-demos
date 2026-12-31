/* Farfuriile din meniu. In poveste au locul lor si raman. Mai jos se rostogolesc de pe masa cand cobori, se intorc cand urci,
   cand te opresti la inceputul unei sectiuni sau cand ajungi la ele cu tastatura. In repaus nu acopera niciun text. */
(()=>{
const H=document.documentElement,nav=document.querySelector('header nav'),pv=document.querySelector('.poveste');if(!pv)return;
const sub=document.querySelector('.subsol'),sec=['#preturi','#borcan','#program'].map(s=>document.querySelector(s)),tel=matchMedia('(max-width:700px)');
let y0=scrollY,tast=0,bt=0,tinta=0;
const masa=document.querySelector('.masa'),la=t=>Math.abs(t-scrollY)<24,loc=()=>(H.classList.contains('misca')?scrollY<=pv.offsetTop+pv.offsetHeight-innerHeight+8:scrollY<24||la(pv.offsetTop+masa.offsetTop))||(!tel.matches&&sec.some(s=>la(s.offsetTop))),jos=()=>sub.getBoundingClientRect().top<innerHeight-80;
const strange=v=>H.classList.toggle('strans',v),cald=()=>nav.matches(':hover')||document.querySelector('header').contains(document.activeElement)&&tast;
const asaza=()=>{clearTimeout(bt);if(loc()){strange(false);return}if(cald()){strange(false);return}if(jos()||tast){strange(true);return}bt=setTimeout(()=>{if(!loc()&&!cald())strange(true)},2200)};
let st=0;addEventListener('scroll',()=>{const d=scrollY-y0;y0=scrollY;if(loc()||tinta)strange(false);else if(cald())strange(false);else if(d>1||jos()||tast)strange(true);else if(d<-3)strange(false);clearTimeout(st);clearTimeout(bt);st=setTimeout(()=>{tinta=0;asaza()},160)},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Tab')tast=1});['pointerdown','wheel','touchstart'].forEach(n=>addEventListener(n,()=>{tast=0},{passive:true}));
document.querySelector('header').addEventListener('focusin',()=>{if(tast)strange(false)});document.querySelector('main').addEventListener('focusin',asaza);sub.addEventListener('focusin',asaza);
nav.addEventListener('click',()=>{tinta=1});nav.addEventListener('pointerleave',asaza);addEventListener('resize',asaza);asaza();
})();
