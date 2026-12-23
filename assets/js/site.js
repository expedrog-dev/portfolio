(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const ROOT = new URL('../../', document.currentScript ? document.currentScript.src : location.href);

  /* Fundo de ondas: linhas finas que se curvam na direção do mouse (ou do dedo). */
  const waves = document.createElement('canvas');
  waves.className = 'waves';
  waves.setAttribute('aria-hidden', 'true');
  document.body.prepend(waves);
  const wctx = waves.getContext('2d');
  if (wctx) {
    const LINES = 7, STEP = 22;
    const colors = ['169,157,242', '196,160,230', '244,169,201'];
    const target = { x: innerWidth * 0.5, y: innerHeight * 0.5 };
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
        const base = H * (0.29 + i * 0.07);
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

  /* Janelas: abrem "crescendo" do ícone, fecham suavemente, minimizam para o Dock e, no celular, fecham puxando para baixo. */
  const wins = [...document.querySelectorAll('dialog.win')];
  const desktop = matchMedia('(min-width: 701px)');
  let openWin = null;
  if (wins.length) {
    const alias = { trajetoria: 'sobre', projetos: '' };
    const dock = document.querySelector('.dock');
    const appName = document.querySelector('[data-app-name]');
    const homeName = appName ? appName.textContent : '';
    const center = (r) => [r.left + r.width / 2, r.top + r.height / 2];
    const mark = (id, on) => document.querySelectorAll(`[data-win="${id}"]`).forEach((el) => el.classList.toggle('running', on));

    const shut = (d, how = 'close') => {
      if (!d.open || d.dataset.closing) return;
      if (reduce.matches) { d.close(); return; }
      d.dataset.closing = '';
      let frames;
      let duration = 180;
      if (!desktop.matches) {
        frames = [{ transform: d.style.transform || 'none' }, { transform: 'translateY(100%)' }];
        duration = 240;
      } else if (how === 'min' && dock) {
        const [ax, ay] = center(d.getBoundingClientRect());
        const [bx, by] = center(dock.getBoundingClientRect());
        frames = [{ transform: 'none', opacity: 1 }, { transform: `translate(${bx - ax}px, ${by - ay}px) scale(0.08)`, opacity: 0.2 }];
        duration = 380;
      } else {
        frames = [{ transform: 'none', opacity: 1 }, { transform: 'scale(0.96)', opacity: 0 }];
        duration = 200;
      }
      const anim = d.animate(frames, { duration, easing: how === 'min' ? 'cubic-bezier(0.5, 0, 0.75, 0)' : 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
      const done = () => { d.close(); anim.cancel(); };
      anim.finished.then(done, done);
    };

    const open = (id, from) => {
      const d = document.getElementById(id in alias ? alias[id] : id);
      if (!(d instanceof HTMLDialogElement) || d.open) return;
      wins.forEach((w) => w.open && w.close());
      const zoom = from && desktop.matches && !reduce.matches;
      d.classList.toggle('zoom', !!zoom);
      d.showModal();
      d.querySelector('.win-body').scrollTop = 0;
      if (zoom) {
        const [ax, ay] = center(from.getBoundingClientRect());
        const [bx, by] = center(d.getBoundingClientRect());
        d.dataset.anim = '';
        const a = d.animate([{ transform: `translate(${ax - bx}px, ${ay - by}px) scale(0.2)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'none', opacity: 1 }],
          { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
        const settle = () => delete d.dataset.anim;
        a.finished.then(settle, settle);
      }
      mark(d.id, true);
      if (appName) appName.textContent = d.querySelector('.win-title')?.textContent || homeName;
      history.replaceState(null, '', '#' + d.id);
    };
    openWin = open;

    const lightButton = (slot, cls, label, path, fn) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = cls;
      b.setAttribute('aria-label', label);
      b.title = label;
      b.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true">${path}</svg>`;
      b.addEventListener('click', fn);
      slot.replaceWith(b);
    };

    document.querySelectorAll('[data-win]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); open(b.dataset.win, b); }));
    wins.forEach((d) => {
      const [yellow, green] = d.querySelectorAll('.lights i');
      const caseStudy = d.querySelector('.p-links .btn-primary[href]');
      if (yellow) lightButton(yellow, 'min', 'Minimizar', '<path d="M3 6h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>', () => shut(d, 'min'));
      if (green && caseStudy) lightButton(green, 'max', 'Abrir o estudo de caso completo', '<path d="M3.2 8.8V4.6l4.2 4.2zM8.8 3.2v4.2L4.6 3.2z" fill="currentColor"/>', () => { location.href = caseStudy.href; });

      d.addEventListener('cancel', (e) => { e.preventDefault(); shut(d); });
      d.addEventListener('close', () => {
        delete d.dataset.closing;
        d.style.transform = '';
        mark(d.id, false);
        if (appName) appName.textContent = homeName;
        history.replaceState(null, '', location.pathname + location.search);
      });
      d.addEventListener('click', (e) => { if (e.target === d) shut(d); });
      d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => shut(d)));

      const bar = d.querySelector('.win-bar');
      const body = d.querySelector('.win-body');
      let y0 = null;
      let dy = 0;
      let t0 = 0;
      d.addEventListener('touchstart', (e) => {
        if (desktop.matches || e.target.closest('button, a, input')) return;
        if (!bar.contains(e.target) && body.scrollTop > 0) return;
        y0 = e.touches[0].clientY; dy = 0; t0 = Date.now();
      }, { passive: true });
      d.addEventListener('touchmove', (e) => {
        if (y0 === null) return;
        dy = e.touches[0].clientY - y0;
        if (dy <= 0) { if (!bar.contains(e.target)) y0 = null; d.style.transform = ''; return; }
        if (e.cancelable) e.preventDefault();
        d.style.transform = `translateY(${dy}px)`;
      }, { passive: false });
      const release = () => {
        if (y0 === null) return;
        y0 = null;
        if (dy > 110 || (dy > 30 && dy / (Date.now() - t0) > 0.6)) { shut(d); return; }
        if (dy > 0) d.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
        d.style.transform = '';
      };
      d.addEventListener('touchend', release);
      d.addEventListener('touchcancel', release);
    });
    const fromHash = () => { if (location.hash.length > 1) open(decodeURIComponent(location.hash.slice(1))); };
    fromHash();
    addEventListener('hashchange', fromHash);
  }

  /* Menu "Projetos" da barra de cima, com busca (⌘K / Ctrl K). Funciona em todas as páginas. */
  const projLink = document.querySelector('.menubar nav a.item[href$="#projetos"]');
  if (projLink) {
    const MENU = [
      ['Apps', [['Pulso', 'projetos/pulso.html', 'pulso'], ['Ara', 'projetos/ara.html', 'ara'], ['LanguageHub', 'projetos/languagehub.html', 'languagehub'], ['LogicLab', 'projetos/quiz-logica.html'], ['O Tirano', 'projetos/o-tirano.html', 'tirano']]],
      ['Sites', [["Teo's Doces", 'projetos/teos-doces.html', 'teos'], ['Peônia Decor', 'https://peoniadecor.pages.dev', 'peonia'], ['Tronco Vet+', 'https://expedrog-dev.github.io/tronco-vet/']]],
      ['Laboratório', [['Travessia Inteligente', 'https://expedrog-dev.github.io/travessia-inteligente/'], ['Robótica e IoT', 'projetos/robotica-iot.html'], ['Pedro Hand', 'projetos/fonte-autoral.html']]],
      ['Mais', [['Certificados', 'certificados.html']]],
    ];
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const here = location.pathname.replace(/index\.html$/, '');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = projLink.className;
    btn.textContent = projLink.textContent;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'menu-projetos');
    projLink.replaceWith(btn);

    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.id = 'menu-projetos';
    menu.hidden = true;
    menu.innerHTML = `<label class="menu-search"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 10.5L14 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input type="search" placeholder="Buscar projeto" aria-label="Buscar projeto" autocomplete="off"><kbd>${isMac ? '⌘K' : 'Ctrl K'}</kbd></label>`
      + MENU.map(([group, items]) => `<div class="menu-group"><p class="menu-label">${group}</p>${items.map(([name, path, win]) => {
        const ext = /^https?:/.test(path);
        const url = ext ? path : new URL(path, ROOT).href;
        const current = !ext && new URL(url).pathname === here ? ' aria-current="page"' : '';
        return `<a href="${url}"${win ? ` data-menu-win="${win}"` : ''}${ext ? ' rel="noopener"' : ''}${current}>${name}${ext ? '<span class="ext" aria-label="(site externo)">↗</span>' : ''}</a>`;
      }).join('')}</div>`).join('')
      + '<p class="menu-empty" hidden>Nenhum projeto com esse nome.</p>';
    document.body.append(menu);

    const search = menu.querySelector('input');
    const links = [...menu.querySelectorAll('a')];
    const empty = menu.querySelector('.menu-empty');
    const visible = () => links.filter((a) => !a.hidden);
    const place = () => {
      const r = btn.getBoundingClientRect();
      menu.style.top = `${Math.round(r.bottom + 4)}px`;
      menu.style.left = `${Math.round(Math.max(8, Math.min(r.left, innerWidth - menu.offsetWidth - 8)))}px`;
    };
    const filter = () => {
      const q = norm(search.value.trim());
      links.forEach((a) => { a.hidden = q !== '' && !norm(a.textContent).includes(q); });
      menu.querySelectorAll('.menu-group').forEach((g) => { g.hidden = !g.querySelector('a:not([hidden])'); });
      empty.hidden = visible().length > 0;
    };
    const setOpen = (on, focusSearch) => {
      if (on === !menu.hidden) return;
      menu.hidden = !on;
      btn.setAttribute('aria-expanded', String(on));
      btn.classList.toggle('running', on);
      if (on) {
        search.value = '';
        filter();
        place();
        (focusSearch || !matchMedia('(hover: none)').matches ? search : links[0]).focus();
      }
    };
    btn.addEventListener('click', () => setOpen(menu.hidden));
    search.addEventListener('input', filter);
    menu.addEventListener('keydown', (e) => {
      const list = visible();
      const i = list.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); btn.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? search : list[i - 1]).focus(); }
      else if (e.key === 'Enter' && e.target === search && list[0]) { e.preventDefault(); list[0].click(); }
    });
    menu.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-menu-win]');
      setOpen(false);
      if (a && openWin && document.getElementById(a.dataset.menuWin)) { e.preventDefault(); openWin(a.dataset.menuWin); }
    });
    document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false); });
    menu.addEventListener('focusout', (e) => { if (e.relatedTarget && !menu.contains(e.relatedTarget) && e.relatedTarget !== btn) setOpen(false); });
    addEventListener('resize', () => { if (!menu.hidden) place(); });
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        wins.forEach((w) => w.open && w.close());
        if (menu.hidden) setOpen(true, true); else setOpen(false);
      }
    });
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

  /* Menu do e-mail no Dock: escrever ou copiar. */
  const mailBtn = document.querySelector('[data-mail-menu]');
  const mailMenu = document.getElementById('menu-mail');
  if (mailBtn && mailMenu) {
    const items = () => [...mailMenu.querySelectorAll('[role="menuitem"]')];
    const closeMail = (focusBack) => {
      if (mailMenu.hidden) return;
      mailMenu.hidden = true;
      mailBtn.setAttribute('aria-expanded', 'false');
      if (focusBack) mailBtn.focus();
    };
    const openMail = () => {
      mailMenu.hidden = false;
      mailBtn.setAttribute('aria-expanded', 'true');
      const r = mailBtn.getBoundingClientRect();
      const w = mailMenu.offsetWidth;
      mailMenu.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      mailMenu.style.top = Math.max(8, r.top - mailMenu.offsetHeight - 10) + 'px';
      items()[0].focus();
    };
    mailBtn.addEventListener('click', (e) => { e.stopPropagation(); mailMenu.hidden ? openMail() : closeMail(); });
    mailMenu.addEventListener('click', (e) => { if (e.target.closest('[role="menuitem"]')) setTimeout(() => closeMail(), 0); });
    mailMenu.addEventListener('keydown', (e) => {
      const list = items(); const i = list.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); closeMail(true); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length].focus(); }
      else if (e.key === 'Tab') closeMail();
    });
    document.addEventListener('click', (e) => { if (!mailMenu.contains(e.target)) closeMail(); });
    addEventListener('resize', () => closeMail());
  }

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
