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
  let selectedNode = null;
  const pointer = {
    x: -9999,
    y: -9999,
    inside: false,
    dragging: false,
    lastX: 0,
    lastY: 0,
    moved: 0
  };
  const kgNodes = [];
  const kgEdges = [];
  const defaultKgHint = 'Arrastra para girar la esfera 3D · Toca o pasa el cursor sobre un nodo';

  const initKgNodes = () => {
    kgNodes.length = 0;
    kgEdges.length = 0;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const total = kgDefinitions.length;

    kgDefinitions.forEach(([label, cluster], idx) => {
      const y = 1 - (idx / (total - 1)) * 2;
      const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * idx;
      const x = Math.cos(theta) * rAtY;
      const z = Math.sin(theta) * rAtY;
      kgNodes.push({
        id: idx,
        label,
        cluster,
        color: clusterColors[cluster],
        ox: x,
        oy: y,
        oz: z,
        px: 0,
        py: 0,
        pz: 0,
        scale: 1,
        depthAlpha: 1,
        r: idx % 4 === 0 ? 5.6 : 4.3
      });
    });

    // Connect nearest 3D neighbors on the unit sphere
    for (let i = 0; i < kgNodes.length; i += 1) {
      const a = kgNodes[i];
      for (let j = i + 1; j < kgNodes.length; j += 1) {
        const b = kgNodes[j];
        const dist3d = Math.hypot(a.ox - b.ox, a.oy - b.oy, a.oz - b.oz);
        if (dist3d < 0.82) {
          kgEdges.push([i, j]);
        }
      }
    }
  };

  const resizeKg = () => {
    const rect = kgCanvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    kgWidth = rect.width;
    kgHeight = rect.height;
    kgCanvas.width = kgWidth * dpr;
    kgCanvas.height = kgHeight * dpr;
    kgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  initKgNodes();
  resizeKg();
  window.addEventListener('resize', resizeKg);

  let rotY = 0;
  let rotX = 0.22;
  let velY = 0.0045;
  let velX = 0;

  const findNearestNode = (px, py, maxDist = 30) => {
    let best = null;
    let bestDist = maxDist;
    kgNodes.forEach((node) => {
      const visible = activeFilter === 'all' || node.cluster === activeFilter;
      if (!visible || node.pz <= -0.35) return;
      const d = Math.hypot(node.px - px, node.py - py);
      if (d < bestDist) {
        bestDist = d;
        best = node;
      }
    });
    return best;
  };

  kgCanvas.addEventListener('pointerdown', (e) => {
    const rect = kgCanvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.lastX = e.clientX;
    pointer.lastY = e.clientY;
    pointer.dragging = true;
    pointer.inside = true;
    pointer.moved = 0;
    velY = 0;
    velX = 0;
    if (kgCanvas.setPointerCapture) {
      kgCanvas.setPointerCapture(e.pointerId);
    }
  });

  kgCanvas.addEventListener('pointermove', (e) => {
    const rect = kgCanvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.inside = true;

    if (pointer.dragging) {
      const dx = e.clientX - pointer.lastX;
      const dy = e.clientY - pointer.lastY;
      pointer.lastX = e.clientX;
      pointer.lastY = e.clientY;
      pointer.moved += Math.hypot(dx, dy);

      velY = dx * 0.0075;
      velX = dy * 0.0075;
      rotY += velY;
      rotX = Math.max(-1.25, Math.min(1.25, rotX + velX));
    }
  });

  const endDrag = (e) => {
    if (!pointer.dragging) return;
    pointer.dragging = false;
    if (kgCanvas.releasePointerCapture && kgCanvas.hasPointerCapture?.(e.pointerId)) {
      kgCanvas.releasePointerCapture(e.pointerId);
    }
    if (pointer.moved < 8) {
      const tapped = findNearestNode(pointer.x, pointer.y, 34);
      selectedNode = tapped === selectedNode ? null : tapped;
      if (kgStatus) {
        kgStatus.textContent = selectedNode
          ? `${selectedNode.label} · [${selectedNode.cluster.toUpperCase()}] (toca afuera para soltar)`
          : defaultKgHint;
      }
    }
  };

  kgCanvas.addEventListener('pointerup', endDrag);
  kgCanvas.addEventListener('pointercancel', endDrag);

  kgCanvas.addEventListener('pointerleave', () => {
    if (pointer.dragging) return;
    pointer.x = -9999;
    pointer.y = -9999;
    pointer.inside = false;
    hoveredNode = null;
    if (kgStatus && !selectedNode) kgStatus.textContent = defaultKgHint;
  });

  kgFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      kgFilterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.kgFilter;
      if (selectedNode && activeFilter !== 'all' && selectedNode.cluster !== activeFilter) {
        selectedNode = null;
        if (kgStatus) kgStatus.textContent = defaultKgHint;
      }
    });
  });

  const renderKg = () => {
    if (!prefersReducedMotion && !pointer.dragging) {
      rotY += velY;
      rotX = Math.max(-1.25, Math.min(1.25, rotX + velX));
      velY = velY * 0.94 + 0.004 * 0.06;
      velX *= 0.92;
    }

    kgCtx.clearRect(0, 0, kgWidth, kgHeight);

    const cx = kgWidth / 2;
    const cy = kgHeight / 2;
    const radius = Math.min(kgWidth, kgHeight) * 0.36;
    const fov = radius * 2.8;

    // Outer subtle sphere aura
    const sphereGlow = kgCtx.createRadialGradient(cx, cy, radius * 0.15, cx, cy, radius * 1.15);
    sphereGlow.addColorStop(0, 'rgba(139, 116, 255, 0.12)');
    sphereGlow.addColorStop(0.75, 'rgba(211, 243, 107, 0.04)');
    sphereGlow.addColorStop(1, 'rgba(10, 12, 14, 0)');
    kgCtx.beginPath();
    kgCtx.arc(cx, cy, radius * 1.15, 0, Math.PI * 2);
    kgCtx.fillStyle = sphereGlow;
    kgCtx.fill();

    // Subtle 3D equator & meridian ring
    kgCtx.beginPath();
    kgCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    kgCtx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    kgCtx.lineWidth = 1;
    kgCtx.stroke();

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    hoveredNode = null;
    let bestDist = 28;

    kgNodes.forEach((node) => {
      // Rotate around Y then X
      const x1 = node.ox * cosY - node.oz * sinY;
      const z1 = node.ox * sinY + node.oz * cosY;
      const y2 = node.oy * cosX - z1 * sinX;
      const z2 = node.oy * sinX + z1 * cosX;

      const scale = fov / (fov - z2 * radius);
      node.px = cx + x1 * radius * scale;
      node.py = cy + y2 * radius * scale;
      node.pz = z2;
      node.scale = scale;
      node.depthAlpha = 0.22 + ((z2 + 1) / 2) * 0.78;

      const visible = activeFilter === 'all' || node.cluster === activeFilter;
      if (visible && z2 > -0.35) {
        const d = Math.hypot(node.px - pointer.x, node.py - pointer.y);
        if (d < bestDist) {
          bestDist = d;
          hoveredNode = node;
        }
      }
    });

    hoveredNode = pointer.dragging ? null : findNearestNode(pointer.x, pointer.y, 28);
    const activeNode = hoveredNode || selectedNode;

    if (activeNode && kgStatus) {
      kgStatus.textContent = `${activeNode.label} · [${activeNode.cluster.toUpperCase()}]`;
    }

    // Draw 3D spherical edges
    kgEdges.forEach(([i, j]) => {
      const a = kgNodes[i];
      const b = kgNodes[j];
      const aVisible = activeFilter === 'all' || a.cluster === activeFilter;
      const bVisible = activeFilter === 'all' || b.cluster === activeFilter;
      if (!aVisible || !bVisible) return;

      const avgDepth = (a.depthAlpha + b.depthAlpha) * 0.5;
      const isHighlighted = activeNode && (activeNode === a || activeNode === b);

      kgCtx.beginPath();
      kgCtx.moveTo(a.px, a.py);
      kgCtx.lineTo(b.px, b.py);
      kgCtx.strokeStyle = isHighlighted
        ? 'rgba(211, 243, 107, 0.78)'
        : `rgba(139, 116, 255, ${(avgDepth * 0.28).toFixed(3)})`;
      kgCtx.lineWidth = isHighlighted ? 1.5 : 0.85;
      kgCtx.stroke();
    });

    // Central VERONICA core
    kgCtx.beginPath();
    kgCtx.arc(cx, cy, 34, 0, Math.PI * 2);
    kgCtx.fillStyle = 'rgba(10, 12, 14, 0.9)';
    kgCtx.fill();
    kgCtx.lineWidth = 1.8;
    kgCtx.strokeStyle = 'rgba(211, 243, 107, 0.85)';
    kgCtx.stroke();
    kgCtx.fillStyle = '#d3f36b';
    kgCtx.font = '600 10.5px "DM Mono", monospace';
    kgCtx.textAlign = 'center';
    kgCtx.textBaseline = 'middle';
    kgCtx.fillText('VERONICA', cx, cy);

    // Depth-sort back-to-front for true 3D occlusion
    const sortedNodes = [...kgNodes].sort((a, b) => a.pz - b.pz);

    sortedNodes.forEach((node) => {
      const visible = activeFilter === 'all' || node.cluster === activeFilter;
      const isHighlighted = activeNode === node;
      const alpha = visible ? node.depthAlpha : 0.08;

      kgCtx.save();
      kgCtx.globalAlpha = alpha;
      kgCtx.beginPath();
      const nodeRadius = (isHighlighted ? node.r + 3 : node.r) * node.scale;
      kgCtx.arc(node.px, node.py, nodeRadius, 0, Math.PI * 2);
      kgCtx.fillStyle = node.color;
      kgCtx.fill();

      if (visible && (node.pz > -0.25 || isHighlighted)) {
        const fontSize = Math.max(9.5, (isHighlighted ? 12 : 10.2) * Math.min(node.scale, 1.18));
        kgCtx.font = isHighlighted
          ? `600 ${fontSize.toFixed(1)}px "Manrope", sans-serif`
          : `500 ${fontSize.toFixed(1)}px "DM Mono", monospace`;
        kgCtx.fillStyle = isHighlighted ? '#d3f36b' : 'rgba(244, 243, 238, 0.92)';
        kgCtx.textAlign = 'center';
        kgCtx.textBaseline = 'bottom';
        kgCtx.fillText(node.label, node.px, node.py - nodeRadius - 5);
      }
      kgCtx.restore();
    });

    if (!prefersReducedMotion) window.requestAnimationFrame(renderKg);
  };

  renderKg();
}
