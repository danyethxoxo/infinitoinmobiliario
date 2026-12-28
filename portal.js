const portalMoney=n=>n.toLocaleString('es-MX',{style:'currency',currency:'MXN'});
const finder=document.querySelector('#finder');
finder?.addEventListener('submit',e=>{
 e.preventDefault();const {low,high,zone,op}=finder.elements;
 if(!zone.value.trim()||+low.value>+high.value){alert('Indica una zona y un precio máximo igual o mayor al mínimo.');return}
 location.href='https://wa.me/525630720715?text='+encodeURIComponent('Hola, Almendra. ¿Puedes enviarme opciones? '+op.value+' en '+zone.value.trim()+', de '+portalMoney(+low.value)+' a '+portalMoney(+high.value)+' MXN.');
});
for(const [button,panel] of [['filter','cat'],['mode','flow']]){
 const buttons=document.querySelectorAll('[data-'+button+']');
 buttons.forEach(b=>b.onclick=()=>{
 const choice=b.dataset[button];buttons.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
 document.querySelectorAll('[data-'+panel+']').forEach(p=>p.hidden=choice!=='-1'&&p.dataset[panel]!==choice)
 })}
for(const f of document.querySelectorAll('#loan,#closing')){
 const el=f.elements,out=f.querySelector('output'),discount=f.querySelector('#discount');
 function reset(){out.textContent='';if(discount){discount.hidden=!el.benefit.checked;discount.querySelectorAll('input').forEach(x=>x.disabled=discount.hidden)}}
 reset();f.oninput=reset;
 f.onsubmit=e=>{
 e.preventDefault();const n=k=>Number(el[k].value),price=n('price'),fmt=portalMoney;
 if(f.id==='loan'){
 const principal=price-n('initial'),r=n('rate')/1200,m=n('years')*12;
 if(principal<=0){out.textContent='El enganche debe ser menor al precio.';return}
 const pay=r?principal*r/(-Math.expm1(-m*Math.log1p(r))):principal/m;
 out.textContent='Mensualidad aproximada '+fmt(pay)+' · Crédito '+fmt(principal)+' · Intereses totales '+fmt(pay*m-principal);
 }else{
 const cost=price*n('percent')/100,base=el.benefit.checked?n('base'):0;
 if(base>cost){out.textContent='La parte elegible supera los gastos estimados de '+fmt(cost);return}
 const saving=base*n('cut')/100;
 out.textContent='Gastos estimados '+fmt(cost-saving)+' · Antes de reducción '+fmt(cost)+' · Ahorro '+fmt(saving)+' · Precio más gastos '+fmt(price+cost-saving);
 }}}
const topbar=document.querySelector('header');
function paintHeader(){topbar.classList.toggle('solid',scrollY>30)}
paintHeader();addEventListener('scroll',paintHeader,{passive:true});
