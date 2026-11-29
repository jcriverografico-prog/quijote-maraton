// Altura real de la cabecera para que el hero ocupe justo la pantalla
const setTop = () => { const h = document.querySelector('.header'); document.documentElement.style.setProperty('--top', (h.offsetTop + h.offsetHeight) + 'px'); };
setTop(); addEventListener('resize', setTop);

// Menú móvil
const btn = document.querySelector('.menu-btn');
const nav = document.querySelector('.nav');
if (btn && nav) {
  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open);
  });
}

// Desplegables (clic en móvil y teclado; en escritorio también se abren al pasar el ratón)
document.querySelectorAll('.nav > li > button').forEach(b => {
  b.addEventListener('click', () => {
    const li = b.parentElement;
    const open = !li.classList.contains('open');
    document.querySelectorAll('.nav > li.open').forEach(x => x.classList.remove('open'));
    li.classList.toggle('open', open);
    b.setAttribute('aria-expanded', open);
  });
});
document.addEventListener('click', e => {
  if (!e.target.closest('.nav')) document.querySelectorAll('.nav > li.open').forEach(x => x.classList.remove('open'));
});
document.querySelectorAll('.sub a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  document.querySelectorAll('.nav > li.open').forEach(x => x.classList.remove('open'));
}));

// Slider de la portada
const slides = document.querySelectorAll('.slide');
if (slides.length) {
  let i = 0;
  const show = n => { slides[i].classList.remove('active'); i = (n + slides.length) % slides.length; slides[i].classList.add('active'); };
  document.querySelector('.arrow.prev').addEventListener('click', () => show(i - 1));
  document.querySelector('.arrow.next').addEventListener('click', () => show(i + 1));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => show(i + 1), 7000);
}

// Aviso de demo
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

// Aparición suave
const io = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: .1 }) : null;
document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

// Visor de carteles (ediciones anteriores)
const lb = document.getElementById('lightbox');
if (lb) {
  const items = [...document.querySelectorAll('[data-poster]')];
  let idx = 0;
  const show = i => {
    idx = (i + items.length) % items.length;
    const a = items[idx];
    lb.querySelector('img').src = a.getAttribute('href');
    lb.querySelector('img').alt = a.querySelector('img').alt;
    lb.querySelector('figcaption').textContent = a.dataset.poster;
    lb.classList.add('open');
  };
  items.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); show(i); }));
  lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
  const close = () => lb.classList.remove('open');
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
}
