/* ==========================================================================
   Enzo Marinho — site.js (v2.3 GSAP Motion + Vídeo Antes/Depois Real)
   1. Configuração única (WhatsApp + preço único do Diagnóstico + fórmula v5)
   2. Coreografia GSAP: Hero, Marquee reativo ao scroll, Reveals, Barras, Contadores
   3. Micro-interações: Botões magnéticos, Tilt 3D + Spotlight, Parallax suave
   4. Vídeos mudos em loop garantido (desktop, mobile e Windows reduced-motion)
   5. Switch Antes vs. Depois no Caso Phil (ambos em vídeo real)
   6. Calculadora interativa da Cadência Modular + grade semanal elástica
   7. Formulário de qualificação com prévia ao vivo -> WhatsApp + Copiar texto
   ========================================================================== */

const CONFIG = {
  whatsapp: '',
  precoDiagnostico: 350,
  base: 690,
  porVideo: 280,
  porCarrossel: 120,
};

const brl = (n) => 'R$ ' + n.toLocaleString('pt-BR');
const roundTenHalfUp = (n) => Math.floor((n + 5) / 10) * 10;

document.querySelectorAll('[data-preco-diagnostico]').forEach((el) => {
  el.textContent = brl(CONFIG.precoDiagnostico);
});

const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const G = window.gsap || null;

// --------------------------------------------------------------------------
// 1. MENU MOBILE E BARRA FLUTUANTE
// --------------------------------------------------------------------------
const navToggle = document.querySelector('[data-nav-toggle]');
const mobileMenu = document.querySelector('[data-mobile-menu]');

if (navToggle && mobileMenu) {
  const setMenu = (open) => {
    navToggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  };
  mobileMenu.hidden = true;

  navToggle.addEventListener('click', () => {
    setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
  });
  mobileMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      navToggle.focus();
    }
  });
}

const mobileDock = document.querySelector('[data-mobile-dock]');
const heroEl = document.querySelector('#hero');
const formSection = document.querySelector('#diagnostico');
if (mobileDock && heroEl && 'IntersectionObserver' in window) {
  let heroVisible = true;
  let formVisible = false;
  const syncDock = () => mobileDock.classList.toggle('is-visible', !heroVisible && !formVisible);
  new IntersectionObserver((es) => { heroVisible = es[0].isIntersecting; syncDock(); }, { threshold: 0.12 }).observe(heroEl);
  if (formSection) {
    new IntersectionObserver((es) => { formVisible = es[0].isIntersecting; syncDock(); }, { threshold: 0.15 }).observe(formSection);
  }
}

// --------------------------------------------------------------------------
// 2. COREOGRAFIA GSAP: HERO + MARQUEE REATIVO + REVEALS + BARRAS + CONTADORES
// --------------------------------------------------------------------------
let marqueeTween = null;

if (G) {
  // 2.1 Entrada coreografada do Hero
  const heroItems = document.querySelectorAll('.hero-enter');
  if (heroItems.length) {
    G.fromTo(
      heroItems,
      { y: 24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.72, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }
    );
  }
  const heroMonitor = document.querySelector('.hero__stage .monitor');
  if (heroMonitor) {
    G.fromTo(
      heroMonitor,
      { scale: 0.94, rotation: -1.2 },
      { scale: 1, rotation: 0, duration: 0.9, ease: 'power3.out', clearProps: 'transform' }
    );
  }

  // 2.2 Marquee azul-croma contínuo em GSAP (nunca congela no Windows + acelera no scroll)
  const marqueeTrack = document.querySelector('.marquee__track');
  const marqueeWrap = document.querySelector('.marquee');
  if (marqueeTrack) {
    marqueeTween = G.to(marqueeTrack, {
      xPercent: -50,
      duration: 24,
      ease: 'none',
      repeat: -1,
    });
    if (marqueeWrap) {
      marqueeWrap.addEventListener('mouseenter', () => G.to(marqueeTween, { timeScale: 0.25, duration: 0.45, ease: 'power2.out' }));
      marqueeWrap.addEventListener('mouseleave', () => G.to(marqueeTween, { timeScale: 1, duration: 0.55, ease: 'power2.out' }));
    }
  }

  // 2.3 Entradas escalonadas por corte seco nas seções abaixo da dobra
  const revealNodes = [...document.querySelectorAll('[data-reveal]')];
  if (revealNodes.length && 'IntersectionObserver' in window) {
    const rio = new IntersectionObserver((entries) => {
      const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!entering.length) return;
      G.to(entering, {
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
      entering.forEach((el) => rio.unobserve(el));
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

    revealNodes.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
        G.set(el, { y: 28, scale: 0.985, autoAlpha: 0 });
        rio.observe(el);
      }
    });
  }

  // 2.4 Linha conectora dos 4 passos desenhando da esquerda para a direita
  const stepsLine = document.querySelector('[data-steps-line]');
  if (stepsLine && 'IntersectionObserver' in window) {
    G.set(stepsLine, { scaleX: 0 });
    const lio = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        G.to(stepsLine, { scaleX: 1, duration: 0.95, ease: 'power3.out' });
        lio.disconnect();
      }
    }, { threshold: 0.25 });
    lio.observe(stepsLine);
  }

  // 2.5 Barras do Caso Phil crescendo com GSAP
  const barsWrap = document.querySelector('.metric-bars');
  if (barsWrap && 'IntersectionObserver' in window) {
    const fills = barsWrap.querySelectorAll('.metric-bar__fill');
    G.set(fills, { scaleX: 0 });
    const bio = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        G.to(fills, { scaleX: 1, duration: 0.95, stagger: 0.14, ease: 'power3.out' });
        bio.disconnect();
      }
    }, { threshold: 0.3 });
    bio.observe(barsWrap);
  }

  // 2.6 Contadores numéricos reais (2.318, 127, 98)
  const countEls = [...document.querySelectorAll('[data-count]')];
  if (countEls.length && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const obj = { val: 0 };
        G.to(obj, {
          val: target,
          duration: 0.95,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = Math.round(obj.val).toLocaleString('pt-BR') + suffix;
          },
        });
        cio.unobserve(el);
      });
    }, { threshold: 0.35 });
    countEls.forEach((el) => cio.observe(el));
  }
}

// --------------------------------------------------------------------------
// 3. RÉGUA DE CAPÍTULOS + MARQUEE SPEED + PARALLAX + BOTÕES MAGNÉTICOS + TILT 3D
// --------------------------------------------------------------------------
const railFill = document.querySelector('[data-rail-fill]');
const railChapters = [...document.querySelectorAll('[data-chap]')];
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];

let lastScrollY = window.scrollY;
let scrollBoostTimeout = null;
let scrollTicking = false;

const onScroll = () => {
  scrollTicking = false;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  if (railFill) railFill.style.width = `${(pct * 100).toFixed(2)}%`;

  if (railChapters.length) {
    let currentId = railChapters[0].dataset.chap;
    const probeY = window.scrollY + window.innerHeight * 0.34;
    railChapters.forEach((chap) => {
      const sec = document.getElementById(chap.dataset.chap);
      if (sec && sec.offsetTop <= probeY) currentId = chap.dataset.chap;
    });
    railChapters.forEach((chap) => chap.classList.toggle('is-active', chap.dataset.chap === currentId));
  }

  // Acelera suavemente o marquee conforme a velocidade do scroll
  if (G && marqueeTween) {
    const delta = Math.abs(window.scrollY - lastScrollY);
    if (delta > 3) {
      const boost = Math.min(3.2, 1 + delta * 0.045);
      G.to(marqueeTween, { timeScale: boost, duration: 0.18, overwrite: 'auto' });
      clearTimeout(scrollBoostTimeout);
      scrollBoostTimeout = setTimeout(() => {
        G.to(marqueeTween, { timeScale: 1, duration: 0.75, ease: 'power2.out', overwrite: 'auto' });
      }, 120);
    }
  }
  lastScrollY = window.scrollY;

  // Parallax macio no desktop
  if (window.innerWidth >= 1080) {
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < vh) {
        const offset = ((rect.top + rect.height * 0.5) / vh - 0.5) * 18;
        if (G) G.to(el, { y: offset, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        else el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
    });
  }
};

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();

if (finePointer.matches) {
  // Luz de estúdio no Hero
  if (heroEl) {
    heroEl.addEventListener('pointermove', (e) => {
      const r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--hx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      heroEl.style.setProperty('--hy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  }

  // Spotlight nos cards escuros
  document.querySelectorAll('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
    });
  });

  if (G) {
    // Botões magnéticos sutis nos CTAs principais
    document.querySelectorAll('.btn--primary').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 11;
        const y = ((e.clientY - r.top) / r.height - 0.5) * 7;
        G.to(btn, { x, y, duration: 0.25, ease: 'power2.out', overwrite: 'auto' });
      });
      btn.addEventListener('pointerleave', () => {
        G.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      });
    });

    // Tilt 3D super discreto nos cards de vídeo
    document.querySelectorAll('.reel-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const rx = -((e.clientY - r.top) / r.height - 0.5) * 4.5;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 4.5;
        G.to(card, { rotationX: rx, rotationY: ry, y: -5, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
      });
      card.addEventListener('pointerleave', () => {
        G.to(card, { rotationX: 0, rotationY: 0, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      });
    });
  }
}

// --------------------------------------------------------------------------
// 4. VÍDEOS MUDOS EM LOOP GARANTIDO (DESKTOP, MOBILE E WINDOWS REDUCED-MOTION)
// --------------------------------------------------------------------------
const videos = [...document.querySelectorAll('video')];
const pauseButtons = [...document.querySelectorAll('[data-pause-previews]')];
let globalPaused = false;

const ensurePlay = (vid) => {
  if (globalPaused) return;
  const philWrap = vid.closest('[data-phil-frame]');
  if (philWrap) {
    const isBeforeMode = philWrap.classList.contains('is-before');
    const isBeforeVid = vid.classList.contains('phil-frame__before');
    if (isBeforeMode !== isBeforeVid) return;
  }
  vid.defaultMuted = true;
  vid.muted = true;
  vid.loop = true;
  vid.playsInline = true;
  const p = vid.play();
  if (p) p.catch(() => {});
};

const syncGlobalButtons = () => {
  const isEn = document.documentElement.lang === 'en';
  pauseButtons.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(globalPaused));
    btn.textContent = globalPaused
      ? (isEn ? 'Play previews' : 'Tocar prévias')
      : (isEn ? 'Pause previews' : 'Pausar prévias');
  });
};

const setGlobalPaused = (val) => {
  globalPaused = val;
  syncGlobalButtons();
  if (globalPaused) videos.forEach((v) => v.pause());
  else videos.forEach(ensurePlay);
};

videos.forEach((v) => {
  v.defaultMuted = true;
  v.muted = true;
  v.loop = true;
  v.playsInline = true;
  v.addEventListener('loadeddata', () => ensurePlay(v));
  v.addEventListener('canplay', () => ensurePlay(v));
  ensurePlay(v);
});

if (videos.length && 'IntersectionObserver' in window) {
  const vio = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) ensurePlay(target);
      else target.pause();
    });
  }, { rootMargin: '250px 0px' });
  videos.forEach((v) => vio.observe(v));
}

const unlockAll = () => { if (!globalPaused) videos.forEach(ensurePlay); };
['pointerdown', 'touchstart', 'scroll'].forEach((ev) => {
  window.addEventListener(ev, unlockAll, { once: true, passive: true });
});

pauseButtons.forEach((btn) => btn.addEventListener('click', () => setGlobalPaused(!globalPaused)));
syncGlobalButtons();

// --------------------------------------------------------------------------
// 5. SWITCH INTERATIVO ANTES VS. DEPOIS (AMBOS COM VÍDEO REAL EM LOOP)
// --------------------------------------------------------------------------
const philFrame = document.querySelector('[data-phil-frame]');
if (philFrame) {
  const btns = [...philFrame.querySelectorAll('[data-phil-mode]')];
  const layerA = philFrame.querySelector('[data-phil-layer-a]');
  const layerB = philFrame.querySelector('[data-phil-layer-b]');
  const beforeVid = philFrame.querySelector('video.phil-frame__before');
  const afterVid = philFrame.querySelector('video:not(.phil-frame__before)');

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isBefore = btn.dataset.philMode === 'before';
      philFrame.classList.toggle('is-before', isBefore);
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      if (G && beforeVid && afterVid) {
        G.to(beforeVid, {
          opacity: isBefore ? 1 : 0,
          scale: isBefore ? 1 : 1.04,
          duration: 0.36,
          ease: 'power2.out',
        });
        G.fromTo(
          isBefore ? beforeVid : afterVid,
          { scale: 1.05 },
          { scale: 1, duration: 0.45, ease: 'power3.out' }
        );
      }

      if (layerA && layerB) {
        if (isBefore) {
          layerA.textContent = 'Só vídeo de treino na barra';
          layerB.textContent = '628 a 1.449 views · elogio sem conversa';
        } else {
          layerA.textContent = 'Treino rodando atrás (prova)';
          layerB.textContent = 'Phil na frente explicando planejamento';
        }
        if (G) {
          G.fromTo([layerA, layerB], { y: 8, opacity: 0.2 }, { y: 0, opacity: 1, duration: 0.32, stagger: 0.05, ease: 'power2.out' });
        }
      }

      if (isBefore) {
        afterVid?.pause();
        if (beforeVid) ensurePlay(beforeVid);
      } else {
        beforeVid?.pause();
        if (afterVid) ensurePlay(afterVid);
      }
    });
  });
}

// --------------------------------------------------------------------------
// 6. CALCULADORA DA CADÊNCIA MODULAR + GRADE SEMANAL ELÁSTICA
// --------------------------------------------------------------------------
const calcRoot = document.querySelector('[data-calc]');
let chosenComboNote = '';

if (calcRoot) {
  let v = 4;
  let c = 3;

  const valV = calcRoot.querySelector('[data-val-v]');
  const valC = calcRoot.querySelector('[data-val-c]');
  const outTotal = calcRoot.querySelector('[data-calc-total]');
  const outSub = calcRoot.querySelector('[data-calc-sub]');
  const weekStrip = calcRoot.querySelector('[data-week-strip]');
  const cardHeadlinePrice = document.querySelector('[data-cadencia-price]');
  const presetBtns = [...calcRoot.querySelectorAll('[data-preset]')];
  const btnApply = calcRoot.querySelector('[data-apply-calc]');
  const days = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

  const renderCalc = (animate = false) => {
    const monthly = CONFIG.base + CONFIG.porVideo * v + CONFIG.porCarrossel * c;
    const testWeek = roundTenHalfUp(monthly * 0.3);
    const piecesCycle = (v + c) * 4;

    if (valV) valV.textContent = String(v);
    if (valC) valC.textContent = String(c);
    if (outTotal) outTotal.textContent = brl(monthly);
    if (cardHeadlinePrice) cardHeadlinePrice.textContent = brl(monthly);

    if (animate && G) {
      G.fromTo(
        [outTotal, cardHeadlinePrice].filter(Boolean),
        { scale: 1.09, color: '#8d9bff' },
        { scale: 1, color: '#f2eee5', duration: 0.38, ease: 'back.out(2)' }
      );
    }

    if (outSub) {
      outSub.textContent = v === 0 && c === 0
        ? `Fica igual à Direção Semanal · Semana Teste ${brl(testWeek)}`
        : `${piecesCycle} peças no ciclo (${v}v + ${c}c/sem) · Semana Teste ${brl(testWeek)}`;
    }

    if (weekStrip) {
      const slots = [];
      let remV = v;
      let remC = c;
      for (let i = 0; i < 7; i++) {
        if (remV > 0 && (i % 2 === 0 || remC === 0)) {
          slots.push({ day: days[i], kind: 'v', label: 'VÍD' });
          remV--;
        } else if (remC > 0) {
          slots.push({ day: days[i], kind: 'c', label: 'CAR' });
          remC--;
        } else if (remV > 0) {
          slots.push({ day: days[i], kind: 'v', label: 'VÍD' });
          remV--;
        } else {
          slots.push({ day: days[i], kind: 'empty', label: '—' });
        }
      }
      weekStrip.innerHTML = slots.map((s) => (
        `<span class="week-slot ${s.kind === 'v' ? 'week-slot--v' : s.kind === 'c' ? 'week-slot--c' : ''}" title="${s.day}: ${s.kind === 'v' ? 'Vídeo' : s.kind === 'c' ? 'Carrossel' : 'Livre'}">${s.label}</span>`
      )).join('');

      if (animate && G) {
        G.fromTo(
          weekStrip.querySelectorAll('.week-slot'),
          { scale: 0.78, y: 4 },
          { scale: 1, y: 0, duration: 0.32, stagger: 0.025, ease: 'back.out(1.9)' }
        );
      }
    }

    calcRoot.querySelectorAll('[data-step]').forEach((btn) => {
      const [kind, dir] = btn.dataset.step.split(':');
      const cur = kind === 'v' ? v : c;
      btn.disabled = (dir === '-' && cur <= 0) || (dir === '+' && cur >= 7);
    });

    presetBtns.forEach((btn) => {
      const [pv, pc] = btn.dataset.preset.split(',').map(Number);
      btn.classList.toggle('is-active', pv === v && pc === c);
    });
  };

  calcRoot.querySelectorAll('[data-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [kind, dir] = btn.dataset.step.split(':');
      const delta = dir === '+' ? 1 : -1;
      if (kind === 'v') v = Math.max(0, Math.min(7, v + delta));
      if (kind === 'c') c = Math.max(0, Math.min(7, c + delta));
      renderCalc(true);
    });
  });

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const [pv, pc] = btn.dataset.preset.split(',').map(Number);
      v = pv;
      c = pc;
      renderCalc(true);
    });
  });

  if (btnApply) {
    btnApply.addEventListener('click', () => {
      const monthly = CONFIG.base + CONFIG.porVideo * v + CONFIG.porCarrossel * c;
      chosenComboNote = v === 0 && c === 0
        ? `Direção Semanal (${brl(monthly)}/ciclo)`
        : `Cadência ${v}v + ${c}c/sem (${brl(monthly)}/ciclo)`;

      const investSelect = document.querySelector('#f-invest');
      if (investSelect) {
        if (monthly <= 700) investSelect.value = 'Até R$ 700/mês (Direção Semanal)';
        else if (monthly <= 2200) investSelect.value = 'De R$ 700 a R$ 2.200/mês (Cadência)';
        else investSelect.value = 'Acima de R$ 2.200/mês';
        investSelect.dispatchEvent(new Event('change'));
      }
      updateWaPreview?.();
    });
  }

  renderCalc(false);
}

// --------------------------------------------------------------------------
// 7. FORMULÁRIO DE QUALIFICAÇÃO -> PRÉVIA AO VIVO -> WHATSAPP + COPIAR
// --------------------------------------------------------------------------
const form = document.querySelector('form[data-whatsapp-form]');
const previewBox = document.querySelector('[data-wa-preview]');
let updateWaPreview = null;

if (form) {
  const num = CONFIG.whatsapp.replace(/\D/g, '');
  if (num) {
    const phone = document.createElement('input');
    phone.type = 'hidden';
    phone.name = 'phone';
    phone.value = num;
    form.prepend(phone);
  }

  const getVal = (id) => (form.querySelector('#' + id)?.value || '').trim();

  const buildMessage = () => {
    const nome = getVal('f-nome') || '[seu nome]';
    const perfil = getVal('f-perfil') || '[seu @ ou link]';
    const tipo = getVal('f-tipo') || '[o que você tem]';
    const freq = getVal('f-freq') || '[quanto posta hoje]';
    const trava = getVal('f-trava') || '[maior trava]';
    const invest = getVal('f-invest') || '[faixa de investimento]';
    const whats = getVal('f-whats') || '[seu WhatsApp]';

    const lines = [
      `Oi, Enzo! Sou ${nome} e quero fazer o Diagnóstico (${brl(CONFIG.precoDiagnostico)}).`,
      `Perfil/canal: ${perfil}`,
      `O que eu tenho: ${tipo}`,
      `Quanto posto hoje: ${freq}`,
      `Onde eu travo: ${trava}`,
      `Investimento pretendido: ${invest}`,
    ];
    if (chosenComboNote) lines.push(`Simulei na calculadora: ${chosenComboNote}`);
    lines.push(`Meu WhatsApp: ${whats}`);
    return lines.join('\n');
  };

  updateWaPreview = () => {
    if (previewBox) previewBox.textContent = buildMessage();
  };

  const fields = [...form.querySelectorAll('input[required], select[required]')];
  const status = form.querySelector('[data-form-status]');

  const validateField = (field) => {
    const errEl = form.querySelector('#' + field.id + '-err');
    const val = field.value.trim();
    let ok = val.length > 0;
    if (ok && field.id === 'f-whats') ok = val.replace(/\D/g, '').length >= 10;
    field.setAttribute('aria-invalid', String(!ok));
    if (errEl) errEl.hidden = ok;
    return ok;
  };

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      updateWaPreview();
    });
    field.addEventListener('change', () => {
      if (field.getAttribute('aria-invalid') === 'true') validateField(field);
      updateWaPreview();
    });
  });

  const copyBtn = form.querySelector('[data-copy-msg]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const msg = buildMessage();
      try {
        await navigator.clipboard.writeText(msg);
        if (status) {
          status.className = 'form-status is-ok';
          status.textContent = 'Mensagem copiada. Você pode colar no WhatsApp ou no Direct @enzosmarinho.';
        }
      } catch {
        if (status) {
          status.className = 'form-status';
          status.textContent = 'Selecione o texto na caixa de prévia ao lado para copiar.';
        }
      }
    });
  }

  form.addEventListener('submit', (e) => {
    let firstBad = null;
    let badCount = 0;

    fields.forEach((field) => {
      if (!validateField(field)) {
        badCount += 1;
        if (!firstBad) firstBad = field;
      }
    });

    if (badCount > 0) {
      e.preventDefault();
      if (status) {
        status.className = 'form-status is-err';
        status.textContent = badCount === 1
          ? 'Faltou preencher o campo marcado acima.'
          : `Faltou preencher os ${badCount} campos marcados acima.`;
      }
      firstBad?.focus();
      return;
    }

    const hiddenText = form.querySelector('[data-wa-text]');
    if (hiddenText) hiddenText.value = buildMessage();

    if (status) {
      status.className = 'form-status is-ok';
      status.textContent = 'Abrindo o WhatsApp numa nova aba com a mensagem pronta. Você confere e envia por lá.';
    }
  });

  updateWaPreview();
}
