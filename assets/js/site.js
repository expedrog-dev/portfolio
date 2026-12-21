(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* Barra superior: fica sólida assim que a página rola. */
  const bar = document.querySelector('.bar');
  if (bar) {
    const onScroll = () => bar.classList.toggle('solid', window.scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* Abertura da home: grade de pontos que reage ao cursor; a mira encaixa sempre na grade. */
  const canvas = document.getElementById('grid');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d', { alpha: false });
    const host = canvas.parentElement;
    const GAP = 28;
    const RADIUS = 160;
    const C = { ink: [11, 12, 16], wine: [142, 42, 65], navy: [35, 52, 88], dotA: [226, 163, 178], dotB: [169, 188, 228] };
    const ptr = { x: 0, y: 0, tx: 0, ty: 0, gx: 0, gy: 0, active: false };
    const t0 = performance.now();
    let w = 0, h = 0, raf = 0, visible = true;

    const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
    const blob = (x, y, r, c, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(c, a));
      g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    };

    const draw = (now) => {
      const still = reduce.matches;
      const t = still ? 0 : (now - t0) / 1000;
      if (!ptr.active && !still) {
        ptr.tx = w * (0.62 + 0.22 * Math.sin(t * 0.21));
        ptr.ty = h * (0.42 + 0.18 * Math.sin(t * 0.33 + 1));
      }
      const ease = still ? 1 : 0.08;
      ptr.x += (ptr.tx - ptr.x) * ease;
      ptr.y += (ptr.ty - ptr.y) * ease;

      ctx.fillStyle = rgba(C.ink, 1);
      ctx.fillRect(0, 0, w, h);
      const big = Math.max(w, h);
      blob(w * (0.78 + 0.06 * Math.sin(t * 0.17)), h * (0.28 + 0.08 * Math.cos(t * 0.13)), big * 0.55, C.wine, 0.55);
      blob(w * (0.18 + 0.06 * Math.cos(t * 0.11)), h * (0.85 + 0.05 * Math.sin(t * 0.15)), big * 0.6, C.navy, 0.7);
      blob(ptr.x, ptr.y, RADIUS * 2.2, mix(C.wine, C.navy, ptr.x / Math.max(w, 1)), 0.45);

      const ox = (w % GAP) / 2;
      const oy = (h % GAP) / 2;
      const r2 = RADIUS * RADIUS;
      for (let y = oy; y <= h; y += GAP) {
        for (let x = ox; x <= w; x += GAP) {
          const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy;
          const k = d2 < r2 * 4 ? Math.exp(-d2 / (2 * r2)) : 0;
          const s = 1 + k * 1.6;
          ctx.fillStyle = rgba(mix(C.dotB, C.dotA, x / w), 0.13 + k * 0.6);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }

      const snap = still ? 1 : 0.25;
      ptr.gx += (ox + Math.round((ptr.x - ox) / GAP) * GAP - ptr.gx) * snap;
      ptr.gy += (oy + Math.round((ptr.y - oy) / GAP) * GAP - ptr.gy) * snap;
      if (ptr.active) {
        ctx.fillStyle = 'rgba(242,240,235,0.10)';
        ctx.fillRect(Math.round(ptr.gx), 0, 1, h);
        ctx.fillRect(0, Math.round(ptr.gy), w, 1);
        ctx.strokeStyle = 'rgba(242,240,235,0.55)';
        ctx.strokeRect(Math.round(ptr.gx) - 4.5, Math.round(ptr.gy) - 4.5, 9, 9);
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!ptr.active) { ptr.x = ptr.tx = w * 0.7; ptr.y = ptr.ty = h * 0.4; }
      draw(performance.now());
    };
    const loop = (now) => { draw(now); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && visible && !document.hidden && !reduce.matches) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    host.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      ptr.tx = e.clientX - r.left;
      ptr.ty = e.clientY - r.top;
      ptr.active = true;
      if (reduce.matches) draw(performance.now());
    });
    host.addEventListener('pointerleave', () => { ptr.active = false; if (reduce.matches) draw(performance.now()); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(host);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
    reduce.addEventListener('change', () => { stop(); resize(); start(); });
    new ResizeObserver(resize).observe(host);
    resize();
    start();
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

  /* Abas da trajetória (padrão WAI-ARIA: setas, Home e End). */
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
        if (!(e.key in keys)) return;
        e.preventDefault();
        select(tabs[(keys[e.key] + tabs.length) % tabs.length], true);
      });
    });
  });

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
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      location.href = 'mailto:' + text;
      return;
    }
    if (!toast) return;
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
