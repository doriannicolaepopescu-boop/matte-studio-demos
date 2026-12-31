/* Formular de proba: nicio cerere, nimic salvat. Alegerile traiesc doar in pagina deschisa. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],f=$('#formular'),pr=$('#proba'),cine=$('#cine'),er=$('#cine-e'),bol=$('#bolul'),bl=$('.boluri'),sc=$$('[name=scaun]'),MAX=6;let n=2,img='';
const zi=()=>$('[name=zi]:checked'),loc=()=>+$('[name=scaun]:checked').value,luate=()=>Array.from({length:n},(_,k)=>(loc()+k)%20);
const scrie=()=>{const l=luate().map(i=>i+1);return(n===1?'Scaunul '+l[0]:'Scaunele '+l.slice(0,-1).join(', ')+' și '+l.at(-1))+', '+sc[loc()].dataset.loc};
const pune=()=>{const l=luate();$('#cati').textContent=n;sc.forEach((e,i)=>e.parentNode.classList.toggle('luat',l.includes(i)));$('#ales').textContent=scrie();const g=zi().dataset.img;
 if(g!==img){const prima=!img;img=g;const m=new Image;m.src=`img/${g}-700.webp`;m.decode().catch(()=>{}).then(()=>{if(img!==g)return;bol.src=m.src;bl.querySelectorAll('img').forEach(e=>e.src=m.src);if(!prima&&!matchMedia('(prefers-reduced-motion:reduce)').matches)bol.animate([{rotate:'-50deg',scale:.86},{rotate:'0deg',scale:1}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'})})}
 while(bl.children.length<n){const m=new Image;m.alt='';m.width=m.height=700;m.src=`img/${g}-700.webp`;bl.append(m)}while(bl.children.length>n)bl.lastChild.remove();[...bl.children].forEach((m,k)=>m.style.setProperty('--n',l[k]));
 $$('[data-p]').forEach(k=>k.setAttribute('aria-disabled',n+ +k.dataset.p<1||n+ +k.dataset.p>MAX))};
$$('[data-p]').forEach(k=>k.onclick=()=>{n=Math.min(MAX,Math.max(1,n+ +k.dataset.p));pune()});f.addEventListener('change',e=>{if(e.target.type==='radio')pune()});
const gresit=v=>{er.hidden=!v;v?cine.setAttribute('aria-invalid','true'):cine.removeAttribute('aria-invalid')};cine.oninput=()=>gresit(false);
f.onsubmit=e=>{e.preventDefault();if(!cine.value.trim()){gresit(true);cine.focus();return}
 $('#p-ciorba').textContent=zi().dataset.ciorba;$('#p-cand').textContent=zi().dataset.zi+', ora '+$('[name=ora]:checked').value+', '+(n===1?'o persoană':n+' persoane');$('#p-unde').textContent=scrie();
 cine.value='';$('#nota').value='';f.hidden=true;document.body.classList.add('trimis');pr.hidden=false;scrollTo({top:0,behavior:'instant'});pr.focus({preventScroll:true})};
$('#iar').onclick=()=>{pr.hidden=true;f.hidden=false;document.body.classList.remove('trimis');$('[name=zi]:checked').focus()};
pune();
})();
