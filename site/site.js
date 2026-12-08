/* ==========================================================================
   Enzo Marinho — site.js (v2.2 Produção)
   1. Configuração única (WhatsApp + preço único do Diagnóstico + fórmula v5)
   2. Régua de capítulos no scroll + animações de corte + contadores + spotlight
   3. Vídeos mudos em loop limpo (sem botão nem marca de tempo sobre o vídeo)
   4. Switch Antes vs. Depois no Caso Phil
   5. Calculadora interativa da Cadência Modular + grade visual da semana
   6. Formulário de qualificação com prévia ao vivo -> WhatsApp + Copiar texto
   ========================================================================== */

const CONFIG = {
  // Preencha com DDI + DDD + número (ex.: '5518999999999') quando quiser abrir direto na sua conversa.
  // Vazio: abre o WhatsApp com a mensagem pronta para a pessoa escolher o contato.
  whatsapp: '',
  // Preço único do Diagnóstico (padrão v5: 350). Trocar para 150 aqui atualiza a página inteira.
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

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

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
// 2. RÉGUA DE CAPÍTULOS + PARALLAX SUTIL + SPOTLIGHT + CONTADORES
// --------------------------------------------------------------------------
const railFill = document.querySelector('[data-rail-fill]');
const railChapters = [...document.querySelectorAll('[data-chap]')];
const parallaxEls = [...document.querySelectorAll('[data-parallax]')];

if (railFill || parallaxEls.length) {
  let ticking = false;
  const onScroll = () => {
    ticking = false;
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

    if (!reduceMotion.matches && window.innerWidth >= 1080) {
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < vh) {
          const offset = ((rect.top + rect.height * 0.5) / vh - 0.5) * 14;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        }
      });
    }
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();
}

// Luz de estúdio interativa no Hero e nos cards escuros (desktop com ponteiro fino)
if (finePointer.matches && !reduceMotion.matches) {
  if (heroEl) {
    heroEl.addEventListener('pointermove', (e) => {
      const r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--hx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
      heroEl.style.setProperty('--hy', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
    });
  }
  document.querySelectorAll('[data-spotlight]').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
      card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
    });
  });
}

// Animações de corte seguras (só esconde o que está abaixo da dobra inicial)
const revealNodes = [...document.querySelectorAll('[data-reveal], .metric-bars')];
if (revealNodes.length && 'IntersectionObserver' in window && !reduceMotion.matches) {
  const rio = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('is-pending');
        entry.target.classList.add('is-in');
        rio.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });

  revealNodes.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.95) {
      el.classList.add('is-pending');
      rio.observe(el);
    } else {
      el.classList.add('is-in');
    }
  });
} else {
  revealNodes.forEach((el) => el.classList.add('is-in'));
}

// Contadores numéricos animados nos números reais (Phil 2.318, Voti 127 e 98)
const countEls = [...document.querySelectorAll('[data-count]')];
if (countEls.length && 'IntersectionObserver' in window && !reduceMotion.matches) {
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const dur = 760;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      const val = Math.round(target * eased);
      el.textContent = val.toLocaleString('pt-BR') + suffix;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        cio.unobserve(entry.target);
      }
    });
  }, { threshold: 0.35 });
  countEls.forEach((el) => cio.observe(el));
}

// --------------------------------------------------------------------------
// 3. VÍDEOS MUDOS EM LOOP LIMPO (AUTOPLAY GARANTIDO EM DESKTOP E MOBILE)
// --------------------------------------------------------------------------
const videos = [...document.querySelectorAll('video')];
const pauseButtons = [...document.querySelectorAll('[data-pause-previews]')];
let globalPaused = false;

const ensurePlay = (vid) => {
  if (globalPaused) return;
  const philWrap = vid.closest('[data-phil-frame]');
  if (philWrap && philWrap.classList.contains('is-before')) return;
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
  if (globalPaused) {
    videos.forEach((v) => v.pause());
  } else {
    videos.forEach(ensurePlay);
  }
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

// Fallback para navegadores mobile que só liberam play no primeiro toque/scroll
const unlockAll = () => {
  if (!globalPaused) videos.forEach(ensurePlay);
};
['pointerdown', 'touchstart', 'scroll'].forEach((ev) => {
  window.addEventListener(ev, unlockAll, { once: true, passive: true });
});

pauseButtons.forEach((btn) => btn.addEventListener('click', () => setGlobalPaused(!globalPaused)));
syncGlobalButtons();

// --------------------------------------------------------------------------
// 4. SWITCH INTERATIVO ANTES VS. DEPOIS (CASO PHIL)
// --------------------------------------------------------------------------
const philFrame = document.querySelector('[data-phil-frame]');
if (philFrame) {
  const btns = [...philFrame.querySelectorAll('[data-phil-mode]')];
  const layerA = philFrame.querySelector('[data-phil-layer-a]');
  const layerB = philFrame.querySelector('[data-phil-layer-b]');
  const philVid = philFrame.querySelector('video');

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isBefore = btn.dataset.philMode === 'before';
      philFrame.classList.toggle('is-before', isBefore);
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      if (layerA && layerB) {
        if (isBefore) {
          layerA.textContent = 'Só vídeo de treino na barra';
          layerB.textContent = '628 a 1.449 views · elogio sem conversa';
        } else {
          layerA.textContent = 'Treino rodando atrás (prova)';
          layerB.textContent = 'Phil na frente explicando planejamento';
        }
      }
      if (philVid) {
        if (isBefore) philVid.pause();
        else ensurePlay(philVid);
      }
    });
  });
}

// --------------------------------------------------------------------------
// 5. CALCULADORA DA CADÊNCIA MODULAR + GRADE VISUAL DA SEMANA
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

  const bump = (el) => {
    if (!el || reduceMotion.matches) return;
    el.classList.remove('is-bumped');
    void el.offsetWidth;
    el.classList.add('is-bumped');
  };

  const renderCalc = (animate = false) => {
    const monthly = CONFIG.base + CONFIG.porVideo * v + CONFIG.porCarrossel * c;
    const testWeek = roundTenHalfUp(monthly * 0.3);
    const piecesCycle = (v + c) * 4;

    if (valV) valV.textContent = String(v);
    if (valC) valC.textContent = String(c);
    if (outTotal) outTotal.textContent = brl(monthly);
    if (cardHeadlinePrice) cardHeadlinePrice.textContent = brl(monthly);
    if (animate) {
      bump(outTotal);
      bump(cardHeadlinePrice);
    }

    if (outSub) {
      outSub.textContent = v === 0 && c === 0
        ? `Fica igual à Direção Semanal · Semana Teste ${brl(testWeek)}`
        : `${piecesCycle} peças no ciclo (${v}v + ${c}c/sem) · Semana Teste ${brl(testWeek)}`;
    }

    if (weekStrip) {
      // Distribui visualmente até 7 dias entre Vídeo (V), Carrossel (C) e livre (-)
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
// 6. FORMULÁRIO DE QUALIFICAÇÃO -> PRÉVIA AO VIVO -> WHATSAPP + COPIAR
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
