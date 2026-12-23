(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* Fundo de ondas: linhas finas que se curvam na direção do mouse (ou do dedo). */
  const waves = document.createElement('canvas');
  waves.className = 'waves';
  waves.setAttribute('aria-hidden', 'true');
  document.body.prepend(waves);
  const wctx = waves.getContext('2d');
  if (wctx) {
    const LINES = 7, STEP = 22;
    const colors = ['169,157,242', '196,160,230', '244,169,201'];
    const target = { x: innerWidth * 0.6, y: innerHeight * 0.55 };
    const cur = { ...target };
    let W = 0, H = 0, raf = 0;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = innerWidth; H = innerHeight;
      waves.width = Math.round(W * dpr); waves.height = Math.round(H * dpr);
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };
    const draw = (t) => {
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      wctx.clearRect(0, 0, W, H);
      const amp = Math.min(H * 0.07, 56);
      for (let i = 0; i < LINES; i++) {
        const base = H * (0.46 + i * 0.07);
        wctx.beginPath();
        for (let x = -STEP; x <= W + STEP; x += STEP) {
          const d = x - cur.x;
          const pull = Math.exp(-(d * d) / 60000) * (cur.y - base) * 0.2;
          const y = base + Math.sin(x * 0.0032 + t * 0.00018 + i * 0.6) * (amp + i * 5) + pull;
          if (x === -STEP) wctx.moveTo(x, y); else wctx.lineTo(x, y);
        }
        wctx.strokeStyle = `rgba(${colors[i % 3]},${0.16 + (i % 3) * 0.07})`;
        wctx.lineWidth = i === 3 ? 1.8 : 1.1;
        wctx.stroke();
      }
    };
    const loop = (t) => { draw(t); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && !document.hidden && !reduce.matches) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    addEventListener('pointermove', (e) => { target.x = e.clientX; target.y = e.clientY; }, { passive: true });
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    reduce.addEventListener('change', () => { stop(); resize(); start(); });
    resize();
    start();
  }

  /* Relógio da barra de menus (home). */
  const clocks = document.querySelectorAll('[data-clock]');
  if (clocks.length) {
    const long = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const short = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const tick = () => {
      const now = new Date();
      clocks.forEach((c) => { c.textContent = c.dataset.clock === 'short' ? short.format(now) : long.format(now).replace(/\./g, '').replace(',', ''); });
    };
    tick();
    setInterval(tick, 20000);
  }

  /* Janelas da home: cada ícone abre um <dialog>; o endereço (#pulso, #sobre...) abre direto. */
  /* Widget "Em destaque": troca de projeto a cada 6 s; pausa com o mouse em cima, com foco ou com a aba escondida. */
  const feat = document.querySelector('[data-featured]');
  if (feat) {
    const slides = [...feat.querySelectorAll('.slide')];
    const dots = [...feat.querySelectorAll('.dots button')];
    let cur = 0;
    let paused = false;
    const show = (i) => {
      cur = (i + slides.length) % slides.length;
      slides.forEach((sl, k) => {
        const on = k === cur;
        sl.classList.toggle('on', on);
        sl.toggleAttribute('aria-hidden', !on);
        sl.querySelector('button').tabIndex = on ? 0 : -1;
        const img = sl.querySelector('img');
        if (on && img.loading === 'lazy') img.loading = 'eager';
      });
      dots.forEach((d, k) => (k === cur ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    };
    let last = 0;
    const go = (i) => { last = Date.now(); show(i); };
    dots.forEach((d, k) => d.addEventListener('click', () => go(k)));
    feat.querySelector('.prev').addEventListener('click', () => go(cur - 1));
    feat.querySelector('.next').addEventListener('click', () => go(cur + 1));
    feat.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    });
    let x0 = null;
    const stage = feat.querySelector('.stage');
    stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    });
    stage.addEventListener('touchcancel', () => { x0 = null; });
    ['pointerenter', 'focusin'].forEach((ev) => feat.addEventListener(ev, () => { paused = true; }));
    ['pointerleave', 'focusout'].forEach((ev) => feat.addEventListener(ev, () => { paused = false; }));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setInterval(() => { if (!paused && !document.hidden && Date.now() - last > 9000 && !document.querySelector('dialog[open]')) show(cur + 1); }, 6000);
    }
  }

  const wins = [...document.querySelectorAll('dialog.win')];
  if (wins.length) {
    const alias = { trajetoria: 'sobre', projetos: '' };
    const open = (id) => {
      const d = document.getElementById(id in alias ? alias[id] : id);
      if (!(d instanceof HTMLDialogElement) || d.open) return;
      wins.forEach((w) => w.open && w.close());
      d.showModal();
      d.querySelector('.win-body').scrollTop = 0;
      history.replaceState(null, '', '#' + d.id);
    };
    document.querySelectorAll('[data-win]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); open(b.dataset.win); }));
    wins.forEach((d) => {
      d.addEventListener('close', () => history.replaceState(null, '', location.pathname + location.search));
      d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
      d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => d.close()));
    });
    const fromHash = () => { if (location.hash.length > 1) open(decodeURIComponent(location.hash.slice(1))); };
    fromHash();
    addEventListener('hashchange', fromHash);
  }

  /* Índice lateral: marca o item visível. */
  const indexLinks = [...document.querySelectorAll('.index a')];
  if (indexLinks.length) {
    const targets = indexLinks.map((a) => document.getElementById(a.hash.slice(1))).filter(Boolean);
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      indexLinks.forEach((a) => a.setAttribute('aria-current', String(a.hash === '#' + e.target.id)));
    }), { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach((t) => io.observe(t));
  }

  /* Vídeos: só carregam perto da tela, tocam mudos e param com "reduzir movimento". */
  const videos = document.querySelectorAll('video[data-src]');
  if (videos.length) {
    const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting && v.dataset.src && !v.getAttribute('src')) v.src = v.dataset.src;
      if (!v.getAttribute('src')) return;
      if (e.isIntersecting && !reduce.matches) v.play().catch(() => {});
      else v.pause();
    }), { rootMargin: '200px' });
    videos.forEach((v) => vio.observe(v));
  }

  /* Currículo: o botão só fica ativo quando o PDF existe na pasta assets/docs/. */
  const cvLinks = document.querySelectorAll('[data-cv]');
  if (cvLinks.length) {
    const disable = () => cvLinks.forEach((a) => {
      a.setAttribute('aria-disabled', 'true');
      a.removeAttribute('href');
      a.removeAttribute('download');
      const label = a.querySelector('[data-cv-label]') || a;
      label.textContent = a.dataset.cvOff || 'Currículo em breve';
    });
    fetch(cvLinks[0].getAttribute('href'), { method: 'HEAD' })
      .then((r) => { if (!r.ok) disable(); })
      .catch(disable);
  }

  /* Copiar e-mail, com mailto como alternativa. */
  const toast = document.querySelector('.toast');
  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const text = b.dataset.copy;
    const legacyCopy = () => {
      const t = Object.assign(document.createElement('textarea'), { value: text });
      t.setAttribute('readonly', '');
      t.style.cssText = 'position:fixed;opacity:0';
      b.append(t);
      t.select();
      const ok = document.execCommand('copy');
      t.remove();
      return ok;
    };
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      if (!legacyCopy()) { location.href = 'mailto:' + text; return; }
    }
    if (!toast) return;
    (b.closest('dialog') || document.body).append(toast);
    toast.textContent = 'E-mail copiado';
    toast.classList.add('on');
    setTimeout(() => toast.classList.remove('on'), 1800);
  }));

  /* Testador da fonte Pedro Hand (página fonte-autoral.html). */
  const fontText = document.getElementById('font-text');
  const fontSize = document.getElementById('font-size');
  const fontSizeOut = document.getElementById('font-size-value');
  if (fontText && fontSize) {
    fontSize.addEventListener('input', () => {
      fontText.style.fontSize = fontSize.value + 'px';
      if (fontSizeOut) fontSizeOut.value = fontSize.value + ' px';
    });
  }

  /* Filtro por categoria da Coleção (página colecao.html). */
  const archiveButtons = [...document.querySelectorAll('[data-archive-filter]')];
  const archiveSections = [...document.querySelectorAll('[data-archive-section]')];
  const archiveStatus = document.getElementById('archive-status');
  if (archiveButtons.length && archiveSections.length) {
    archiveButtons.forEach((button) => button.addEventListener('click', () => {
      const category = button.dataset.archiveFilter;
      archiveButtons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      archiveSections.forEach((section) => {
        section.hidden = category !== 'Todas' && section.dataset.archiveSection !== category;
      });
      if (archiveStatus) {
        archiveStatus.textContent = category === 'Todas' ? 'Todas as categorias' : button.textContent;
      }
    }));
  }
})();
