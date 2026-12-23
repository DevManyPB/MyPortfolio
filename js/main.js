// Portfolio de DevManyPB. Sin librerias. Si este archivo falla, la pagina se ve entera igual.
(async () => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const raiz = document.documentElement, pausa = ms => new Promise(r => setTimeout(r, ms));
  // deja pintar un cuadro antes de seguir: la primera pantalla y los toques no esperan a este archivo
  const respiro = () => new Promise(r => document.hidden ? setTimeout(r) : requestAnimationFrame(() => setTimeout(r)));
  const mete = (donde, html) => donde.insertAdjacentHTML('beforeend', html);
  const recuerda = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
  const recordado = k => { try { return localStorage.getItem(k) } catch { return null } };
  const poco = matchMedia('(prefers-reduced-motion: reduce)').matches;   // pide menos movimiento: no se anima nada
  const MUERTO = 'cubic-bezier(.5, 0, .95, .6)';   // caida que acaba en seco
  await respiro();

  // ==================== LO IMPORTANTE ====================

  // 1. La pagina entera coge el color del trabajo que tienes delante. El color nuevo entra barriendo con la linea inclinada.
  const barra = $('.barra'), nav = $('.barra nav'), ficha = $('.ficha'), xp = $('.xp i'), tema = $('meta[name=theme-color]');
  document.body.insertAdjacentHTML('afterbegin', '<div class="piel" aria-hidden="true" hidden><i></i></div><div class="tajo" aria-hidden="true"></div>');
  const piel = $('.piel'), hoja = $('.piel i'), estilo = getComputedStyle(raiz);
  let vuelo, cambio, actual = 'gris', puesta = null, alturaAntes = scrollY, bajando = true;
  // el color de los textos cambia una sola vez, a mitad del barrido: asi no se recalcula la pagina en cada cuadro
  // y solo en las secciones que se ven; las demas lo cogen al asomar
  const secciones = $$('[data-s]'), NOMBRE = { gris: 'gris', ragdoll: 'cesped', boat: 'mar', noche: 'noche', sync: 'tinta', pro: 'pro' };
  const COLOR = {}; for (const n in NOMBRE) COLOR[n] = estilo.getPropertyValue('--' + NOMBRE[n]).trim();
  let puesto = 'gris';
  const asentar = () => {
    const seVen = secciones.filter(s => { const r = s.getBoundingClientRect(); return r.top < innerHeight + 80 && r.bottom > -80 });
    puesto = actual; raiz.style.backgroundColor = COLOR[puesto]; barra.dataset.skin = puesto;
    seVen.forEach(s => s.dataset.skin = puesto);
  };
  const pintar = (skin, barrer) => {
    if (actual === skin) return;
    const antes = actual; actual = skin; clearTimeout(cambio); if (vuelo) vuelo.cancel();
    hoja.dataset.skin = skin; piel.dataset.skin = antes; piel.hidden = !barrer || poco;
    tema.content = COLOR[skin];
    if (piel.hidden) return asentar();
    vuelo = hoja.animate({ transform: [`translateX(${bajando ? 103 : -103}%) skewX(-7.5deg)`, 'translateX(0) skewX(-7.5deg)'] }, { duration: 640, easing: 'cubic-bezier(.65, 0, .2, 1)' });
    cambio = setTimeout(asentar, 280);
    vuelo.onfinish = () => { piel.hidden = true };
  };
  // la ficha del menu se desliza hasta la seccion que miras y coge su color
  const mostrarFicha = a => {
    const x = a && a.offsetLeft, w = a && a.offsetWidth;   // primero medir y luego cambiar: asi se calcula una sola vez
    $$('a', nav).forEach(e => e.classList.toggle('puesta', e === a));
    ficha.classList.toggle('si', !!a);
    if (!a) return;
    ficha.style.translate = x + 'px'; ficha.style.width = w + 'px';
    ficha.style.setProperty('--fc', a.style.getPropertyValue('--c')); nav.style.setProperty('--fx', a.style.getPropertyValue('--ct'));
  };
  const estoyEn = s => {
    puesta = $(`a[href="#${s.dataset.n || s.id}"]`, nav); mostrarFicha(puesta);
    $$('a', nav).forEach(a => a === puesta ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  nav.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse') mostrarFicha(a) });
  nav.addEventListener('pointerleave', () => mostrarFicha(puesta));
  let espera, primera = true;
  const salas = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const ya = primera; primera = false; clearTimeout(espera);
    espera = setTimeout(() => { pintar(e.target.dataset.s, !ya); estoyEn(e.target) }, ya ? 0 : 90);
  }), { rootMargin: '-50% 0px -49.9% 0px' });
  secciones.forEach(s => salas.observe(s));

  // 2. Al bajar: la barra se recoge, sube la experiencia y avanza la persecucion (--p va de 0 a 1)
  const caza = $('#caza');
  const sola = !poco && CSS.supports('animation-timeline: scroll()');   // si el navegador sabe, la experiencia la mueve el CSS
  let pedido = false, total = 1;
  new ResizeObserver(() => { total = Math.max(1, raiz.scrollHeight - innerHeight); mostrarFicha(puesta) }).observe(document.body);
  const alMover = () => {
    pedido = false;
    const y = scrollY, r = !poco && caza.classList.contains('vivo') && caza.getBoundingClientRect();
    bajando = y >= alturaAntes; alturaAntes = y;
    if (!sola) xp.style.setProperty('--xp', Math.min(1, y / total).toFixed(4));
    barra.classList.toggle('baja', y > 120);
    if (r) caza.style.setProperty('--p', Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(4));
  };
  const pideMover = () => { if (!pedido) { pedido = true; requestAnimationFrame(alMover) } };
  addEventListener('scroll', pideMover, { passive: true });

  // 3. Videos: se bajan una pantalla antes de llegar y solo se mueven a la vista. El boton lo para todo y se recuerda.
  const red = navigator.connection || {}, elegido = recordado('videos');
  let quieto = elegido ? elegido === 'no' : poco;
  let ahorra = !elegido && !!(red.saveData || /2g|3g/.test(red.effectiveType || '') || red.downlink < 1.2);   // con poca red se queda la foto
  const videos = $$('video'), aLaVista = new Set();
  const mover = v => { if (aLaVista.has(v) && !quieto && !ahorra) v.play().catch(() => {}); else v.pause() };
  const cercaVideo = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && !quieto && !ahorra) { e.target.preload = 'auto'; cercaVideo.unobserve(e.target) }
  }), { rootMargin: '90% 0px' });
  const ojoVideo = new IntersectionObserver(es => es.forEach(e => {
    aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target); mover(e.target);
  }), { threshold: .15 });
  videos.forEach(v => { v.addEventListener('playing', () => v.classList.add('ya'), { once: true }); ojoVideo.observe(v) });
  const pintarPausa = () => {
    raiz.classList.toggle('quieto', quieto); raiz.classList.toggle('fijos', quieto || ahorra);
    const t = quieto || ahorra ? ['Play the animations', 'Reproducir las animaciones'] : ['Pause the animations', 'Parar las animaciones'];
    $$('.pausa').forEach(b => b.setAttribute('aria-label', t[raiz.lang === 'es' ? 1 : 0]));
  };
  $$('.pausa').forEach(b => b.onclick = () => { quieto = !(quieto || ahorra); ahorra = false; recuerda('videos', quieto ? 'no' : 'si'); pintarPausa(); videos.forEach(mover) });
  // no compiten con la primera pantalla: empiezan a prepararse cuando ya esta todo lo de arriba
  const alTerminar = f => document.readyState === 'complete' ? f() : addEventListener('load', f, { once: true });
  alTerminar(() => videos.forEach(v => cercaVideo.observe(v)));

  // 4. Idioma. Los textos los cambia el CSS; aqui van el titulo y lo que leen los lectores de pantalla.
  const titulo = { en: document.title, es: 'DevManyPB | Desarrollador de Roblox: código, UI y animación' };
  const letreros = $$('[data-es]').map(e => { const a = e.matches('img') ? 'alt' : 'aria-label'; return { e, a, en: e.getAttribute(a), es: e.dataset.es } });
  const idioma = l => {
    raiz.lang = l; document.title = titulo[l];
    letreros.forEach(t => t.e.setAttribute(t.a, t[l]));
    $$('.idiomas button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
    pintarPausa(); mostrarFicha(puesta);
  };
  $$('.idiomas button').forEach(b => b.onclick = () => { idioma(b.dataset.l); recuerda('idioma', b.dataset.l) });
  idioma(raiz.lang);

  // 5. Menu de movil
  const menu = $('#menu');
  $('.abre').onclick = () => { menu.showModal(); raiz.classList.add('fijo') };
  menu.onclose = () => raiz.classList.remove('fijo');
  $('.cierra').onclick = () => menu.close();

  // 6. Saltar a una seccion: el destino entra detras de la linea inclinada, sin recorrer la pagina
  const saltar = destino => {
    const ir = () => { destino.scrollIntoView({ behavior: 'instant' }); if (destino.dataset.s) { primera = false; pintar(destino.dataset.s); estoyEn(destino) } };
    destino.tabIndex = -1; clearTimeout(espera);
    if (poco || !document.startViewTransition) { ir(); destino.focus({ preventScroll: true }); return }
    const baja = destino.getBoundingClientRect().top > 0;
    const t = document.startViewTransition(() => { raiz.dataset.vt = ''; ir() });
    t.ready.then(() => {
      const o = { duration: 600, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'both' }, x = (n, c) => `calc(${n}vw + ${c}vh)`, corte = n => baja
        ? `polygon(${x(n, 6.6)} 0, 140vw 0, 140vw 100%, ${x(n, -6.6)} 100%)` : `polygon(-40vw 0, ${x(n, 6.6)} 0, ${x(n, -6.6)} 100%, -40vw 100%)`;
      const [a, b] = baja ? [112, -12] : [-12, 112];
      raiz.animate({ clipPath: [corte(a), corte(b)] }, { ...o, pseudoElement: '::view-transition-new(root)' });
      $('.tajo').animate({ transform: [a, b].map(n => `translateX(calc(${n}vw - ${baja ? 0 : 19}px)) skewX(-7.5deg)`) }, o);
    }).catch(() => {});
    t.finished.finally(() => { delete raiz.dataset.vt; $('.tajo').getAnimations().forEach(a => a.cancel()); destino.focus({ preventScroll: true }) });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('saltar') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const destino = $(a.getAttribute('href'));
    if (!destino) return;
    e.preventDefault(); if (menu.open) menu.close();
    history.pushState(null, '', a.getAttribute('href')); saltar(destino);
  });

  // 7. Copiar el usuario de Discord, con fiesta
  let vuelve;
  const boton = $('#copiar'), normal = boton.innerHTML, cta = $('.cta'), usuario = $('.nomd');
  const fiesta = () => {
    if (poco || quieto) return;
    const c = cta.getBoundingClientRect(), b = boton.getBoundingClientRect(), x = b.left + b.width / 2 - c.left, y = b.top - c.top;
    for (let i = 0; i < 30; i++) {
      const p = document.createElement('i'); p.className = 'papel';
      p.style.cssText = `left:${x}px;top:${y}px;background:${['#B2F05B', '#134FD7', '#fff', '#FB0811', '#FF7BF3'][i % 5]}`; cta.append(p);
      const vx = (Math.random() - .62) * 560, vy = -140 - Math.random() * 260, g = (Math.random() - .5) * 1100;
      p.animate([{ transform: 'scale(.3)', easing: 'cubic-bezier(.1, .7, .5, 1)' }, { transform: `translate(${vx * .6}px, ${vy}px) rotate(${g * .5}deg)`, offset: .4, easing: 'cubic-bezier(.4, 0, .9, .7)' }, { transform: `translate(${vx}px, 170px) rotate(${g}deg)`, opacity: 1, offset: .92 }, { transform: `translate(${vx}px, 190px) rotate(${g}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500 }).onfinish = () => p.remove();
    }
    usuario.animate([{ transform: 'none' }, { transform: 'translateY(-.13em) rotate(-2deg)', offset: .3 }, { transform: 'scale(1.02, .9)', offset: .62 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
  };
  boton.onclick = async () => {
    const es = raiz.lang === 'es';
    let t;
    try { await navigator.clipboard.writeText('.devmany'); t = es ? 'Copiado' : 'Copied'; fiesta() }
    catch { getSelection().selectAllChildren(usuario); t = es ? 'Cópialo de aquí' : 'Copy it from here' }
    boton.style.minWidth = boton.offsetWidth + 'px'; boton.textContent = t; $('#aviso').textContent = t;
    clearTimeout(vuelve); vuelve = setTimeout(() => { boton.innerHTML = normal; $('#aviso').textContent = '' }, 2200);
  };

  // 8. Ampliar una captura: la miniatura crece hasta llenar la pantalla
  const visor = $('#visor'), grande = $('img', visor);
  const centrar = () => { visor.scrollLeft = (visor.scrollWidth - visor.clientWidth) / 2 };
  grande.onload = centrar;
  const cambiaVisor = (mini, hacer, abre) => {
    if (poco || !document.startViewTransition) return hacer();
    raiz.dataset.vc = ''; (abre ? mini : grande).style.viewTransitionName = 'captura';
    const t = document.startViewTransition(() => { hacer(); (abre ? mini : grande).style.viewTransitionName = ''; (abre ? grande : mini).style.viewTransitionName = 'captura' });
    t.finished.finally(() => { mini.style.viewTransitionName = grande.style.viewTransitionName = ''; delete raiz.dataset.vc });
  };
  let abierta;
  $$('.med').forEach(b => b.onclick = () => {
    abierta = $('img', b); const g = b.dataset.g;
    cambiaVisor(abierta, () => { grande.src = g ? (/avif/.test(abierta.currentSrc) ? g + '.avif' : g + '.webp') : abierta.currentSrc || abierta.src; grande.alt = abierta.alt; visor.showModal(); centrar() }, true);
  });
  visor.onclick = () => cambiaVisor(abierta, () => visor.close(), false);

  // ==================== LAS ANIMACIONES ====================

  await respiro();

  // Parte un titulo en letras sin que se note: guarda el hueco propio de cada par (la A y la T van mas juntas)
  const lapiz = document.createElement('canvas').getContext('2d'), ancho = t => lapiz.measureText(t).width;
  lapiz.font = `400 200px ${getComputedStyle($('.nomr')).fontFamily}`;
  const partir = el => {
    const txt = el.textContent;
    let i = 0;
    const palabra = p => `<span class="pal">${[...p].map((c, n) => {
      const hueco = n ? (ancho(p[n - 1] + c) - ancho(p[n - 1]) - ancho(c)) / 200 : 0;
      return `<i class="letra" style="--i:${i++}${Math.abs(hueco) > .002 ? `;margin-left:${hueco.toFixed(4)}em` : ''}">${c}</i>`;
    }).join('')}</span>`;
    el.innerHTML = `<span class="sr">${txt}</span><span aria-hidden="true">${txt.split(' ').map(palabra).join(' ')}</span>`;
    return $$('.letra', el);
  };
  const letrasListas = document.fonts.load("1em 'Special Gothic Expanded One'").catch(() => {});

  const unaVez = (el, hacer, umbral = .5) => {
    const ojo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ojo.disconnect(); hacer() } }), { threshold: umbral });
    ojo.observe(el);
  };

  // lo que se mueve en bucle solo trabaja mientras se ve
  const zonas = $$('[data-s], .caza, .cart');
  const ojoVivo = new IntersectionObserver(es => {
    es.forEach(e => {
      e.target.classList.toggle('vivo', e.isIntersecting);
      if (e.isIntersecting && e.target.dataset.s) e.target.dataset.skin = puesto;
      if (e.target === caza) pideMover();
    });
    if (!poco) raiz.classList.add('anima');
  }, { rootMargin: '80px' });
  zonas.forEach(z => ojoVivo.observe(z));

  if (!poco) {
    // 9. Las fotos se descubren al llegar, siguiendo la inclinacion de la linea
    // (solo las que aun no se ven: si recargas a media pagina, lo que tienes delante no se esconde)
    const descubrir = new IntersectionObserver(es => es.forEach(({ target: t, isIntersecting, boundingClientRect: r }) => {
      if (!isIntersecting && r.top >= 0) return t.matches('.k') || t.classList.add('rv');
      descubrir.unobserve(t);
      const foto = $('img', t), abre = () => t.classList.add('v');
      if (!t.matches('.k, .rv')) return;
      if (foto && !foto.complete) Promise.race([foto.decode().catch(() => {}), pausa(900)]).then(abre); else abre();   // con poca red espera un poco a la foto
    }), { rootMargin: '0px 0px -2% 0px' });
    $$('.med, .med2, #otros picture, .sec').forEach(e => {
      const caja = e.closest('figure, li'); if (caja) e.style.setProperty('--i', [...caja.parentElement.children].indexOf(caja) % 3);
      descubrir.observe(e);
    });
    $$('.frase .k').forEach((k, i) => { k.style.setProperty('--i', i); descubrir.observe(k) });
    unaVez($('.fin .duo'), () => $('.fin .dos').classList.add('v'), .35);

    // 10. Las dos miniaturas de la portada viven: dinero, rayos y agua
    const vida = (foto, html) => mete($(foto), `<div class="vida" aria-hidden="true">${html}</div>`);
    const rayos = ['M1040 300L985 268 1000 236 938 205M1440 430L1490 452 1484 412 1556 392', 'M980 420L930 398 938 366 872 340M1350 660L1400 690 1392 724 1450 770', 'M1030 640L975 655 985 690 905 712M1360 280L1412 262 1400 226 1462 196'];
    vida('.portada .uno .foto', rayos.map((d, i) => `<svg class="rayo" viewBox="0 0 1600 900" style="animation-duration:${1.7 + i * .6}s;animation-delay:-${i * .35}s"><path d="${d}"/><path d="${d}"/></svg>`).join('')
      + [['+$10', 5, 64, 2.3], ['+$53.8B', 55, 70, 1.9], ['+$53.8B', 77, 64, .7]].map(([t, x, y, r]) => `<b class="t mas" style="left:${x}%;top:${y}%;animation-delay:-${r}s">${t}</b>`).join(''));
    vida('.portada .dos .foto', Array.from({ length: 11 }, (_, i) => `<i class="gota" style="left:${80 + (i * 37 % 15)}%;top:${84 + i % 4}%;scale:${.6 + (i * 5 % 7) / 9};--dx:calc(${(i % 2 ? 1 : -1) * (1 + i * 7 % 5)} * var(--u));--dy:calc(${-4 - i * 11 % 6} * var(--u));animation-delay:-${(i * .37).toFixed(2)}s;animation-duration:${1.5 + i % 3 * .3}s"></i>`).join(''));

    // al pasar el raton, el juego que miras empuja la linea (--e la mueve)
    const choque = $('.portada .duo');
    if (matchMedia('(hover: hover)').matches) { choque.onpointerover = e => choque.style.setProperty('--e', e.target.closest('.uno') ? 4 : -4); choque.onpointerleave = () => choque.style.removeProperty('--e') }

    // 11. Steal A Ragdoll: el avatar aterriza en el titulo, el golpe corre por las letras y cada letra cae si la tocas
    const av = $('.yo .av'); av.style.visibility = 'hidden'; av.style.animation = 'none';
    letrasListas.then(() => {
      $$('h1 .onda').forEach(partir);
      const letras = partir($('.nomr'));
      partir($('.nomb'));
      const temblor = x => letras.forEach(l => {
        const r = l.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - x), f = Math.max(.3, 1 - d / 1000);
        l.animate([{ transform: 'none' }, { transform: `translateY(${-.19 * f}em) rotate(${(r.left < x ? -7 : 7) * f}deg)`, offset: .32 }, { transform: 'scaleY(.92)', offset: .66 }, { transform: 'none' }], { duration: 560, delay: d * .5, easing: 'ease-out' });
      });
      const aplasta = () => {
        const r = av.getBoundingClientRect(); temblor(r.left + r.width / 2);
        return av.animate([{ transform: 'scale(1.16, .76)' }, { transform: 'scale(.94, 1.08)', offset: .34 }, { transform: 'scale(1.03, .97)', offset: .64 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }).finished;
      };
      let ocupado = true;
      unaVez(av, async () => {
        av.style.visibility = '';
        await av.animate([{ transform: `translateY(${-av.getBoundingClientRect().bottom - 60}px) rotate(-16deg)` }, { transform: 'none' }], { duration: 560, easing: MUERTO }).finished;
        await aplasta(); ocupado = false;
      }, .55);
      av.onclick = async () => {
        if (ocupado || quieto) return; ocupado = true;
        await av.animate([{ transform: 'none', transformOrigin: '50% 60%', easing: 'cubic-bezier(.1, .7, .5, 1)' }, { transform: 'translateY(-58%) rotate(-210deg)', transformOrigin: '50% 60%', offset: .5, easing: MUERTO }, { transform: 'rotate(-360deg)', transformOrigin: '50% 60%' }], { duration: 820 }).finished;
        await aplasta(); ocupado = false;
      };
      const tumbar = e => {
        const l = e.target.closest('.letra');
        if (!l || quieto || l.dataset.c) return;
        l.dataset.c = 1;
        const g = (Math.random() < .5 ? -1 : 1) * (55 + Math.random() * 40), suelo = `translate(${g / 330}em, .03em) rotate(${g}deg)`;
        l.animate([{ transform: 'none', easing: 'cubic-bezier(.1, .7, .4, 1)' }, { transform: `translate(${g / 500}em, -.3em) rotate(${g * .55}deg)`, offset: .17, easing: MUERTO }, { transform: suelo, offset: .36 }, { transform: `translate(${g / 330}em, -.05em) rotate(${g * .93}deg)`, offset: .43 }, { transform: suelo, offset: .5 }, { transform: suelo, offset: .68, easing: 'cubic-bezier(.3, 1.6, .5, 1)' }, { transform: 'none' }], { duration: 1500 }).onfinish = () => delete l.dataset.c;
      };
      $('.nomr').addEventListener('pointerover', tumbar); $('.nomr').addEventListener('pointerdown', tumbar);

      // SyncRbx: las dos mitades del nombre se encajan
      const s = partir($('.noms')), grupos = [s.slice(0, 4), s.slice(4)];
      s.forEach(l => l.style.visibility = 'hidden');
      unaVez($('.noms'), () => grupos.forEach((g, n) => g.forEach(l => {
        const x = n ? 1 : -1; l.style.visibility = '';
        l.animate([{ transform: `translateX(${x * 62}vw)`, easing: MUERTO }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: `translateX(${x * .1}em)`, offset: .64, easing: 'ease-in-out' }, { transform: `translateX(${x * -.015}em)`, offset: .82 }, { transform: 'none' }], { duration: 960 });
      })), .4);
    });
    // polvo detras de cada corredor
    $$('img', caza).forEach((im, n) => { const e = im.style, v = k => e.getPropertyValue(k); for (let i = 0; i < 2; i++) mete(caza, `<i class="polvo" style="--x:${v('--x')};--xm:${v('--xm')};--v:${v('--v')};--dx:${9 + i * 3 + n % 2 * 2}vw;animation-delay:-${(n * .23 + i * .45).toFixed(2)}s"></i>`) });

    // 12. BOAT: el pez salta del agua y salpica, y las cifras giran
    unaVez($('#cart'), () => $('#cart').classList.add('visto'), .45);
    mete($('.agua'), Array.from({ length: 9 }, (_, i) => `<i class="salpica" style="right:${.98 + i * .045}em;--dx:${((i - 4) * .055).toFixed(3)}em;--dy:${(-.2 - i * 7 % 5 * .05).toFixed(2)}em;scale:${.6 + i % 3 * .3}"></i>`).join(''));
    $$('.cifras b').forEach(b => {
      const n = b.textContent;
      unaVez(b, () => {
        const anchos = [...n].map(c => { b.textContent = c; const r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width });
        b.innerHTML = `<span class="sr">${n}</span>` + [...n].map((c, i) => `<i aria-hidden="true" style="width:${anchos[i]}px">${Array.from({ length: +c + 11 }, (_, k) => k % 10).join('<br>')}</i>`).join('');
        b.classList.add('rueda');
        Promise.all($$(':scope > i', b).map((r, i) => r.animate({ transform: ['none', `translateY(${-(+n[i] + 10) * .85}em)`] }, { duration: 1100 + i * 350, easing: 'cubic-bezier(.15, .85, .2, 1.03)', fill: 'forwards' }).finished)).then(() => { b.classList.remove('rueda'); b.textContent = n });
      }, .6);
    });
    mete($('.pano'), Array.from({ length: 6 }, (_, i) => `<svg class="cora" viewBox="0 0 32 30" aria-hidden="true" style="left:${42 + (i * 17 % 13)}%;top:${34 + i % 3 * 5}%;--dx:${(i % 2 ? 1 : -1) * (2 + i % 3)}vw;animation-delay:-${(i * .9).toFixed(1)}s">${['#1B1016" stroke="#1B1016" stroke-width="5', '#FF4F87" stroke="#fff" stroke-width="2.4'].map(f => `<path d="M16 25.5C7.5 18.5 5 14 5 10.3A5.8 5.8 0 0 1 16 8a5.8 5.8 0 0 1 11 2.3C27 14 24.5 18.5 16 25.5Z" stroke-linejoin="round" fill="${f}"/>`).join('')}</svg>`).join(''));

    // 13. Las capturas se inclinan hacia el raton
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) $$('.med').forEach(m => {
      const fuerza = m.classList.contains('entera') ? 3 : 7;
      m.onpointermove = e => {
        const r = m.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, p = (k, v) => m.style.setProperty(k, v);
        p('--ry', (x - .5) * fuerza + 'deg'); p('--rx', (.5 - y) * fuerza + 'deg'); p('--es', 1.015); p('--bx', x * 100 + '%'); p('--by', y * 100 + '%'); m.classList.add('toca');
      };
      m.onpointerleave = () => { m.classList.remove('toca'); ['--rx', '--ry', '--es'].forEach(k => m.style.removeProperty(k)) };
    });
  }

  // 14. La demo de SyncRbx: cambias un numero en un lado y viaja al otro, sin parar mientras la miras
  const demo = $('#demo'), sync = $('#sync'), pon = (e, v) => { e.textContent = v; e.classList.add('on') };
  const cambios = [['.a1', '.a2', 8], ['.b2', '.b1', 5], ['.a1', '.a2', 7], ['.b2', '.b1', 6]];
  const enviar = async (de, a) => {
    if (poco) return;
    const c = demo.getBoundingClientRect(), p = de.getBoundingClientRect(), q = a.getBoundingClientRect(), b = document.createElement('i'); b.className = 'paq'; demo.append(b);
    const en = r => [r.left - c.left, r.top - c.top + r.height * .15], [x1, y1] = en(p), [x2, y2] = en(q), alto = Math.min(70, 26 + Math.abs(x2 - x1) * .08);
    await b.animate([{ transform: `translate(${x1}px, ${y1}px) scale(.4)`, easing: 'cubic-bezier(.3, .4, .6, 1)' }, { transform: `translate(${(x1 + x2) / 2}px, ${(y1 + y2) / 2 - alto}px) rotate(180deg)`, offset: .5, easing: 'cubic-bezier(.4, 0, .7, .6)' }, { transform: `translate(${x2}px, ${y2}px) rotate(360deg) scale(.4)` }], 520).finished;
    b.remove();
  };
  unaVez(demo, async () => {
    for (let n = 0; ; n = (n + 1) % cambios.length) {
      while (!sync.classList.contains('vivo') || quieto && n % 2 === 0 && n) await pausa(400);
      const [de, a, v] = cambios[n], x = $(de), y = $(a);
      await pausa(n ? 250 : 500); $$('.cod em').forEach(e => e.classList.remove('on'));
      pon(x, v); await pausa(160); await enviar(x, y); pon(y, v);
      if (poco && n === 1) return;
      await pausa(1500);
    }
  }, .5);
})();
