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

  // ---- Interfaz: podio + buscador en cada sección ----
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const corto = n => { const [a, b] = n.split(' '); return `${a[0]}. ${b}`; };
  const MED = ['oro', 'plata', 'bronce'];
  const fila = p => `<tr${p.pos <= 3 ? ' class="podio"' : ''}><td>${p.pos}</td><td>${p.dorsal}</td><td>${p.nombre}</td><td>${p.cat}</td><td>${p.posCat}</td><td class="hide-s">${p.club}</td><td><b>${p.tiempo}</b></td><td class="hide-s">${p.ritmo}</td></tr>`;
  const tabla = filas => `<div class="rt-wrap"><table class="rtable"><thead><tr><th>Pos.</th><th>Dorsal</th><th>Nombre</th><th>Cat.</th><th>Pos. cat.</th><th class="hide-s">Club</th><th>Tiempo</th><th class="hide-s">Ritmo</th></tr></thead><tbody>${filas}</tbody></table></div>`;

  function montar(box) {
    const key = box.dataset.race, c = CARRERAS[key], lista = generar(key);
    const top = lista.slice(0, 3);
    box.innerHTML = `
      <ol class="podium">${[top[1], top[0], top[2]].map(p => `
        <li class="${MED[p.pos - 1]}"><span class="medal">${p.pos}</span><b>${corto(p.nombre)}</b><span class="time">${p.tiempo}</span><small>${p.club}</small></li>`).join('')}
      </ol>
      <form class="rsearch" role="search">
        <label class="sr" for="q-${key}">Buscar en ${c.nombre}</label>
        <input id="q-${key}" type="search" placeholder="Busca tu nombre o dorsal…" autocomplete="off">
        <button class="btn btn-pink" type="submit">Buscar</button>
      </form>
      <p class="ractions"><button type="button" data-act="all">Ver todos (${lista.length})</button> · <button type="button" data-act="csv">CSV</button> · <button type="button" data-act="pdf">PDF</button></p>
      <div class="rout"></div>`;
    const input = box.querySelector('input'), out = box.querySelector('.rout');
    let modo = null, visibles = 0;

    const pintarTodos = () => {
      out.innerHTML = tabla(lista.slice(0, visibles).map(fila).join('')) +
        (visibles < lista.length ? `<p class="rmore"><button type="button" data-act="more">Ver 100 más</button> · <button type="button" data-act="close">Cerrar</button></p>` : `<p class="rmore"><button type="button" data-act="close">Cerrar</button></p>`);
    };
    const buscar = () => {
      const t = norm(input.value.trim());
      if (!t) { modo = 'all'; visibles = 25; pintarTodos(); return; }
      const r = lista.filter(p => norm(p.nombre).includes(t) || String(p.dorsal) === t || norm(p.club).includes(t));
      modo = 'search';
      out.innerHTML = r.length
        ? `<p class="rcount">${r.length} resultado${r.length > 1 ? 's' : ''}${r.length > 10 ? ' · se muestran los 10 primeros' : ''}</p>` + tabla(r.slice(0, 10).map(fila).join('')) + `<p class="rmore"><button type="button" data-act="open">Ver toda la clasificación</button></p>`
        : `<p class="rcount">No hay ningún corredor con «${input.value}» en ${c.nombre}.</p>`;
    };

    modo = 'all'; visibles = 25; pintarTodos();

    box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); buscar(); });
    input.addEventListener('input', () => { if (modo === 'search' || input.value.length > 2) buscar(); });
    box.addEventListener('click', e => {
      const act = e.target.dataset.act; if (!act) return;
      if (act === 'all') { modo = 'all'; visibles = 25; input.value = ''; pintarTodos(); }
      if (act === 'more') { visibles += 100; pintarTodos(); }
      if (act === 'close') { out.innerHTML = '<p class="rmore"><button type="button" data-act="open">Mostrar clasificación</button></p>'; modo = null; input.value = ''; }
      if (act === 'open') { modo = 'all'; visibles = 25; pintarTodos(); }
      if (act === 'csv') descargar(key);
      if (act === 'pdf') imprimir(box, key);
    });
  }

  function descargar(key) {
    const cab = ['Posición','Dorsal','Nombre','Sexo','Categoría','Posición categoría','Club','Tiempo','Ritmo'];
    const lineas = [cab, ...generar(key).map(p => [p.pos, p.dorsal, p.nombre, p.sexo, p.cat, p.posCat, p.club, p.tiempo, p.ritmo])]
      .map(f => f.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'));
    const blob = new Blob(['﻿' + lineas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `clasificacion-${key}-2026.csv` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function imprimir(box, key) {
    const hoja = document.createElement('div');
    hoja.className = 'print-sheet';
    hoja.innerHTML = `<h1>Clasificación ${CARRERAS[key].nombre} · Quijote Maratón 2026</h1><p>Resultados ficticios de ejemplo.</p>` + tabla(generar(key).map(fila).join(''));
    document.body.append(hoja); document.body.classList.add('printing');
    const fin = () => { hoja.remove(); document.body.classList.remove('printing'); removeEventListener('afterprint', fin); };
    addEventListener('afterprint', fin);
    window.print();
    setTimeout(fin, 1500);
  }

  document.querySelectorAll('.rbox').forEach(montar);
})();
