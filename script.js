/**
 * Birthday Website — script.js
 * Two-page cinematic birthday experience
 * Mobile-first, touch-optimised, GPU-accelerated
 */

'use strict';

/* ══════════════════════════════════════════════
   CONSTANTS & STATE
══════════════════════════════════════════════ */
const STATE = {
  slices: 0,
  maxSlices: 3,
  slicing: false,
  page2Active: false,
  musicPlaying: false,
};

/* ══════════════════════════════════════════════
   DOM REFS
══════════════════════════════════════════════ */
const dom = {
  loader:             document.getElementById('loader'),
  page1:              document.getElementById('page1'),
  page2:              document.getElementById('page2'),
  bgCanvas1:          document.getElementById('bgCanvas1'),
  bgCanvas2:          document.getElementById('bgCanvas2'),
  petals1:            document.getElementById('petals1'),
  petals2:            document.getElementById('petals2'),
  knifeCanvas:        document.getElementById('knifeCanvas'),
  creamCanvas:        document.getElementById('creamCanvas'),
  confettiCanvas:     document.getElementById('confettiCanvas'),
  cakeWrapper:        document.getElementById('cakeWrapper'),
  cakeStage:          document.getElementById('cakeStage'),
  slicesLeft:         document.getElementById('slicesLeft'),
  sliceInstruction:   document.getElementById('sliceInstruction'),
  cracks:             [document.getElementById('crack1'), document.getElementById('crack2'), document.getElementById('crack3')],
  celebrationOverlay: document.getElementById('celebrationOverlay'),
  continueBtn:        document.getElementById('continueBtn'),
  transitionVeil:     document.getElementById('transitionVeil'),
  veilPetals:         document.getElementById('veilPetals'),
  photoFrameWrap:     document.getElementById('photoFrameWrap'),
  messageBlock:       document.getElementById('messageBlock'),
  bottomFlourish:     document.querySelector('.bottom-flourish'),
  lines:              document.querySelectorAll('.line'),
  musicBtn:           document.getElementById('musicBtn'),
  musicPlayIcon:      document.getElementById('musicPlayIcon'),
  musicMuteIcon:      document.getElementById('musicMuteIcon'),
  bgMusic:            document.getElementById('bgMusic'),
};

/* ══════════════════════════════════════════════
   UTILITY
══════════════════════════════════════════════ */
const raf = requestAnimationFrame.bind(window);

function resize(canvas) {
  canvas.width  = canvas.offsetWidth  * devicePixelRatio;
  canvas.height = canvas.offsetHeight * devicePixelRatio;
}

function getEventPos(e) {
  const r = dom.knifeCanvas.getBoundingClientRect();
  const src = e.touches ? e.touches[0] : e;
  return { x: src.clientX - r.left, y: src.clientY - r.top };
}

/* ══════════════════════════════════════════════
   LOADER
══════════════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    dom.loader.classList.add('fade-out');
    dom.page1.classList.add('active');
    initPage1();
  }, 1200);
});

/* ══════════════════════════════════════════════
   PAGE 1 — PARTICLES (stars)
══════════════════════════════════════════════ */
function initStarParticles(canvas) {
  const ctx = canvas.getContext('2d');
  let stars = [];
  let W, H;

  function setup() {
    resize(canvas);
    W = canvas.width / devicePixelRatio;
    H = canvas.height / devicePixelRatio;
    stars = Array.from({ length: 80 }, () => ({
      x:    Math.random() * W,
      y:    Math.random() * H,
      r:    Math.random() * 1.4 + 0.3,
      a:    Math.random(),
      da:   (Math.random() * .006 + .002) * (Math.random() < .5 ? 1 : -1),
      dx:   (Math.random() - .5) * .12,
      dy:   (Math.random() - .5) * .08,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(devicePixelRatio, devicePixelRatio);
    for (const s of stars) {
      s.a += s.da;
      if (s.a > 1 || s.a < 0) s.da *= -1;
      s.x += s.dx; s.y += s.dy;
      if (s.x < 0) s.x = W; if (s.x > W) s.x = 0;
      if (s.y < 0) s.y = H; if (s.y > H) s.y = 0;

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,235,245,${s.a * .8})`;
      ctx.fill();

      // Soft glow on bigger stars
      if (s.r > 1) {
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
        g.addColorStop(0, `rgba(249,198,208,${s.a * .4})`);
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      }
    }
    ctx.restore();
    raf(draw);
  }

  setup();
  draw();
  window.addEventListener('resize', setup);
}

/* ══════════════════════════════════════════════
   FALLING PETALS
══════════════════════════════════════════════ */
const PETAL_EMOJIS = ['🌸', '🌺', '✿', '❀', '🌷'];

function initPetals(container, count = 18) {
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'petal';
    el.textContent = PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)];
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      font-size: ${.7 + Math.random() * .8}rem;
      animation-duration: ${6 + Math.random() * 10}s;
      animation-delay: ${-Math.random() * 10}s;
    `;
    container.appendChild(el);
  }
}

/* ══════════════════════════════════════════════
   SPARKLE RING DOTS
══════════════════════════════════════════════ */
function initSparkleRing() {
  const ring = document.getElementById('sparkleRing');
  for (let i = 0; i < 12; i++) {
    const dot = document.createElement('div');
    dot.style.cssText = `
      position:absolute;
      width:4px; height:4px;
      border-radius:50%;
      background:rgba(232,160,180,.6);
      top:50%; left:50%;
      transform-origin: 0 0;
      transform: rotate(${i * 30}deg) translateY(-${ring.offsetWidth / 2 || 150}px);
      animation: sparkDot ${1.5 + Math.random()}s ease-in-out ${Math.random() * 1.5}s infinite alternate;
    `;
    ring.appendChild(dot);
  }

  const style = document.createElement('style');
  style.textContent = `
    @keyframes sparkDot {
      0%   { opacity:.1; transform: rotate(var(--r)) translateY(-150px) scale(.5); }
      100% { opacity:.9; transform: rotate(var(--r)) translateY(-155px) scale(1.4); }
    }
  `;
  document.head.appendChild(style);
}

/* ══════════════════════════════════════════════
   KNIFE TRAIL — Canvas drawing
══════════════════════════════════════════════ */
let knifeCtx, knifePoints = [], knifeAnimating = false;

function initKnifeCanvas() {
  knifeCtx = dom.knifeCanvas.getContext('2d');
  resize(dom.knifeCanvas);
  window.addEventListener('resize', () => resize(dom.knifeCanvas));
}

function drawKnifeTrail() {
  if (!knifePoints.length) return;
  knifeCtx.clearRect(0, 0, dom.knifeCanvas.width, dom.knifeCanvas.height);
  knifeCtx.save();
  knifeCtx.scale(devicePixelRatio, devicePixelRatio);

  // Main trail
  knifeCtx.beginPath();
  knifeCtx.moveTo(knifePoints[0].x, knifePoints[0].y);
  for (let i = 1; i < knifePoints.length; i++) {
    knifeCtx.lineTo(knifePoints[i].x, knifePoints[i].y);
  }
  knifeCtx.strokeStyle = 'rgba(252,228,236,0.9)';
  knifeCtx.lineWidth = 2.5;
  knifeCtx.lineCap = 'round';
  knifeCtx.lineJoin = 'round';
  knifeCtx.shadowColor = 'rgba(232,160,180,1)';
  knifeCtx.shadowBlur = 12;
  knifeCtx.stroke();

  // Faint trail
  knifeCtx.beginPath();
  knifeCtx.moveTo(knifePoints[0].x, knifePoints[0].y);
  for (let i = 1; i < knifePoints.length; i++) {
    knifeCtx.lineTo(knifePoints[i].x, knifePoints[i].y);
  }
  knifeCtx.strokeStyle = 'rgba(201,184,232,0.35)';
  knifeCtx.lineWidth = 6;
  knifeCtx.shadowBlur = 0;
  knifeCtx.stroke();

  knifeCtx.restore();
}

function fadeTrail() {
  if (!knifePoints.length) return;
  knifePoints.shift();
  if (knifePoints.length > 0) {
    drawKnifeTrail();
    raf(fadeTrail);
  } else {
    knifeCtx.clearRect(0, 0, dom.knifeCanvas.width, dom.knifeCanvas.height);
    STATE.slicing = false;
  }
}

/* ══════════════════════════════════════════════
   CREAM PARTICLES
══════════════════════════════════════════════ */
let creamCtx, creamParticles = [];

function initCreamCanvas() {
  creamCtx = dom.creamCanvas.getContext('2d');
  resize(dom.creamCanvas);
  window.addEventListener('resize', () => resize(dom.creamCanvas));
  animateCream();
}

function spawnCream(x, y) {
  const count = 18;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4;
    creamParticles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      r:  3 + Math.random() * 5,
      a:  1,
      color: Math.random() > .5 ? '#fce4ec' : '#f9c6d0',
    });
  }
}

function animateCream() {
  creamCtx.clearRect(0, 0, dom.creamCanvas.width, dom.creamCanvas.height);
  creamCtx.save();
  creamCtx.scale(devicePixelRatio, devicePixelRatio);

  for (let i = creamParticles.length - 1; i >= 0; i--) {
    const p = creamParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += .18;       // gravity
    p.a  -= .025;
    p.r  *= .97;

    if (p.a <= 0) { creamParticles.splice(i, 1); continue; }

    creamCtx.beginPath();
    creamCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    creamCtx.fillStyle = p.color + Math.round(p.a * 255).toString(16).padStart(2, '0');
    creamCtx.fill();
  }

  creamCtx.restore();
  raf(animateCream);
}

/* ══════════════════════════════════════════════
   CONFETTI
══════════════════════════════════════════════ */
let confCtx, confParticles = [], confRunning = false;

const CONF_COLORS = ['#f9c6d0','#e8a0b4','#c9b8e8','#d4a96a','#fce4ec','#f0d5a8','#b8e0d2'];

function initConfetti() {
  confCtx = dom.confettiCanvas.getContext('2d');
  resize(dom.confettiCanvas);
}

function launchConfetti() {
  resize(dom.confettiCanvas);
  const W = dom.confettiCanvas.width / devicePixelRatio;
  const H = dom.confettiCanvas.height / devicePixelRatio;

  for (let i = 0; i < 150; i++) {
    confParticles.push({
      x:    Math.random() * W,
      y:    -10 - Math.random() * H * .5,
      w:    5 + Math.random() * 8,
      h:    4 + Math.random() * 4,
      color: CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)],
      vx:   (Math.random() - .5) * 3,
      vy:   2 + Math.random() * 4,
      rot:  Math.random() * 360,
      drot: (Math.random() - .5) * 6,
      a:    1,
    });
  }

  if (!confRunning) {
    confRunning = true;
    animateConfetti();
  }
}

function animateConfetti() {
  confCtx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
  confCtx.save();
  confCtx.scale(devicePixelRatio, devicePixelRatio);

  const H = dom.confettiCanvas.height / devicePixelRatio;

  for (let i = confParticles.length - 1; i >= 0; i--) {
    const p = confParticles[i];
    p.x   += p.vx;
    p.y   += p.vy;
    p.rot += p.drot;
    if (p.y > H + 20) p.a -= .05;
    if (p.a <= 0) { confParticles.splice(i, 1); continue; }

    confCtx.save();
    confCtx.translate(p.x, p.y);
    confCtx.rotate((p.rot * Math.PI) / 180);
    confCtx.globalAlpha = p.a;
    confCtx.fillStyle = p.color;
    confCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    confCtx.restore();
  }

  confCtx.restore();

  if (confParticles.length > 0) {
    raf(animateConfetti);
  } else {
    confRunning = false;
    confCtx.clearRect(0, 0, dom.confettiCanvas.width, dom.confettiCanvas.height);
  }
}

/* ══════════════════════════════════════════════
   SLICE INTERACTION
══════════════════════════════════════════════ */
let sliceStart = null;

function registerSlice(startPos, endPos) {
  if (STATE.slices >= STATE.maxSlices) return;

  // Validate gesture is a slash (not a tap)
  const dx = endPos.x - startPos.x;
  const dy = endPos.y - startPos.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 40) return; // too short

  STATE.slices++;

  // Show crack on cake
  if (dom.cracks[STATE.slices - 1]) {
    dom.cracks[STATE.slices - 1].classList.add('show');
    document.querySelector('.cake').classList.add('sliced');
  }

  // Spawn cream at midpoint
  const mid = {
    x: (startPos.x + endPos.x) / 2,
    y: (startPos.y + endPos.y) / 2,
  };
  spawnCream(mid.x, mid.y);

  // Update counter
  const remaining = STATE.maxSlices - STATE.slices;
  if (remaining > 0) {
    dom.slicesLeft.textContent = remaining;
    // Flash instruction
    dom.sliceInstruction.style.color = 'var(--rose-light)';
    setTimeout(() => dom.sliceInstruction.style.color = '', 600);
  }

  // Done!
  if (STATE.slices >= STATE.maxSlices) {
    setTimeout(showCelebration, 500);
  }
}

/* ── Pointer/Touch Handlers ── */
function onPointerDown(e) {
  if (STATE.slices >= STATE.maxSlices) return;
  e.preventDefault();
  sliceStart = getEventPos(e);
  knifePoints = [{ ...sliceStart }];
  STATE.slicing = true;
  knifeAnimating = false;
}

function onPointerMove(e) {
  if (!STATE.slicing || !sliceStart) return;
  e.preventDefault();
  const pos = getEventPos(e);
  knifePoints.push({ ...pos });
  if (knifePoints.length > 60) knifePoints.shift();
  drawKnifeTrail();
}

function onPointerUp(e) {
  if (!STATE.slicing || !sliceStart) return;
  e.preventDefault();
  const endPos = getEventPos(e);
  registerSlice(sliceStart, endPos);
  sliceStart = null;
  knifeAnimating = true;
  setTimeout(fadeTrail, 80);
}

function attachSliceEvents() {
  const target = dom.cakeStage;
  // Touch
  target.addEventListener('touchstart',  onPointerDown, { passive: false });
  target.addEventListener('touchmove',   onPointerMove, { passive: false });
  target.addEventListener('touchend',    onPointerUp,   { passive: false });
  // Mouse (desktop fallback)
  target.addEventListener('mousedown',   onPointerDown);
  target.addEventListener('mousemove',   onPointerMove);
  target.addEventListener('mouseup',     onPointerUp);
  target.addEventListener('mouseleave',  onPointerUp);
}

/* ══════════════════════════════════════════════
   CELEBRATION
══════════════════════════════════════════════ */
function showCelebration() {
  dom.celebrationOverlay.classList.remove('hidden');
  dom.celebrationOverlay.classList.add('visible');
  launchConfetti();

  dom.sliceInstruction.innerHTML = '🎉 Well done! The cake is ready!';
  dom.sliceInstruction.style.color = 'var(--rose-light)';
}

/* ══════════════════════════════════════════════
   PAGE TRANSITION → Page 2
══════════════════════════════════════════════ */
function transitionToPage2() {
  if (STATE.page2Active) return;
  STATE.page2Active = true;

  // Phase 1: Veil in (darken)
  dom.transitionVeil.style.pointerEvents = 'all';
  dom.veilPetals.style.opacity = '1';
  dom.veilPetals.style.transition = 'opacity 0.9s cubic-bezier(0.77,0,0.175,1)';

  setTimeout(() => {
    // Phase 2: Switch pages underneath veil
    dom.page1.classList.remove('active');
    dom.page2.classList.add('active');
    initPage2();

    // Phase 3: Veil out
    setTimeout(() => {
      dom.veilPetals.style.opacity = '0';
      dom.transitionVeil.style.pointerEvents = 'none';

      // Phase 4: Reveal content
      setTimeout(revealPage2Content, 700);
    }, 400);
  }, 950);
}

/* ══════════════════════════════════════════════
   PAGE 2 INIT & REVEAL
══════════════════════════════════════════════ */
function initPage2() {
  initStarParticles(dom.bgCanvas2);
  initPetals(dom.petals2, 22);
  initMusicButton();
}

function revealPage2Content() {
  dom.photoFrameWrap.classList.add('revealed');

  setTimeout(() => {
    dom.messageBlock.classList.add('revealed');
    // Stagger lines
    dom.lines.forEach((line, i) => {
      setTimeout(() => line.classList.add('show'), i * 300);
    });
    // Flourish
    setTimeout(() => {
      dom.bottomFlourish.classList.add('show');
    }, 1800);
  }, 400);
}

/* ══════════════════════════════════════════════
   MUSIC BUTTON
══════════════════════════════════════════════ */
function initMusicButton() {
  dom.musicBtn.addEventListener('click', toggleMusic);
}

function toggleMusic() {
  if (!dom.bgMusic) return;

  if (STATE.musicPlaying) {
    dom.bgMusic.pause();
    STATE.musicPlaying = false;
    dom.musicPlayIcon.classList.remove('hidden');
    dom.musicMuteIcon.classList.add('hidden');
    dom.musicBtn.classList.remove('playing');
  } else {
    const promise = dom.bgMusic.play();
    if (promise !== undefined) {
      promise.catch(() => {
        // Autoplay blocked — show hint
        dom.musicBtn.style.animation = 'btnPulse 0.5s ease 3';
      });
    }
    STATE.musicPlaying = true;
    dom.musicPlayIcon.classList.add('hidden');
    dom.musicMuteIcon.classList.remove('hidden');
    dom.musicBtn.classList.add('playing');
  }
}

/* ══════════════════════════════════════════════
   PAGE 2 — STAR PARTICLES (re-used function above,
   initialised in initPage2)
══════════════════════════════════════════════ */

/* ══════════════════════════════════════════════
   PAGE 1 INIT
══════════════════════════════════════════════ */
function initPage1() {
  // Stars
  initStarParticles(dom.bgCanvas1);

  // Petals
  initPetals(dom.petals1, 18);

  // Sparkle ring dots
  initSparkleRing();

  // Resize canvases
  initKnifeCanvas();
  initCreamCanvas();
  initConfetti();

  // Floating cake after entrance
  setTimeout(() => {
    dom.cakeWrapper.classList.add('float-anim');
  }, 1400);

  // Slice events
  attachSliceEvents();

  // Continue button
  dom.continueBtn.addEventListener('click', transitionToPage2);

  // Resize handler
  window.addEventListener('resize', () => {
    resize(dom.knifeCanvas);
    resize(dom.creamCanvas);
    resize(dom.confettiCanvas);
  });
}

/* ══════════════════════════════════════════════
   PREVENT SCROLL / BOUNCE ON iOS
══════════════════════════════════════════════ */
document.addEventListener('touchmove', (e) => {
  if (!e.target.closest('.page2-content')) {
    e.preventDefault();
  }
}, { passive: false });

/* ══════════════════════════════════════════════
   SPARKLE CURSOR (desktop delight)
══════════════════════════════════════════════ */
(function initSparkCursor() {
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:999;width:100%;height:100%;';
  document.body.appendChild(canvas);

  const ctx  = canvas.getContext('2d');
  let sparks = [];
  let mouse  = { x: -9999, y: -9999 };

  function resizeCursor() {
    canvas.width  = innerWidth  * devicePixelRatio;
    canvas.height = innerHeight * devicePixelRatio;
  }
  resizeCursor();
  window.addEventListener('resize', resizeCursor);

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    for (let i = 0; i < 2; i++) {
      sparks.push({
        x: mouse.x, y: mouse.y,
        vx: (Math.random() - .5) * 2.5,
        vy: (Math.random() - .5) * 2.5 - 1,
        r:  Math.random() * 2.5 + .5,
        a:  1,
        color: Math.random() > .5 ? '#f9c6d0' : '#c9b8e8',
      });
    }
  });

  function drawCursor() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(devicePixelRatio, devicePixelRatio);

    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy;
      s.vy += .08;
      s.a  -= .04;
      s.r  *= .95;
      if (s.a <= 0) { sparks.splice(i, 1); continue; }

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color + Math.round(s.a * 255).toString(16).padStart(2, '0');
      ctx.fill();
    }

    ctx.restore();
    raf(drawCursor);
  }

  drawCursor();
})();
