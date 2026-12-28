const menu = document.querySelector('.menu-button');
const nav = document.querySelector('#site-nav');
menu?.addEventListener('click', () => {
  const open = nav?.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(Boolean(open)));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
}));
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && nav?.classList.contains('open')) {
    nav.classList.remove('open'); menu?.setAttribute('aria-expanded', 'false'); menu?.focus();
  }
});
const brief=document.querySelector('#brief');
if(brief){
 const topic=new URLSearchParams(location.search).get('tema');
 if([...brief.elements.tema.options].some(o=>o.value===topic))brief.elements.tema.value=topic;
 brief.onsubmit=e=>{
 e.preventDefault();
 const t=brief.elements.tema.selectedOptions[0].textContent;
 location.href=document.querySelector('#consulta a').href+'?subject='+encodeURIComponent('Consulta inmobiliaria · '+t)+'&body='+encodeURIComponent('Hola, Almendra. Mi consulta es sobre '+t.toLowerCase()+'.\n'+brief.elements.zona.value+'\n'+brief.elements.mensaje.value);
 };
}
if('IntersectionObserver' in window){
 const show=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(entry.isIntersecting){entry.target.classList.add('enter');show.unobserve(entry.target)}
 }));
 document.querySelectorAll('.tile,.advisor-section,.guide-section,.feature,.editorial-strip,.home-contact h2').forEach(el=>show.observe(el));
}
