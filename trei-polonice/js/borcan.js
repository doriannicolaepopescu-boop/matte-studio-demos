/* Calculatorul de borcane: jumatate de litru de om. Nu salveaza si nu trimite nimic. */
(()=>{
const $=s=>document.querySelector(s),raft=$('.raft'),om=$('#b-om'),z=[...document.querySelectorAll('[name=borcan-zi]')],MAX=12;let n=6;
for(let i=0;i<MAX/2;i++){const d=document.createElement('div');d.className='capac';d.style.setProperty('--i',i);d.innerHTML='<img src="img/borcan.webp" alt="" width="600" height="600" loading="lazy"><b></b>';raft.append(d)}
const cap=[...raft.children];
const pune=()=>{const r=z.find(e=>e.checked),b=Math.ceil(n/2);om.textContent=n;raft.dataset.n=b;cap.forEach((c,i)=>{c.classList.toggle('are',i<b);c.lastChild.textContent=r.dataset.e});
 $('#b-tot').textContent=(b===1?'Un borcan':b===2?'Două borcane':b+' borcane')+', '+b*r.value+' lei';$('#b-gar').textContent='și '+b*5+' lei garanție, pe care o iei înapoi.';
 document.querySelectorAll('.borcan [data-p]').forEach(k=>k.setAttribute('aria-disabled',n+ +k.dataset.p<1||n+ +k.dataset.p>MAX))};
document.querySelectorAll('.borcan [data-p]').forEach(k=>k.onclick=()=>{n=Math.min(MAX,Math.max(1,n+ +k.dataset.p));pune()});z.forEach(e=>e.onchange=pune);z[3].checked=true;pune();
})();
