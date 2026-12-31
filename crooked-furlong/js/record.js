/* Take a name apart: compares what you type with the list on this page. Sends and keeps nothing. */
(()=>{
const $=s=>document.querySelector(s),nm=$('#nm'),st=$('.stood'),say=$('#says'),W=[...document.querySelectorAll('.apart [data-w]')].map(e=>[e.dataset.w,e.querySelector('dd').textContent,e]);let old='';
const find=w=>{w=w.toLowerCase().replace(/[’']s$/,'');return W.find(([k])=>w===k||w===k+'s'||w+'s'===k||w===k+'es')||W.find(([k])=>k.length>3&&w.length>k.length&&(w.endsWith(k)||w.endsWith(k+'s')))};
const look=()=>{const t=nm.value.trim().slice(0,28);if(t===old)return;old=t;st.textContent='';const hit=[];W.forEach(q=>q[2].classList.remove('hit'));
 t.split(/\s+/).filter(Boolean).forEach(w=>{const e=document.createElement('span'),f=find(w.replace(/[^\p{L}’']/gu,''));e.textContent=w;if(f){e.className='up';f[2].classList.add('hit');if(!hit.includes(f))hit.push(f)}st.append(e)});
 say.textContent=!t?'Type a name to begin.':hit.length?hit.map(f=>f[0][0].toUpperCase()+f[0].slice(1)+': '+f[1][0].toLowerCase()+f[1].slice(1)+'.').join(' '):t.length>2?'Nothing in our short list. That makes it a good one to record.':''};
nm.addEventListener('input',look);document.querySelectorAll('.tries button').forEach(b=>b.onclick=()=>{nm.value=b.textContent;look()});look();
const p=$('#print');p.hidden=false;p.onclick=()=>print();
})();
