/* On phones the row of arms belongs to the road. Below it, it folds away when you go down and comes back when you go up,
   when you choose something, or when the keyboard reaches it. At rest it never lies over text. */
(()=>{
const H=document.documentElement,nav=document.querySelector('nav[aria-label=Main]'),walk=document.querySelector('.walk'),foot=document.querySelector('.foot'),small=matchMedia('(max-width:760px)');if(!walk)return;
let y0=scrollY,key=0,wait=0,aim=0,st=0;const away=v=>H.classList.toggle('away',v),home=()=>!small.matches||(H.classList.contains('live')?scrollY<=walk.offsetTop+walk.offsetHeight-innerHeight+8:scrollY<16),low=()=>foot.getBoundingClientRect().top<innerHeight-60,held=()=>key&&nav.contains(document.activeElement);
const rest=()=>{clearTimeout(wait);if(home()||held())return away(false);if(low()||key)return away(true);wait=setTimeout(()=>{if(!home()&&!held())away(true)},2200)};
addEventListener('scroll',()=>{const d=scrollY-y0;y0=scrollY;if(home()||aim||held())away(false);else if(d>1||low()||key)away(true);else if(d<-3)away(false);clearTimeout(st);clearTimeout(wait);st=setTimeout(()=>{aim=0;rest()},160)},{passive:true});
addEventListener('keydown',e=>{if(e.key==='Tab')key=1});['pointerdown','wheel','touchstart'].forEach(n=>addEventListener(n,()=>{key=0},{passive:true}));
document.addEventListener('focusin',()=>{if(key)rest()});nav.addEventListener('click',()=>{aim=1});addEventListener('resize',rest);small.onchange=rest;rest();
})();
