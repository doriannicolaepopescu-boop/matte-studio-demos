/* Demonstration form: no payment, no request, nothing saved. The choices live only in the open page. */
(()=>{
const $=s=>document.querySelector(s),f=$('#give'),own=$('#own'),er=$('#e-own'),G=[...document.querySelectorAll('.patch [data-i]')],done=$('#done'),A=[...f.querySelectorAll('[name=amount]')];let last=A[1];
const amount=()=>{const v=own.value.trim().replace(/^£\s*/,'').replace(',','.');if(!v)return+(A.find(a=>a.checked)||last).value;return/^\d{1,6}(\.\d{1,2})?$/.test(v)&&+v>=1?+v:NaN},pounds=a=>'£'+(a%1?a.toFixed(2):a);
const name=a=>{const e=A.find(q=>+q.value===a);return e?e.dataset.n:a<6?'A corner of a pightle':a<15?'A pightle and a bit':a<40?'A croft and a bit':a<100?'A close and a bit':'A furlong and a bit'},text=()=>{const a=amount();return isNaN(a)?'Check the amount':name(a)+': '+pounds(a)+', '+f.querySelector('[name=often]:checked').value};
const show=()=>{const a=amount(),n=a>=100?3:a>=40?2:a>=15?1:a>=6?0:-1;G.forEach(g=>g.classList.toggle('on',+g.dataset.i<=n));$('#sum').textContent=text()};
const bad=v=>{er.hidden=!v;v?own.setAttribute('aria-invalid','true'):own.removeAttribute('aria-invalid')};
f.addEventListener('input',e=>{if(e.target.name==='amount'){own.value='';last=e.target;bad(0)}if(e.target===own){if(own.value.trim())A.forEach(a=>a.checked=false);else last.checked=true;if(!isNaN(amount()))bad(0)}show()});
f.onsubmit=e=>{e.preventDefault();if(isNaN(amount())){bad(1);own.focus();return}const d=$('#ded').value.trim();$('#tried').textContent='You tried: '+text()+(d?', for '+d:'')+'.';f.reset();last=A[1];last.checked=true;show();f.hidden=true;$('.ground').hidden=true;done.hidden=false;done.scrollIntoView({block:'center',behavior:'instant'});done.focus({preventScroll:true})};
$('#back').onclick=()=>{done.hidden=true;$('#tried').textContent='';f.hidden=false;$('.ground').hidden=false;last.focus()};
f.reset();show();
})();
