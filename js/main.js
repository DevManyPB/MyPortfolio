// Portfolio de DevManyPB. Sin librerias. Si este archivo falla, la pagina se ve entera igual.
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const raiz = document.documentElement;
  const recuerda = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
  const recordado = k => { try { return localStorage.getItem(k) } catch { return null } };
  const pocoMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

  // 1. La pagina entera (y la barra del navegador en el movil) coge el color del trabajo que tienes delante
  const color = $('meta[name=theme-color]');
  let espera;
  const salas = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    clearTimeout(espera);
    espera = setTimeout(() => {
      raiz.dataset.skin = e.target.dataset.s;
      color.content = getComputedStyle(raiz).getPropertyValue('--fondo').trim();
    }, 110);
  }), { rootMargin: '-50% 0px -49.9% 0px' });
  $$('[data-s]').forEach(s => salas.observe(s));

  // 2. La persecucion avanza con el scroll: --p va de 0 (entra por abajo) a 1 (sale por arriba)
  const caza = $('#caza');
  let cerca = false, pedido = false;
  const correr = () => {
    pedido = false;
    const r = caza.getBoundingClientRect();
    caza.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(4));
  };
  new IntersectionObserver(es => { cerca = es[0].isIntersecting }, { rootMargin: '80px' }).observe(caza);
  addEventListener('scroll', () => {
    if (!cerca || pedido || pocoMovimiento.matches) return;
    pedido = true; requestAnimationFrame(correr);
  }, { passive: true });
  if (!pocoMovimiento.matches) correr();

  // 3. Animaciones que pasan una sola vez: el pez de BOAT y la demo de SyncRbx
  const unaVez = (el, hacer, umbral) => {
    const ojo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ojo.disconnect(); hacer() } }), { threshold: umbral });
    ojo.observe(el);
  };
  unaVez($('#cart'), () => $('#cart').classList.add('visto'), .6);
  const pausa = ms => new Promise(r => setTimeout(r, ms));
  const pon = (s, v) => { const e = $(s); e.textContent = v; e.classList.add('on') };
  unaVez($('#demo'), async () => {
    await pausa(500); pon('.a1', 8); await pausa(350); pon('.a2', 8);
    await pausa(1500); $$('.cod em').forEach(e => e.classList.remove('on'));
    pon('.b2', 5); await pausa(350); pon('.b1', 5);
  }, .5);

  // 4. Videos: solo se descargan y se mueven cuando se ven. El boton los para todos y se recuerda.
  const ahorra = navigator.connection && navigator.connection.saveData;
  let quieto = recordado('videos') ? recordado('videos') === 'no' : pocoMovimiento.matches || !!ahorra;
  const videos = $$('video'), aLaVista = new Set();
  const mover = v => { if (aLaVista.has(v) && !quieto) v.play().catch(() => {}); else v.pause() };
  const ojoVideo = new IntersectionObserver(es => es.forEach(e => {
    aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target); mover(e.target);
  }), { threshold: .2 });
  videos.forEach(v => ojoVideo.observe(v));
  const pintarPausa = () => {
    raiz.classList.toggle('quieto', quieto);
    const t = quieto ? ['Play the videos', 'Reproducir los vídeos'] : ['Pause the videos', 'Parar los vídeos'];
    $$('.pausa').forEach(b => b.setAttribute('aria-label', t[raiz.lang === 'es' ? 1 : 0]));
  };
  $$('.pausa').forEach(b => b.onclick = () => { quieto = !quieto; recuerda('videos', quieto ? 'no' : 'si'); pintarPausa(); videos.forEach(mover) });

  // 5. Idioma. Los textos los cambia el CSS; aqui van el titulo y lo que leen los lectores de pantalla.
  const titulo = { en: document.title, es: 'DevManyPB | Desarrollador de Roblox: código, UI y animación' };
  const letreros = $$('[data-es]').map(e => { const a = e.matches('img') ? 'alt' : 'aria-label'; return { e, a, en: e.getAttribute(a), es: e.dataset.es } });
  const idioma = l => {
    raiz.lang = l; document.title = titulo[l];
    letreros.forEach(t => t.e.setAttribute(t.a, t[l]));
    pintarPausa();
  };
  idioma(raiz.lang);
  $('#idioma').onclick = () => { const l = raiz.lang === 'es' ? 'en' : 'es'; idioma(l); recuerda('idioma', l) };

  // 6. Copiar el usuario de Discord
  let vuelve;
  const boton = $('#copiar'), normal = boton.innerHTML;
  boton.onclick = async () => {
    const es = raiz.lang === 'es';
    let t;
    try { await navigator.clipboard.writeText('.devmany'); t = es ? 'Copiado' : 'Copied' }
    catch { getSelection().selectAllChildren($('.nomd')); t = es ? 'Cópialo de aquí' : 'Copy it from here' }
    boton.style.minWidth = boton.offsetWidth + 'px'; boton.textContent = t; $('#aviso').textContent = t;
    clearTimeout(vuelve); vuelve = setTimeout(() => { boton.innerHTML = normal; $('#aviso').textContent = '' }, 2200);
  };

  // 7. Ampliar una captura
  const visor = $('#visor'), grande = visor.querySelector('img');
  const centrar = () => { visor.scrollLeft = (visor.scrollWidth - visor.clientWidth) / 2 };
  grande.onload = centrar;
  $$('.med').forEach(b => b.onclick = () => {
    const o = b.querySelector('img');
    grande.src = o.src; grande.alt = o.alt; visor.showModal(); centrar();
  });
  visor.onclick = () => visor.close();
}
