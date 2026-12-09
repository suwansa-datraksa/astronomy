/* =====================================================
   SHARED UTILITIES: HiDPI Canvas, Tooltip, Deterministic PRNG
===================================================== */
function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function setupCanvas(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = Math.max(1, Math.round(cssW));
  const H = Math.max(1, Math.round(cssH));
  const targetW = Math.round(W * dpr);
  const targetH = Math.round(H * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W, H, dpr };
}

function getPointerClient(e) {
  const pt = e.touches?.[0] || e.changedTouches?.[0] || e;
  return { clientX: pt.clientX, clientY: pt.clientY };
}

function positionTooltip(tooltip, wrapEl, clientX, clientY) {
  tooltip.style.left = '0px';
  tooltip.style.top = '0px';
  const wrapRect = wrapEl.getBoundingClientRect();
  const lx = clientX - wrapRect.left;
  const ly = clientY - wrapRect.top;
  const tw = tooltip.offsetWidth || 230;
  const th = tooltip.offsetHeight || 95;
  const pad = 8;
  const gap = 14;

  let left = lx + gap;
  let top = ly + gap;

  if (left + tw > wrapRect.width - pad) {
    left = lx - tw - gap;
  }
  if (top + th > wrapRect.height - pad) {
    top = ly - th - gap;
  }

  left = Math.max(pad, Math.min(left, Math.max(pad, wrapRect.width - tw - pad)));
  top = Math.max(pad, Math.min(top, Math.max(pad, wrapRect.height - th - pad)));

  tooltip.style.left = Math.round(left) + 'px';
  tooltip.style.top = Math.round(top) + 'px';
}

function makeStars(seed, count) {
  const rng = createRng(seed);
  const hues = ['255,255,255', '210,228,255', '255,238,200', '200,242,255'];
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      u: rng(),
      v: rng(),
      r: 0.5 + rng() * 1.35,
      phase: rng() * Math.PI * 2,
      speed: 0.8 + rng() * 2.2,
      rgb: hues[Math.floor(rng() * hues.length)],
      spike: rng() > 0.94
    });
  }
  return stars;
}

function drawStars(ctx, stars, W, H, t) {
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i];
    const x = s.u * W;
    const y = s.v * H;
    const alpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
    ctx.fillStyle = `rgba(${s.rgb},${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, s.r, 0, Math.PI * 2);
    ctx.fill();
    if (s.spike) {
      const len = s.r * 4.5;
      ctx.strokeStyle = `rgba(${s.rgb},${(alpha * 0.45).toFixed(3)})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x - len, y);
      ctx.lineTo(x + len, y);
      ctx.moveTo(x, y - len);
      ctx.lineTo(x, y + len);
      ctx.stroke();
    }
  }
}

function drawLitPlanet(ctx, x, y, r, baseColor, sunX, sunY, opts = {}) {
  const dx = sunX - x;
  const dy = sunY - y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = dx / dist;
  const ny = dy / dist;

  ctx.save();
  if (opts.atmosphere) {
    const atmo = ctx.createRadialGradient(x, y, r * 0.85, x, y, r * 1.45);
    atmo.addColorStop(0, opts.atmosphere);
    atmo.addColorStop(1, 'transparent');
    ctx.fillStyle = atmo;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();

  // Base fill
  ctx.fillStyle = baseColor;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);

  // Planet-specific surface details
  if (opts.bands) {
    const bandColors = ['rgba(255,235,205,0.45)', 'rgba(175,95,45,0.42)', 'rgba(245,210,160,0.35)'];
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = bandColors[(i + 2) % bandColors.length];
      ctx.fillRect(x - r, y + i * r * 0.34 - r * 0.11, r * 2, r * 0.22);
    }
    if (opts.redSpot) {
      ctx.fillStyle = 'rgba(210,75,45,0.8)';
      ctx.beginPath();
      ctx.ellipse(x + r * 0.25, y + r * 0.28, r * 0.26, r * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (opts.earth) {
    ctx.fillStyle = 'rgba(76, 175, 80, 0.78)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.22, y - r * 0.12, r * 0.36, r * 0.26, 0.4, 0, Math.PI * 2);
    ctx.ellipse(x + r * 0.28, y + r * 0.22, r * 0.28, r * 0.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.arc(x, y - r * 0.85, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sunlit 3D shading
  const gx = x + nx * r * 0.42;
  const gy = y + ny * r * 0.42;
  const shade = ctx.createRadialGradient(gx, gy, r * 0.08, x - nx * r * 0.22, y - ny * r * 0.22, r * 1.45);
  shade.addColorStop(0, 'rgba(255,255,245,0.38)');
  shade.addColorStop(0.45, 'rgba(255,255,255,0)');
  shade.addColorStop(0.82, 'rgba(4,6,24,0.55)');
  shade.addColorStop(1, 'rgba(2,3,15,0.85)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);

  ctx.restore();
}

/* =====================================================
   TAB SWITCHING & LIFECYCLE
===================================================== */
let activeTab = 'origin';
const tabControllers = {};

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const nextTab = btn.dataset.tab;
    if (nextTab === activeTab) return;

    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + nextTab).classList.add('active');

    if (tabControllers[activeTab]?.pause) tabControllers[activeTab].pause();
    activeTab = nextTab;
    if (tabControllers[nextTab]?.resume) tabControllers[nextTab].resume();
  });
});

window.addEventListener('resize', () => {
  if (tabControllers[activeTab]?.resize) {
    tabControllers[activeTab].resize();
  }
});

/* =====================================================
   TAB 1 : TIMELINE DATA & 2D ANIMATIONS
===================================================== */
const timelineEvents = [
  {
    title: 'เนบิวลาสุริยะ',
    time: '~4,600 ล้านปีก่อน',
    desc: 'กลุ่มแก๊ส (ไฮโดรเจน ฮีเลียม) และฝุ่นในอวกาศ เริ่มยุบตัวเนื่องจากแรงโน้มถ่วง คาดว่ามีคลื่นกระแทกจากซูเปอร์โนวาใกล้เคียงเป็นตัวกระตุ้น',
    drawFn: drawNebula
  },
  {
    title: 'การยุบตัวของเนบิวลา',
    time: '~4,600–4,570 ล้านปีก่อน',
    desc: 'แรงโน้มถ่วงดึงสสารเข้าสู่ใจกลาง ความดันและอุณหภูมิสูงขึ้นอย่างรวดเร็ว เนบิวลาหมุนเร็วขึ้นและแผ่แบนเป็นจาน',
    drawFn: drawCollapse
  },
  {
    title: 'จานกำเนิดดาวเคราะห์',
    time: '~4,570 ล้านปีก่อน',
    desc: 'สสารที่เหลือแผ่เป็น Protoplanetary Disk รอบดาวฤกษ์ก่อนเกิด (Protostar) อุณหภูมิแตกต่างกันตามระยะห่าง',
    drawFn: drawProtodisk
  },
  {
    title: 'ดวงอาทิตย์จุดติด',
    time: '~4,568 ล้านปีก่อน',
    desc: 'แก่นกลางร้อนและหนาแน่นพอที่ปฏิกิริยานิวเคลียร์ฟิวชัน H→He จุดติด ดวงอาทิตย์กลายเป็นดาวฤกษ์ในแถบหลัก',
    drawFn: drawProtoSun
  },
  {
    title: 'ดาวเคราะห์ก้อนหิน (Planetesimals)',
    time: '~4,560–4,500 ล้านปีก่อน',
    desc: 'ฝุ่นและหินเล็กๆ ชนกันรวมตัวเป็นก้อนใหญ่ขึ้นเรื่อยๆ เส้นหิมะ (Frost Line) แบ่งเขต: ด้านในเป็นหินโลหะ ด้านนอกมีน้ำแข็งด้วย',
    drawFn: drawPlanetesimals
  },
  {
    title: 'ระบบสุริยะก่อเกิด',
    time: '~4,500–4,000 ล้านปีก่อน',
    desc: 'ดาวเคราะห์ทั้ง 8 ก่อตัวสมบูรณ์ ดาวพฤหัสบดีและดาวเสาร์เติบโตอย่างรวดเร็ว ดึงแก๊สจากจาน ส่วนดาวพุธ-อังคารเป็นหิน',
    drawFn: drawEarlySolar
  },
  {
    title: 'ระบบสุริยะปัจจุบัน',
    time: 'ปัจจุบัน',
    desc: 'ระบบสุริยะที่เสถียร ประกอบด้วยดวงอาทิตย์ ดาวเคราะห์ 8 ดวง แถบดาวเคราะห์น้อย แถบไคเปอร์ และดงดาวหาง (Oort Cloud)',
    drawFn: drawCurrentSolar
  }
];

const ORIGIN_STARS = makeStars(101, 140);
const COLLAPSE_PARTICLES = (() => {
  const rng = createRng(202);
  const arr = [];
  for (let i = 0; i < 200; i++) {
    arr.push({
      phase: rng(),
      angleOffset: rng() * Math.PI * 2,
      speed: 0.11 + rng() * 0.14,
      size: 0.9 + rng() * 1.6,
      hueType: rng()
    });
  }
  return arr;
})();
const PROTODISK_PARTICLES = (() => {
  const rng = createRng(303);
  const arr = [];
  for (let i = 0; i < 180; i++) {
    const rFrac = 0.18 + Math.pow(rng(), 0.85) * 0.82;
    arr.push({
      rFrac,
      angle: rng() * Math.PI * 2,
      speed: 0.55 / Math.pow(rFrac, 0.9),
      size: 0.9 + rng() * 1.5,
      yJitter: (rng() - 0.5) * 0.08
    });
  }
  return arr;
})();
const PROTO_WIND_DUST = (() => {
  const rng = createRng(404);
  const arr = [];
  for (let i = 0; i < 90; i++) {
    arr.push({
      ang: rng() * Math.PI * 2,
      phase: rng(),
      speed: 0.16 + rng() * 0.15,
      size: 1 + rng() * 1.6
    });
  }
  return arr;
})();
const PLANETESIMAL_SWARM = (() => {
  const rng = createRng(505);
  const rocky = [];
  const icy = [];
  for (let i = 0; i < 55; i++) {
    rocky.push({
      rFrac: 0.25 + rng() * 0.64,
      ang: rng() * Math.PI * 2,
      speed: 0.25 + rng() * 0.35,
      sz: 1.1 + rng() * 2.1,
      col: rng() > 0.4 ? '#B8C4CC' : '#E09F6E'
    });
  }
  for (let i = 0; i < 65; i++) {
    icy.push({
      rFrac: 1.10 + rng() * 0.56,
      ang: rng() * Math.PI * 2,
      speed: 0.08 + rng() * 0.14,
      sz: 1.2 + rng() * 2.2,
      col: rng() > 0.4 ? '#B2EBF2' : '#D1C4E9'
    });
  }
  return { rocky, icy };
})();
const ORIGIN_BELT_ROCKS = (() => {
  const rng = createRng(606);
  const arr = [];
  for (let i = 0; i < 120; i++) {
    arr.push({
      rFrac: 0.232 + rng() * 0.042,
      ang: rng() * Math.PI * 2,
      speed: 0.36 + rng() * 0.08,
      sz: 0.9 + rng() * 1.3
    });
  }
  return arr;
})();
const ORIGIN_KUIPER_ICE = (() => {
  const rng = createRng(707);
  const arr = [];
  for (let i = 0; i < 130; i++) {
    arr.push({
      rFrac: 0.47 + rng() * 0.055,
      ang: rng() * Math.PI * 2,
      speed: 0.06 + rng() * 0.03,
      sz: 0.9 + rng() * 1.4
    });
  }
  return arr;
})();

let currentStep = 0;
let animFrame = null;
let animTime = 0;
let autoPlayActive = false;
let autoPlayElapsed = 0;
let originSize = { W: 800, H: 400 };

const animCanvas = document.getElementById('animCanvas');
let animCtx = animCanvas.getContext('2d');

function resizeTimelineCanvas() {
  const wrap = animCanvas.parentElement;
  if (!wrap || wrap.clientWidth <= 0) return;
  const w = wrap.clientWidth;
  const h = Math.min(420, Math.max(320, Math.round(w * 0.48)));
  const res = setupCanvas(animCanvas, w, h);
  animCtx = res.ctx;
  originSize = { W: res.W, H: res.H };
}

function stopAutoPlay() {
  if (!autoPlayActive) return;
  autoPlayActive = false;
  autoPlayElapsed = 0;
  const btn = document.getElementById('tl-auto');
  if (btn) {
    btn.textContent = '▶ เล่นอัตโนมัติ';
    btn.classList.remove('playing');
  }
}

function toggleAutoPlay() {
  autoPlayActive = !autoPlayActive;
  autoPlayElapsed = 0;
  const btn = document.getElementById('tl-auto');
  if (btn) {
    btn.textContent = autoPlayActive ? '⏸ หยุดอัตโนมัติ' : '▶ เล่นอัตโนมัติ';
    btn.classList.toggle('playing', autoPlayActive);
  }
}

function renderStep(step, fromAuto = false) {
  if (!fromAuto) stopAutoPlay();
  currentStep = step;
  animTime = 0;
  document.getElementById('stageStep').textContent = `ขั้น ${step + 1}/${timelineEvents.length}`;
  document.getElementById('stageTime').textContent = timelineEvents[step].time;
  document.getElementById('stageTitle').textContent = timelineEvents[step].title;
  document.getElementById('stageDesc').textContent = timelineEvents[step].desc;
  document.getElementById('timelineSlider').value = step;
  const pct = (step / (timelineEvents.length - 1)) * 100;
  document.getElementById('tlProgress').style.width = pct + '%';
  document.querySelectorAll('.tl-dot').forEach((d, i) => {
    d.classList.toggle('active', i === step);
    d.classList.toggle('passed', i < step);
  });
  document.querySelectorAll('.tl-event-chip').forEach((c, i) => c.classList.toggle('active', i === step));
  startTimelineLoop();
}

function startTimelineLoop() {
  if (animFrame) cancelAnimationFrame(animFrame);
  function tick() {
    if (activeTab !== 'origin') {
      animFrame = null;
      return;
    }
    const { W, H } = originSize;
    animCtx.clearRect(0, 0, W, H);
    timelineEvents[currentStep].drawFn(animCtx, W, H, animTime);
    animTime += 0.016;
    if (autoPlayActive) {
      autoPlayElapsed += 0.016;
      if (autoPlayElapsed >= 5.0) {
        autoPlayElapsed = 0;
        const next = (currentStep + 1) % timelineEvents.length;
        renderStep(next, true);
        return;
      }
    }
    animFrame = requestAnimationFrame(tick);
  }
  animFrame = requestAnimationFrame(tick);
}

tabControllers.origin = {
  resize() {
    resizeTimelineCanvas();
  },
  pause() {
    if (animFrame) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
  },
  resume() {
    resizeTimelineCanvas();
    startTimelineLoop();
  }
};

/* --- Tab 1 Draw Functions --- */
function drawNebula(ctx, W, H, t) {
  const cx = W * 0.5;
  const cy = H * 0.40;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#040615');
  bg.addColorStop(1, '#0b0e26');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  drawStars(ctx, ORIGIN_STARS, W, H, t);

  // Layered multi-hue nebula clouds
  const clouds = [
    { dx: -45, dy: -12, r: 155, c: 'rgba(105,72,205,0.16)' },
    { dx: 48, dy: 10, r: 145, c: 'rgba(40,145,220,0.15)' },
    { dx: -12, dy: 24, r: 120, c: 'rgba(205,70,145,0.14)' },
    { dx: 12, dy: -22, r: 95, c: 'rgba(255,168,75,0.12)' },
    { dx: 0, dy: 0, r: 68, c: 'rgba(255,225,150,0.18)' }
  ];
  clouds.forEach((cl, i) => {
    const pulse = 1 + 0.06 * Math.sin(t * 0.9 + i * 1.4);
    const ox = cx + cl.dx + Math.sin(t * 0.35 + i) * 6;
    const oy = cy + cl.dy + Math.cos(t * 0.3 + i) * 5;
    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, cl.r * pulse);
    g.addColorStop(0, cl.c);
    g.addColorStop(0.55, cl.c.replace(/[\d.]+\)$/, '0.06)'));
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(ox, oy, cl.r * pulse * 1.25, cl.r * pulse * 0.78, 0.25 * (i % 2 ? 1 : -1), 0, Math.PI * 2);
    ctx.fill();
  });

  // Swirling dusty filaments
  ctx.save();
  for (let i = 0; i < 4; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(180,140,255,0.18)' : 'rgba(110,210,255,0.15)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const startAng = i * 1.55 + t * 0.12;
    for (let k = 0; k <= 24; k++) {
      const f = k / 24;
      const ang = startAng + f * 2.1;
      const rad = 18 + f * 105;
      const px = cx + Math.cos(ang) * rad * 1.25;
      const py = cy + Math.sin(ang) * rad * 0.65;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();

  // Incoming supernova shockwave arc from upper-left
  const shockProg = (t * 0.22) % 1;
  const sx = W * 0.06;
  const sy = H * 0.08;
  const maxShockR = Math.hypot(cx - sx, cy - sy) * 1.15;
  const shockR = 40 + shockProg * maxShockR;
  const shockAlpha = (1 - shockProg) * 0.55;
  const sg = ctx.createRadialGradient(sx, sy, Math.max(0, shockR - 24), sx, sy, shockR + 10);
  sg.addColorStop(0, 'transparent');
  sg.addColorStop(0.65, `rgba(125,220,255,${shockAlpha.toFixed(3)})`);
  sg.addColorStop(0.85, `rgba(255,245,210,${(shockAlpha * 0.85).toFixed(3)})`);
  sg.addColorStop(1, 'transparent');
  ctx.strokeStyle = sg;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(sx, sy, shockR, 0.08, 1.35);
  ctx.stroke();

  ctx.fillStyle = 'rgba(155,225,255,0.85)';
  ctx.font = '600 11px Sarabun, sans-serif';
  ctx.fillText('คลื่นกระแทกซูเปอร์โนวา ↘', 18, 26);
}

function drawCollapse(ctx, W, H, t) {
  const cx = W * 0.5;
  const cy = H * 0.40;
  ctx.fillStyle = '#050717';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, ORIGIN_STARS, W, H, t);

  // Flattening translucent nebula disk
  for (let i = 4; i >= 1; i--) {
    const rx = i * Math.min(W * 0.1, 75);
    const ry = rx * (0.36 + 0.03 * Math.sin(t + i));
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, 'rgba(255,175,90,0.14)');
    g.addColorStop(0.6, 'rgba(155,115,240,0.09)');
    g.addColorStop(1, 'transparent');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Continuous modulo-cycling logarithmic spiral accretion streams
  const maxDist = Math.min(W * 0.36, 260);
  COLLAPSE_PARTICLES.forEach(p => {
    const prog = (p.phase + t * p.speed) % 1; // 0 (outer) -> 1 (center)
    const dist = 12 + (1 - prog) * maxDist;
    const ang = p.angleOffset - prog * 4.4 - t * 0.6;
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist * (0.48 - 0.18 * prog);
    const alpha = Math.sin(prog * Math.PI) * 0.85;
    ctx.fillStyle = prog > 0.65
      ? `rgba(255,205,115,${alpha.toFixed(3)})`
      : p.hueType > 0.5
        ? `rgba(175,145,255,${alpha.toFixed(3)})`
        : `rgba(120,210,255,${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, p.size * (0.7 + 0.5 * prog), 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle inward gravity vectors
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.35;
    const rOut = maxDist * 0.68;
    const rIn = maxDist * 0.44;
    const x1 = cx + Math.cos(ang) * rOut;
    const y1 = cy + Math.sin(ang) * rOut * 0.52;
    const x2 = cx + Math.cos(ang) * rIn;
    const y2 = cy + Math.sin(ang) * rIn * 0.52;
    ctx.strokeStyle = 'rgba(255,215,130,0.28)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const ux = (x2 - x1) / Math.hypot(x2 - x1, y2 - y1);
    const uy = (y2 - y1) / Math.hypot(x2 - x1, y2 - y1);
    ctx.fillStyle = 'rgba(255,215,130,0.45)';
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - ux * 6 + uy * 3.5, y2 - uy * 6 - ux * 3.5);
    ctx.lineTo(x2 - ux * 6 - uy * 3.5, y2 - uy * 6 + ux * 3.5);
    ctx.closePath();
    ctx.fill();
  }

  // Growing amber-white protocore
  const coreR = 26 + 5 * Math.sin(t * 2.4);
  const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 1.7);
  cg.addColorStop(0, '#FFFDF0');
  cg.addColorStop(0.28, '#FFD166');
  cg.addColorStop(0.6, 'rgba(255,120,40,0.55)');
  cg.addColorStop(1, 'transparent');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR * 1.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawProtodisk(ctx, W, H, t) {
  const cx = W * 0.5;
  const cy = H * 0.40;
  ctx.fillStyle = '#050616';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, ORIGIN_STARS, W, H, t);

  const maxRx = Math.min(W * 0.42, 340);
  const tilt = 0.28;

  // Radial temperature-gradient disk rings (back half, then protostar, then front half)
  function drawDiskHalf(isFront) {
    ctx.save();
    ctx.beginPath();
    if (isFront) ctx.rect(0, cy, W, H - cy);
    else ctx.rect(0, 0, W, cy);
    ctx.clip();

    const rings = [
      { r: 1.0, col: 'rgba(110,165,245,0.18)', lw: 24 },
      { r: 0.78, col: 'rgba(155,130,220,0.22)', lw: 26 },
      { r: 0.56, col: 'rgba(245,145,70,0.28)', lw: 26 },
      { r: 0.34, col: 'rgba(255,195,95,0.40)', lw: 24 }
    ];
    rings.forEach(rg => {
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = rg.lw;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rg.r * maxRx, rg.r * maxRx * tilt, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Dust particles in this half
    PROTODISK_PARTICLES.forEach(p => {
      const ang = p.angle - t * p.speed;
      const sinA = Math.sin(ang);
      if ((isFront && sinA < 0) || (!isFront && sinA >= 0)) return;
      const rx = p.rFrac * maxRx;
      const x = cx + Math.cos(ang) * rx;
      const y = cy + sinA * rx * tilt + p.yJitter * maxRx * 0.2;
      ctx.fillStyle = p.rFrac < 0.45
        ? 'rgba(255,220,145,0.78)'
        : p.rFrac < 0.72
          ? 'rgba(255,160,95,0.65)'
          : 'rgba(165,220,255,0.62)';
      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  drawDiskHalf(false);

  // Bipolar protostellar jets
  const jetLen = Math.min(H * 0.34, 115);
  [-1, 1].forEach(dir => {
    const jg = ctx.createLinearGradient(cx, cy, cx, cy + dir * jetLen);
    jg.addColorStop(0, 'rgba(170,225,255,0.48)');
    jg.addColorStop(0.4, 'rgba(120,190,255,0.20)');
    jg.addColorStop(1, 'transparent');
    ctx.fillStyle = jg;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy);
    ctx.lineTo(cx - 18, cy + dir * jetLen);
    ctx.lineTo(cx + 18, cy + dir * jetLen);
    ctx.lineTo(cx + 4, cy);
    ctx.closePath();
    ctx.fill();
  });

  // Central Protostar
  const starR = 24 + 3 * Math.sin(t * 3);
  const pg = ctx.createRadialGradient(cx, cy, 0, cx, cy, starR * 1.8);
  pg.addColorStop(0, '#FFFFFF');
  pg.addColorStop(0.28, '#FFE590');
  pg.addColorStop(0.6, 'rgba(255,140,35,0.65)');
  pg.addColorStop(1, 'transparent');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(cx, cy, starR * 1.8, 0, Math.PI * 2);
  ctx.fill();

  drawDiskHalf(true);
}

function drawProtoSun(ctx, W, H, t) {
  const cx = W * 0.5;
  const cy = H * 0.40;
  ctx.fillStyle = '#040514';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, ORIGIN_STARS, W, H, t);

  // Expanding T-Tauri solar wind shockwaves pushing dust outward
  for (let w = 0; w < 3; w++) {
    const prog = (t * 0.32 + w / 3) % 1;
    const wr = 38 + prog * Math.min(W * 0.42, 290);
    const alpha = (1 - prog) * 0.35;
    ctx.strokeStyle = `rgba(255,205,100,${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(cx, cy, wr, 0, Math.PI * 2);
    ctx.stroke();
  }

  PROTO_WIND_DUST.forEach(d => {
    const prog = (d.phase + t * d.speed) % 1;
    const dist = 42 + prog * Math.min(W * 0.44, 320);
    const x = cx + Math.cos(d.ang) * dist;
    const y = cy + Math.sin(d.ang) * dist * 0.65;
    const a = (1 - prog) * 0.65;
    ctx.fillStyle = `rgba(255,195,120,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, d.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // Pulsing coronal halo
  const haloR = 78 + 8 * Math.sin(t * 2.1);
  const hg = ctx.createRadialGradient(cx, cy, 24, cx, cy, haloR);
  hg.addColorStop(0, 'rgba(255,180,45,0.45)');
  hg.addColorStop(0.55, 'rgba(255,110,20,0.16)');
  hg.addColorStop(1, 'transparent');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Dynamic curving flare loops
  for (let i = 0; i < 6; i++) {
    const baseAng = (i / 6) * Math.PI * 2 + t * 0.25;
    const flareH = 18 + 14 * Math.abs(Math.sin(t * 1.9 + i * 1.3));
    const a1 = baseAng - 0.22;
    const a2 = baseAng + 0.22;
    const r0 = 33;
    ctx.strokeStyle = 'rgba(255,120,65,0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0);
    ctx.quadraticCurveTo(
      cx + Math.cos(baseAng) * (r0 + flareH),
      cy + Math.sin(baseAng) * (r0 + flareH),
      cx + Math.cos(a2) * r0,
      cy + Math.sin(a2) * r0
    );
    ctx.stroke();
  }

  // Incandescent Sun disc
  const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 38);
  sg.addColorStop(0, '#FFFFFF');
  sg.addColorStop(0.32, '#FFF099');
  sg.addColorStop(0.7, '#FF9E00');
  sg.addColorStop(0.95, '#FF5500');
  sg.addColorStop(1, 'transparent');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(cx, cy, 38, 0, Math.PI * 2);
  ctx.fill();

  // Subtle fusion label above the Sun
  ctx.fillStyle = 'rgba(255,240,185,0.92)';
  ctx.font = '700 12px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('H + H → He (Nuclear Fusion)', cx, cy - 64);
  ctx.textAlign = 'left';
}

function drawPlanetesimals(ctx, W, H, t) {
  const cx = W * 0.5;
  const cy = H * 0.40;
  ctx.fillStyle = '#040615';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, ORIGIN_STARS, W, H, t);

  const fl = Math.min(W * 0.245, 200);
  const tilt = 0.30;

  // Cool outer icy tint & warm inner thermal tint
  const outerTint = ctx.createRadialGradient(cx, cy, fl * 0.9, cx, cy, fl * 1.75);
  outerTint.addColorStop(0, 'rgba(90,195,255,0.12)');
  outerTint.addColorStop(1, 'transparent');
  ctx.fillStyle = outerTint;
  ctx.beginPath();
  ctx.ellipse(cx, cy, fl * 1.75, fl * 1.75 * tilt, 0, 0, Math.PI * 2);
  ctx.fill();

  const innerTint = ctx.createRadialGradient(cx, cy, 10, cx, cy, fl * 0.98);
  innerTint.addColorStop(0, 'rgba(255,175,70,0.22)');
  innerTint.addColorStop(0.85, 'rgba(255,115,45,0.09)');
  innerTint.addColorStop(1, 'transparent');
  ctx.fillStyle = innerTint;
  ctx.beginPath();
  ctx.ellipse(cx, cy, fl, fl * tilt, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sun
  const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
  sg.addColorStop(0, '#FFFDE7');
  sg.addColorStop(0.45, '#FFD54F');
  sg.addColorStop(0.85, '#FF7043');
  sg.addColorStop(1, 'transparent');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // Glowing dashed Frost Line ellipse
  ctx.save();
  ctx.setLineDash([6, 5]);
  ctx.strokeStyle = 'rgba(110,215,255,0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, fl, fl * tilt, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#90E0EF';
  ctx.font = '700 12px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('เส้นหิมะ (Frost Line)', cx, cy - fl * tilt - 8);
  ctx.restore();

  // Rocky planetesimals & inner protoplanets strictly INSIDE Frost Line (rFrac < 0.92)
  PLANETESIMAL_SWARM.rocky.forEach(p => {
    const ang = p.ang - t * p.speed;
    const rx = p.rFrac * fl;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * rx * tilt;
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(x, y, p.sz, 0, Math.PI * 2);
    ctx.fill();
  });

  const rockyCores = [
    { r: 0.34, s: 0.85, sz: 4.2, c: '#B0BEC5', b: 0.5 },
    { r: 0.50, s: 0.65, sz: 5.5, c: '#FFB74D', b: 2.2 },
    { r: 0.67, s: 0.50, sz: 6.2, c: '#42A5F5', b: 4.1 },
    { r: 0.84, s: 0.38, sz: 4.8, c: '#EF5350', b: 1.3 }
  ];
  rockyCores.forEach((p, idx) => {
    const ang = p.b - t * p.s;
    const rx = p.r * fl;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * rx * tilt;
    drawLitPlanet(ctx, x, y, p.sz, p.c, cx, cy);
    // Occasional accretion collision sparks
    const spark = Math.pow(Math.max(0, Math.sin(t * 2.2 + idx * 1.9)), 12);
    if (spark > 0.1) {
      ctx.fillStyle = `rgba(255,235,140,${spark.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x + p.sz * 0.8, y - p.sz * 0.4, 4.5 * spark, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Icy planetesimals & giant planet cores strictly OUTSIDE Frost Line (rFrac > 1.08)
  PLANETESIMAL_SWARM.icy.forEach(p => {
    const ang = p.ang - t * p.speed;
    const rx = p.rFrac * fl;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * rx * tilt;
    ctx.fillStyle = p.col;
    ctx.beginPath();
    ctx.arc(x, y, p.sz, 0, Math.PI * 2);
    ctx.fill();
  });

  const icyCores = [
    { r: 1.22, s: 0.22, sz: 9.2, c: '#FF9E40', b: 0.9 },
    { r: 1.44, s: 0.16, sz: 8.0, c: '#CE93D8', b: 3.4 },
    { r: 1.62, s: 0.11, sz: 6.8, c: '#80CBC4', b: 5.1 }
  ];
  icyCores.forEach(p => {
    const ang = p.b - t * p.s;
    const rx = p.r * fl;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * rx * tilt;
    drawLitPlanet(ctx, x, y, p.sz, p.c, cx, cy, { atmosphere: 'rgba(140,220,255,0.22)' });
  });
}

function drawEarlySolar(ctx, W, H, t) {
  const cx = W * 0.5;
  const cy = H * 0.40;
  ctx.fillStyle = '#030412';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, ORIGIN_STARS, W, H, t);

  const maxR = Math.min(W * 0.45, 390);
  const tilt = 0.29;

  // Orbits
  const planets = [
    { r: 0.14, s: 1.35, sz: 3.2, c: '#B0BEC5', b: 0.6 },
    { r: 0.21, s: 1.00, sz: 4.5, c: '#FFB74D', b: 2.3 },
    { r: 0.28, s: 0.78, sz: 5.2, c: '#42A5F5', b: 4.2 },
    { r: 0.36, s: 0.60, sz: 4.0, c: '#EF5350', b: 1.1 },
    { r: 0.58, s: 0.30, sz: 11.5, c: '#F39C3D', b: 5.2, gasEnv: true },
    { r: 0.73, s: 0.20, sz: 9.5, c: '#F5D076', b: 2.8, gasEnv: true, ring: true },
    { r: 0.87, s: 0.13, sz: 6.8, c: '#80DEEA', b: 0.4 },
    { r: 0.98, s: 0.09, sz: 6.5, c: '#5C6BC0', b: 3.7 }
  ];

  planets.forEach(p => {
    ctx.strokeStyle = 'rgba(255,255,255,0.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, p.r * maxR, p.r * maxR * tilt, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Dense early rocky debris belt between Mars & Jupiter
  ORIGIN_BELT_ROCKS.forEach(rk => {
    const r = (rk.rFrac / 0.28) * 0.47 * maxR;
    const ang = rk.ang - t * rk.speed;
    ctx.fillStyle = 'rgba(185,155,130,0.65)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * tilt, rk.sz, 0, Math.PI * 2);
    ctx.fill();
  });

  // Sun
  const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 24);
  sg.addColorStop(0, '#FFFDE7');
  sg.addColorStop(0.45, '#FFD54F');
  sg.addColorStop(0.85, '#FF6D00');
  sg.addColorStop(1, 'transparent');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // Planets (counter-clockwise)
  planets.forEach((p, idx) => {
    const ang = p.b - t * p.s;
    const rx = p.r * maxR;
    const x = cx + Math.cos(ang) * rx;
    const y = cy + Math.sin(ang) * rx * tilt;

    if (p.gasEnv) {
      const eg = ctx.createRadialGradient(x, y, p.sz * 0.6, x, y, p.sz * 2.1);
      eg.addColorStop(0, 'rgba(255,195,115,0.34)');
      eg.addColorStop(1, 'transparent');
      ctx.fillStyle = eg;
      ctx.beginPath();
      ctx.arc(x, y, p.sz * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
    if (p.ring) {
      ctx.strokeStyle = 'rgba(255,220,130,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(x, y, p.sz * 1.9, p.sz * 0.55, -0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawLitPlanet(ctx, x, y, p.sz, p.c, cx, cy);

    // Late Heavy Bombardment impact flash on inner planets
    if (idx < 4) {
      const flash = Math.pow(Math.max(0, Math.sin(t * 2.8 + idx * 2.1)), 18);
      if (flash > 0.15) {
        ctx.fillStyle = `rgba(255,245,180,${flash.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(x + p.sz * 0.6, y - p.sz * 0.5, 4 * flash, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function drawCurrentSolar(ctx, W, H, t) {
  const cx = W * 0.5;
  const cy = H * 0.40;
  ctx.fillStyle = '#020311';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, ORIGIN_STARS, W, H, t);

  const maxR = Math.min(W * 0.45, 390);
  const tilt = 0.29;

  // Faint Oort Cloud outer shimmer
  ctx.save();
  ctx.setLineDash([3, 7]);
  ctx.strokeStyle = 'rgba(130,220,240,0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, maxR * 1.03, maxR * 1.03 * tilt, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Kuiper Belt icy particles
  ORIGIN_KUIPER_ICE.forEach(ic => {
    const r = (ic.rFrac / 0.5) * 0.94 * maxR;
    const ang = ic.ang - t * ic.speed;
    ctx.fillStyle = 'rgba(130,220,235,0.48)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * tilt, ic.sz, 0, Math.PI * 2);
    ctx.fill();
  });

  // Asteroid Belt
  ORIGIN_BELT_ROCKS.forEach(rk => {
    const r = (rk.rFrac / 0.28) * 0.43 * maxR;
    const ang = rk.ang - t * rk.speed;
    ctx.fillStyle = 'rgba(180,150,125,0.52)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * tilt, rk.sz * 0.85, 0, Math.PI * 2);
    ctx.fill();
  });

  const planets = [
    { r: 0.14, s: 1.35, sz: 3.1, c: '#B0BEC5', b: 0.5 },
    { r: 0.20, s: 1.00, sz: 4.6, c: '#F5B971', b: 2.0 },
    { r: 0.26, s: 0.78, sz: 5.2, c: '#3B97F2', b: 4.0, earth: true },
    { r: 0.33, s: 0.60, sz: 3.9, c: '#E85A4F', b: 1.2 },
    { r: 0.52, s: 0.30, sz: 11.2, c: '#E59B52', b: 5.1, bands: true, redSpot: true },
    { r: 0.65, s: 0.20, sz: 9.2, c: '#F3D07A', b: 2.6, saturnRing: true },
    { r: 0.77, s: 0.13, sz: 6.8, c: '#7BDCE8', b: 0.7, uranusRing: true },
    { r: 0.87, s: 0.09, sz: 6.5, c: '#5472E5', b: 3.5 }
  ];

  planets.forEach(p => {
    ctx.strokeStyle = 'rgba(255,255,255,0.11)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, p.r * maxR, p.r * maxR * tilt, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Sun with soft corona
  const corona = ctx.createRadialGradient(cx, cy, 8, cx, cy, 34);
  corona.addColorStop(0, 'rgba(255,215,80,0.45)');
  corona.addColorStop(1, 'transparent');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fill();

  const sg = ctx.createRadialGradient(cx, cy, 0, cx, cy, 20);
  sg.addColorStop(0, '#FFFFFF');
  sg.addColorStop(0.45, '#FFD54F');
  sg.addColorStop(0.85, '#FF7A00');
  sg.addColorStop(1, 'transparent');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();

  // Planets sorted back-to-front
  const drawList = planets.map(p => {
    const ang = p.b - t * p.s;
    const rx = p.r * maxR;
    return { ...p, ang, x: cx + Math.cos(ang) * rx, y: cy + Math.sin(ang) * rx * tilt };
  }).sort((a, b) => a.y - b.y);

  drawList.forEach(p => {
    if (p.saturnRing) {
      drawTiltedRingHalf(ctx, p.x, p.y, p.sz * 2.1, p.sz * 0.65, -0.22, false, 'rgba(245,215,130,0.68)', 3.6);
    }
    if (p.uranusRing) {
      drawTiltedRingHalf(ctx, p.x, p.y, p.sz * 1.55, p.sz * 0.5, 1.35, false, 'rgba(160,235,245,0.35)', 1.5);
    }

    drawLitPlanet(ctx, p.x, p.y, p.sz, p.c, cx, cy, {
      bands: p.bands,
      redSpot: p.redSpot,
      earth: p.earth
    });

    if (p.earth) {
      const mAng = -t * 3.4;
      ctx.fillStyle = '#CFD8DC';
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(mAng) * 9, p.y + Math.sin(mAng) * 5, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (p.saturnRing) {
      drawTiltedRingHalf(ctx, p.x, p.y, p.sz * 2.1, p.sz * 0.65, -0.22, true, 'rgba(245,215,130,0.75)', 3.6);
    }
    if (p.uranusRing) {
      drawTiltedRingHalf(ctx, p.x, p.y, p.sz * 1.55, p.sz * 0.5, 1.35, true, 'rgba(160,235,245,0.42)', 1.5);
    }
  });

  // Comet with tail pointing strictly away from Sun
  const cPos = getCometPos(cx, cy, maxR * 0.49, 0.70, -0.32, tilt, 1.2 + t * 0.25);
  drawComet(ctx, cPos.x, cPos.y, cx, cy, maxR * 0.9);
}

function drawTiltedRingHalf(ctx, x, y, rx, ry, rot, isFront, color, lw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, isFront ? 0 : Math.PI, isFront ? Math.PI : Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function getCometPos(cx, cy, a, e, rot, squash, meanAnomaly) {
  let E = meanAnomaly;
  for (let i = 0; i < 4; i++) {
    E = E - (E - e * Math.sin(E) - meanAnomaly) / (1 - e * Math.cos(E));
  }
  const b = a * Math.sqrt(1 - e * e);
  const ox = a * (Math.cos(E) - e);
  const oy = -b * Math.sin(E); // negative => counter-clockwise on Canvas
  const rx = ox * Math.cos(rot) - oy * Math.sin(rot);
  const ry = ox * Math.sin(rot) + oy * Math.cos(rot);
  return { x: cx + rx, y: cy + ry * squash };
}

function drawComet(ctx, px, py, sunX, sunY, maxR) {
  const dx = px - sunX;
  const dy = py - sunY;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const prox = Math.max(0.2, Math.min(1, 1 - dist / maxR));
  const tailLen = 16 + prox * 48;

  // Ion tail (straight away from Sun)
  const ig = ctx.createLinearGradient(px, py, px + ux * tailLen, py + uy * tailLen);
  ig.addColorStop(0, `rgba(120,215,255,${(0.75 * prox).toFixed(2)})`);
  ig.addColorStop(1, 'transparent');
  ctx.strokeStyle = ig;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + ux * tailLen, py + uy * tailLen);
  ctx.stroke();

  // Dust tail (slightly curved & warmer)
  const dg = ctx.createLinearGradient(px, py, px + ux * tailLen * 0.85 - uy * 8, py + uy * tailLen * 0.85 + ux * 8);
  dg.addColorStop(0, `rgba(255,235,175,${(0.55 * prox).toFixed(2)})`);
  dg.addColorStop(1, 'transparent');
  ctx.strokeStyle = dg;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.quadraticCurveTo(
    px + ux * tailLen * 0.45 - uy * 3,
    py + uy * tailLen * 0.45 + ux * 3,
    px + ux * tailLen * 0.85 - uy * 9,
    py + uy * tailLen * 0.85 + ux * 9
  );
  ctx.stroke();

  // Coma + nucleus
  const cg = ctx.createRadialGradient(px, py, 0, px, py, 7);
  cg.addColorStop(0, '#FFFFFF');
  cg.addColorStop(0.4, 'rgba(150,230,255,0.85)');
  cg.addColorStop(1, 'transparent');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(px, py, 7, 0, Math.PI * 2);
  ctx.fill();
}

/* -- Build timeline controls -- */
(function buildTimeline() {
  const dotsWrap = document.getElementById('tlDots');
  const eventsWrap = document.getElementById('tlEvents');
  timelineEvents.forEach((ev, i) => {
    const dot = document.createElement('div');
    dot.className = 'tl-dot' + (i === 0 ? ' active' : '');
    dot.style.left = (i / (timelineEvents.length - 1) * 100) + '%';
    dot.title = ev.title;
    dot.addEventListener('click', () => renderStep(i));
    dotsWrap.appendChild(dot);

    const chip = document.createElement('div');
    chip.className = 'tl-event-chip' + (i === 0 ? ' active' : '');
    chip.textContent = ev.title;
    chip.addEventListener('click', () => renderStep(i));
    eventsWrap.appendChild(chip);
  });
  document.getElementById('tl-prev').addEventListener('click', () => {
    if (currentStep > 0) renderStep(currentStep - 1);
  });
  document.getElementById('tl-next').addEventListener('click', () => {
    if (currentStep < timelineEvents.length - 1) renderStep(currentStep + 1);
  });
  document.getElementById('tl-auto').addEventListener('click', toggleAutoPlay);
  document.getElementById('timelineSlider').addEventListener('input', e => renderStep(+e.target.value));

  resizeTimelineCanvas();
  renderStep(0, true);
})();

/* =====================================================
   TAB 2 : SOLAR SYSTEM ZONES SIMULATION
===================================================== */
const SOLAR_BODIES = [
  {
    name: 'ดวงอาทิตย์', nameEn: 'Sun', r: 0, sz: 20, speed: 0, base: 0, color: '#FFD740', zone: 'star',
    info: 'เส้นผ่านศูนย์กลาง 1.39 ล้านกม. • อุณหภูมิผิว 5,800 K • ประกอบด้วยไฮโดรเจน 73% ฮีเลียม 25%'
  },
  {
    name: 'ดาวพุธ', nameEn: 'Mercury', r: 0.13, sz: 3.4, speed: 1.65, base: 0.4, color: '#B0BEC5', zone: 'inner',
    info: 'ดาวเคราะห์เล็กที่สุด • ระยะห่าง 0.39 AU • ไม่มีบรรยากาศ • อุณหภูมิ -180 ถึง 430°C'
  },
  {
    name: 'ดาวศุกร์', nameEn: 'Venus', r: 0.19, sz: 5.2, speed: 1.20, base: 2.1, color: '#F5B971', zone: 'inner',
    info: 'ดาวเคราะห์ร้อนที่สุด ~462°C • ระยะห่าง 0.72 AU • บรรยากาศ CO₂ หนาทึบ • หมุนช้าที่สุด'
  },
  {
    name: 'โลก', nameEn: 'Earth', r: 0.255, sz: 5.8, speed: 0.92, base: 4.0, color: '#42A5F5', zone: 'inner', earth: true,
    info: 'ดาวเคราะห์ที่มีสิ่งมีชีวิต • ระยะห่าง 1 AU • มีน้ำ 71% • บรรยากาศ N₂ 78% O₂ 21% • ดาวบริวาร 1 ดวง (ดวงจันทร์)'
  },
  {
    name: 'ดาวอังคาร', nameEn: 'Mars', r: 0.32, sz: 4.2, speed: 0.70, base: 1.1, color: '#EF5350', zone: 'inner',
    info: 'ดาวแดง • ระยะห่าง 1.52 AU • CO₂ 95% • ภูเขาไฟ Olympus Mons สูงที่สุดในระบบสุริยะ • ดาวบริวาร 2 ดวง'
  },
  {
    name: 'ดาวพฤหัสบดี', nameEn: 'Jupiter', r: 0.515, sz: 12.5, speed: 0.38, base: 5.2, color: '#E89B4C', zone: 'outer', bands: true, redSpot: true,
    info: 'ดาวเคราะห์ใหญ่ที่สุด • ระยะห่าง 5.2 AU • แก๊สยักษ์ H₂+He • Great Red Spot พายุอายุ 300+ ปี • ดาวบริวาร 95 ดวง'
  },
  {
    name: 'ดาวเสาร์', nameEn: 'Saturn', r: 0.63, sz: 10.0, speed: 0.26, base: 2.7, color: '#F3CF7A', zone: 'outer', saturnRing: true,
    info: 'มีวงแหวนสวยงาม • ระยะห่าง 9.5 AU • ความหนาแน่นต่ำกว่าน้ำ • ดาวบริวาร 146 ดวง • วงแหวนกว้าง 280,000 กม.'
  },
  {
    name: 'ดาวยูเรนัส', nameEn: 'Uranus', r: 0.735, sz: 7.5, speed: 0.18, base: 0.9, color: '#7ADCE8', zone: 'outer', uranusRing: true,
    info: 'น้ำแข็งยักษ์ • ระยะห่าง 19.2 AU • หมุนเอียง 98° จึงหมุนรอบตัวเองแบบนอนตะแคง • อุณหภูมิ -224°C'
  },
  {
    name: 'ดาวเนปจูน', nameEn: 'Neptune', r: 0.825, sz: 7.2, speed: 0.13, base: 3.6, color: '#5A78E6', zone: 'outer',
    info: 'น้ำแข็งยักษ์ • ระยะห่าง 30 AU • ลมแรงที่สุด 2,100 กม./ชม. • ดาวบริวาร 16 ดวง • ไทรทัน โคจรสวนทิศ'
  },
  {
    name: 'พลูโต', nameEn: 'Pluto (Dwarf Planet)', r: 0.92, sz: 3.5, speed: 0.095, base: 5.7, color: '#C5B8B0', zone: 'kuiper', tiltShift: 0.035,
    info: 'ดาวเคราะห์แคระในแถบไคเปอร์ • ระยะห่าง ~39.5 AU • วงโคจรรีและเอียง • พื้นผิวเป็นน้ำแข็งไนโตรเจน'
  }
];

const BELT_ASTEROIDS = (() => {
  const rng = createRng(808);
  const arr = [];
  for (let i = 0; i < 260; i++) {
    arr.push({
      r: 0.37 + rng() * 0.065,
      ang: rng() * Math.PI * 2,
      speed: 0.50 + rng() * 0.08,
      sz: 0.8 + rng() * 1.4,
      alpha: 0.4 + rng() * 0.45
    });
  }
  return arr;
})();

const KUIPER_OBJECTS = (() => {
  const rng = createRng(909);
  const arr = [];
  for (let i = 0; i < 260; i++) {
    arr.push({
      r: 0.88 + rng() * 0.08,
      ang: rng() * Math.PI * 2,
      speed: 0.075 + rng() * 0.03,
      sz: 0.8 + rng() * 1.4,
      alpha: 0.35 + rng() * 0.45
    });
  }
  return arr;
})();

const ZONE_ORBIT_COLORS = {
  inner: '#FF7B47',
  asteroid: '#F7931E',
  outer: '#5BA4F5',
  kuiper: '#7ED6DF'
};

const SOLAR_BELT_INFO = {
  asteroid: {
    name: 'แถบดาวเคราะห์น้อย',
    nameEn: 'Asteroid Belt',
    zone: 'asteroid',
    info: 'ระยะ 2.2–3.3 AU • ซากหินที่ไม่รวมตัวกันเพราะแรงโน้มถ่วงของดาวพฤหัสบดี • สมาชิกใหญ่: เซเรส เวสตา พัลลาส'
  },
  kuiper: {
    name: 'แถบไคเปอร์',
    nameEn: 'Kuiper Belt',
    zone: 'kuiper',
    info: 'ระยะ 30–50 AU • วัตถุน้ำแข็งนับพันล้าน • พลูโต เอริส ฮอเมีย อยู่ที่นี่ • ต้นกำเนิดดาวหางคาบสั้น'
  },
  oort: {
    name: 'เมฆออร์ต (แนวขอบนอก)',
    nameEn: 'Oort Cloud Boundary',
    zone: 'kuiper',
    info: 'ระยะ 2,000–100,000 AU • กลุ่มวัตถุน้ำแข็งทรงกลมรอบนอกสุดของระบบสุริยะ • ต้นกำเนิดดาวหางคาบยาว'
  },
  comet: {
    name: 'ดาวหาง',
    nameEn: 'Comet (Eccentric Orbit)',
    zone: 'kuiper',
    info: 'วงโคจรรีมากตามกฎเคปเลอร์ • เร็วขึ้นเมื่อใกล้ดวงอาทิตย์ • หางแก๊สและหางฝุ่นชี้หนีออกจากดวงอาทิตย์เสมอ'
  }
};

const SOLAR_STARS = makeStars(1111, 140);

let solarInitialized = false;
let solarControlsBound = false;
let solarT = 0;
let solarFrame = null;
let solarIsPaused = false;
let solarShowPaths = true;
let solarShowLabels = true;
let solarSpeedMult = 1;
let solarActiveZone = null;
let solarHoveredTarget = null;
let solarSize = { W: 900, H: 520 };
let solarCtx = null;

function initSolarModel() {
  const canvas = document.getElementById('solarCanvas');
  const wrap = document.getElementById('solarWrap');
  const tooltip = document.getElementById('solarTooltip');
  if (!canvas || !wrap) return;

  function resize() {
    if (wrap.clientWidth <= 0) return;
    const w = wrap.clientWidth;
    const h = Math.min(560, Math.max(360, Math.round(w * 0.56)));
    const res = setupCanvas(canvas, w, h);
    solarCtx = res.ctx;
    solarSize = { W: res.W, H: res.H };
  }

  resize();

  if (!solarControlsBound) {
    solarControlsBound = true;
    const playBtn = document.getElementById('solarPlayPause');
    const pathBtn = document.getElementById('solarTogglePaths');
    const labelBtn = document.getElementById('solarToggleLabels');

    playBtn.addEventListener('click', () => {
      solarIsPaused = !solarIsPaused;
      playBtn.textContent = solarIsPaused ? '▶ เล่นต่อ' : '⏸ หยุด';
      playBtn.classList.toggle('paused', solarIsPaused);
      playBtn.setAttribute('aria-pressed', String(solarIsPaused));
    });

    pathBtn.addEventListener('click', () => {
      solarShowPaths = !solarShowPaths;
      pathBtn.textContent = solarShowPaths ? 'เส้นแนวการเคลื่อนที่: แสดง' : 'เส้นแนวการเคลื่อนที่: ซ่อน';
      pathBtn.classList.toggle('active', solarShowPaths);
      pathBtn.setAttribute('aria-pressed', String(solarShowPaths));
    });

    labelBtn.addEventListener('click', () => {
      solarShowLabels = !solarShowLabels;
      labelBtn.textContent = solarShowLabels ? 'ชื่อวัตถุ: แสดง' : 'ชื่อวัตถุ: ซ่อน';
      labelBtn.classList.toggle('active', solarShowLabels);
      labelBtn.setAttribute('aria-pressed', String(solarShowLabels));
    });

    document.querySelectorAll('.sim-speed-btn').forEach(sbtn => {
      sbtn.addEventListener('click', () => {
        solarSpeedMult = parseFloat(sbtn.dataset.speed) || 1;
        document.querySelectorAll('.sim-speed-btn').forEach(b => b.classList.remove('active'));
        sbtn.classList.add('active');
      });
    });

    document.querySelectorAll('.zone-card[data-zone]').forEach(card => {
      const toggleCard = () => {
        const z = card.dataset.zone;
        solarActiveZone = solarActiveZone === z ? null : z;
        document.querySelectorAll('.zone-card[data-zone]').forEach(c => {
          c.classList.toggle('active-zone', c.dataset.zone === solarActiveZone);
        });
      };
      card.addEventListener('click', toggleCard);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleCard();
        }
      });
    });

    function onMove(e) {
      const { clientX, clientY } = getPointerClient(e);
      if (clientX == null) return;
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      const { cx, cy, maxRx, maxRy, bodies, comet } = getSolarLayout();

      let hit = null;
      let bestDist = Infinity;
      const candidates = [...bodies, { ...SOLAR_BELT_INFO.comet, x: comet.x, y: comet.y, sz: 7 }];
      candidates.forEach(b => {
        const d = Math.hypot(mx - b.x, my - b.y);
        const rad = Math.max(b.sz + 10, 15);
        if (d <= rad && d < bestDist) {
          bestDist = d;
          hit = b;
        }
      });

      if (!hit) {
        const er = Math.hypot((mx - cx) / maxRx, (my - cy) / maxRy);
        if (er >= 0.355 && er <= 0.445) hit = SOLAR_BELT_INFO.asteroid;
        else if (er >= 0.865 && er <= 0.965) hit = SOLAR_BELT_INFO.kuiper;
        else if (er > 0.965 && er <= 1.04) hit = SOLAR_BELT_INFO.oort;
      }

      solarHoveredTarget = hit;
      if (hit) {
        tooltip.innerHTML = `<strong>${hit.name}</strong><small>${hit.nameEn}</small>${hit.info}`;
        positionTooltip(tooltip, wrap, clientX, clientY);
        tooltip.classList.add('visible');
      } else {
        tooltip.classList.remove('visible');
      }
    }

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('touchstart', onMove, { passive: true });
    canvas.addEventListener('touchmove', e => { e.preventDefault(); onMove(e); }, { passive: false });
    canvas.addEventListener('mouseleave', () => {
      solarHoveredTarget = null;
      tooltip.classList.remove('visible');
    });
  }

  function getSolarLayout() {
    const { W, H } = solarSize;
    const cx = W * 0.5;
    const cy = H * 0.49;
    const maxRx = W * 0.455;
    const maxRy = Math.min(H * 0.435, maxRx * 0.57);
    const squash = maxRy / maxRx;

    const bodies = SOLAR_BODIES.map(b => {
      if (b.r === 0) return { ...b, x: cx, y: cy, rx: 0, ry: 0, ang: 0 };
      const rx = b.r * maxRx;
      const ry = b.r * maxRy;
      const ang = b.base - solarT * b.speed;
      const yShift = b.tiltShift ? Math.sin(ang + 1.1) * b.tiltShift * maxRy : 0;
      return {
        ...b,
        rx,
        ry,
        ang,
        yShift,
        x: cx + Math.cos(ang) * rx,
        y: cy + Math.sin(ang) * ry + yShift
      };
    });

    const cometA = maxRx * 0.52;
    const cometE = 0.70;
    const cometRot = -0.30;
    const cometM = 1.4 + solarT * 0.22;
    const cometPos = getCometPos(cx, cy, cometA, cometE, cometRot, squash, cometM);

    return { W, H, cx, cy, maxRx, maxRy, squash, bodies, comet: { ...cometPos, a: cometA, e: cometE, rot: cometRot, M: cometM } };
  }

  function zoneOpacity(zone) {
    if (!solarActiveZone) return 1;
    if (zone === 'star') return 0.95;
    return zone === solarActiveZone ? 1 : 0.22;
  }

  function drawDirectionArrow(ctx, x, y, tx, ty, color, size = 5.5) {
    const len = Math.hypot(tx, ty) || 1;
    const ux = tx / len;
    const uy = ty / len;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x + ux * size, y + uy * size);
    ctx.lineTo(x - ux * size * 0.7 + uy * size * 0.65, y - uy * size * 0.7 - ux * size * 0.65);
    ctx.lineTo(x - ux * size * 0.7 - uy * size * 0.65, y - uy * size * 0.7 + ux * size * 0.65);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSolarFrame() {
    if (!solarCtx) return;
    const ctx = solarCtx;
    const { W, H, cx, cy, maxRx, maxRy, squash, bodies, comet } = getSolarLayout();

    // Space backdrop
    const bg = ctx.createRadialGradient(cx, cy, 10, cx, cy, maxRx * 1.15);
    bg.addColorStop(0, '#0a0e29');
    bg.addColorStop(0.55, '#05071b');
    bg.addColorStop(1, '#02030e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawStars(ctx, SOLAR_STARS, W, H, solarT);

    // Subtle shaded belt annuli when paths are enabled
    if (solarShowPaths) {
      // Asteroid belt band
      const astOp = zoneOpacity('asteroid');
      const astHov = solarHoveredTarget?.name === SOLAR_BELT_INFO.asteroid.name;
      ctx.save();
      ctx.strokeStyle = `rgba(247,147,30,${((astHov ? 0.24 : 0.10) * astOp).toFixed(3)})`;
      ctx.lineWidth = (0.435 - 0.37) * maxRy * 1.65;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 0.402 * maxRx, 0.402 * maxRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Kuiper belt band
      const kuiOp = zoneOpacity('kuiper');
      const kuiHov = solarHoveredTarget?.name === SOLAR_BELT_INFO.kuiper.name;
      ctx.strokeStyle = `rgba(126,214,223,${((kuiHov ? 0.22 : 0.08) * kuiOp).toFixed(3)})`;
      ctx.lineWidth = (0.96 - 0.88) * maxRy * 1.65;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 0.92 * maxRx, 0.92 * maxRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Directional counter-clockwise arrows on Asteroid & Kuiper belts
      [-Math.PI / 2, Math.PI / 2].forEach(a => {
        const ax = cx + Math.cos(a) * 0.402 * maxRx;
        const ay = cy + Math.sin(a) * 0.402 * maxRy;
        drawDirectionArrow(ctx, ax, ay, Math.sin(a) * 0.402 * maxRx, -Math.cos(a) * 0.402 * maxRy, `rgba(247,167,60,${(0.65 * astOp).toFixed(2)})`, 4.8);
      });
      ctx.restore();
    }

    // Oort Cloud outer dashed ring
    const oortOp = zoneOpacity('kuiper');
    ctx.save();
    ctx.setLineDash([4, 7]);
    ctx.strokeStyle = `rgba(126,214,223,${(0.28 * oortOp).toFixed(3)})`;
    ctx.lineWidth = solarHoveredTarget?.name === SOLAR_BELT_INFO.oort.name ? 2 : 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 0.99 * maxRx, 0.99 * maxRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = `rgba(148,225,235,${(0.75 * oortOp).toFixed(2)})`;
    ctx.font = '600 10.5px Sarabun, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('สู่เมฆออร์ต (2,000–100,000 AU)', W - 14, 22);
    ctx.textAlign = 'left';
    ctx.restore();

    // Belt particles (Asteroid & Kuiper)
    const astOp = zoneOpacity('asteroid');
    BELT_ASTEROIDS.forEach(a => {
      const ang = a.ang - solarT * a.speed;
      const x = cx + Math.cos(ang) * a.r * maxRx;
      const y = cy + Math.sin(ang) * a.r * maxRy;
      ctx.fillStyle = `rgba(210,165,120,${(a.alpha * astOp).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, a.sz, 0, Math.PI * 2);
      ctx.fill();
    });

    const kuiOp = zoneOpacity('kuiper');
    KUIPER_OBJECTS.forEach(k => {
      const ang = k.ang - solarT * k.speed;
      const x = cx + Math.cos(ang) * k.r * maxRx;
      const y = cy + Math.sin(ang) * k.r * maxRy;
      ctx.fillStyle = `rgba(155,230,240,${(k.alpha * kuiOp).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, k.sz, 0, Math.PI * 2);
      ctx.fill();
    });

    // Orbital ellipses & directional motion trails
    if (solarShowPaths) {
      bodies.forEach(b => {
        if (b.r === 0) return;
        const op = zoneOpacity(b.zone);
        const col = ZONE_ORBIT_COLORS[b.zone] || '#8FA8FF';
        const isHov = solarHoveredTarget?.name === b.name;

        // Full orbit ellipse
        ctx.save();
        ctx.globalAlpha = (isHov ? 0.85 : 0.24) * op;
        ctx.strokeStyle = col;
        ctx.lineWidth = isHov ? 1.8 : 1;
        if (b.tiltShift) ctx.setLineDash([4, 4]);
        ctx.beginPath();
        for (let s = 0; s <= 64; s++) {
          const a = (s / 64) * Math.PI * 2;
          const ox = cx + Math.cos(a) * b.rx;
          const oy = cy + Math.sin(a) * b.ry + (b.tiltShift ? Math.sin(a + 1.1) * b.tiltShift * maxRy : 0);
          if (s === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.stroke();
        ctx.restore();

        // Luminous fading motion trail behind the body (counter-clockwise => trailing is +angle)
        const trailSpan = 0.88;
        const steps = 22;
        for (let s = 0; s < steps; s++) {
          const f0 = s / steps;
          const f1 = (s + 1) / steps;
          const a0 = b.ang + f0 * trailSpan;
          const a1 = b.ang + f1 * trailSpan;
          const x0 = cx + Math.cos(a0) * b.rx;
          const y0 = cy + Math.sin(a0) * b.ry + (b.tiltShift ? Math.sin(a0 + 1.1) * b.tiltShift * maxRy : 0);
          const x1 = cx + Math.cos(a1) * b.rx;
          const y1 = cy + Math.sin(a1) * b.ry + (b.tiltShift ? Math.sin(a1 + 1.1) * b.tiltShift * maxRy : 0);
          ctx.save();
          ctx.globalAlpha = (1 - f0) * 0.72 * op;
          ctx.strokeStyle = col;
          ctx.lineWidth = Math.max(1.4, (1 - f0) * 3.0);
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
          ctx.restore();
        }

        // Ahead directional arrowhead showing counter-clockwise motion
        const aheadA = b.ang - 0.16;
        const ax = cx + Math.cos(aheadA) * b.rx;
        const ay = cy + Math.sin(aheadA) * b.ry + (b.tiltShift ? Math.sin(aheadA + 1.1) * b.tiltShift * maxRy : 0);
        const tx = Math.sin(aheadA) * b.rx;
        const ty = -Math.cos(aheadA) * b.ry;
        ctx.save();
        ctx.globalAlpha = 0.78 * op;
        drawDirectionArrow(ctx, ax, ay, tx, ty, col, 4.6);
        ctx.restore();
      });

      // Comet eccentric elliptical orbit + motion trail
      const comOp = zoneOpacity('kuiper');
      ctx.save();
      ctx.globalAlpha = 0.34 * comOp;
      ctx.strokeStyle = '#7ED6DF';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let s = 0; s <= 72; s++) {
        const pt = getCometPos(cx, cy, comet.a, comet.e, comet.rot, squash, (s / 72) * Math.PI * 2);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      for (let s = 0; s < 16; s++) {
        const f0 = s / 16;
        const f1 = (s + 1) / 16;
        const p0 = getCometPos(cx, cy, comet.a, comet.e, comet.rot, squash, comet.M - f0 * 0.45);
        const p1 = getCometPos(cx, cy, comet.a, comet.e, comet.rot, squash, comet.M - f1 * 0.45);
        ctx.globalAlpha = (1 - f0) * 0.75 * comOp;
        ctx.strokeStyle = '#80DEEA';
        ctx.lineWidth = (1 - f0) * 2.4;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      const pNow = getCometPos(cx, cy, comet.a, comet.e, comet.rot, squash, comet.M);
      const pNext = getCometPos(cx, cy, comet.a, comet.e, comet.rot, squash, comet.M + 0.08);
      ctx.globalAlpha = 0.85 * comOp;
      drawDirectionArrow(ctx, pNext.x, pNext.y, pNext.x - pNow.x, pNext.y - pNow.y, '#7ED6DF', 4.6);
      ctx.restore();
    }

    // Depth-sorted bodies (Sun, planets, Pluto, Comet)
    const renderItems = [
      ...bodies,
      { ...SOLAR_BELT_INFO.comet, x: comet.x, y: comet.y, sz: 4.5, isComet: true }
    ].sort((a, b) => a.y - b.y);

    renderItems.forEach(item => {
      const op = zoneOpacity(item.zone);
      const isHov = solarHoveredTarget?.name === item.name;
      ctx.save();
      ctx.globalAlpha = op;

      if (item.r === 0) {
        const pulse = 1 + 0.04 * Math.sin(solarT * 3);
        const corona = ctx.createRadialGradient(item.x, item.y, item.sz * 0.4, item.x, item.y, item.sz * 1.9 * pulse);
        corona.addColorStop(0, 'rgba(255,220,100,0.65)');
        corona.addColorStop(0.5, 'rgba(255,140,30,0.22)');
        corona.addColorStop(1, 'transparent');
        ctx.fillStyle = corona;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.sz * 1.9 * pulse, 0, Math.PI * 2);
        ctx.fill();

        const sg = ctx.createRadialGradient(item.x, item.y, 0, item.x, item.y, item.sz);
        sg.addColorStop(0, '#FFFFFF');
        sg.addColorStop(0.35, '#FFE082');
        sg.addColorStop(0.8, '#FF8F00');
        sg.addColorStop(1, '#FF5722');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.sz * (isHov ? 1.15 : 1), 0, Math.PI * 2);
        ctx.fill();
        if (isHov) {
          ctx.strokeStyle = '#FFF';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else if (item.isComet) {
        drawComet(ctx, item.x, item.y, cx, cy, maxRx);
        if (isHov) {
          ctx.strokeStyle = '#FFF';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(item.x, item.y, 8, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        const rad = item.sz * (isHov ? 1.25 : 1);
        if (item.saturnRing) {
          drawTiltedRingHalf(ctx, item.x, item.y, rad * 2.15, rad * 0.65, -0.22, false, 'rgba(245,215,130,0.7)', 3.8);
        }
        if (item.uranusRing) {
          drawTiltedRingHalf(ctx, item.x, item.y, rad * 1.6, rad * 0.48, 1.32, false, 'rgba(160,235,245,0.42)', 1.5);
        }

        drawLitPlanet(ctx, item.x, item.y, rad, item.color, cx, cy, {
          bands: item.bands,
          redSpot: item.redSpot,
          earth: item.earth
        });

        if (item.earth) {
          const mAng = -solarT * 3.8;
          ctx.fillStyle = '#CFD8DC';
          ctx.beginPath();
          ctx.arc(item.x + Math.cos(mAng) * 10, item.y + Math.sin(mAng) * 5.5, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        if (item.saturnRing) {
          drawTiltedRingHalf(ctx, item.x, item.y, rad * 2.15, rad * 0.65, -0.22, true, 'rgba(245,215,130,0.78)', 3.8);
        }
        if (item.uranusRing) {
          drawTiltedRingHalf(ctx, item.x, item.y, rad * 1.6, rad * 0.48, 1.32, true, 'rgba(160,235,245,0.48)', 1.5);
        }

        if (isHov) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(item.x, item.y, rad + 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    // De-overlapped crisp planet labels
    if (solarShowLabels) {
      ctx.font = '600 11.5px Sarabun, sans-serif';
      const placed = [];
      const labelItems = renderItems.map(item => {
        const w = ctx.measureText(item.name).width;
        return {
          item,
          w,
          x: Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, item.x)),
          y: item.y - item.sz - 9
        };
      });

      labelItems.forEach(lbl => {
        let ly = Math.max(16, Math.min(H - 28, lbl.y));
        let tries = 0;
        while (tries < 6) {
          const clash = placed.some(p => Math.abs(p.x - lbl.x) < (p.w + lbl.w) * 0.5 + 8 && Math.abs(p.y - ly) < 15);
          if (!clash) break;
          ly = tries % 2 === 0 ? ly - 15 : lbl.item.y + lbl.item.sz + 16 + Math.floor(tries / 2) * 14;
          ly = Math.max(16, Math.min(H - 28, ly));
          tries++;
        }
        placed.push({ x: lbl.x, y: ly, w: lbl.w });

        const op = zoneOpacity(lbl.item.zone);
        const isHov = solarHoveredTarget?.name === lbl.item.name;
        ctx.save();
        ctx.globalAlpha = Math.max(0.28, op);
        ctx.textAlign = 'center';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(3,4,18,0.9)';
        ctx.strokeText(lbl.item.name, lbl.x, ly);
        ctx.fillStyle = isHov ? '#FFD54F' : 'rgba(240,245,255,0.92)';
        ctx.fillText(lbl.item.name, lbl.x, ly);
        ctx.restore();
      });
    }
  }

  function loop() {
    if (activeTab !== 'zones') {
      solarFrame = null;
      return;
    }
    drawSolarFrame();
    if (!solarIsPaused) {
      solarT += 0.009 * solarSpeedMult;
    }
    solarFrame = requestAnimationFrame(loop);
  }

  solarInitialized = true;
  if (!solarFrame) {
    solarFrame = requestAnimationFrame(loop);
  }

  tabControllers.zones = {
    resize() {
      resize();
    },
    pause() {
      if (solarFrame) {
        cancelAnimationFrame(solarFrame);
        solarFrame = null;
      }
    },
    resume() {
      if (!solarInitialized) {
        initSolarModel();
      } else {
        resize();
        if (!solarFrame) solarFrame = requestAnimationFrame(loop);
      }
    }
  };
}

tabControllers.zones = {
  resize() { if (solarInitialized) tabControllers.zones.resume(); },
  pause() {
    if (solarFrame) { cancelAnimationFrame(solarFrame); solarFrame = null; }
  },
  resume() { initSolarModel(); }
};

/* =====================================================
   TAB 3 : SUN STRUCTURE MODEL
===================================================== */
const SUN_LAYERS = [
  {
    idx: 0, name: 'แก่น (Core)', nameEn: 'Core', rPct: 0.25, temp: '~15 ล้าน K',
    color: '#FFF6D6', midColor: '#FF8A00', outerColor: '#FF3D00', labelColor: '#FF6B4A',
    info: 'รัศมี 25% ของดวงอาทิตย์ | อุณหภูมิ ~15 ล้าน K | แรงดัน 250 พันล้านบรรยากาศ | เกิดปฏิกิริยา H→He ต่อเนื่อง'
  },
  {
    idx: 1, name: 'เขตการแผ่รังสี', nameEn: 'Radiative Zone', rPct: 0.53, temp: '7–15 ล้าน K',
    color: '#FF5722', midColor: '#FF6D00', outerColor: '#F4511E', labelColor: '#FF8A50',
    info: 'รัศมี 25–70% | อุณหภูมิ 7–15 ล้าน K | โฟตอนพลังงานเดินทางใช้เวลา 100,000–170,000 ปี ก่อนออกมา'
  },
  {
    idx: 2, name: 'เขตการพาความร้อน', nameEn: 'Convective Zone', rPct: 0.76, temp: '~2 ล้าน K',
    color: '#FF7A00', midColor: '#FF9800', outerColor: '#FB8C00', labelColor: '#FFB03A',
    info: 'รัศมี 70–100% | อุณหภูมิ ~2 ล้าน K | พลาสมาร้อนลอยขึ้น เย็นลงจมลง วนซ้ำ เรียกว่า Convection Cell'
  },
  {
    idx: 3, name: 'โฟโตสเฟียร์', nameEn: 'Photosphere', rPct: 0.84, temp: '~5,800 K',
    color: '#FFB300', midColor: '#FFD54F', outerColor: '#FFA000', labelColor: '#FFD54F',
    info: 'ความหนา ~400 กม. | อุณหภูมิ ~5,800 K | ผิวที่มองเห็นด้วยตา | มีแกรนูล และจุดมืด (Sunspot)'
  },
  {
    idx: 4, name: 'โครโมสเฟียร์', nameEn: 'Chromosphere', rPct: 0.91, temp: '4,500–25,000 K',
    color: '#FF3D7F', midColor: '#FF5288', outerColor: '#E91E63', labelColor: '#FF7AA8',
    info: 'ความหนา ~2,000 กม. | อุณหภูมิ 4,500–25,000 K | สีแดงส้ม มองเห็นช่วงสุริยุปราคาเต็มดวง'
  },
  {
    idx: 5, name: 'โคโรนา', nameEn: 'Corona', rPct: 1.17, temp: '1–3 ล้าน K',
    color: 'rgba(255,215,170,0.42)', midColor: 'rgba(255,190,130,0.20)', outerColor: 'transparent', labelColor: '#FFD0A6',
    info: 'ขยายออกไปหลาย Rʘ | อุณหภูมิ 1–3 ล้าน K (ร้อนกว่าผิว!) | เป็นต้นกำเนิดลมสุริยะ | มองเห็นช่วง Solar Eclipse'
  }
];

// Monotonically top-to-bottom angles (-58 deg -> +58 deg) so callout leader lines never cross
const SUN_CALLOUT_LAYOUT = [
  { layerIdx: 5, rMid: 1.04, ang: -58 * Math.PI / 180 },
  { layerIdx: 4, rMid: 0.875, ang: -36 * Math.PI / 180 },
  { layerIdx: 3, rMid: 0.80, ang: -16 * Math.PI / 180 },
  { layerIdx: 0, rMid: 0.12, ang: 8 * Math.PI / 180 },
  { layerIdx: 1, rMid: 0.39, ang: 38 * Math.PI / 180 },
  { layerIdx: 2, rMid: 0.645, ang: 58 * Math.PI / 180 }
];

const SUN_STARS = makeStars(1212, 80);
const SUN_CORONA_PLUMES = (() => {
  const rng = createRng(1313);
  const arr = [];
  for (let i = 0; i < 24; i++) {
    arr.push({
      ang: (i / 24) * Math.PI * 2 + (rng() - 0.5) * 0.12,
      len: 0.22 + rng() * 0.18,
      width: 10 + rng() * 14,
      bend: (rng() - 0.5) * 0.25,
      phase: rng() * Math.PI * 2
    });
  }
  return arr;
})();
const SUN_RAD_PHOTONS = (() => {
  const rng = createRng(1414);
  const arr = [];
  for (let i = 0; i < 18; i++) {
    arr.push({
      ang: rng() * Math.PI * 2,
      phase: rng(),
      speed: 0.08 + rng() * 0.07,
      zigAmp: 0.06 + rng() * 0.06
    });
  }
  return arr;
})();
const SUN_GRANULES = (() => {
  const rng = createRng(1515);
  const arr = [];
  for (let i = 0; i < 42; i++) {
    arr.push({
      ang: (i / 42) * Math.PI * 2 + (rng() - 0.5) * 0.08,
      rOffset: (rng() - 0.5) * 0.04,
      phase: rng() * Math.PI * 2
    });
  }
  return arr;
})();

let sunInitialized = false;
let sunBound = false;
let sunT = 0;
let sunFrame = null;
let sunHoveredIdx = null;
let sunCardIdx = null;
let sunSize = { W: 760, H: 470 };
let sunCtx = null;
let sunLabelHitboxes = [];

function initSunModel() {
  const canvas = document.getElementById('sunCanvas');
  const wrap = document.getElementById('sunCanvas')?.parentElement;
  const tooltip = document.getElementById('sunTooltip');
  if (!canvas || !wrap) return;

  function resize() {
    if (wrap.clientWidth <= 0) return;
    const w = Math.min(wrap.clientWidth - 32, 780);
    const h = w >= 560 ? Math.min(480, Math.round(w * 0.62)) : Math.round(w * 0.96);
    const res = setupCanvas(canvas, w, h);
    sunCtx = res.ctx;
    sunSize = { W: res.W, H: res.H };
  }

  resize();

  function syncLayerCards(idx) {
    document.querySelectorAll('.layer-card[data-layer]').forEach(card => {
      card.classList.toggle('active-layer', Number(card.dataset.layer) === idx);
    });
  }

  function getSunGeometry() {
    const { W, H } = sunSize;
    const isWide = W >= 560;
    const cx = isWide ? W * 0.36 : W * 0.5;
    const cy = isWide ? H * 0.50 : H * 0.52;
    const maxR = Math.min(isWide ? W * 0.29 : W * 0.39, H * 0.39);
    return { W, H, isWide, cx, cy, maxR };
  }

  if (!sunBound) {
    sunBound = true;

    document.querySelectorAll('.layer-card[data-layer]').forEach(card => {
      const idx = Number(card.dataset.layer);
      card.addEventListener('mouseenter', () => {
        sunCardIdx = idx;
        syncLayerCards(idx);
      });
      card.addEventListener('mouseleave', () => {
        sunCardIdx = null;
        syncLayerCards(sunHoveredIdx);
      });
      card.addEventListener('click', () => {
        sunCardIdx = sunCardIdx === idx ? null : idx;
        syncLayerCards(sunCardIdx);
      });
    });

    function onMove(e) {
      const { clientX, clientY } = getPointerClient(e);
      if (clientX == null) return;
      const rect = canvas.getBoundingClientRect();
      const mx = clientX - rect.left;
      const my = clientY - rect.top;
      const { cx, cy, maxR } = getSunGeometry();

      let hitIdx = null;
      // Check right-side callout label hitboxes first
      for (let i = 0; i < sunLabelHitboxes.length; i++) {
        const hb = sunLabelHitboxes[i];
        if (mx >= hb.x && mx <= hb.x + hb.w && my >= hb.y && my <= hb.y + hb.h) {
          hitIdx = hb.layerIdx;
          break;
        }
      }
      // Otherwise check concentric solar layers
      if (hitIdx === null) {
        const d = Math.hypot(mx - cx, my - cy);
        for (let i = 0; i < SUN_LAYERS.length; i++) {
          if (d <= SUN_LAYERS[i].rPct * maxR) {
            hitIdx = i;
            break;
          }
        }
      }

      sunHoveredIdx = hitIdx;
      syncLayerCards(hitIdx !== null ? hitIdx : sunCardIdx);

      if (hitIdx !== null) {
        const layer = SUN_LAYERS[hitIdx];
        tooltip.innerHTML = `<strong>${layer.name}</strong><small>${layer.nameEn}</small>${layer.info}`;
        positionTooltip(tooltip, wrap, clientX, clientY);
        tooltip.classList.add('visible');
      } else {
        tooltip.classList.remove('visible');
      }
    }

    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('touchstart', onMove, { passive: true });
    canvas.addEventListener('touchmove', e => { e.preventDefault(); onMove(e); }, { passive: false });
    canvas.addEventListener('mouseleave', () => {
      sunHoveredIdx = null;
      syncLayerCards(sunCardIdx);
      tooltip.classList.remove('visible');
    });
  }

  function drawSunFrame() {
    if (!sunCtx) return;
    const ctx = sunCtx;
    const { W, H, isWide, cx, cy, maxR } = getSunGeometry();
    const activeIdx = sunHoveredIdx !== null ? sunHoveredIdx : sunCardIdx;

    // Space background
    const bg = ctx.createRadialGradient(cx, cy, maxR * 0.4, cx, cy, Math.max(W, H) * 0.85);
    bg.addColorStop(0, '#12081e');
    bg.addColorStop(0.5, '#06061a');
    bg.addColorStop(1, '#02030e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    drawStars(ctx, SUN_STARS, W, H, sunT);

    // 1. Feathered Corona Halo & Soft Undulating Plumes
    const coronaR = SUN_LAYERS[5].rPct * maxR;
    const coronaGlow = ctx.createRadialGradient(cx, cy, SUN_LAYERS[4].rPct * maxR * 0.9, cx, cy, coronaR * 1.12);
    coronaGlow.addColorStop(0, 'rgba(255,195,120,0.45)');
    coronaGlow.addColorStop(0.5, 'rgba(255,155,85,0.16)');
    coronaGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = coronaGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, coronaR * 1.12, 0, Math.PI * 2);
    ctx.fill();

    SUN_CORONA_PLUMES.forEach(pl => {
      const sway = Math.sin(sunT * 1.2 + pl.phase) * 0.08;
      const ang = pl.ang + sunT * 0.02 + sway;
      const r0 = SUN_LAYERS[4].rPct * maxR * 0.98;
      const r1 = (1.02 + pl.len + 0.05 * Math.sin(sunT * 1.4 + pl.phase)) * maxR;
      const mx = cx + Math.cos(ang + pl.bend) * ((r0 + r1) * 0.52);
      const my = cy + Math.sin(ang + pl.bend) * ((r0 + r1) * 0.52);
      const ex = cx + Math.cos(ang) * r1;
      const ey = cy + Math.sin(ang) * r1;

      const pg = ctx.createLinearGradient(
        cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0,
        ex, ey
      );
      pg.addColorStop(0, 'rgba(255,215,165,0.34)');
      pg.addColorStop(0.55, 'rgba(255,180,120,0.12)');
      pg.addColorStop(1, 'transparent');
      ctx.strokeStyle = pg;
      ctx.lineWidth = pl.width * (activeIdx === 5 ? 1.2 : 1);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.quadraticCurveTo(mx, my, ex, ey);
      ctx.stroke();
    });

    // 2. Chromosphere + Spicules + Magnetic Prominences
    const chromoR = SUN_LAYERS[4].rPct * maxR;
    const chg = ctx.createRadialGradient(cx, cy, SUN_LAYERS[3].rPct * maxR * 0.96, cx, cy, chromoR);
    chg.addColorStop(0, '#FF6F00');
    chg.addColorStop(0.45, '#FF3D7F');
    chg.addColorStop(1, 'rgba(233,30,99,0.85)');
    ctx.fillStyle = chg;
    ctx.beginPath();
    ctx.arc(cx, cy, chromoR, 0, Math.PI * 2);
    ctx.fill();

    // Animated chromosphere spicules
    for (let i = 0; i < 48; i++) {
      const ang = (i / 48) * Math.PI * 2 + sunT * 0.03;
      const spLen = 3 + 3.5 * (0.5 + 0.5 * Math.sin(sunT * 2.5 + i * 1.7));
      ctx.strokeStyle = 'rgba(255,95,145,0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (chromoR - 1), cy + Math.sin(ang) * (chromoR - 1));
      ctx.lineTo(cx + Math.cos(ang) * (chromoR + spLen), cy + Math.sin(ang) * (chromoR + spLen));
      ctx.stroke();
    }

    // 3 arching prominence loops on rim
    [2.15, 3.65, 5.4].forEach((bAng, idx) => {
      const a1 = bAng - 0.14;
      const a2 = bAng + 0.14;
      const archH = maxR * (0.14 + 0.03 * Math.sin(sunT * 1.3 + idx));
      ctx.strokeStyle = 'rgba(255,115,155,0.75)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a1) * chromoR * 0.98, cy + Math.sin(a1) * chromoR * 0.98);
      ctx.quadraticCurveTo(
        cx + Math.cos(bAng) * (chromoR + archH),
        cy + Math.sin(bAng) * (chromoR + archH),
        cx + Math.cos(a2) * chromoR * 0.98,
        cy + Math.sin(a2) * chromoR * 0.98
      );
      ctx.stroke();
    });

    // 3. Photosphere with Granulation Shimmer
    const photoR = SUN_LAYERS[3].rPct * maxR;
    const phg = ctx.createRadialGradient(cx, cy, SUN_LAYERS[2].rPct * maxR, cx, cy, photoR);
    phg.addColorStop(0, '#FFA000');
    phg.addColorStop(0.5, '#FFD54F');
    phg.addColorStop(1, '#FFB300');
    ctx.fillStyle = phg;
    ctx.beginPath();
    ctx.arc(cx, cy, photoR, 0, Math.PI * 2);
    ctx.fill();

    SUN_GRANULES.forEach(gr => {
      const ang = gr.ang + sunT * 0.025;
      const rr = (0.80 + gr.rOffset) * maxR;
      const gx = cx + Math.cos(ang) * rr;
      const gy = cy + Math.sin(ang) * rr;
      const bright = 0.25 + 0.25 * Math.sin(sunT * 2.2 + gr.phase);
      ctx.fillStyle = `rgba(255,250,205,${bright.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Convective Zone with Swirling Convection Cells
    const convR = SUN_LAYERS[2].rPct * maxR;
    const radR = SUN_LAYERS[1].rPct * maxR;
    const cvg = ctx.createRadialGradient(cx, cy, radR, cx, cy, convR);
    cvg.addColorStop(0, '#FF6D00');
    cvg.addColorStop(0.6, '#FF9100');
    cvg.addColorStop(1, '#FFA726');
    ctx.fillStyle = cvg;
    ctx.beginPath();
    ctx.arc(cx, cy, convR, 0, Math.PI * 2);
    ctx.fill();

    const convMid = (radR + convR) * 0.5;
    const cellRadius = (convR - radR) * 0.34;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + sunT * 0.04;
      const cellX = cx + Math.cos(ang) * convMid;
      const cellY = cy + Math.sin(ang) * convMid;
      const spin = sunT * 1.6 * (i % 2 === 0 ? 1 : -1) + i;
      ctx.strokeStyle = 'rgba(255,235,160,0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cellX, cellY, cellRadius, spin, spin + Math.PI * 1.35);
      ctx.stroke();

      // Hot rising blob indicator
      ctx.fillStyle = 'rgba(255,245,190,0.55)';
      ctx.beginPath();
      ctx.arc(cellX + Math.cos(spin) * cellRadius, cellY + Math.sin(spin) * cellRadius, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Radiative Zone with Zig-Zag Photon Energy Glints
    const coreR = SUN_LAYERS[0].rPct * maxR;
    const rvg = ctx.createRadialGradient(cx, cy, coreR, cx, cy, radR);
    rvg.addColorStop(0, '#FF3D00');
    rvg.addColorStop(0.55, '#FF5722');
    rvg.addColorStop(1, '#FF6D00');
    ctx.fillStyle = rvg;
    ctx.beginPath();
    ctx.arc(cx, cy, radR, 0, Math.PI * 2);
    ctx.fill();

    SUN_RAD_PHOTONS.forEach((ph, idx) => {
      const prog = (ph.phase + sunT * ph.speed) % 1;
      const rNow = coreR + prog * (radR - coreR);
      const zig = Math.sin(prog * Math.PI * 10 + idx) * ph.zigAmp;
      const px = cx + Math.cos(ph.ang + zig) * rNow;
      const py = cy + Math.sin(ph.ang + zig) * rNow;
      const a = Math.sin(prog * Math.PI) * 0.78;
      ctx.fillStyle = `rgba(255,245,180,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, 1.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // 6. Core with Pulsing Nuclear Fusion Glow
    const corePulse = 1 + 0.04 * Math.sin(sunT * 3.1);
    const crg = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * corePulse);
    crg.addColorStop(0, '#FFFFFF');
    crg.addColorStop(0.4, '#FFF176');
    crg.addColorStop(0.8, '#FF8F00');
    crg.addColorStop(1, '#FF3D00');
    ctx.fillStyle = crg;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const a = sunT * 1.4 + (i / 6) * Math.PI * 2;
      const r = coreR * (0.28 + 0.3 * Math.abs(Math.sin(sunT * 2 + i)));
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle boundary rings between internal layers
    [coreR, radR, convR, photoR].forEach(r => {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Annular highlight on active/hovered layer
    if (activeIdx !== null) {
      const outerR = SUN_LAYERS[activeIdx].rPct * maxR;
      const innerR = activeIdx === 0 ? 0 : SUN_LAYERS[activeIdx - 1].rPct * maxR;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      if (innerR > 0) ctx.arc(cx, cy, innerR, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fill();

      ctx.shadowColor = '#FFF59D';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = 'rgba(255, 245, 160, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.stroke();
      if (innerR > 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Callout Labels & Non-Crossing Leader Lines (Desktop wide mode)
    sunLabelHitboxes = [];
    if (isWide) {
      const labelX = cx + maxR * 1.25;
      const elbowX = cx + maxR * 1.15;
      const topY = cy - maxR * 0.98;
      const botY = cy + maxR * 0.98;
      const rowStep = (botY - topY) / (SUN_CALLOUT_LAYOUT.length - 1);

      SUN_CALLOUT_LAYOUT.forEach((slot, rowIdx) => {
        const layer = SUN_LAYERS[slot.layerIdx];
        const isActive = activeIdx === slot.layerIdx;
        const ax = cx + Math.cos(slot.ang) * (slot.rMid * maxR);
        const ay = cy + Math.sin(slot.ang) * (slot.rMid * maxR);
        const rowY = topY + rowIdx * rowStep;

        // Leader line
        ctx.save();
        ctx.strokeStyle = isActive ? '#FFE082' : 'rgba(220,232,255,0.45)';
        ctx.lineWidth = isActive ? 2.1 : 1.2;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(elbowX, rowY);
        ctx.lineTo(labelX - 8, rowY);
        ctx.stroke();

        // Anchor dot
        ctx.fillStyle = isActive ? '#FFF59D' : layer.labelColor;
        ctx.beginPath();
        ctx.arc(ax, ay, isActive ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(5,5,20,0.85)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Label text + temperature subtitle
        ctx.textAlign = 'left';
        ctx.font = isActive ? '700 13.5px Sarabun, sans-serif' : '700 12.5px Sarabun, sans-serif';
        ctx.fillStyle = isActive ? '#FFFFFF' : layer.labelColor;
        ctx.fillText(layer.name, labelX, rowY - 1);

        ctx.font = '500 10.5px Sarabun, sans-serif';
        ctx.fillStyle = isActive ? '#FFE082' : 'rgba(205,215,245,0.68)';
        ctx.fillText(layer.temp, labelX, rowY + 13);
        ctx.restore();

        const boxW = Math.max(125, W - labelX - 8);
        sunLabelHitboxes.push({
          x: labelX - 10,
          y: rowY - 18,
          w: boxW,
          h: 36,
          layerIdx: slot.layerIdx
        });
      });
    } else {
      // Compact mobile pill indicator at top of canvas
      const activeLayer = activeIdx !== null ? SUN_LAYERS[activeIdx] : null;
      const pillText = activeLayer ? `${activeLayer.name} (${activeLayer.temp})` : 'แตะที่ชั้นของดวงอาทิตย์เพื่อดูข้อมูล';
      ctx.save();
      ctx.font = '600 12px Sarabun, sans-serif';
      const tw = ctx.measureText(pillText).width + 24;
      const px = (W - tw) * 0.5;
      ctx.fillStyle = 'rgba(12,16,46,0.86)';
      ctx.strokeStyle = activeLayer ? activeLayer.labelColor : 'rgba(130,150,255,0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(px, 10, tw, 28, 14);
      else ctx.rect(px, 10, tw, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(pillText, W * 0.5, 28);
      ctx.restore();
    }
  }

  function loop() {
    if (activeTab !== 'sun') {
      sunFrame = null;
      return;
    }
    drawSunFrame();
    sunT += 0.012;
    sunFrame = requestAnimationFrame(loop);
  }

  sunInitialized = true;
  if (!sunFrame) {
    sunFrame = requestAnimationFrame(loop);
  }

  tabControllers.sun = {
    resize() {
      resize();
    },
    pause() {
      if (sunFrame) {
        cancelAnimationFrame(sunFrame);
        sunFrame = null;
      }
    },
    resume() {
      if (!sunInitialized) {
        initSunModel();
      } else {
        resize();
        if (!sunFrame) sunFrame = requestAnimationFrame(loop);
      }
    }
  };
}

tabControllers.sun = {
  resize() { if (sunInitialized) tabControllers.sun.resume(); },
  pause() {
    if (sunFrame) { cancelAnimationFrame(sunFrame); sunFrame = null; }
  },
  resume() { initSunModel(); }
};

/* =====================================================
   TAB 4 : PHENOMENA CANVAS ANIMATIONS
===================================================== */
const PHENOM_STARS = makeStars(1616, 65);
const PHENOM_GRANULES = (() => {
  const rng = createRng(1717);
  const arr = [];
  for (let i = 0; i < 60; i++) {
    arr.push({
      u: rng(),
      v: rng(),
      r: 8 + rng() * 14,
      phase: rng() * Math.PI * 2,
      bright: rng() > 0.45
    });
  }
  return arr;
})();
const PHENOM_WIND_PARTICLES = (() => {
  const rng = createRng(1818);
  const arr = [];
  for (let i = 0; i < 42; i++) {
    arr.push({
      yNorm: (rng() - 0.5) * 1.75,
      phase: rng(),
      speed: 0.45 + rng() * 0.4,
      len: 10 + rng() * 14,
      gold: rng() > 0.65
    });
  }
  return arr;
})();

let phenomFrame = null;
let phenomTime = 0;
let phenomCanvases = [];

function resizePhenomenaCanvases() {
  const ids = [
    { id: 'canvasSunspot', fn: drawPhenomSunspot },
    { id: 'canvasFlare', fn: drawPhenomFlare },
    { id: 'canvasProminence', fn: drawPhenomProminence },
    { id: 'canvasCME', fn: drawPhenomCME },
    { id: 'canvasWind', fn: drawPhenomWind },
    { id: 'canvasAurora', fn: drawPhenomAurora }
  ];
  phenomCanvases = [];
  ids.forEach(item => {
    const el = document.getElementById(item.id);
    if (!el || !el.parentElement) return;
    const w = el.parentElement.clientWidth;
    const h = el.parentElement.clientHeight || 190;
    if (w <= 0) return;
    const res = setupCanvas(el, w, h);
    phenomCanvases.push({ ctx: res.ctx, W: res.W, H: res.H, fn: item.fn });
  });
}

function startPhenomenaLoop() {
  if (phenomFrame) cancelAnimationFrame(phenomFrame);
  function tick() {
    if (activeTab !== 'phenomena') {
      phenomFrame = null;
      return;
    }
    if (phenomCanvases.length === 0) resizePhenomenaCanvases();
    for (let i = 0; i < phenomCanvases.length; i++) {
      const p = phenomCanvases[i];
      p.fn(p.ctx, p.W, p.H, phenomTime);
    }
    phenomTime += 0.016;
    phenomFrame = requestAnimationFrame(tick);
  }
  phenomFrame = requestAnimationFrame(tick);
}

tabControllers.phenomena = {
  resize() { resizePhenomenaCanvases(); },
  pause() {
    if (phenomFrame) { cancelAnimationFrame(phenomFrame); phenomFrame = null; }
  },
  resume() {
    resizePhenomenaCanvases();
    startPhenomenaLoop();
  }
};

function drawPhenomSunspot(ctx, W, H, t) {
  // Photosphere base gradient
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.8);
  bg.addColorStop(0, '#FFAE19');
  bg.addColorStop(0.65, '#F57C00');
  bg.addColorStop(1, '#BF360C');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Boiling photosphere granulation texture
  PHENOM_GRANULES.forEach(g => {
    const x = g.u * W + Math.sin(t * 0.6 + g.phase) * 2;
    const y = g.v * H + Math.cos(t * 0.5 + g.phase) * 2;
    const pulse = 0.75 + 0.25 * Math.sin(t * 1.8 + g.phase);
    const rg = ctx.createRadialGradient(x, y, 0, x, y, g.r * pulse);
    rg.addColorStop(0, g.bright ? 'rgba(255,235,130,0.34)' : 'rgba(180,65,0,0.28)');
    rg.addColorStop(1, 'transparent');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, g.r * pulse, 0, Math.PI * 2);
    ctx.fill();
  });

  // Bright faculae near active magnetic region
  const spots = [
    { x: W * 0.36, y: H * 0.48, r: 24 },
    { x: W * 0.64, y: H * 0.52, r: 19 },
    { x: W * 0.50, y: H * 0.36, r: 10 },
    { x: W * 0.53, y: H * 0.66, r: 9 }
  ];
  spots.forEach((sp, i) => {
    const fg = ctx.createRadialGradient(sp.x, sp.y, sp.r * 0.8, sp.x, sp.y, sp.r * 2.1);
    fg.addColorStop(0, 'rgba(255,250,190,0.38)');
    fg.addColorStop(1, 'transparent');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Striated penumbra filaments
    const pulse = 1 + 0.04 * Math.sin(t * 1.4 + i);
    const penR = sp.r * pulse;
    const penG = ctx.createRadialGradient(sp.x, sp.y, penR * 0.35, sp.x, sp.y, penR);
    penG.addColorStop(0, '#301000');
    penG.addColorStop(0.55, '#6E2A00');
    penG.addColorStop(0.9, 'rgba(165,65,5,0.65)');
    penG.addColorStop(1, 'transparent');
    ctx.fillStyle = penG;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, penR, 0, Math.PI * 2);
    ctx.fill();

    // Penumbral radial streaks
    ctx.save();
    ctx.strokeStyle = 'rgba(255,195,90,0.28)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + i * 0.4;
      ctx.beginPath();
      ctx.moveTo(sp.x + Math.cos(a) * penR * 0.48, sp.y + Math.sin(a) * penR * 0.48);
      ctx.lineTo(sp.x + Math.cos(a) * penR * 0.94, sp.y + Math.sin(a) * penR * 0.94);
      ctx.stroke();
    }
    ctx.restore();

    // Dark Umbra core
    ctx.fillStyle = '#190800';
    ctx.beginPath();
    ctx.ellipse(sp.x, sp.y, penR * 0.45, penR * 0.38, i * 0.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Faint magnetic field arches linking bipolar pair
  ctx.save();
  for (let a = 0; a < 3; a++) {
    const lift = 28 + a * 16 + Math.sin(t * 1.5 + a) * 4;
    ctx.strokeStyle = `rgba(255,240,180,${0.32 - a * 0.06})`;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(spots[0].x, spots[0].y);
    ctx.quadraticCurveTo(W * 0.5, H * 0.5 - lift, spots[1].x, spots[1].y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSolarLimb(ctx, W, H, t) {
  const limbY = H * 0.78;
  const sunR = W * 1.25;
  const sunCy = limbY + sunR;

  // Atmospheric glow above limb
  const atm = ctx.createRadialGradient(W * 0.5, sunCy, sunR - 6, W * 0.5, sunCy, sunR + 36);
  atm.addColorStop(0, 'rgba(255,140,35,0.6)');
  atm.addColorStop(0.5, 'rgba(255,80,50,0.22)');
  atm.addColorStop(1, 'transparent');
  ctx.fillStyle = atm;
  ctx.beginPath();
  ctx.arc(W * 0.5, sunCy, sunR + 36, Math.PI, Math.PI * 2);
  ctx.fill();

  // Fiery solar limb body
  const sg = ctx.createRadialGradient(W * 0.5, sunCy, sunR - 45, W * 0.5, sunCy, sunR);
  sg.addColorStop(0, '#FFB300');
  sg.addColorStop(0.65, '#FF7000');
  sg.addColorStop(1, '#FF3D00');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(W * 0.5, sunCy, sunR, Math.PI, Math.PI * 2);
  ctx.fill();

  return limbY;
}

function drawPhenomFlare(ctx, W, H, t) {
  ctx.fillStyle = '#040514';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, PHENOM_STARS, W, H, t);

  const limbY = drawSolarLimb(ctx, W, H, t);
  const bx = W * 0.5;
  const by = limbY + 4;

  // Active sunspot pair on limb
  [-18, 18].forEach(dx => {
    ctx.fillStyle = '#2B0C00';
    ctx.beginPath();
    ctx.ellipse(bx + dx, by + 10, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Periodic magnetic reconnection flare cycle
  const cycle = (t * 0.48) % 1;
  const burst = Math.exp(-Math.pow((cycle - 0.38) / 0.14, 2));

  // Twisting magnetic loops
  [-1, 1].forEach(dir => {
    ctx.strokeStyle = `rgba(130,220,255,${0.35 + 0.55 * burst})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx + dir * 20, by + 8);
    ctx.bezierCurveTo(
      bx + dir * 28, by - 52,
      bx + dir * 4, by - 68,
      bx, by - 46
    );
    ctx.stroke();
  });

  // Expanding X-ray / UV shockwaves
  if (cycle > 0.30) {
    const waveProg = Math.min(1, (cycle - 0.30) / 0.65);
    const wr = 10 + waveProg * 125;
    const wa = (1 - waveProg) * 0.65;
    ctx.strokeStyle = `rgba(140,235,255,${wa.toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(bx, by - 44, wr, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Intense white-cyan-gold flare burst & plasma rays
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI * 0.5 + ((i - 4) / 4) * 0.65;
    const len = (24 + 62 * burst) * (0.7 + 0.3 * Math.sin(t * 5 + i));
    const lg = ctx.createLinearGradient(bx, by - 44, bx + Math.cos(ang) * len, by - 44 + Math.sin(ang) * len);
    lg.addColorStop(0, `rgba(255,255,235,${0.35 + 0.65 * burst})`);
    lg.addColorStop(0.35, `rgba(255,180,60,${0.25 + 0.55 * burst})`);
    lg.addColorStop(1, 'transparent');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 2.5 + burst * 2.5;
    ctx.beginPath();
    ctx.moveTo(bx, by - 44);
    ctx.lineTo(bx + Math.cos(ang) * len, by - 44 + Math.sin(ang) * len);
    ctx.stroke();
  }

  const coreR = 14 + 28 * burst;
  const fg = ctx.createRadialGradient(bx, by - 44, 0, bx, by - 44, coreR);
  fg.addColorStop(0, `rgba(255,255,255,${0.55 + 0.45 * burst})`);
  fg.addColorStop(0.35, `rgba(160,240,255,${0.4 + 0.5 * burst})`);
  fg.addColorStop(0.7, `rgba(255,130,30,${0.25 + 0.45 * burst})`);
  fg.addColorStop(1, 'transparent');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(bx, by - 44, coreR, 0, Math.PI * 2);
  ctx.fill();
}

function drawPhenomProminence(ctx, W, H, t) {
  ctx.fillStyle = '#040514';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, PHENOM_STARS, W, H, t);

  const limbY = drawSolarLimb(ctx, W, H, t);

  // Spicules on chromosphere edge
  for (let i = 0; i < 28; i++) {
    const sx = (i / 27) * W;
    const dx = sx - W * 0.5;
    const curveY = limbY + (dx * dx) / (W * 2.5);
    const spH = 4 + 4 * Math.sin(t * 2.8 + i * 1.3);
    ctx.strokeStyle = 'rgba(255,85,130,0.65)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(sx, curveY + 2);
    ctx.lineTo(sx, curveY - spH);
    ctx.stroke();
  }

  // Towering multi-strand magnetic plasma arch
  const xL = W * 0.28;
  const xR = W * 0.72;
  const yFoot = limbY + 12;
  const archH = 92 + 12 * Math.sin(t * 0.9);
  const cx1 = W * 0.34;
  const cx2 = W * 0.66;
  const cyCtrl = yFoot - archH;

  // Outer translucent rosy-magenta glow
  ctx.strokeStyle = 'rgba(255,70,130,0.22)';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(xL, yFoot);
  ctx.bezierCurveTo(cx1, cyCtrl, cx2, cyCtrl, xR, yFoot);
  ctx.stroke();

  // Intertwined plasma strands
  const strandColors = ['rgba(255,90,120,0.85)', 'rgba(255,145,65,0.8)', 'rgba(255,215,140,0.7)'];
  for (let s = 0; s < 3; s++) {
    const offset = (s - 1) * 7 + Math.sin(t * 1.6 + s) * 3;
    ctx.strokeStyle = strandColors[s];
    ctx.lineWidth = 4 - s * 0.8;
    ctx.beginPath();
    ctx.moveTo(xL + offset * 0.5, yFoot);
    ctx.bezierCurveTo(cx1 + offset, cyCtrl + offset, cx2 - offset, cyCtrl - offset * 0.5, xR - offset * 0.5, yFoot);
    ctx.stroke();
  }

  // Flowing plasma blobs along the Bezier loop
  for (let b = 0; b < 7; b++) {
    const u = (t * 0.28 + b / 7) % 1;
    const inv = 1 - u;
    const bx = inv * inv * inv * xL + 3 * inv * inv * u * cx1 + 3 * inv * u * u * cx2 + u * u * u * xR;
    const by = inv * inv * inv * yFoot + 3 * inv * inv * u * cyCtrl + 3 * inv * u * u * cyCtrl + u * u * u * yFoot;
    ctx.fillStyle = 'rgba(255,235,175,0.9)';
    ctx.beginPath();
    ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPhenomCME(ctx, W, H, t) {
  ctx.fillStyle = '#030514';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, PHENOM_STARS, W, H, t);

  const sx = W * 0.14;
  const sy = H * 0.5;
  const ex = W * 0.84;
  const ey = H * 0.5;
  const cycle = (t * 0.36) % 1;

  // Expanding CME shockwave & plasma cloud
  const dist = 28 + cycle * (ex - sx - 18);
  const spread = 18 + cycle * 65;
  const fade = cycle < 0.82 ? 1 : (1 - cycle) / 0.18;

  // Turbulent inner plasma knots
  for (let i = 0; i < 7; i++) {
    const ang = -0.45 + (i / 6) * 0.9;
    const kd = dist * (0.76 + 0.16 * Math.sin(i * 1.9 + t * 2));
    const kx = sx + Math.cos(ang) * kd;
    const ky = sy + Math.sin(ang) * kd;
    const kr = spread * 0.42;
    const kg = ctx.createRadialGradient(kx, ky, 0, kx, ky, kr);
    kg.addColorStop(0, `rgba(255,155,55,${(0.45 * fade).toFixed(3)})`);
    kg.addColorStop(1, 'transparent');
    ctx.fillStyle = kg;
    ctx.beginPath();
    ctx.arc(kx, ky, kr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crescent shock front
  ctx.save();
  const cmeGrad = ctx.createRadialGradient(sx, sy, Math.max(0, dist - 26), sx, sy, dist + 14);
  cmeGrad.addColorStop(0, 'transparent');
  cmeGrad.addColorStop(0.55, `rgba(255,120,40,${(0.7 * fade).toFixed(3)})`);
  cmeGrad.addColorStop(0.85, `rgba(255,225,130,${(0.85 * fade).toFixed(3)})`);
  cmeGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = cmeGrad;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(sx, sy, dist, -0.58, 0.58);
  ctx.stroke();
  ctx.restore();

  // Sun on left
  const corona = ctx.createRadialGradient(sx, sy, 10, sx, sy, 44);
  corona.addColorStop(0, 'rgba(255,225,120,0.6)');
  corona.addColorStop(0.5, 'rgba(255,120,25,0.2)');
  corona.addColorStop(1, 'transparent');
  ctx.fillStyle = corona;
  ctx.beginPath();
  ctx.arc(sx, sy, 44, 0, Math.PI * 2);
  ctx.fill();

  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 26);
  sg.addColorStop(0, '#FFFFFF');
  sg.addColorStop(0.45, '#FFD54F');
  sg.addColorStop(0.85, '#FF6D00');
  sg.addColorStop(1, 'transparent');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sx, sy, 26, 0, Math.PI * 2);
  ctx.fill();

  // Earth + Magnetosphere shield on right
  const impact = Math.max(0, 1 - Math.abs(cycle - 0.85) / 0.14);
  ctx.save();
  ctx.strokeStyle = `rgba(100,220,255,${(0.42 + 0.55 * impact).toFixed(2)})`;
  ctx.lineWidth = 2.2 + impact * 2;
  ctx.beginPath();
  ctx.arc(ex, ey, 22, Math.PI * 0.55, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  drawLitPlanet(ctx, ex, ey, 11, '#2E86DE', sx, sy, {
    earth: true,
    atmosphere: `rgba(100,200,255,${(0.3 + 0.4 * impact).toFixed(2)})`
  });
}

function drawPhenomWind(ctx, W, H, t) {
  ctx.fillStyle = '#030514';
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, PHENOM_STARS, W, H, t);

  const sx = W * 0.11;
  const sy = H * 0.5;
  const ex = W * 0.78;
  const ey = H * 0.5;

  // Earth magnetosphere bow shock & magnetotail
  ctx.save();
  ctx.strokeStyle = 'rgba(100,210,255,0.45)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(ex + 45, ey - 32);
  ctx.quadraticCurveTo(ex - 36, ey, ex + 45, ey + 32);
  ctx.stroke();

  const tailG = ctx.createLinearGradient(ex - 20, ey, W, ey);
  tailG.addColorStop(0, 'rgba(80,190,255,0.22)');
  tailG.addColorStop(1, 'transparent');
  ctx.fillStyle = tailG;
  ctx.beginPath();
  ctx.moveTo(ex - 22, ey);
  ctx.quadraticCurveTo(ex + 6, ey - 28, W, ey - 34);
  ctx.lineTo(W, ey + 34);
  ctx.quadraticCurveTo(ex + 6, ey + 28, ex - 22, ey);
  ctx.fill();
  ctx.restore();

  // Rapid streaming charged particles deflecting around Earth's bow shock
  PHENOM_WIND_PARTICLES.forEach(p => {
    const prog = (p.phase + t * p.speed) % 1;
    const x = sx + 22 + prog * (W - sx - 12);
    let y = sy + p.yNorm * (H * 0.42);
    const dy = y - ey;
    const dx = x - (ex - 16);
    if (dx > -18 && Math.abs(dy) < 30) {
      const deflect = Math.exp(-Math.pow(dx / 38, 2)) * (dy >= 0 ? 1 : -1) * (28 - Math.abs(dy));
      y += deflect;
    }
    const alpha = Math.sin(prog * Math.PI) * 0.85;
    const col = p.gold ? `rgba(255,220,120,${alpha.toFixed(3)})` : `rgba(110,220,255,${alpha.toFixed(3)})`;
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - p.len, y);
    ctx.lineTo(x, y);
    ctx.stroke();
  });

  // Sun on left
  const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 28);
  sg.addColorStop(0, '#FFFFFF');
  sg.addColorStop(0.45, '#FFD54F');
  sg.addColorStop(0.85, '#FF6D00');
  sg.addColorStop(1, 'transparent');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(sx, sy, 28, 0, Math.PI * 2);
  ctx.fill();

  // Detailed mini Earth
  drawLitPlanet(ctx, ex, ey, 10.5, '#2E86DE', sx, sy, {
    earth: true,
    atmosphere: 'rgba(110,210,255,0.4)'
  });
}

function drawPhenomAurora(ctx, W, H, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#020412');
  sky.addColorStop(0.65, '#07102a');
  sky.addColorStop(1, '#0c1b36');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  drawStars(ctx, PHENOM_STARS, W, H, t);

  // Subtle magnetospheric field lines converging into polar horizon
  ctx.save();
  ctx.strokeStyle = 'rgba(110,200,255,0.16)';
  ctx.lineWidth = 1.1;
  [-1, 1].forEach(dir => {
    for (let k = 1; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(W * 0.5 + dir * k * 14, H * 0.86);
      ctx.quadraticCurveTo(W * 0.5 + dir * k * 68, H * 0.35, W * 0.5 + dir * k * 115, 0);
      ctx.stroke();
    }
  });
  ctx.restore();

  // Three fluidly undulating multi-layered aurora curtains
  const curtains = [
    { baseY: H * 0.58, amp: 14, freq: 0.022, speed: 0.85, height: 64, alpha: 0.55 },
    { baseY: H * 0.66, amp: 18, freq: 0.018, speed: 1.15, height: 76, alpha: 0.72 },
    { baseY: H * 0.73, amp: 12, freq: 0.026, speed: 0.65, height: 58, alpha: 0.65 }
  ];

  curtains.forEach((c, idx) => {
    const step = 4;
    for (let x = W * 0.06; x <= W * 0.94; x += step) {
      const wave = Math.sin(x * c.freq + t * c.speed + idx * 1.7) * c.amp
        + Math.cos(x * c.freq * 1.9 - t * 0.7 + idx) * (c.amp * 0.45);
      const yBot = c.baseY + wave;
      const rayH = c.height * (0.65 + 0.35 * Math.sin(x * 0.045 + t * 1.8 + idx));
      const yTop = yBot - rayH;
      const shimmer = c.alpha * (0.55 + 0.45 * Math.sin(x * 0.05 - t * 2.1 + idx));

      const rg = ctx.createLinearGradient(x, yBot, x, yTop);
      rg.addColorStop(0, 'transparent');
      rg.addColorStop(0.14, `rgba(0,255,145,${shimmer.toFixed(3)})`);
      rg.addColorStop(0.52, `rgba(0,210,255,${(shimmer * 0.72).toFixed(3)})`);
      rg.addColorStop(0.84, `rgba(179,71,255,${(shimmer * 0.52).toFixed(3)})`);
      rg.addColorStop(1, 'transparent');

      ctx.strokeStyle = rg;
      ctx.lineWidth = step + 0.8;
      ctx.beginPath();
      ctx.moveTo(x, yBot);
      ctx.lineTo(x, yTop);
      ctx.stroke();
    }
  });

  // Curved dark polar Earth horizon + subtle snowy mountain ridge
  ctx.fillStyle = '#060c1f';
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.84);
  ctx.quadraticCurveTo(W * 0.5, H * 0.74, W, H * 0.84);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Mountain silhouette + subtle polar rim glow
  ctx.fillStyle = '#0b1838';
  ctx.beginPath();
  ctx.moveTo(0, H * 0.86);
  ctx.lineTo(W * 0.14, H * 0.80);
  ctx.lineTo(W * 0.25, H * 0.84);
  ctx.lineTo(W * 0.40, H * 0.77);
  ctx.lineTo(W * 0.54, H * 0.82);
  ctx.lineTo(W * 0.72, H * 0.76);
  ctx.lineTo(W * 0.86, H * 0.82);
  ctx.lineTo(W, H * 0.85);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(0,255,150,0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.84);
  ctx.quadraticCurveTo(W * 0.5, H * 0.74, W, H * 0.84);
  ctx.stroke();
}
