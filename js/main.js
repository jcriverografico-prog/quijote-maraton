// Menú móvil
const btn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
if (btn && nav) {
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
}

// Aviso de demo: acciones que en la web real llevarían a la inscripción, al contacto, etc.
const modal = document.getElementById('demo-modal');
document.querySelectorAll('[data-demo]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    modal.querySelector('[data-what]').textContent = el.dataset.demo;
    modal.classList.add('open');
    modal.querySelector('button').focus();
  });
});
if (modal) {
  modal.addEventListener('click', e => {
    if (e.target === modal || e.target.closest('button')) modal.classList.remove('open');
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') modal.classList.remove('open'); });
}

// Aparición suave al hacer scroll
const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: .12 }) : null;
document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));
