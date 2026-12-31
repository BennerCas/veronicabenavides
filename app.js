const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Staggered Reveal Observer (0.1s domino stagger) */
const revealEls = [...document.querySelectorAll('.reveal-stagger')];
if (prefersReducedMotion) {
  revealEls.forEach((el) => el.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      let delayIndex = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = `${Math.min(delayIndex * 0.1, 0.4)}s`;
        entry.target.classList.add('is-visible');
        delayIndex += 1;
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

/* Mobile Menu */
const menuToggle = document.querySelector('.menu-toggle');
const navLinksWrap = document.querySelector('.nav-links');
if (menuToggle && navLinksWrap) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinksWrap.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  navLinksWrap.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinksWrap.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* Active Nav Highlight on Scroll */
const sections = [...document.querySelectorAll('main > section[id]')];
const navAnchors = [...document.querySelectorAll('.nav-links a')];
const sectionSpy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navAnchors.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    });
  },
  { rootMargin: '-35% 0px -50% 0px' }
);
sections.forEach((sec) => sectionSpy.observe(sec));

/* Subtle 3D Spatial Tilt on Hero Card */
const tiltCard = document.querySelector('[data-tilt-card]');
if (tiltCard && !prefersReducedMotion) {
  tiltCard.addEventListener('pointermove', (e) => {
    const rect = tiltCard.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    tiltCard.style.transform = `rotateY(${(x * 8).toFixed(2)}deg) rotateX(${(-y * 8).toFixed(2)}deg)`;
  });
  tiltCard.addEventListener('pointerleave', () => {
    tiltCard.style.transform = 'rotateY(0deg) rotateX(0deg)';
  });
}

/* Dynamic Background: Spotlight + Constellation Network */
const spotlight = document.querySelector('[data-spotlight]');
const pointerState = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };
if (spotlight && !prefersReducedMotion) {
  window.addEventListener('pointermove', (e) => {
    pointerState.x = e.clientX;
    pointerState.y = e.clientY;
    spotlight.style.transform = `translate3d(${e.clientX - 260}px, ${e.clientY - 260}px, 0)`;
  }, { passive: true });
}

const canvas = document.getElementById('bg-constellation');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const nodes = [];
  const NODE_COUNT = 38;

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  for (let i = 0; i < NODE_COUNT; i += 1) {
    nodes.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: 1.3 + Math.random() * 1.5,
      accent: i % 3 === 0 ? 'rgba(211, 243, 107, 0.55)' : 'rgba(139, 116, 255, 0.45)'
    });
  }

  const drawFrame = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (!prefersReducedMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > window.innerWidth) a.vx *= -1;
        if (a.y < 0 || a.y > window.innerHeight) a.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.accent;
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 145) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / 145) * 0.11})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      const pDist = Math.hypot(a.x - pointerState.x, a.y - pointerState.y);
      if (pDist < 170) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(pointerState.x, pointerState.y);
        ctx.strokeStyle = `rgba(211, 243, 107, ${(1 - pDist / 170) * 0.22})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }
    if (!prefersReducedMotion) window.requestAnimationFrame(drawFrame);
  };
  drawFrame();
}

/* Interactive Rubric & Signal Inspector */
const caseData = {
  ab: {
    badge: 'CASE 01 · RLHF PREFERENCE',
    title: 'Comparación A/B y detección de hallucination sutil',
    desc: 'Ante dos respuestas sobre un procedimiento técnico, el Modelo A suena fluido pero inventa un requisito inexistente; el Modelo B es más sobrio, respeta las restricciones de formato y verifica el límite real.',
    tags: ['Fact-Checking', 'Constraint Following', 'Hallucination Flag'],
    verdict: 'MODEL B WINS · HIGH SIGNAL',
    rationale:
      '“Selecciono el <strong>Output B</strong>. Aunque el Output A presenta mejor fluidez superficial, introduce una afirmación no verificable que rompe el criterio de grounding. En mi evaluación, la precisión factual y la honestidad sobre límites priman sobre el estilo vacío.”',
    check: '✓ Criterio trazable listo para pipeline de entrenamiento'
  },
  prompt: {
    badge: 'CASE 02 · PROMPT ENGINEERING',
    title: 'Diseño de multi-turn dialogue y edge-case testing',
    desc: 'Construyo prompts realistas con restricciones anidadas (audiencia, tono, exclusiones y formato) y repreguntas de seguimiento para probar si el modelo mantiene coherencia en conversaciones largas.',
    tags: ['Multi-Turn Dialogues', 'Edge-Case Testing', 'Reference Answers'],
    verdict: 'PROMPT CALIBRATED · 0 AMBIGUITY',
    rationale:
      '“Al definir explícitamente qué debe omitirse y forzar un cambio de restricción en el segundo turno, logro detectar si el modelo olvida el contexto inicial y redacto la <strong>reference answer</strong> ideal.”',
    check: '✓ Prompt reproducible con respuesta de referencia validada'
  },
  l10n: {
    badge: 'CASE 03 · ES-LATAM LOCALIZATION',
    title: 'Naturalidad idiomática y adaptación cultural (LATAM / Perú)',
    desc: 'Audito salidas traducidas o generadas automáticamente para eliminar calcos del inglés, falsos amigos y tono robótico, logrando un español cercano, claro y profesional.',
    tags: ['es-LATAM QA', 'Cultural Context', 'Tone & Style'],
    verdict: 'NATURAL FLUENCY · VERIFIED',
    rationale:
      '“La buena localización no fuerza jerga artificial: respeta la intención comunicativa del usuario latinoamericano, cuida la ortografía y adapta ejemplos al contexto regional real.”',
    check: '✓ Español natural libre de traducciones literales'
  },
  multi: {
    badge: 'CASE 04 · MULTIMODAL DATA',
    title: 'Narración estructurada paso a paso (Audio / Video / Texto)',
    desc: 'Documento procesos prácticos narrando cada acción observable con voz clara y secuencia lógica para entrenar modelos que conectan lenguaje hablado, contexto visual y texto.',
    tags: ['Audio Narration', 'Step-by-Step', 'Observable Actions'],
    verdict: 'SYNCED SIGNAL · CLEAR VOICE',
    rationale:
      '“Cada paso describe exactamente qué elemento cambia, qué acción ejecuto y cuál es el estado resultante, evitando muletillas y manteniendo alineación total entre audio, imagen y transcripción.”',
    check: '✓ Datos multimodales limpios y listos para alineación'
  }
};

const tabButtons = [...document.querySelectorAll('.tab-btn')];
const inspectorPanel = document.querySelector('[data-inspector-panel]');
if (tabButtons.length && inspectorPanel) {
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = caseData[btn.dataset.case];
      if (!item) return;
      tabButtons.forEach((t) => {
        const active = t === btn;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      inspectorPanel.innerHTML = `
        <div class="inspector-left">
          <span class="case-badge">${item.badge}</span>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="tag-row">${item.tags.map((t) => `<span>${t}</span>`).join('')}</div>
        </div>
        <div class="inspector-right">
          <div class="rationale-head">
            <span>WRITTEN RATIONALE</span>
            <span class="score-pill">${item.verdict}</span>
          </div>
          <p>${item.rationale}</p>
          <div class="rationale-check">${item.check}</div>
        </div>
      `;
    });
  });
}

/* Interactive Workflow Rail */
const workflowSteps = [
  {
    num: '01',
    title: 'Guidelines & Scope',
    body: 'Antes de anotar o redactar, descompongo las directrices técnicas del proyecto para identificar restricciones duras, criterios de rechazo y ejemplos límite.',
    quote: '“Entender exactamente qué mide la rúbrica evita el 80% de los errores de consistencia.”'
  },
  {
    num: '02',
    title: 'Context & Culture',
    body: 'Analizo la intención real detrás del prompt y su contexto es-LATAM para que la evaluación o redacción responda a personas reales, no a reglas aisladas.',
    quote: '“El contexto convierte una respuesta técnicamente correcta en una respuesta verdaderamente útil.”'
  },
  {
    num: '03',
    title: 'Execution & Edge Cases',
    body: 'Ejecuto la anotación, el prompt multi-turn o la narración multimodal paso a paso con detalle observable, verificando hechos y eliminando ambigüedades.',
    quote: '“Lo que se describe con precisión también se puede medir y replicar.”'
  },
  {
    num: '04',
    title: 'Rubric & Grounding',
    body: 'Reviso el entregable final contra la rúbrica completa, redacto un rationale claro y aseguro trazabilidad antes de enviar la tarea.',
    quote: '“La calidad no se asume: se demuestra en cada justificación.”'
  }
];

const wfNodes = [...document.querySelectorAll('.wf-node')];
const wfDetail = document.querySelector('[data-workflow-detail]');
const wfProgress = document.querySelector('[data-workflow-progress]');
if (wfNodes.length && wfDetail && wfProgress) {
  wfNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const idx = Number(node.dataset.step);
      const data = workflowSteps[idx];
      if (!data) return;
      wfNodes.forEach((n) => n.classList.toggle('active', n === node));
      wfProgress.style.width = `${(idx + 1) * 25}%`;
      wfDetail.innerHTML = `
        <div class="wf-number">${data.num}</div>
        <div class="wf-copy">
          <span class="wf-label">FASE ACTIVA</span>
          <h3>${data.title}</h3>
          <p>${data.body}</p>
        </div>
        <blockquote class="wf-quote">${data.quote}</blockquote>
      `;
    });
  });
}

/* Interactive Contact Builder */
const topicDetails = {
  'AI Evaluation & RLHF': 'rubric scoring, A/B comparison y fact-checking',
  'Prompt Engineering': 'multi-turn dialogues, edge-case testing y reference answers',
  'es-LATAM Localization': 'naturalidad idiomática, tono y adaptación cultural',
  'Multimodal Data': 'narración paso a paso en audio, video y texto'
};

const topicBtns = [...document.querySelectorAll('.topic-btn')];
const msgPreview = document.querySelector('[data-message-preview]');
const waLink = document.querySelector('[data-wa-link]');
const mailtoLink = document.querySelector('[data-mailto-link]');
if (topicBtns.length && msgPreview && waLink) {
  topicBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      topicBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const topic = btn.dataset.topic;
      const detail = topicDetails[topic] || '';
      const plainMessage = `Hola Veronica, nos gustaría conversar sobre una colaboración en ${topic} (${detail}).`;
      msgPreview.innerHTML = `Hola Veronica, nos gustaría conversar sobre una colaboración en <strong>${topic}</strong> (${detail}).`;
      const encoded = encodeURIComponent(plainMessage);
      waLink.href = `https://wa.me/51936901562?text=${encoded}`;
      if (mailtoLink) {
        const subject = encodeURIComponent(`Colaboración en ${topic}`);
        mailtoLink.href = `mailto:vbenavidesc20@gmail.com?subject=${subject}&body=${encoded}`;
      }
    });
  });
}

const copyBtn = document.querySelector('[data-copy-email]');
if (copyBtn) {
  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = '✓ Correo copiado';
      copyBtn.classList.add('copied');
      window.setTimeout(() => {
        copyBtn.textContent = 'Copiar correo';
        copyBtn.classList.remove('copied');
      }, 2200);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  });
}

/* Interactive Knowledge Graph (40 Semantic Nodes) */
const kgCanvas = document.getElementById('knowledge-graph-canvas');
const kgStatus = document.querySelector('[data-kg-status]');
const kgFilterBtns = [...document.querySelectorAll('[data-kg-filter]')];
if (kgCanvas) {
  const kgCtx = kgCanvas.getContext('2d');
  const clusterColors = {
    alignment: '#d3f36b',
    prompting: '#8b74ff',
    evaluation: '#38bdf8',
    localization: '#f4f3ee'
  };

  const kgDefinitions = [
    ['AI Training', 'alignment'],
    ['RLHF', 'alignment'],
    ['Synthetic Data Generation', 'alignment'],
    ['Fine-Tuning Support', 'alignment'],
    ['Active Learning Loops', 'alignment'],
    ['Human-AI Collaboration', 'alignment'],
    ['Multimodal Data Labeling', 'alignment'],
    ['Latent Space Analysis', 'alignment'],
    ['Domain Specific Taxonomy', 'alignment'],
    ['Data Pipeline Auditing', 'alignment'],

    ['Prompt Engineering', 'prompting'],
    ['Edge-Case Design', 'prompting'],
    ['Adversarial Prompting', 'prompting'],
    ['Instruction Following', 'prompting'],
    ['Few-Shot Prompting', 'prompting'],
    ['Multi-Turn Conversation Flow', 'prompting'],
    ['User Intent Mapping', 'prompting'],
    ['Negative Constraint Enforcement', 'prompting'],
    ['Prompt Optimization Pipeline', 'prompting'],
    ['Persona Consistency Check', 'prompting'],

    ['Rubric Scoring', 'evaluation'],
    ['Model Hallucination Detection', 'evaluation'],
    ['Fact-Checking with Sources', 'evaluation'],
    ['Zero-Shot Evaluation', 'evaluation'],
    ['Semantic Similarity Scoring', 'evaluation'],
    ['Quality Assurance Protocols', 'evaluation'],
    ['Rationale Justification', 'evaluation'],
    ['Consistency Calibration', 'evaluation'],
    ['Edge-Case Identification', 'evaluation'],
    ['Output Verification Protocol', 'evaluation'],

    ['es-LATAM Localization', 'localization'],
    ['Cultural Context Verification', 'localization'],
    ['Cross-Lingual Alignment', 'localization'],
    ['Standard Spanish vs Regionalisms', 'localization'],
    ['Bias Mitigation', 'localization'],
    ['Tone and Style Adaptation', 'localization'],
    ['Linguistic Precision', 'localization'],
    ['Conversational Naturalness', 'localization'],
    ['Technical Translation Review', 'localization'],
    ['Cross-Cultural Sensitivity', 'localization']
  ];

  let kgWidth = 0;
  let kgHeight = 0;
  let activeFilter = 'all';
  let hoveredNode = null;
  const pointer = { x: -9999, y: -9999 };
  const kgNodes = [];

  const initKgNodes = () => {
    kgNodes.length = 0;
    const cx = kgWidth / 2;
    const cy = kgHeight / 2;
    const rx = Math.max(140, kgWidth * 0.38);
    const ry = Math.max(120, kgHeight * 0.36);

    kgDefinitions.forEach(([label, cluster], idx) => {
      const ring = idx % 2 === 0 ? 0.62 : 0.96;
      const angle = (idx / kgDefinitions.length) * Math.PI * 2;
      const x = cx + Math.cos(angle) * rx * ring;
      const y = cy + Math.sin(angle) * ry * ring;
      kgNodes.push({
        id: idx,
        label,
        cluster,
        color: clusterColors[cluster],
        x,
        y,
        baseX: x,
        baseY: y,
        phase: idx * 0.45,
        speed: 0.4 + (idx % 5) * 0.08,
        r: idx % 4 === 0 ? 5.5 : 4.2
      });
    });
  };

  const resizeKg = () => {
    const rect = kgCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    kgWidth = rect.width;
    kgHeight = rect.height;
    kgCanvas.width = kgWidth * dpr;
    kgCanvas.height = kgHeight * dpr;
    kgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initKgNodes();
  };

  resizeKg();
  window.addEventListener('resize', resizeKg);

  kgCanvas.addEventListener('pointermove', (e) => {
    const rect = kgCanvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
  });

  kgCanvas.addEventListener('pointerleave', () => {
    pointer.x = -9999;
    pointer.y = -9999;
    hoveredNode = null;
    if (kgStatus) kgStatus.textContent = 'Pasa el cursor o toca un nodo para explorar conexiones';
  });

  kgFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      kgFilterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.kgFilter;
    });
  });

  let tick = 0;
  const renderKg = () => {
    tick += 0.015;
    kgCtx.clearRect(0, 0, kgWidth, kgHeight);

    const cx = kgWidth / 2;
    const cy = kgHeight / 2;

    hoveredNode = null;
    let bestDist = 26;

    kgNodes.forEach((node) => {
      if (!prefersReducedMotion) {
        node.x = node.baseX + Math.cos(tick * node.speed + node.phase) * 10;
        node.y = node.baseY + Math.sin(tick * node.speed + node.phase * 1.3) * 8;
      }
      const d = Math.hypot(node.x - pointer.x, node.y - pointer.y);
      if (d < bestDist && (activeFilter === 'all' || node.cluster === activeFilter)) {
        bestDist = d;
        hoveredNode = node;
      }
    });

    if (hoveredNode && kgStatus) {
      kgStatus.textContent = `${hoveredNode.label} · [${hoveredNode.cluster.toUpperCase()}]`;
    }

    // Edges between neighboring nodes and cluster links
    for (let i = 0; i < kgNodes.length; i += 1) {
      const a = kgNodes[i];
      const aVisible = activeFilter === 'all' || a.cluster === activeFilter;
      if (!aVisible) continue;

      // Subtle hub connection
      kgCtx.beginPath();
      kgCtx.moveTo(cx, cy);
      kgCtx.lineTo(a.x, a.y);
      kgCtx.strokeStyle = hoveredNode === a ? 'rgba(211, 243, 107, 0.45)' : 'rgba(255, 255, 255, 0.045)';
      kgCtx.lineWidth = hoveredNode === a ? 1.4 : 0.7;
      kgCtx.stroke();

      for (let j = i + 1; j < kgNodes.length; j += 1) {
        const b = kgNodes[j];
        const bVisible = activeFilter === 'all' || b.cluster === activeFilter;
        if (!bVisible) continue;

        const sameCluster = a.cluster === b.cluster && Math.abs(i - j) <= 3;
        const closeDist = Math.hypot(a.x - b.x, a.y - b.y) < 125;
        if (!sameCluster && !closeDist) continue;

        const isHighlighted = hoveredNode && (hoveredNode === a || hoveredNode === b);
        kgCtx.beginPath();
        kgCtx.moveTo(a.x, a.y);
        kgCtx.lineTo(b.x, b.y);
        kgCtx.strokeStyle = isHighlighted ? 'rgba(211, 243, 107, 0.65)' : 'rgba(139, 116, 255, 0.16)';
        kgCtx.lineWidth = isHighlighted ? 1.5 : 0.8;
        kgCtx.stroke();
      }
    }

    // Central Hub Node
    kgCtx.beginPath();
    kgCtx.arc(cx, cy, 18, 0, Math.PI * 2);
    kgCtx.fillStyle = 'rgba(10, 12, 14, 0.9)';
    kgCtx.fill();
    kgCtx.lineWidth = 2;
    kgCtx.strokeStyle = '#d3f36b';
    kgCtx.stroke();
    kgCtx.fillStyle = '#d3f36b';
    kgCtx.font = '500 10px "DM Mono", monospace';
    kgCtx.textAlign = 'center';
    kgCtx.textBaseline = 'middle';
    kgCtx.fillText('HITL', cx, cy);

    // Draw 40 Semantic Nodes + Labels
    kgNodes.forEach((node) => {
      const visible = activeFilter === 'all' || node.cluster === activeFilter;
      const isHovered = hoveredNode === node;
      const alpha = visible ? 1 : 0.12;

      kgCtx.save();
      kgCtx.globalAlpha = alpha;
      kgCtx.beginPath();
      kgCtx.arc(node.x, node.y, isHovered ? node.r + 3 : node.r, 0, Math.PI * 2);
      kgCtx.fillStyle = node.color;
      kgCtx.fill();

      if (visible) {
        kgCtx.font = isHovered ? '600 11.5px "Manrope", sans-serif' : '500 10px "DM Mono", monospace';
        kgCtx.fillStyle = isHovered ? '#d3f36b' : 'rgba(244, 243, 238, 0.85)';
        kgCtx.textAlign = 'center';
        kgCtx.textBaseline = 'bottom';
        kgCtx.fillText(node.label, node.x, node.y - 8);
      }
      kgCtx.restore();
    });

    if (!prefersReducedMotion) window.requestAnimationFrame(renderKg);
  };

  renderKg();
}
