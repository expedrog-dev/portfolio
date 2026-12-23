(() => {
  const DEMO_BASE = 'https://app-pulso-kappa.vercel.app';
  const TOUR_STORAGE_KEY = 'pulso_portfolio_tour_seen_v1';
  const THEME_STORAGE_KEY = 'pulso_portfolio_theme_v1';
  const FALLBACK_DELAY_MS = 8000;

  const root = document.documentElement;
  const heroGrid = document.querySelector('#pulso-hero-grid');
  const phoneStage = document.querySelector('.phone-stage');
  const iphoneDevice = document.querySelector('.iphone-device');
  const iframe = document.querySelector('#pulso-iframe');
  const fallbackBox = document.querySelector('#phone-fallback');
  const statusNote = document.querySelector('#phone-status-text');
  const togglePreviewBtn = document.querySelector('#btn-toggle-preview');

  const tourDialog = document.querySelector('#tour-dialog');
  const tourStepLabel = document.querySelector('#tour-step-label');
  const tourTitle = document.querySelector('#tour-title');
  const tourHint = document.querySelector('#tour-hint');
  const tourRouteWrap = document.querySelector('#tour-route-wrap');
  const tourRouteBtn = document.querySelector('#tour-route-btn');
  const tourDotsWrap = document.querySelector('#tour-dots');
  const tourPrevBtn = document.querySelector('#tour-prev');
  const tourNextBtn = document.querySelector('#tour-next');
  const tourSkipBtn = document.querySelector('#tour-skip');
  const tourLive = document.querySelector('#tour-live');
  const tourHotspot = document.querySelector('#tour-hotspot');
  const tourConnector = document.querySelector('#tour-connector');
  const replayTourBtn = document.querySelector('#btn-rever-tour');
  const themeButtons = document.querySelectorAll('[data-theme-choice]');

  const TOUR_STEPS = [
    {
      id: 'faixa-pulso',
      label: 'Passo 1 de 5 · Próximo plantão',
      title: 'Esta faixa mostra quanto falta pro próximo plantão',
      hint: 'Na tela inicial, o cartão "Próximo plantão" mostra a contagem regressiva e a linha do tempo de 36 horas.',
      hx: '50%',
      hy: '76%',
      showHotspot: true,
      routeUrl: `${DEMO_BASE}/demo?tour=1`,
      routeLabel: 'Abrir Início no app'
    },
    {
      id: 'nova-plantao',
      label: 'Passo 2 de 5 · Novo plantão',
      title: 'Registre um plantão',
      hint: 'Toque no botão "+" no topo direito da tela para cadastrar um plantão na escala, extra ou troca.',
      hx: '76.2%',
      hy: '8.5%',
      showHotspot: true,
      routeUrl: `${DEMO_BASE}/demo?tour=1`,
      routeLabel: 'Voltar para o Início'
    },
    {
      id: 'aba-financeiro',
      label: 'Passo 3 de 5 · Financeiro',
      title: 'Veja o financeiro do mês',
      hint: 'Toque em Financeiro na barra inferior para acompanhar o total do mês, plantões, horas e exportações.',
      hx: '87.5%',
      hy: '95.5%',
      showHotspot: true,
      routeUrl: `${DEMO_BASE}/demo/financeiro?tour=1`,
      routeLabel: 'Ir para Financeiro no app'
    },
    {
      id: 'paleta',
      label: 'Passo 4 de 5 · Aparência',
      title: 'Troque a paleta de cores',
      hint: 'Toque na engrenagem no topo direito para abrir Ajustes, role até Aparência e teste as paletas de cores.',
      hx: '50%',
      hy: '49%',
      showHotspot: true,
      routeUrl: `${DEMO_BASE}/demo/ajustes?tour=1`,
      routeLabel: 'Ir para Ajustes no app'
    },
    {
      id: 'offline',
      label: 'Passo 5 de 5 · Offline-first',
      title: 'Funciona offline: tente desligar a internet',
      hint: 'Os dados fictícios da Dra. Helena ficam no IndexedDB do aparelho. Mesmo sem rede, o app abre e responde normalmente.',
      hx: '50%',
      hy: '10%',
      showHotspot: false,
      routeUrl: null,
      routeLabel: ''
    }
  ];

  // Armazenamento seguro para Safari privado e ambientes restritos.
  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignora falha quando armazenamento local está bloqueado.
    }
  }

  // Tema claro / escuro / automático.
  function applyTheme(choice) {
    if (choice === 'light' || choice === 'dark') {
      root.dataset.theme = choice;
    } else {
      delete root.dataset.theme;
      choice = 'auto';
    }
    themeButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === choice));
    });
  }

  const savedTheme = readStorage(THEME_STORAGE_KEY);
  applyTheme(savedTheme || 'auto');

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.themeChoice || 'auto';
      applyTheme(choice);
      writeStorage(THEME_STORAGE_KEY, choice);
    });
  });

  // Escala proporcional do viewport 390x844 sem barra de rolagem externa.
  function updatePhoneScale() {
    if (!phoneStage || !iphoneDevice) return;
    const vw = window.innerWidth;
    const stageWidth = phoneStage.clientWidth || vw - 44;
    let targetScreenWidth = 304;

    if (vw < 740) {
      targetScreenWidth = Math.max(230, Math.min(312, stageWidth - 28, vw - 72));
    } else if (vw < 1060) {
      targetScreenWidth = 286;
    } else {
      targetScreenWidth = 308;
    }

    const scale = Number((targetScreenWidth / 390).toFixed(4));
    root.style.setProperty('--p-phone-scale', String(scale));
    requestAnimationFrame(drawConnector);
  }

  // Fallback de 8 s para o iframe (CSP bloqueia localhost/file: por design).
  const isLocalOrigin =
    location.protocol === 'file:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1' ||
    location.hostname === '0.0.0.0';

  let fallbackTimer = null;
  let showingFallback = false;
  let iframeConfirmedLoaded = false;

  function setFallbackVisible(visible, reasonText) {
    showingFallback = visible;
    if (!fallbackBox || !iframe) return;
    fallbackBox.hidden = !visible;
    iframe.setAttribute('aria-hidden', String(visible));
    if (togglePreviewBtn) {
      togglePreviewBtn.textContent = visible ? 'Voltar ao app ao vivo' : 'Ver prévia estática';
      togglePreviewBtn.setAttribute('aria-pressed', String(visible));
    }
    if (statusNote && reasonText) {
      statusNote.textContent = reasonText;
    }
    requestAnimationFrame(drawConnector);
  }

  function startFallbackTimer() {
    if (fallbackTimer || showingFallback || iframeConfirmedLoaded) return;
    fallbackTimer = window.setTimeout(() => {
      if (!iframeConfirmedLoaded) {
        const msg = isLocalOrigin
          ? 'Em localhost o Pulso bloqueia iframe (CSP); exibindo prévia estática.'
          : 'O app demorou para responder; exibindo prévia estática.';
        setFallbackVisible(true, msg);
      }
    }, FALLBACK_DELAY_MS);
  }

  if (iframe) {
    const forceFallback = new URLSearchParams(location.search).get('fallback') === '1';
    if (forceFallback) {
      setFallbackVisible(true, 'Prévia estática ativada.');
    } else {
      iframe.addEventListener('load', () => {
        if (!isLocalOrigin) {
          iframeConfirmedLoaded = true;
          if (fallbackTimer) {
            clearTimeout(fallbackTimer);
            fallbackTimer = null;
          }
          if (!showingFallback && statusNote) {
            statusNote.textContent = 'Demo ao vivo · dados fictícios no navegador.';
          }
        }
      });

      iframe.addEventListener('error', () => {
        if (fallbackTimer) clearTimeout(fallbackTimer);
        setFallbackVisible(true, 'Não foi possível carregar o app aqui; exibindo prévia.');
      });

      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              startFallbackTimer();
              observer.disconnect();
            }
          },
          { threshold: 0.1 }
        );
        observer.observe(iframe);
      } else {
        startFallbackTimer();
      }
    }
  }

  if (togglePreviewBtn) {
    togglePreviewBtn.addEventListener('click', () => {
      if (showingFallback) {
        setFallbackVisible(false, 'Exibindo iframe da demonstração.');
      } else {
        if (fallbackTimer) clearTimeout(fallbackTimer);
        setFallbackVisible(true, 'Prévia estática do app.');
      }
    });
  }

  // Tour guiado por fora do iPhone.
  let currentStep = 0;
  let tourOpen = false;
  let lastTriggerEl = null;

  function buildDots() {
    if (!tourDotsWrap) return;
    tourDotsWrap.replaceChildren();
    TOUR_STEPS.forEach((step, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'tour-dot';
      dot.setAttribute('aria-label', `Ir para o passo ${idx + 1} de ${TOUR_STEPS.length}`);
      dot.addEventListener('click', () => renderStep(idx, true));
      tourDotsWrap.appendChild(dot);
    });
  }

  function drawConnector() {
    if (!tourConnector || !heroGrid || !tourDialog || !tourHotspot) return;
    const step = TOUR_STEPS[currentStep];
    if (!tourOpen || tourDialog.hidden || !step || !step.showHotspot) {
      tourConnector.replaceChildren();
      return;
    }

    const gridRect = heroGrid.getBoundingClientRect();
    const dialogRect = tourDialog.getBoundingClientRect();
    const hotspotRect = tourHotspot.getBoundingClientRect();

    if (!dialogRect.width || !hotspotRect.width) {
      tourConnector.replaceChildren();
      return;
    }

    const hx = hotspotRect.left + hotspotRect.width / 2 - gridRect.left;
    const hy = hotspotRect.top + hotspotRect.height / 2 - gridRect.top;

    let bx;
    let by;
    let c1x;
    let c1y;
    let c2x;
    let c2y;

    if (window.innerWidth >= 740) {
      bx = dialogRect.left - gridRect.left;
      by = Math.max(
        dialogRect.top - gridRect.top + 24,
        Math.min(dialogRect.bottom - gridRect.top - 24, hy)
      );
      const midX = (bx + hx) / 2;
      c1x = midX;
      c1y = by;
      c2x = midX;
      c2y = hy;
    } else {
      bx = dialogRect.left + dialogRect.width / 2 - gridRect.left;
      by = dialogRect.top - gridRect.top;
      const midY = (by + hy) / 2;
      c1x = bx;
      c1y = midY;
      c2x = hx;
      c2y = midY;
    }

    const ns = 'http://www.w3.org/2000/svg';
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', `M ${bx.toFixed(1)} ${by.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${hx.toFixed(1)} ${hy.toFixed(1)}`);

    const dot = document.createElementNS(ns, 'circle');
    dot.setAttribute('cx', bx.toFixed(1));
    dot.setAttribute('cy', by.toFixed(1));
    dot.setAttribute('r', '4');

    tourConnector.replaceChildren(path, dot);
  }

  function renderStep(index, announce) {
    currentStep = Math.max(0, Math.min(TOUR_STEPS.length - 1, index));
    const step = TOUR_STEPS[currentStep];

    if (tourStepLabel) tourStepLabel.textContent = step.label;
    if (tourTitle) tourTitle.textContent = step.title;
    if (tourHint) tourHint.textContent = step.hint;

    if (tourRouteWrap && tourRouteBtn) {
      if (step.routeUrl) {
        tourRouteWrap.hidden = false;
        tourRouteBtn.textContent = step.routeLabel;
        tourRouteBtn.dataset.routeUrl = step.routeUrl;
      } else {
        tourRouteWrap.hidden = true;
      }
    }

    if (tourHotspot) {
      tourHotspot.style.setProperty('--hx', step.hx);
      tourHotspot.style.setProperty('--hy', step.hy);
      tourHotspot.classList.toggle('is-active', tourOpen && step.showHotspot);
    }

    if (tourDotsWrap) {
      Array.from(tourDotsWrap.children).forEach((dot, idx) => {
        if (idx === currentStep) {
          dot.setAttribute('aria-current', 'step');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    }

    if (tourPrevBtn) tourPrevBtn.disabled = currentStep === 0;
    if (tourNextBtn) {
      tourNextBtn.textContent = currentStep === TOUR_STEPS.length - 1 ? 'Concluir' : 'Próximo →';
    }

    if (announce && tourLive) {
      tourLive.textContent = `${step.label}: ${step.title}. ${step.hint}`;
    }

    requestAnimationFrame(drawConnector);
  }

  function openTour(moveFocus, triggerEl) {
    if (!tourDialog) return;
    lastTriggerEl = triggerEl || replayTourBtn;
    tourOpen = true;
    tourDialog.hidden = false;
    renderStep(0, true);
    if (moveFocus) {
      tourDialog.focus();
    }
  }

  function closeTour(markSeen, restoreFocus) {
    if (!tourDialog) return;
    tourOpen = false;
    tourDialog.hidden = true;
    if (tourHotspot) tourHotspot.classList.remove('is-active');
    if (tourConnector) tourConnector.replaceChildren();
    if (markSeen) {
      writeStorage(TOUR_STORAGE_KEY, '1');
    }
    if (restoreFocus && lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  if (tourPrevBtn) {
    tourPrevBtn.addEventListener('click', () => {
      if (currentStep > 0) renderStep(currentStep - 1, true);
    });
  }

  if (tourNextBtn) {
    tourNextBtn.addEventListener('click', () => {
      if (currentStep < TOUR_STEPS.length - 1) {
        renderStep(currentStep + 1, true);
      } else {
        closeTour(true, true);
      }
    });
  }

  if (tourSkipBtn) {
    tourSkipBtn.addEventListener('click', () => closeTour(true, true));
  }

  if (tourRouteBtn && iframe) {
    tourRouteBtn.addEventListener('click', () => {
      const targetUrl = tourRouteBtn.dataset.routeUrl;
      if (!targetUrl) return;
      if (showingFallback) {
        setFallbackVisible(false, 'Abrindo tela solicitada no iframe.');
      }
      iframe.src = targetUrl;
      if (tourLive) {
        tourLive.textContent = `Tela do aplicativo atualizada para ${tourRouteBtn.textContent}.`;
      }
    });
  }

  if (replayTourBtn) {
    replayTourBtn.addEventListener('click', () => openTour(true, replayTourBtn));
  }

  document.addEventListener('keydown', (event) => {
    if (!tourOpen) return;
    const tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeTour(true, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      if (currentStep < TOUR_STEPS.length - 1) {
        renderStep(currentStep + 1, true);
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (currentStep > 0) {
        renderStep(currentStep - 1, true);
      }
    }
  });

  // Inicialização.
  buildDots();
  updatePhoneScale();

  if ('ResizeObserver' in window && phoneStage) {
    const ro = new ResizeObserver(() => updatePhoneScale());
    ro.observe(phoneStage);
  }
  window.addEventListener('resize', updatePhoneScale);

  const tourSeen = readStorage(TOUR_STORAGE_KEY) === '1';
  if (!tourSeen) {
    openTour(false, replayTourBtn);
  } else {
    closeTour(false, false);
  }
})();
