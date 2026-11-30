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
