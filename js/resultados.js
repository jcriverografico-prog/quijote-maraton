// Clasificaciones de ejemplo (datos ficticios generados en el navegador)
(() => {
  // Generador pseudoaleatorio con semilla: los mismos resultados en cada visita
  const rng = seed => () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;

  const NOMBRES_M = ['Javier','Carlos','Miguel','David','Antonio','José','Manuel','Pablo','Sergio','Alberto','Raúl','Iván','Rubén','Jorge','Álvaro','Diego','Fernando','Luis','Adrián','Óscar','Víctor','Hugo','Marcos','Andrés','Gonzalo'];
  const NOMBRES_F = ['María','Lucía','Laura','Marta','Ana','Elena','Paula','Sara','Cristina','Carmen','Irene','Raquel','Beatriz','Silvia','Noelia','Patricia','Rocío','Alba','Nuria','Sonia','Eva','Inés','Clara','Julia','Pilar'];
  const APELLIDOS = ['García','Martínez','López','Sánchez','Pérez','Gómez','Martín','Jiménez','Ruiz','Hernández','Díaz','Moreno','Muñoz','Álvarez','Romero','Navarro','Torres','Domínguez','Gil','Serrano','Molina','Ortega','Delgado','Castro','Rubio','Marín','Sanz','Núñez','Iglesias','Medina','Garrido','Cortés','Castillo','Santos','Lozano','Guerrero','Cano','Prieto','Méndez','Calvo'];
  const CLUBS = ['Independiente','Independiente','Independiente','Club Gigantes de La Mancha','Molinos Running','Atletismo Llanura','Trotamundos CR','Corredores del Hidalgo','Rocinante Trail','Barataria Runners','Club Dulcinea','Amigos del Asfalto','Sancho Team'];

  const CARRERAS = {
    maraton: { nombre: 'Maratón', km: 42.195, n: 340, mejor: 2*3600 + 24*60, peor: 5*3600 + 25*60, seed: 42 },
    media:   { nombre: '1/2 Maratón', km: 21.097, n: 760, mejor: 1*3600 + 7*60, peor: 2*3600 + 28*60, seed: 21 },
    diez:    { nombre: '10 Mil', km: 10, n: 920, mejor: 30*60 + 12, peor: 1*3600 + 22*60, seed: 10 },
  };

  const categoria = (edad, sexo) => {
    const s = sexo === 'M' ? 'M' : 'F';
    if (edad < 35) return 'Senior ' + s;
    const tramo = Math.min(70, Math.floor(edad / 5) * 5);
    return s + tramo;
  };
  const hms = t => {
    t = Math.round(t);
    const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = Math.round(t % 60);
    return `${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  };
  const ritmo = (t, km) => { const p = Math.round(t / km); return `${Math.floor(p/60)}:${String(Math.round(p%60)).padStart(2,'0')} /km`; };

  const cache = {};
  function generar(key) {
    if (cache[key]) return cache[key];
    const c = CARRERAS[key], r = rng(c.seed);
    const pick = a => a[Math.floor(r() * a.length)];
    const lista = [];
    for (let i = 0; i < c.n; i++) {
      const sexo = r() < 0.3 ? 'F' : 'M';
      const edad = 20 + Math.floor(r() * r() * 50 + r() * 15);
      // curva: pocos muy rápidos, muchos en la zona media
      const x = Math.pow(r(), 0.75) * 0.9 + r() * 0.1;
      let t = c.mejor + (c.peor - c.mejor) * x;
      if (sexo === 'F') t *= 1.06;
      t = Math.min(t, c.peor);
      lista.push({
        dorsal: 0, sexo, edad, t,
        nombre: `${pick(sexo === 'M' ? NOMBRES_M : NOMBRES_F)} ${pick(APELLIDOS)} ${pick(APELLIDOS)}`,
        club: pick(CLUBS), cat: categoria(edad, sexo),
      });
    }
    lista.sort((a, b) => a.t - b.t);
    const porCat = {};
    const dorsales = [...Array(c.n).keys()].map(i => i + 1 + (key === 'maraton' ? 0 : key === 'media' ? 1000 : 3000)).sort(() => r() - .5);
    lista.forEach((p, i) => {
      p.pos = i + 1;
      porCat[p.cat] = (porCat[p.cat] || 0) + 1;
      p.posCat = porCat[p.cat];
      p.dorsal = dorsales[i];
      p.tiempo = hms(p.t);
      p.ritmo = ritmo(p.t, c.km);
    });
    return (cache[key] = lista);
  }

  // ---- Interfaz ----
  const $ = s => document.querySelector(s);
  const rows = $('#rows'), q = $('#q'), cat = $('#cat'), sexo = $('#sexo'), count = $('#count'), more = $('#more');
  let actual = 'maraton', visibles = 50, filtrados = [];

  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  function rellenarCategorias() {
    const cats = [...new Set(generar(actual).map(p => p.cat))].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
    cat.innerHTML = '<option value="">Todas las categorías</option>' + cats.map(c => `<option>${c}</option>`).join('');
  }

  function pintar() {
    const texto = norm(q.value.trim());
    filtrados = generar(actual).filter(p =>
      (!cat.value || p.cat === cat.value) &&
      (!sexo.value || p.sexo === sexo.value) &&
      (!texto || norm(p.nombre).includes(texto) || String(p.dorsal).includes(texto) || norm(p.club).includes(texto)));
    rows.innerHTML = filtrados.slice(0, visibles).map(p => `<tr${p.pos <= 3 ? ' class="podio"' : ''}>
      <td>${p.pos}</td><td>${p.dorsal}</td><td>${p.nombre}</td><td>${p.cat}</td><td>${p.posCat}</td><td>${p.club}</td><td><b>${p.tiempo}</b></td><td>${p.ritmo}</td></tr>`).join('')
      || '<tr><td colspan="8" class="empty">No hay corredores con ese criterio.</td></tr>';
    count.textContent = `${CARRERAS[actual].nombre}: ${filtrados.length} de ${generar(actual).length} corredores`;
    more.hidden = filtrados.length <= visibles;
  }

  function elegir(key) {
    actual = key; visibles = 50; q.value = ''; sexo.value = '';
    document.querySelectorAll('.tabs [data-race]').forEach(b => b.setAttribute('aria-selected', b.dataset.race === key));
    rellenarCategorias(); pintar();
  }

  document.querySelectorAll('[data-race]').forEach(b => b.addEventListener('click', () => elegir(b.dataset.race)));
  [q, cat, sexo].forEach(el => el.addEventListener('input', () => { visibles = 50; pintar(); }));
  more.addEventListener('click', () => { visibles += 100; pintar(); });

  $('#csv').addEventListener('click', () => {
    const cab = ['Posición','Dorsal','Nombre','Sexo','Categoría','Posición categoría','Club','Tiempo','Ritmo'];
    const lineas = [cab, ...filtrados.map(p => [p.pos, p.dorsal, p.nombre, p.sexo, p.cat, p.posCat, p.club, p.tiempo, p.ritmo])]
      .map(f => f.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'));
    const blob = new Blob(['﻿' + lineas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `clasificacion-${actual}-2026.csv` });
    a.click(); URL.revokeObjectURL(a.href);
  });
  $('#pdf').addEventListener('click', () => {
    const v = visibles; visibles = Infinity; pintar();
    window.print();
    visibles = v; pintar();
  });

  const inicial = location.hash.replace('#', '');
  elegir(CARRERAS[inicial] ? inicial : 'maraton');
})();
