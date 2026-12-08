/* ==========================================================================
   Enzo Marinho — site.js (v4 Editorial + Marquee 100% Sem Vazio + Abas IG)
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

const G = window.gsap || null;

// --------------------------------------------------------------------------
// 1. MENU MOBILE, BARRA DE PROGRESSO FINA E DOCK MOBILE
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
// 2. FAIXA AZUL CONTÍNUA 100% SEM VAZIO (CLONAGEM DINÂMICA + LOOP EM PIXELS)
// --------------------------------------------------------------------------
let marqueeTween = null;

const initMarquee = () => {
  const marqueeTrack = document.querySelector('.marquee__track');
  const marqueeWrap = document.querySelector('.marquee');
  if (!marqueeTrack || !marqueeWrap) return;

  const firstGroup = marqueeTrack.querySelector('.marquee__group');
  if (!firstGroup) return;

  // Remove clones antigos antes de recalcular
  [...marqueeTrack.querySelectorAll('.marquee__group')].slice(1).forEach((el) => el.remove());

  const groupW = firstGroup.getBoundingClientRect().width;
  if (groupW <= 10) return;

  // Garante preenchimento total em qualquer tela (até 4K) + sobra dupla para o loop nunca abrir espaço vazio
  const minTrackWidth = Math.max(window.innerWidth, 2560) + groupW * 2;
  const totalCopies = Math.max(4, Math.ceil(minTrackWidth / groupW));

  for (let i = 1; i < totalCopies; i += 1) {
    const clone = firstGroup.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    marqueeTrack.appendChild(clone);
  }

  if (marqueeTween) marqueeTween.kill();

  if (G) {
    G.set(marqueeTrack, { x: 0 });
    marqueeTween = G.to(marqueeTrack, {
      x: -groupW,
      duration: Math.max(14, groupW / 58),
      ease: 'none',
      repeat: -1,
    });
  }
};

const marqueeWrapEl = document.querySelector('.marquee');
if (marqueeWrapEl && G) {
  marqueeWrapEl.addEventListener('mouseenter', () => {
    if (marqueeTween) G.to(marqueeTween, { timeScale: 0.28, duration: 0.35, ease: 'power2.out' });
  });
  marqueeWrapEl.addEventListener('mouseleave', () => {
    if (marqueeTween) G.to(marqueeTween, { timeScale: 1, duration: 0.45, ease: 'power2.out' });
  });
}

initMarquee();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(initMarquee);
}
let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(initMarquee, 180);
});

// --------------------------------------------------------------------------
// 3. ANIMAÇÕES GSAP LIMPAS (HERO, REVEALS, LINHA, BARRAS, CONTADORES)
// --------------------------------------------------------------------------
if (G) {
  const heroItems = document.querySelectorAll('.hero-enter');
  if (heroItems.length) {
    G.fromTo(
      heroItems,
      { y: 18, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.62, stagger: 0.07, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }
    );
  }

  const heroSubject = document.querySelector('.hero__subject, .perfil-hero__cutout');
  if (heroSubject) {
    G.fromTo(
      heroSubject,
      { y: 22, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.78, delay: 0.12, ease: 'power3.out', clearProps: 'transform,opacity,visibility' }
    );
  }

  const revealNodes = [...document.querySelectorAll('[data-reveal]')];
  if (revealNodes.length && 'IntersectionObserver' in window) {
    const rio = new IntersectionObserver((entries) => {
      const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!entering.length) return;
      G.to(entering, {
        y: 0,
        autoAlpha: 1,
        duration: 0.56,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
      });
      entering.forEach((el) => rio.unobserve(el));
    }, { rootMargin: '0px 0px -5% 0px', threshold: 0.05 });

    revealNodes.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight * 0.94) {
        G.set(el, { y: 22, autoAlpha: 0 });
        rio.observe(el);
      }
    });
  }

  const stepsLine = document.querySelector('[data-steps-line]');
  if (stepsLine && 'IntersectionObserver' in window) {
    G.set(stepsLine, { scaleX: 0 });
    const lio = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        G.to(stepsLine, { scaleX: 1, duration: 0.85, ease: 'power3.out' });
        lio.disconnect();
      }
    }, { threshold: 0.25 });
    lio.observe(stepsLine);
  }

  const barsWrap = document.querySelector('.metric-bars');
  if (barsWrap && 'IntersectionObserver' in window) {
    const fills = barsWrap.querySelectorAll('.metric-bar__fill');
    G.set(fills, { scaleX: 0 });
    const bio = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        G.to(fills, { scaleX: 1, duration: 0.85, stagger: 0.14, ease: 'power3.out' });
        bio.disconnect();
      }
    }, { threshold: 0.25 });
    bio.observe(barsWrap);
  }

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
          duration: 0.85,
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

const scrollBar = document.querySelector('[data-scroll-progress]');
let lastScrollY = window.scrollY;
let boostTimer = null;
let scrollTicking = false;

const onScroll = () => {
  scrollTicking = false;
  if (scrollBar) {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollBar.style.width = `${(Math.min(1, Math.max(0, window.scrollY / max)) * 100).toFixed(2)}%`;
  }
  if (G && marqueeTween) {
    const delta = Math.abs(window.scrollY - lastScrollY);
    if (delta > 3) {
      const boost = Math.min(2.6, 1 + delta * 0.035);
      G.to(marqueeTween, { timeScale: boost, duration: 0.16, overwrite: 'auto' });
      clearTimeout(boostTimer);
      boostTimer = setTimeout(() => {
        G.to(marqueeTween, { timeScale: 1, duration: 0.65, ease: 'power2.out', overwrite: 'auto' });
      }, 120);
    }
  }
  lastScrollY = window.scrollY;
};

window.addEventListener('scroll', () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();

// --------------------------------------------------------------------------
// 4. VÍDEOS MUDOS EM LOOP GARANTIDO (NÃO INTERFERE EM PLAYERS COM CONTROLS)
// --------------------------------------------------------------------------
const videos = [...document.querySelectorAll('video:not([controls])')];
const pauseButtons = [...document.querySelectorAll('[data-pause-previews]')];
let globalPaused = false;

const ensurePlay = (vid) => {
  if (globalPaused || vid.hasAttribute('controls')) return;
  const philWrap = vid.closest('[data-phil-frame]');
  if (philWrap) {
    const isBeforeMode = philWrap.classList.contains('is-before');
    const isBeforeVid = vid.classList.contains('phil-frame__before');
    if (isBeforeMode !== isBeforeVid) return;
  }
  const hiddenAncestor = vid.closest('[hidden]');
  if (hiddenAncestor) return;

  if (!vid.getAttribute('src') && vid.dataset.src) {
    vid.src = vid.dataset.src;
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
  if (v.getAttribute('src')) ensurePlay(v);
});

if (videos.length && 'IntersectionObserver' in window) {
  const vio = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) ensurePlay(target);
      else target.pause();
    });
  }, { rootMargin: '260px 0px' });
  videos.forEach((v) => vio.observe(v));
}

const unlockAll = () => { if (!globalPaused) videos.forEach(ensurePlay); };
['pointerdown', 'touchstart', 'scroll'].forEach((ev) => {
  window.addEventListener(ev, unlockAll, { once: true, passive: true });
});

pauseButtons.forEach((btn) => btn.addEventListener('click', () => setGlobalPaused(!globalPaused)));
syncGlobalButtons();

// --------------------------------------------------------------------------
// 5. SWITCH ANTES VS. DEPOIS NO CASO PHIL (DOIS VÍDEOS REAIS)
// --------------------------------------------------------------------------
document.querySelectorAll('[data-phil-frame]').forEach((philFrame) => {
  const btns = [...philFrame.querySelectorAll('[data-phil-mode]')];
  const caption = philFrame.querySelector('[data-phil-caption]');
  const beforeVid = philFrame.querySelector('video.phil-frame__before');
  const afterVid = philFrame.querySelector('video:not(.phil-frame__before)');

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isBefore = btn.dataset.philMode === 'before';
      philFrame.classList.toggle('is-before', isBefore);
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      if (caption) {
        caption.textContent = isBefore
          ? 'Só o vídeo na barra. Ficava entre 628 e 1.449 views e rendia elogio sem puxar conversa.'
          : 'Treino rodando atrás como prova, enquanto o Phil explica planejamento na frente.';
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
});

// --------------------------------------------------------------------------
// 6. ABAS INTELIGENTES (RESUMO / ESPIAR @enzosmarinho NA HOME)
// --------------------------------------------------------------------------
document.querySelectorAll('[data-tab-group]').forEach((group) => {
  const tabs = [...group.querySelectorAll('[role="tab"]')];
  const panes = [...group.querySelectorAll('[role="tabpanel"]')];

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      panes.forEach((pane) => {
        const active = pane.id === targetId;
        pane.hidden = !active;
        if (active) {
          if (G) {
            G.fromTo(pane, { y: 8, autoAlpha: 0.35 }, { y: 0, autoAlpha: 1, duration: 0.32, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
          }
          pane.querySelectorAll('video').forEach(ensurePlay);
        } else {
          pane.querySelectorAll('video').forEach((v) => v.pause());
        }
      });
    });
  });
});

// --------------------------------------------------------------------------
// 7. FILTRO DE CATEGORIAS EM /videos/ E EDITORIAS EM /perfil/
// --------------------------------------------------------------------------
const filterPills = [...document.querySelectorAll('[data-filter-cat]')];
const portfolioGroups = [...document.querySelectorAll('.portfolio-group[data-cat]')];

if (filterPills.length && portfolioGroups.length) {
  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.filterCat;
      filterPills.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));

      portfolioGroups.forEach((group) => {
        const show = cat === 'all' || group.dataset.cat === cat;
        group.hidden = !show;
        if (show) {
          if (G) {
            G.fromTo(group, { y: 12, autoAlpha: 0.3 }, { y: 0, autoAlpha: 1, duration: 0.36, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
          }
          group.querySelectorAll('video').forEach(ensurePlay);
        } else {
          group.querySelectorAll('video').forEach((v) => v.pause());
        }
      });
    });
  });
}

const igPills = [...document.querySelectorAll('[data-ig-cat]')];
const igPosts = [...document.querySelectorAll('.ig-post[data-ig-tag]')];

if (igPills.length && igPosts.length) {
  igPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.dataset.igCat;
      igPills.forEach((p) => p.setAttribute('aria-pressed', String(p === pill)));

      igPosts.forEach((post) => {
        const show = cat === 'all' || post.dataset.igTag === cat;
        post.hidden = !show;
        if (show) {
          if (G) {
            G.fromTo(post, { y: 8, autoAlpha: 0.35 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
          }
          post.querySelectorAll('video').forEach(ensurePlay);
        } else {
          post.querySelectorAll('video').forEach((v) => v.pause());
        }
      });
    });
  });
}

// --------------------------------------------------------------------------
// 8. CALCULADORA DA CADÊNCIA MODULAR + FAIXA SEMANAL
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
      G.fromTo([outTotal, cardHeadlinePrice].filter(Boolean), { color: '#909eff' }, { color: '#f2eee5', duration: 0.35, ease: 'power2.out' });
    }

    if (outSub) {
      outSub.textContent = v === 0 && c === 0
        ? `Fica igual à Direção Semanal · Semana Teste (30%): ${brl(testWeek)}`
        : `${piecesCycle} peças no ciclo (${v}v + ${c}c/sem) · Semana Teste (30%): ${brl(testWeek)}`;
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
          slots.push({ day: days[i], kind: 'empty', label: '·' });
        }
      }
      weekStrip.innerHTML = slots.map((s) => (
        `<span class="week-slot ${s.kind === 'v' ? 'week-slot--v' : s.kind === 'c' ? 'week-slot--c' : ''}" title="${s.day}: ${s.kind === 'v' ? 'Vídeo' : s.kind === 'c' ? 'Carrossel' : 'Livre'}">${s.label}</span>`
      )).join('');

      if (animate && G) {
        G.fromTo(weekStrip.querySelectorAll('.week-slot'), { y: 4, opacity: 0.5 }, { y: 0, opacity: 1, duration: 0.24, stagger: 0.02, ease: 'power2.out' });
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

      const interestSelect = document.querySelector('#f-interesse');
      if (interestSelect) {
        interestSelect.value = v === 0 && c === 0
          ? 'Diagnóstico + Direção Semanal (R$ 690/ciclo)'
          : 'Diagnóstico + Cadência Modular';
        interestSelect.dispatchEvent(new Event('change'));
      }
      updateWaPreview?.();
    });
  }

  renderCalc(false);
}

// --------------------------------------------------------------------------
// 9. FORMULÁRIO DE 5 CAMPOS -> PRÉVIA LIMPA -> WHATSAPP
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
    const nome = getVal('f-nome');
    const perfil = getVal('f-perfil');
    const tipo = getVal('f-tipo');
    const trava = getVal('f-trava');
    const interesse = getVal('f-interesse');

    if (!nome && !perfil && !tipo && !trava && !interesse && !chosenComboNote) {
      return `Oi, Enzo. Quero agendar o Diagnóstico (${brl(CONFIG.precoDiagnostico)}).\nAs respostas que você preencher ao lado entram aqui.`;
    }

    const lines = [
      nome
        ? `Oi, Enzo. Sou ${nome} e quero agendar o Diagnóstico (${brl(CONFIG.precoDiagnostico)}).`
        : `Oi, Enzo. Quero agendar o Diagnóstico (${brl(CONFIG.precoDiagnostico)}).`,
    ];
    if (perfil) lines.push(`Perfil: ${perfil}`);
    if (tipo) lines.push(`O que eu tenho: ${tipo}`);
    if (trava) lines.push(`Maior trava: ${trava}`);
    if (interesse) lines.push(`Interesse: ${interesse}`);
    if (chosenComboNote) lines.push(`Simulação na calculadora: ${chosenComboNote}`);
    return lines.join('\n');
  };

  updateWaPreview = () => {
    if (previewBox) previewBox.textContent = buildMessage();
  };

  const fields = [...form.querySelectorAll('input[required], select[required]')];
  const status = form.querySelector('[data-form-status]');

  const validateField = (field) => {
    const errEl = form.querySelector('#' + field.id + '-err');
    const ok = field.value.trim().length > 0;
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
      try {
        await navigator.clipboard.writeText(buildMessage());
        if (status) {
          status.className = 'form-status is-ok';
          status.textContent = 'Mensagem copiada. Pode colar no WhatsApp ou no Direct @enzosmarinho.';
        }
      } catch {
        if (status) {
          status.className = 'form-status';
          status.textContent = 'Selecione o texto na prévia ao lado para copiar.';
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
