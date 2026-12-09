'use strict';

/**
 * Render KaTeX equations inside a target root element.
 * Strict rule: always use \overset{\rightharpoonup}{...} for all vector notation.
 */
function renderMath(rootElement) {
  if (typeof window.renderMathInElement === 'function' && rootElement) {
    window.renderMathInElement(rootElement, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false,
      strict: 'ignore'
    });
  }
}

/* =========================================================
   1. Navigation, Progress Bar & Check-Understanding Toggles
   ========================================================= */
function initUIHelpers() {
  const progressBar = document.getElementById('readingProgress');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  const linkItems = Array.from(document.querySelectorAll('.nav-link'));

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    linkItems.forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      progressBar.style.width = `${pct.toFixed(1)}%`;
    }

    const sections = ['intro', 'sec-9-1', 'sec-9-2', 'sec-9-3', 'sec-summary', 'sec-quiz'];
    let currentId = 'intro';
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 140) {
        currentId = id;
      }
    }
    linkItems.forEach((item) => {
      const href = item.getAttribute('href');
      item.classList.toggle('active', href === `#${currentId}`);
    });
  });

  // Toggle "ตรวจสอบความเข้าใจ" answers
  document.querySelectorAll('.answer-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const revealEl = document.getElementById(targetId);
      if (!revealEl) return;
      const isOpen = revealEl.classList.toggle('open');
      btn.textContent = isOpen ? 'ซ่อนแนวคำตอบ' : 'ดูแนวคำตอบ';
    });
  });
}

/* =========================================================
   2. Simulator 1: Earth's Energy Budget & Greenhouse
   ========================================================= */
function initEnergySimulator() {
  const canvas = document.getElementById('energyCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const sliderCO2 = document.getElementById('sliderCO2');
  const sliderAlbedo = document.getElementById('sliderAlbedo');
  const sliderAerosol = document.getElementById('sliderAerosol');

  const valCO2 = document.getElementById('valCO2');
  const valAlbedo = document.getElementById('valAlbedo');
  const valAerosol = document.getElementById('valAerosol');

  const metricTemp = document.getElementById('metricTemp');
  const metricImbalance = document.getElementById('metricImbalance');
  const metricReflected = document.getElementById('metricReflected');
  const metricBackRad = document.getElementById('metricBackRad');

  const presetBtns = document.querySelectorAll('[data-eb-preset]');

  const state = {
    co2: 280,
    albedo: 29,
    aerosol: 0,
    t: 0
  };

  function computePhysics() {
    // Radiative forcing from CO2: 5.35 * ln(C / 280) W/m^2
    const fCo2 = 5.35 * Math.log(state.co2 / 280);
    // Effective albedo increases when stratospheric sulfate aerosols reflect shortwave
    const aerosolRefPct = state.aerosol * 0.045;
    const totalRefPct = Math.min(60, state.albedo + aerosolRefPct);
    const fAlbedo = ((29 - totalRefPct) / 100) * 340.25; // 1361 / 4 = 340.25 W/m^2 average TOA
    const netImbalance = fCo2 + fAlbedo;
    // Climate sensitivity parameter ~ 0.8 K per (W/m^2)
    const equilibriumTemp = 15.0 + netImbalance * 0.8;

    const absorbedTotal = Math.max(20, 100 - totalRefPct);
    const atmAbs = 23 * (1 - state.aerosol * 0.002);
    const surfAbs = Math.max(10, absorbedTotal - atmAbs);
    const backRadRatio = Math.min(1.9, Math.max(0.7, 1 + 0.38 * Math.log(state.co2 / 280)));

    return {
      totalRefPct,
      atmAbs,
      surfAbs,
      netImbalance,
      equilibriumTemp,
      backRadRatio
    };
  }

  function updateLabels(phys) {
    valCO2.textContent = `${state.co2} ppm`;
    valAlbedo.textContent = `${state.albedo} %`;
    valAerosol.textContent = `${state.aerosol} %`;

    metricTemp.textContent = `${phys.equilibriumTemp.toFixed(1)} °C`;
    metricTemp.className = 'metric-value ' + (phys.equilibriumTemp > 16.5 ? 'warn' : phys.equilibriumTemp < 14.5 ? 'cool' : 'good');

    const sign = phys.netImbalance >= 0 ? '+' : '';
    metricImbalance.textContent = `${sign}${phys.netImbalance.toFixed(2)} W/m²`;
    metricImbalance.className = 'metric-value ' + (phys.netImbalance > 0.5 ? 'warn' : phys.netImbalance < -0.5 ? 'cool' : 'good');

    metricReflected.textContent = `${phys.totalRefPct.toFixed(1)} %`;

    if (phys.backRadRatio > 1.25) {
      metricBackRad.textContent = 'สูงมาก (สะสมความร้อน)';
      metricBackRad.className = 'metric-value warn';
    } else if (phys.backRadRatio > 1.05) {
      metricBackRad.textContent = 'เพิ่มขึ้นกว่าสมดุล';
      metricBackRad.className = 'metric-value warn';
    } else {
      metricBackRad.textContent = 'ปานกลาง (สมดุล)';
      metricBackRad.className = 'metric-value good';
    }
  }

  function syncFromInputs(clearPreset = true) {
    state.co2 = Number(sliderCO2.value);
    state.albedo = Number(sliderAlbedo.value);
    state.aerosol = Number(sliderAerosol.value);
    if (clearPreset) {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }
    updateLabels(computePhysics());
  }

  sliderCO2.addEventListener('input', () => syncFromInputs(true));
  sliderAlbedo.addEventListener('input', () => syncFromInputs(true));
  sliderAerosol.addEventListener('input', () => syncFromInputs(true));

  const presets = {
    natural: { co2: 280, albedo: 29, aerosol: 0 },
    modern: { co2: 420, albedo: 28, aerosol: 0 },
    pinatubo: { co2: 355, albedo: 29, aerosol: 65 },
    extreme: { co2: 750, albedo: 24, aerosol: 0 }
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-eb-preset');
      const cfg = presets[key];
      if (!cfg) return;
      presetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      sliderCO2.value = cfg.co2;
      sliderAlbedo.value = cfg.albedo;
      sliderAerosol.value = cfg.aerosol;
      syncFromInputs(false);
    });
  });

  function drawArrow(x1, y1, x2, y2, width, color, label, labelOffsetX = 0, labelOffsetY = 0) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = Math.max(9, width * 0.95);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      const mx = (x1 + x2) / 2 + labelOffsetX;
      const my = (y1 + y2) / 2 + labelOffsetY;
      ctx.font = 'bold 12px Sarabun, Tahoma, sans-serif';
      const tw = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(11, 25, 44, 0.84)';
      ctx.beginPath();
      ctx.roundRect(mx - tw / 2, my - 11, tw, 22, 6);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mx, my);
    }
    ctx.restore();
  }

  function drawPulse(x1, y1, x2, y2, phase, color, radius = 4) {
    const p = (phase % 1 + 1) % 1;
    const x = x1 + (x2 - x1) * p;
    const y = y1 + (y2 - y1) * p;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function render() {
    state.t += 0.012;
    const phys = computePhysics();
    const W = canvas.width;
    const H = canvas.height;

    // Sky gradient modulated slightly by temperature
    const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
    skyGrad.addColorStop(0, '#071426');
    skyGrad.addColorStop(0.28, '#12345a');
    skyGrad.addColorStop(0.78, '#4a90b8');
    skyGrad.addColorStop(1, '#93c5fd');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, W, H);

    // Space boundary dashed line
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.7)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 92);
    ctx.lineTo(W - 16, 92);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 12px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ขอบบรรยากาศ (Top of Atmosphere)', 22, 82);

    // Stratospheric Aerosol Layer (if > 0)
    if (state.aerosol > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(203, 213, 225, ${(state.aerosol / 100) * 0.42})`;
      ctx.fillRect(0, 102, W, 34);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px Sarabun, Tahoma, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`ชั้นละอองลอยซัลเฟตในสแตรโตสเฟียร์ (${state.aerosol}%)`, W / 2, 123);
      ctx.restore();
    }

    // Sun
    ctx.save();
    const sunGrad = ctx.createRadialGradient(84, 52, 6, 84, 52, 34);
    sunGrad.addColorStop(0, '#fef9c3');
    sunGrad.addColorStop(0.6, '#facc15');
    sunGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(84, 52, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 12px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ดวงอาทิตย์', 84, 48);
    ctx.fillText('100%', 84, 63);
    ctx.restore();

    // Earth Surface
    const warmth = Math.min(1, Math.max(0, (phys.equilibriumTemp - 13) / 6));
    const surfR = Math.round(28 + warmth * 115);
    const surfG = Math.round(125 - warmth * 45);
    const surfB = Math.round(92 - warmth * 45);
    ctx.fillStyle = `rgb(${surfR}, ${surfG}, ${surfB})`;
    ctx.beginPath();
    ctx.moveTo(0, 368);
    ctx.quadraticCurveTo(W / 2, 342, W, 368);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Ice cap indicator on left surface proportional to albedo
    const iceWidth = Math.max(30, (state.albedo - 10) * 5.5);
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.ellipse(260, 362, iceWidth * 0.5, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`พื้นผิวโลก (อุณหภูมิเฉลี่ยจำลอง ${phys.equilibriumTemp.toFixed(1)} °C)`, W / 2, 412);

    // Cloud on left
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.arc(165, 200, 22, 0, Math.PI * 2);
    ctx.arc(192, 192, 26, 0, Math.PI * 2);
    ctx.arc(220, 202, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('เมฆ/บรรยากาศ', 192, 203);
    ctx.restore();

    // GHG Layer Pill (right side)
    const ghgCount = Math.round((state.co2 - 200) / 55);
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.strokeStyle = state.co2 > 450 ? '#fb923c' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(410, 172, 215, 58, 29);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 13px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`ชั้นแก๊สเรือนกระจก (CO₂: ${state.co2} ppm)`, 517, 196);
    ctx.font = '11px Sarabun, Tahoma, sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText(`ดูดกลืนและแผ่รังสีอินฟราเรดกลับ`, 517, 214);

    // Molecule dots inside GHG band
    for (let i = 0; i < ghgCount; i++) {
      const mx = 428 + ((i * 37) % 180);
      const my = 180 + ((i * 19) % 42);
      ctx.fillStyle = state.co2 > 450 ? 'rgba(251, 146, 60, 0.48)' : 'rgba(56, 189, 248, 0.45)';
      ctx.beginPath();
      ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Shortwave Incoming & Reflected
    drawArrow(102, 84, 152, 174, 18, '#facc15', 'คลื่นสั้นเข้า 100%', -42, -8);
    drawPulse(102, 84, 152, 174, state.t, '#fef08a', 5);

    const refWidth = Math.max(4, phys.totalRefPct * 0.35);
    drawArrow(168, 175, 245, 52, refWidth, '#fde047', `สะท้อนออก ${phys.totalRefPct.toFixed(1)}%`, 35, -16);
    drawPulse(168, 175, 245, 52, state.t + 0.3, '#ffffff', 4);

    drawArrow(185, 218, 275, 202, 8, '#f59e0b', `ดูดกลืน ${phys.atmAbs.toFixed(0)}%`, 48, -14);
    const surfWidth = Math.max(7, phys.surfAbs * 0.34);
    drawArrow(160, 224, 196, 355, surfWidth, '#f59e0b', `ผิวโลกดูดกลืน ${phys.surfAbs.toFixed(1)}%`, -22, 10);
    drawPulse(160, 224, 196, 355, state.t + 0.5, '#fef08a', 4.5);

    // Longwave Upward to GHG & Back Radiation
    drawArrow(468, 356, 468, 236, 13, '#f97316', 'รังสีอินฟราเรดขึ้น', -44, 0);
    drawPulse(468, 356, 468, 236, state.t + 0.2, '#fed7aa', 4);

    const backWidth = Math.min(20, Math.max(5, 9 * phys.backRadRatio));
    drawArrow(562, 234, 562, 354, backWidth, '#ef4444', 'แผ่รังสีกลับสู่ผิวโลก', 46, 0);
    drawPulse(562, 234, 562, 354, state.t + 0.7, '#fecaca', 4.5);

    // Outgoing LW from Atmosphere & Direct Window
    const atmOutPct = Math.max(25, (100 - phys.totalRefPct) - 12 - phys.netImbalance * 0.25);
    drawArrow(517, 170, 517, 50, 14, '#e11d48', `บรรยากาศแผ่ออก ~${atmOutPct.toFixed(0)}%`, 0, -4);
    drawPulse(517, 170, 517, 50, state.t + 0.4, '#fecdd3', 4);

    drawArrow(685, 355, 685, 50, 6.5, '#fb7185', 'ออกโดยตรง 12%', 0, -25);
    drawPulse(685, 355, 685, 50, state.t + 0.85, '#ffe4e6', 3.5);

    requestAnimationFrame(render);
  }

  syncFromInputs(false);
  render();
}

/* =========================================================
   3. Simulator 2: Milankovitch Cycles Visualizer
   ========================================================= */
function initMilankovitchSimulator() {
  const canvas = document.getElementById('milankovitchCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const sliderEcc = document.getElementById('sliderEcc');
  const sliderObl = document.getElementById('sliderObl');
  const sliderPrec = document.getElementById('sliderPrec');

  const valEcc = document.getElementById('valEcc');
  const valObl = document.getElementById('valObl');
  const valPrec = document.getElementById('valPrec');

  const metricInsolation = document.getElementById('metricInsolation');
  const metricOrbitDiff = document.getElementById('metricOrbitDiff');
  const metricSeason = document.getElementById('metricSeason');
  const metricIceTrend = document.getElementById('metricIceTrend');

  const presetBtns = document.querySelectorAll('[data-mc-preset]');

  const state = {
    ecc: 0.017,
    obl: 23.5,
    prec: 0,
    orbitAngle: 0.4
  };

  function computeMetrics() {
    // Orbital flux ratio between perihelion & aphelion ~ 4 * e * 100%
    const orbitDiffPct = ((Math.pow((1 + state.ecc) / (1 - state.ecc), 2) - 1) * 100);
    // Simplified 65N June solstice insolation model centered around ~485 W/m^2
    const oblTerm = (state.obl - 23.5) * 13.5;
    const precRad = (state.prec * Math.PI) / 180;
    const precTerm = 450 * state.ecc * Math.cos(precRad);
    const insolation65N = 485 + oblTerm + precTerm;

    return { orbitDiffPct, insolation65N };
  }

  function updateLabels(m) {
    valEcc.textContent = state.ecc.toFixed(3);
    valObl.textContent = `${state.obl.toFixed(1)}°`;
    valPrec.textContent = `${state.prec}°`;

    metricInsolation.textContent = `${m.insolation65N.toFixed(0)} W/m²`;
    metricOrbitDiff.textContent = `${m.orbitDiffPct.toFixed(1)} %`;

    if (state.obl <= 22.6) {
      metricSeason.textContent = 'ต่างกันน้อย (ฤดูร้อนเย็น)';
      metricSeason.className = 'metric-value cool';
    } else if (state.obl >= 24.0) {
      metricSeason.textContent = 'ต่างกันมาก (ฤดูร้อนจัด)';
      metricSeason.className = 'metric-value warn';
    } else {
      metricSeason.textContent = 'ปานกลาง';
      metricSeason.className = 'metric-value';
    }

    if (m.insolation65N < 462) {
      metricIceTrend.textContent = 'สะสมน้ำแข็ง (ยุคน้ำแข็ง)';
      metricIceTrend.className = 'metric-value cool';
    } else if (m.insolation65N > 505) {
      metricIceTrend.textContent = 'น้ำแข็งละลาย (ยุคอุ่น)';
      metricIceTrend.className = 'metric-value warn';
    } else {
      metricIceTrend.textContent = 'ค่อนข้างสมดุล';
      metricIceTrend.className = 'metric-value good';
    }
  }

  function syncFromInputs(clearPreset = true) {
    state.ecc = Number(sliderEcc.value);
    state.obl = Number(sliderObl.value);
    state.prec = Number(sliderPrec.value);
    if (clearPreset) {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }
    updateLabels(computeMetrics());
  }

  sliderEcc.addEventListener('input', () => syncFromInputs(true));
  sliderObl.addEventListener('input', () => syncFromInputs(true));
  sliderPrec.addEventListener('input', () => syncFromInputs(true));

  const presets = {
    present: { ecc: 0.017, obl: 23.5, prec: 0 },
    iceage: { ecc: 0.052, obl: 22.2, prec: 180 },
    interglacial: { ecc: 0.052, obl: 24.4, prec: 0 }
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-mc-preset');
      const cfg = presets[key];
      if (!cfg) return;
      presetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      sliderEcc.value = cfg.ecc;
      sliderObl.value = cfg.obl;
      sliderPrec.value = cfg.prec;
      syncFromInputs(false);
    });
  });

  function render() {
    state.orbitAngle += 0.012;
    const W = canvas.width;
    const H = canvas.height;

    ctx.fillStyle = '#071121';
    ctx.fillRect(0, 0, W, H);

    // Subtle stars
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 36; i++) {
      const sx = (i * 197 + 41) % W;
      const sy = (i * 113 + 29) % H;
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }

    // Left Half: Orbital Eccentricity View
    const cx = 240;
    const cy = H / 2 + 12;
    const visualEcc = Math.min(0.68, state.ecc * 9.5); // Exaggerate visually for clarity
    const a = 178;
    const b = a * Math.sqrt(1 - visualEcc * visualEcc);
    const focusOffset = a * visualEcc;

    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 14px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('มุมมองวงโคจรโลกรอบดวงอาทิตย์ (Eccentricity)', 240, 28);

    // Reference Circle (e=0)
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, a, a * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Elliptical Orbit
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, a, b * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Sun at left focus
    const sunX = cx - focusOffset;
    const sunY = cy;
    const sunG = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 26);
    sunG.addColorStop(0, '#fef08a');
    sunG.addColorStop(0.6, '#f59e0b');
    sunG.addColorStop(1, 'rgba(234, 88, 12, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(sunX, sunY, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.font = 'bold 11px Sarabun, Tahoma, sans-serif';
    ctx.fillText('ดวงอาทิตย์', sunX, sunY + 28);

    // Perihelion & Aphelion labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Sarabun, Tahoma, sans-serif';
    ctx.fillText('ใกล้ที่สุด', cx - a, cy + 20);
    ctx.fillText('ไกลที่สุด', cx + a, cy + 20);

    // Earth on orbit + velocity vector
    const ex = cx + a * Math.cos(state.orbitAngle);
    const ey = cy + (b * 0.72) * Math.sin(state.orbitAngle);
    const vx = -a * Math.sin(state.orbitAngle);
    const vy = (b * 0.72) * Math.cos(state.orbitAngle);
    const vNorm = Math.hypot(vx, vy) || 1;
    // Speed scales qualitatively faster near Sun
    const distToSun = Math.hypot(ex - sunX, ey - sunY);
    const speedScale = Math.min(46, Math.max(22, 5200 / Math.max(60, distToSun)));
    const tipX = ex + (vx / vNorm) * speedScale;
    const tipY = ey + (vy / vNorm) * speedScale;

    ctx.save();
    ctx.strokeStyle = '#4ade80';
    ctx.fillStyle = '#4ade80';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    const vAng = Math.atan2(tipY - ey, tipX - ex);
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(tipX - 8 * Math.cos(vAng - 0.5), tipY - 8 * Math.sin(vAng - 0.5));
    ctx.lineTo(tipX - 8 * Math.cos(vAng + 0.5), tipY - 8 * Math.sin(vAng + 0.5));
    ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 12px Sarabun, Tahoma, sans-serif';
    ctx.fillText('v⃗', tipX + 10 * Math.cos(vAng), tipY + 10 * Math.sin(vAng));
    ctx.restore();

    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(ex, ey, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Divider line
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(475, 22);
    ctx.lineTo(475, H - 22);
    ctx.stroke();

    // Right Half: Obliquity & Precession Magnified View
    const rx = 618;
    const ry = H / 2 + 24;
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 14px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ความเอียงแกนหมุน (ε) และการหมุนควง (φₚ)', rx, 28);

    // Orbital plane & Vertical perpendicular reference
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx - 110, ry);
    ctx.lineTo(rx + 110, ry);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(rx, ry - 125);
    ctx.lineTo(rx, ry + 110);
    ctx.stroke();
    ctx.restore();

    // Precession ellipse cone at top
    const oblRad = (state.obl * Math.PI) / 180;
    const precRad = (state.prec * Math.PI) / 180;
    const axisLen = 96;
    const coneRadius = axisLen * Math.sin(oblRad);
    const poleX = rx + coneRadius * Math.cos(precRad);
    const poleY = ry - axisLen * Math.cos(oblRad) + 8 * Math.sin(precRad);

    ctx.save();
    ctx.strokeStyle = '#a78bfa';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(rx, ry - axisLen * Math.cos(oblRad), coneRadius, 12, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Precession cone side guides
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.35)';
    ctx.beginPath();
    ctx.moveTo(rx - coneRadius, ry - axisLen * Math.cos(oblRad));
    ctx.lineTo(rx, ry);
    ctx.lineTo(rx + coneRadius, ry - axisLen * Math.cos(oblRad));
    ctx.stroke();
    ctx.restore();

    // Magnified Earth Sphere
    const earthG = ctx.createRadialGradient(rx - 15, ry - 15, 8, rx, ry, 54);
    earthG.addColorStop(0, '#60a5fa');
    earthG.addColorStop(0.6, '#2563eb');
    earthG.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = earthG;
    ctx.beginPath();
    ctx.arc(rx, ry, 54, 0, Math.PI * 2);
    ctx.fill();

    // Tilted Axis Line through Earth
    const southX = rx - (poleX - rx);
    const southY = ry + (ry - poleY);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(southX, southY);
    ctx.lineTo(poleX, poleY);
    ctx.stroke();

    // North Pole Arrow Tip
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.arc(poleX, poleY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Labels for Obliquity & Precession
    ctx.fillStyle = '#e9d5ff';
    ctx.font = 'bold 12px Sarabun, Tahoma, sans-serif';
    ctx.fillText(`กรวยหมุนควง (φₚ = ${state.prec}°)`, rx, ry - axisLen * Math.cos(oblRad) - 20);
    ctx.fillStyle = '#fca5a5';
    ctx.fillText(`แกนหมุนเอียง ε = ${state.obl.toFixed(1)}°`, rx, ry + 126);

    requestAnimationFrame(render);
  }

  syncFromInputs(false);
  render();
}

/* =========================================================
   4. Simulator 3: Sea Level Rise & Ice Melt Impact
   ========================================================= */
function initSeaLevelSimulator() {
  const canvas = document.getElementById('seaLevelCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const sliderDeltaT = document.getElementById('sliderDeltaT');
  const valDeltaT = document.getElementById('valDeltaT');

  const metricArcticIce = document.getElementById('metricArcticIce');
  const metricSeaRise = document.getElementById('metricSeaRise');
  const metricPolarAlbedo = document.getElementById('metricPolarAlbedo');
  const metricCoastRisk = document.getElementById('metricCoastRisk');

  const presetBtns = document.querySelectorAll('[data-sl-preset]');

  const state = {
    deltaT: 0.3,
    wavePhase: 0
  };

  function computeImpacts() {
    // Fit to textbook data: at +0.3C (2527 B.E.) ~ 7.0M km^2; at +0.9C (2555 B.E.) ~ 3.41M km^2
    const iceArea = Math.max(0.2, 7.6 * Math.exp(-0.85 * Math.max(0, state.deltaT - 0.2)));
    // Long-term committed sea level rise projection
    const seaRiseM = Math.max(0.02, 0.26 * Math.pow(state.deltaT, 1.35));
    const polarAlbedo = Math.round(14 + (iceArea / 7.6) * 52);
    return { iceArea, seaRiseM, polarAlbedo };
  }

  function updateLabels(imp) {
    valDeltaT.textContent = `+${state.deltaT.toFixed(1)} °C`;
    metricArcticIce.textContent = `${imp.iceArea.toFixed(2)} ล้าน km²`;
    metricArcticIce.className = 'metric-value ' + (imp.iceArea < 2.5 ? 'warn' : 'cool');

    metricSeaRise.textContent = `+${imp.seaRiseM.toFixed(2)} m`;
    metricSeaRise.className = 'metric-value ' + (imp.seaRiseM >= 0.6 ? 'warn' : 'cool');

    metricPolarAlbedo.textContent = `${imp.polarAlbedo} %`;

    if (state.deltaT >= 2.5) {
      metricCoastRisk.textContent = 'วิกฤต (เกาะต่ำจมน้ำ)';
      metricCoastRisk.className = 'metric-value warn';
    } else if (state.deltaT >= 1.5) {
      metricCoastRisk.textContent = 'สูง (น้ำท่วม/กัดเซาะ)';
      metricCoastRisk.className = 'metric-value warn';
    } else if (state.deltaT >= 0.8) {
      metricCoastRisk.textContent = 'ปานกลาง (กระทบหมู่เกาะ)';
      metricCoastRisk.className = 'metric-value';
    } else {
      metricCoastRisk.textContent = 'ระดับเฝ้าระวัง';
      metricCoastRisk.className = 'metric-value good';
    }
  }

  function syncFromInputs(clearPreset = true) {
    state.deltaT = Number(sliderDeltaT.value);
    if (clearPreset) {
      presetBtns.forEach((b) => b.classList.remove('active'));
    }
    updateLabels(computeImpacts());
  }

  sliderDeltaT.addEventListener('input', () => syncFromInputs(true));

  const presets = {
    baseline: 0.3,
    current: 1.1,
    paris: 2.0,
    high: 3.5
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-sl-preset');
      const val = presets[key];
      if (val === undefined) return;
      presetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      sliderDeltaT.value = val;
      syncFromInputs(false);
    });
  });

  function render() {
    state.wavePhase += 0.04;
    const imp = computeImpacts();
    const W = canvas.width;
    const H = canvas.height;

    // Background split
    ctx.fillStyle = '#0a1e38';
    ctx.fillRect(0, 0, W / 2, H);

    // Left Panel: Arctic Sea Ice Cap View
    const ax = W / 4;
    const ay = H / 2 + 12;
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 14px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('พื้นที่น้ำแข็งปกคลุมมหาสมุทรอาร์กติก', ax, 28);

    // Arctic Ocean basin
    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.arc(ax, ay, 138, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Surrounding Arctic land hints
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.arc(ax, ay, 138, -0.3, 0.7);
    ctx.lineTo(ax + 120, ay + 40);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ax, ay, 138, 2.2, 3.6);
    ctx.lineTo(ax - 110, ay - 20);
    ctx.closePath();
    ctx.fill();

    // Dynamic Ice Cap Polygon
    const iceRadius = Math.sqrt(imp.iceArea / 7.6) * 108;
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    const lobes = 16;
    for (let i = 0; i <= lobes; i++) {
      const ang = (i / lobes) * Math.PI * 2;
      const wobble = 1 + 0.12 * Math.sin(ang * 3 + 0.7) + 0.07 * Math.cos(ang * 5);
      const r = iceRadius * wobble;
      const px = ax + r * Math.cos(ang);
      const py = ay + r * Math.sin(ang);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 13px Sarabun, Tahoma, sans-serif';
    ctx.fillText(`น้ำแข็งคงเหลือ: ${imp.iceArea.toFixed(2)} ล้าน km²`, ax, H - 22);

    // Right Panel: Coastal Island Cross-section
    const rx0 = W / 2;
    const skyGrad = ctx.createLinearGradient(rx0, 0, rx0, H);
    skyGrad.addColorStop(0, '#bae6fd');
    skyGrad.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(rx0, 0, W / 2, H);

    ctx.fillStyle = '#0c4a6e';
    ctx.font = 'bold 14px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ผลกระทบต่อพื้นที่ชายฝั่งและหมู่เกาะต่ำ', rx0 + W / 4, 28);

    // Coastal Island Slope
    ctx.fillStyle = '#d6b37c';
    ctx.beginPath();
    ctx.moveTo(rx0, 340);
    ctx.lineTo(rx0 + 130, 310);
    ctx.lineTo(rx0 + 235, 250);
    ctx.lineTo(W, 225);
    ctx.lineTo(W, H);
    ctx.lineTo(rx0, H);
    ctx.closePath();
    ctx.fill();

    // Greenery on higher ground
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(rx0 + 225, 254);
    ctx.lineTo(W, 225);
    ctx.lineTo(W, 238);
    ctx.lineTo(rx0 + 225, 264);
    ctx.closePath();
    ctx.fill();

    // Coastal house 1 (low beach) & house 2 (mid slope)
    function drawHouse(hx, hy, flooded) {
      ctx.fillStyle = flooded ? '#94a3b8' : '#fef3c7';
      ctx.fillRect(hx, hy - 26, 32, 26);
      ctx.fillStyle = flooded ? '#475569' : '#dc2626';
      ctx.beginPath();
      ctx.moveTo(hx - 4, hy - 26);
      ctx.lineTo(hx + 16, hy - 42);
      ctx.lineTo(hx + 36, hy - 26);
      ctx.closePath();
      ctx.fill();
    }

    const baseWaterY = 308;
    const waterY = baseWaterY - imp.seaRiseM * 48; // Visual scaling for clear demonstration

    drawHouse(rx0 + 150, 294, waterY < 292);
    drawHouse(rx0 + 255, 244, waterY < 242);

    // Animated Ocean Water
    ctx.save();
    ctx.fillStyle = 'rgba(2, 132, 199, 0.78)';
    ctx.beginPath();
    ctx.moveTo(rx0, H);
    ctx.lineTo(rx0, waterY);
    for (let x = rx0; x <= W; x += 12) {
      const wy = waterY + Math.sin(x * 0.05 + state.wavePhase) * 3;
      ctx.lineTo(x, wy);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Baseline Water Reference Dashed Line
    ctx.strokeStyle = '#0f172a';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rx0 + 10, baseWaterY);
    ctx.lineTo(W - 10, baseWaterY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('ระดับน้ำทะเลอ้างอิงเดิม', rx0 + 16, baseWaterY + 18);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px Sarabun, Tahoma, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`ระดับน้ำทะเลเพิ่มขึ้น +${imp.seaRiseM.toFixed(2)} เมตร (อัตราปัจจุบัน 3.4 มม./ปี)`, rx0 + W / 4, H - 18);

    requestAnimationFrame(render);
  }

  syncFromInputs(false);
  render();
}

/* =========================================================
   5. Quiz Engine (2 Sets x 10 Questions = 20 Full Questions)
   ========================================================= */
const QUIZ_SETS = {
  set1: {
    title: 'แบบทดสอบชุดที่ 1: สมดุลพลังงานและปัจจัยการเปลี่ยนแปลงภูมิอากาศ',
    questions: [
      {
        topic: 'บทบาทของชั้นบรรยากาศ',
        prompt: 'เหตุใดอุณหภูมิเฉลี่ยของอากาศระหว่างกลางวันและกลางคืนบนโลก ($\\approx 15^\\circ\\text{C}$) จึงแตกต่างกันน้อยกว่าบนดวงจันทร์ (กลางวัน $+115^\\circ\\text{C}$, กลางคืน $-178^\\circ\\text{C}$) อย่างมาก?',
        options: [
          'โลกอยู่ห่างจากดวงอาทิตย์มากกว่าดวงจันทร์ถึงสองเท่า',
          'โลกมีชั้นบรรยากาศที่มีแก๊สเรือนกระจกและละอองลอยช่วยดูดกลืนและถ่ายโอนความร้อน',
          'ดวงจันทร์ไม่มีแกนหมุนรอบตัวเองจึงรับแสงอาทิตย์เพียงด้านเดียวตลอดกาล',
          'พื้นผิวดวงจันทร์ประกอบด้วยน้ำแข็งทั้งหมดจึงสะท้อนรังสีได้ 100%'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) โลกและดวงจันทร์อยู่ห่างจากดวงอาทิตย์ในระยะใกล้เคียงกัน แต่ดวงจันทร์มีบรรยากาศเบาบางมาก\n2) บรรยากาศโลกช่วยลดทอนรังสีคลื่นสั้นในเวลากลางวันไม่ให้ร้อนจัด และแก๊สเรือนกระจกดูดกลืนรังสีคลื่นยาวแล้วแผ่กลับในเวลากลางคืนไม่ให้เย็นจัด\n3) ดังนั้นคำตอบที่ถูกต้องคือ ชั้นบรรยากาศของโลกช่วยดูดกลืนและถ่ายโอนความร้อนควบคุมอุณหภูมิเฉลี่ย'
      },
      {
        topic: 'สมดุลพลังงาน: รังสีคลื่นสั้น',
        prompt: 'เมื่อพลังงานรังสีคลื่นสั้นจากดวงอาทิตย์ ($100\\%$) เข้าสู่บรรยากาศโลก สัดส่วนพลังงานที่ถูกสะท้อนกลับสู่อวกาศทันทีและที่ถูกดูดกลืนโดยพื้นผิวโลกมีค่าประมาณร้อยละเท่าใดตามลำดับ?',
        options: [
          'สะท้อน $23\\%$ และพื้นผิวโลกดูดกลืน $48\\%$',
          'สะท้อน $29\\%$ และพื้นผิวโลกดูดกลืน $48\\%$',
          'สะท้อน $29\\%$ และพื้นผิวโลกดูดกลืน $59\\%$',
          'สะท้อน $12\\%$ และพื้นผิวโลกดูดกลืน $71\\%$'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงรูป 9.1 และ 9.2):\n1) รังสีคลื่นสั้นจากดวงอาทิตย์เข้ามาสู่บรรยากาศโลก $= 100\\%$\n2) บรรยากาศ เมฆ และพื้นผิวโลกสะท้อนกลับสู่อวกาศทันที $= 29\\%$\n3) พลังงานที่เหลือ $71\\%$ ถูกดูดกลืนโดยบรรยากาศและเมฆ $= 23\\%$ และดูดกลืนโดยพื้นผิวโลก $= 48\\%$\n4) ดังนั้นคำตอบที่ถูกต้องคือ สะท้อน $29\\%$ และพื้นผิวโลกดูดกลืน $48\\%$'
      },
      {
        topic: 'สมดุลพลังงาน: รังสีคลื่นยาว',
        prompt: 'พลังงานความร้อนที่โลกปลดปล่อยกลับสู่อวกาศในรูปรังสีคลื่นยาว (รังสีอินฟราเรด) รวมทั้งหมดร้อยละ $71$ แบ่งออกเป็นส่วนใดบ้าง?',
        options: [
          'แผ่ออกสู่อวกาศโดยตรงจากพื้นผิว $12\\%$ และปลดปล่อยจากบรรยากาศ $59\\%$',
          'แผ่ออกสู่อวกาศโดยตรงจากพื้นผิว $23\\%$ และปลดปล่อยจากบรรยากาศ $48\\%$',
          'แผ่ออกสู่อวกาศโดยตรงจากพื้นผิว $29\\%$ และปลดปล่อยจากบรรยากาศ $42\\%$',
          'ปลดปล่อยจากแก๊สเรือนกระจกโดยตรง $59\\%$ และจากการสะท้อนของเมฆ $12\\%$'
        ],
        correct: 0,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงรูป 9.3):\n1) พื้นผิวโลกปลดปล่อยรังสีอินฟราเรดออกสู่อวกาศโดยตรง $\\approx 12\\%$\n2) พลังงานส่วนที่เหลือถ่ายโอนสู่บรรยากาศและเมฆผ่านการแผ่รังสี การพาความร้อน และการเปลี่ยนสถานะของน้ำ จากนั้นบรรยากาศปลดปล่อยกลับสู่อวกาศ $\\approx 59\\%$\n3) รวมพลังงานรังสีคลื่นยาวที่ปลดปล่อยกลับสู่อวกาศ $= 12\\% + 59\\% = 71\\%$'
      },
      {
        topic: 'กลไกการถ่ายโอนพลังงานความร้อน',
        prompt: 'ข้อใดกล่าวถึงกระบวนการถ่ายโอนพลังงานจากพื้นผิวโลกสู่บรรยากาศและการรักษาอุณหภูมิในเวลากลางคืนได้ถูกต้องที่สุด?',
        options: [
          'พื้นผิวโลกถ่ายโอนความร้อนผ่านการนำความร้อนเพียงอย่างเดียว',
          'พื้นผิวโลกแผ่รังสีคลื่นสั้นเข้าสู่ชั้นบรรยากาศเพื่อให้โอโซนดูดกลืน',
          'แก๊สเรือนกระจกและเมฆดูดกลืนรังสีอินฟราเรดแล้วแผ่รังสีส่วนหนึ่งกลับมายังพื้นผิวโลก ร่วมกับการพาความร้อนและการเปลี่ยนสถานะของน้ำ',
          'พลังงานความร้อนที่พื้นผิวโลกดูดกลืนไว้ $48\\%$ จะถูกสะท้อนออกด้วยเมฆทั้งหมดในเวลากลางคืน'
        ],
        correct: 2,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) พลังงานความร้อนจากพื้นผิวโลกอยู่ในรูปรังสีอินฟราเรด (คลื่นยาว)\n2) พลังงานนี้ถ่ายโอนสู่บรรยากาศโดยการแผ่รังสี การพาความร้อนที่ทำให้อากาศยกตัว และการเปลี่ยนสถานะของน้ำที่ทำให้เกิดเมฆ\n3) แก๊สเรือนกระจกดูดกลืนรังสีอินฟราเรดและแผ่กลับมายังพื้นผิวโลก ช่วยให้อากาศในเวลากลางคืนไม่ลดต่ำจนเกินไป'
      },
      {
        topic: 'สมการฟลักซ์การแผ่รังสีและเวกเตอร์',
        prompt: 'ในการคำนวณฟลักซ์พลังงานการแผ่รังสีจากดวงอาทิตย์ที่ตกกระทบพื้นที่ผิว $\\Phi_E = \\overset{\\rightharpoonup}{F} \\cdot \\overset{\\rightharpoonup}{A} = |\\overset{\\rightharpoonup}{F}||\\overset{\\rightharpoonup}{A}|\\cos\\theta$ หากรังสีตกกระทบตั้งฉากกับพื้นผิวโลก ($\\theta = 0^\\circ$) ฟลักซ์พลังงานจะเป็นอย่างไร?',
        options: [
          'มีค่าเป็นศูนย์ เพราะ $\\cos 0^\\circ = 0$',
          'มีค่าสูงสุดเท่ากับ $|\\overset{\\rightharpoonup}{F}||\\overset{\\rightharpoonup}{A}|$ เพราะเวกเตอร์ $\\overset{\\rightharpoonup}{F}$ ขนานกับเวกเตอร์ตั้งฉากพื้นที่ผิว $\\overset{\\rightharpoonup}{A}$',
          'มีค่าลดลงครึ่งหนึ่งเมื่อเทียบกับมุมตกกระทบ $60^\\circ$',
          'ทิศทางของเวกเตอร์ฟลักซ์ $\\overset{\\rightharpoonup}{F}$ ไม่ส่งผลต่อปริมาณพลังงานที่พื้นผิวได้รับ'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) เวกเตอร์พื้นที่ผิว $\\overset{\\rightharpoonup}{A}$ มีทิศตั้งฉากกับพื้นผิวโลก\n2) เมื่อรังสีตกกระทบตั้งฉากกับพื้นผิว แสดงว่าเวกเตอร์ $\\overset{\\rightharpoonup}{F}$ อยู่ในแนวเดียวกับ $\\overset{\\rightharpoonup}{A}$ ทำให้มุม $\\theta = 0^\\circ$\n3) เนื่องจาก $\\cos 0^\\circ = 1$ จึงได้ $\\Phi_E = |\\overset{\\rightharpoonup}{F}||\\overset{\\rightharpoonup}{A}|$ ซึ่งเป็นค่าสูงสุด'
      },
      {
        topic: 'แก๊สเรือนกระจก: บทบาทของไอน้ำ',
        prompt: 'แม้ไอน้ำ ($\\text{H}_2\\text{O}$) จะเป็นแก๊สเรือนกระจกที่มีปริมาณและความหนาแน่นมากที่สุดในบรรยากาศ แต่เหตุใดในการศึกษาการเปลี่ยนแปลงภูมิอากาศระยะยาวจึงไม่กล่าวถึงไอน้ำเป็นตัวขับเคลื่อนหลัก?',
        options: [
          'ไอน้ำไม่สามารถดูดกลืนรังสีอินฟราเรดได้',
          'ไอน้ำลอยตัวอยู่เฉพาะในชั้นเอกโซสเฟียร์เท่านั้น',
          'ไอน้ำเป็นส่วนหนึ่งของวัฏจักรน้ำ จึงเปลี่ยนแปลงความหนาแน่นได้ง่ายและคงอยู่ในบรรยากาศเพียงไม่กี่วัน',
          'ไอน้ำมีค่าศักยภาพในการทำให้เกิดภาวะโลกร้อน (GWP) เท่ากับศูนย์'
        ],
        correct: 2,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงกรอบความรู้เพิ่มเติม หน้า 234):\n1) ไอน้ำมีปริมาณมากที่สุดและดูดกลืนรังสีอินฟราเรดได้ดี\n2) แต่ไอน้ำหมุนเวียนอยู่ในวัฏจักรน้ำ (ระเหยและกลั่นตัวเป็นฝน) มีระยะเวลาคงอยู่ในบรรยากาศเพียงไม่กี่วัน\n3) ดังนั้นไอน้ำจึงเป็นกลไกตอบสนองตามอุณหภูมิ ไม่ใช่ปัจจัยสะสมระยะยาวเหมือน $\\text{CO}_2$'
      },
      {
        topic: 'ละอองลอยและภูเขาไฟระเบิด',
        prompt: 'การระเบิดของภูเขาไฟอย่างรุนแรง เช่น ภูเขาไฟพินาตูโบในปี พ.ศ. 2534 ส่งผลต่อสมดุลพลังงานของโลกอย่างไร?',
        options: [
          'ทำให้อุณหภูมิเฉลี่ยของโลกลดลง $0.2^\\circ\\text{C}$–$0.5^\\circ\\text{C}$ นานประมาณ 3 ปี เพราะละอองลอยซัลเฟตในชั้นสแตรโตสเฟียร์สะท้อนและกระเจิงแสงอาทิตย์',
          'ทำให้อุณหภูมิเฉลี่ยของโลกเพิ่มขึ้นทันที $2^\\circ\\text{C}$ เพราะลาวามีความร้อนสูง',
          'ทำให้อัตราส่วนรังสีสะท้อนของบรรยากาศลดลงเหลือ $0\\%$',
          'ทำให้เกิดการเปลี่ยนแปลงเฉพาะในวันแรกที่ระเบิดเท่านั้น ไม่มีผลข้ามปี'
        ],
        correct: 0,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) ภูเขาไฟพินาตูโบปลดปล่อยแก๊สซัลเฟอร์ไดออกไซด์ ($\\text{SO}_2$) จำนวนมากขึ้นไปรวมตัวกับไอน้ำในชั้นสแตรโตสเฟียร์\n2) เกิดเป็นละอองลอยประเภทซัลเฟตปกคลุมท้องฟ้าเป็นบริเวณกว้างและคงอยู่นานเป็นปี\n3) ละอองลอยสะท้อนและกระเจิงรังสีคลื่นสั้นจากดวงอาทิตย์ ทำให้แสงผ่านถึงผิวโลกน้อยลง อุณหภูมิจึงลดลง $0.2^\\circ\\text{C}$–$0.5^\\circ\\text{C}$ ในช่วง 3 ปีหลังการระเบิด'
      },
      {
        topic: 'อัตราส่วนรังสีสะท้อน (Albedo)',
        prompt: 'หากพืดน้ำแข็งบริเวณขั้วโลกหลอมเหลวลดลงจนเผยให้เห็นพื้นน้ำทะเลสีเข้มมากขึ้น จะส่งผลต่อค่าอัตราส่วนรังสีสะท้อน ($\\alpha$) และอุณหภูมิอากาศอย่างไร?',
        options: [
          'ค่า $\\alpha$ เพิ่มขึ้น ทำให้อุณหภูมิลดลง',
          'ค่า $\\alpha$ ลดลง ทำให้พื้นผิวดูดกลืนพลังงานความร้อนมากขึ้น และอุณหภูมิยิ่งสูงขึ้น',
          'ค่า $\\alpha$ คงที่ ไม่เปลี่ยนแปลงสมดุลพลังงาน',
          'ค่า $\\alpha$ ลดลง ทำให้รังสีดวงอาทิตย์สะท้อนกลับสู่อวกาศได้มากขึ้น'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) พืดน้ำแข็งสีขาวมีค่า Albedo ($\\alpha$) สูง สะท้อนแสงอาทิตย์ได้ดี แต่น้ำทะเลสีเข้มมีค่า $\\alpha$ ต่ำกว่ามาก\n2) เมื่อน้ำแข็งละลาย ค่า $\\alpha$ ของพื้นผิวโดยรวมจะลดลง\n3) พื้นผิวจึงสะท้อนรังสีกลับอวกาศน้อยลงและดูดกลืนพลังงานความร้อนเพิ่มขึ้น ส่งผลให้อุณหภูมิโลกสูงขึ้นต่อเนื่อง'
      },
      {
        topic: 'วัฏจักรมิลานโควิช: มุมเอียงแกนหมุนโลก',
        prompt: 'ตามวัฏจักรมิลานโควิช เมื่อมุมเอียงของแกนหมุนโลก (Obliquity) ลดลงจากค่าเฉลี่ยปัจจุบัน จะส่งผลต่อฤดูกาลในบริเวณละติจูดกลางจนถึงขั้วโลกอย่างไร?',
        options: [
          'ฤดูร้อนร้อนจัดขึ้นและฤดูหนาวหนาวจัดขึ้นอย่างมาก',
          'พลังงานจากดวงอาทิตย์ระหว่างฤดูหนาวและฤดูร้อนแตกต่างกันน้อยลง ทำให้ฤดูหนาวอบอุ่นขึ้นและฤดูร้อนเย็นลง',
          'ทำให้ระยะเวลาหนึ่งปีสั้นลงเหลือ 300 วัน',
          'ทำให้แกนหมุนโลกหยุดการหมุนควง $\\overset{\\rightharpoonup}{\\Omega}_p = \\overset{\\rightharpoonup}{0}$'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงหนังสือเรียน หน้า 237):\n1) มุมเอียงของแกนหมุนโลกเปลี่ยนแปลงในช่วง $22.1^\\circ$–$24.5^\\circ$ ในคาบประมาณ $41{,}000$ ปี\n2) เมื่อมุมเอียงลดลง บริเวณละติจูดกลางถึงขั้วโลกจะได้รับพลังงานระหว่างฤดูหนาวและฤดูร้อนต่างกันไม่มาก\n3) ผลที่ตามมาคือ อากาศในฤดูหนาวอบอุ่นขึ้น ขณะที่อุณหภูมิในฤดูร้อนลดลง'
      },
      {
        topic: 'วัฏจักรมิลานโควิช: องค์ประกอบและเวกเตอร์',
        prompt: 'องค์ประกอบทั้ง 3 ประการของวัฏจักรมิลานโควิชคือข้อใด และความเร็วในวงโคจร $\\overset{\\rightharpoonup}{v}$ ของโลกเป็นอย่างไรเมื่อโลกเข้าใกล้ดวงอาทิตย์ที่สุด?',
        options: [
          'ความรีวงโคจร มุมเอียงแกนหมุนโลก และการหมุนควงของแกนหมุนโลก โดยขนาด $|\\overset{\\rightharpoonup}{v}|$ มีค่ามากที่สุดเมื่อ $|\\overset{\\rightharpoonup}{r}|$ น้อยที่สุด',
          'การแปรปรวนลมสินค้า กระแสน้ำอุ่น และการปะทุของภูเขาไฟ โดย $|\\overset{\\rightharpoonup}{v}|$ มีค่าคงที่ตลอดปี',
          'การเคลื่อนที่ของทวีป ระดับน้ำทะเล และปริมาณโอโซน โดย $|\\overset{\\rightharpoonup}{v}|$ มีค่าน้อยที่สุดเมื่อเข้าใกล้ดวงอาทิตย์',
          'ความรีวงโคจร แรงหนีศูนย์กลาง และสนามแม่เหล็กโลก โดย $|\\overset{\\rightharpoonup}{v}|$ เป็นศูนย์ที่จุดใกล้ดวงอาทิตย์ที่สุด'
        ],
        correct: 0,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) วัฏจักรมิลานโควิชประกอบด้วย 3 กลไก: ความรีวงโคจร (Eccentricity), มุมเอียงแกนหมุนโลก (Obliquity) และการหมุนควงของแกน (Precession)\n2) จากสมการ $|\\overset{\\rightharpoonup}{v}| = \\sqrt{GM_\\odot (\\frac{2}{|\\overset{\\rightharpoonup}{r}|} - \\frac{1}{a})}$ เมื่อระยะห่าง $|\\overset{\\rightharpoonup}{r}|$ น้อยที่สุด (ใกล้ดวงอาทิตย์ที่สุด) อัตราเร็ว $|\\overset{\\rightharpoonup}{v}|$ จะมีค่ามากที่สุด'
      }
    ]
  },
  set2: {
    title: 'แบบทดสอบชุดที่ 2: การวิเคราะห์ข้อมูล ผลกระทบ และแนวทางรับมือ',
    questions: [
      {
        topic: 'การวิเคราะห์ข้อมูลตาราง 9.1 (GWP)',
        prompt: 'จากตาราง 9.1 แก๊สเรือนกระจกชนิดใดมีค่าศักยภาพในการทำให้เกิดภาวะโลกร้อน (GWP ในระยะ 100 ปี) สูงที่สุดเมื่อเทียบต่อมวล 1 ตันเท่ากัน แต่เหตุใดนักวิทยาศาสตร์จึงนิยมใช้ $\\text{CO}_2$ เป็นเกณฑ์หลักในการพิจารณาภาวะโลกร้อน?',
        options: [
          '$\\text{CH}_4$ มีค่า GWP สูงที่สุด ($28$) แต่คงอยู่ในบรรยากาศสั้นกว่า $\\text{CO}_2$',
          '$\\text{N}_2\\text{O}$ มีค่า GWP สูงที่สุด ($265$) แต่นิยมพิจารณา $\\text{CO}_2$ เป็นหลักเพราะ $\\text{CO}_2$ มีปริมาณความเข้มข้นในบรรยากาศสูงกว่ามาก ($\\approx 390\\text{ ppm}$) และคงอยู่นาน',
          '$\\text{N}_2\\text{O}$ มีค่า GWP เท่ากับ $121$ และมีปริมาณมากที่สุดในบรรยากาศ',
          '$\\text{CO}_2$ มีความสามารถในการดูดกลืนความร้อนต่อ $1\\text{ ppb}$ สูงกว่า $\\text{CH}_4$ และ $\\text{N}_2\\text{O}$'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงตาราง 9.1 หน้า 233–234):\n1) ค่า GWP (100 ปี): $\\text{CO}_2 = 1$, $\\text{CH}_4 = 28$, $\\text{N}_2\\text{O} = 265$ ดังนั้น $\\text{N}_2\\text{O}$ สูงที่สุด\n2) ความเข้มข้นในปี 2554: $\\text{CO}_2 \\approx 390\\text{ ppm}$, $\\text{CH}_4 \\approx 1.8\\text{ ppm}$, $\\text{N}_2\\text{O} \\approx 0.30\\text{ ppm}$\n3) เนื่องจาก $\\text{CO}_2$ มีปริมาณในบรรยากาศมากกว่าแก๊สอื่นมากและคงอยู่ได้นาน (5–200 ปี) จึงใช้เป็นเกณฑ์หลักในการเปรียบเทียบ'
      },
      {
        topic: 'การคำนวณสมมูลคาร์บอนไดออกไซด์ (GWP)',
        prompt: 'หากกิจกรรมภาคอุตสาหกรรมและการเกษตรปล่อยแก๊สมีเทน ($\\text{CH}_4$, $\\text{GWP} = 28$) จำนวน $2$ ตัน และแก๊สไนตรัสออกไซด์ ($\\text{N}_2\\text{O}$, $\\text{GWP} = 265$) จำนวน $1$ ตัน ในระยะเวลา 100 ปี แก๊สทั้งสองชนิดนี้จะดูดกลืนความร้อนเทียบเท่ากับแก๊ส $\\text{CO}_2$ กี่ตัน?',
        options: [
          '$293$ ตัน $\\text{CO}_2\\text{eq}$',
          '$321$ ตัน $\\text{CO}_2\\text{eq}$',
          '$558$ ตัน $\\text{CO}_2\\text{eq}$',
          '$3$ ตัน $\\text{CO}_2\\text{eq}$'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการคำนวณ:\n1) สมมูลคาร์บอนไดออกไซด์จาก $\\text{CH}_4 = 2 \\times 28 = 56$ ตัน $\\text{CO}_2\\text{eq}$\n2) สมมูลคาร์บอนไดออกไซด์จาก $\\text{N}_2\\text{O} = 1 \\times 265 = 265$ ตัน $\\text{CO}_2\\text{eq}$\n3) รวมปริมาณความร้อนที่ดูดกลืนได้เทียบเท่า $\\text{CO}_2 = 56 + 265 = 321$ ตัน $\\text{CO}_2\\text{eq}$'
      },
      {
        topic: 'การวิเคราะห์กราฟกิจกรรม 9.1',
        prompt: 'จากกราฟในกิจกรรม 9.1 ช่วงปี พ.ศ. 2507–2551 และข้อมูลยุคปฏิวัติอุตสาหกรรมในรูป 9.4 ข้อสรุปใดสอดคล้องกับข้อมูลเชิงประจักษ์มากที่สุด?',
        options: [
          'อุณหภูมิเฉลี่ยของอากาศโลกคงที่สมบูรณ์มาตั้งแต่ปี พ.ศ. 1543 โดยไม่เปลี่ยนแปลงเลย',
          'ปริมาณแก๊ส $\\text{CO}_2$ และอุณหภูมิเฉลี่ยของอากาศมีแนวโน้มเพิ่มสูงขึ้นอย่างต่อเนื่องสอดคล้องกัน โดยเฉพาะหลังยุคปฏิวัติอุตสาหกรรม',
          'หลังยุคปฏิวัติอุตสาหกรรม อุณหภูมิเฉลี่ยโลกมีแนวโน้มลดลงเนื่องจากละอองลอยมีมากเกินไป',
          'ปริมาณ $\\text{CO}_2$ เพิ่มขึ้นแต่ไม่มีความสัมพันธ์กับผลต่างจากค่าอ้างอิงของอุณหภูมิ'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) จากรูป 9.4 อุณหภูมิเฉลี่ยช่วงปี พ.ศ. 1543–2300 ค่อนข้างคงที่ แต่หลังยุคปฏิวัติอุตสาหกรรม (พ.ศ. 2303–2393) อุณหภูมิเริ่มเพิ่มสูงขึ้นในอัตราที่สูงต่อเนื่อง\n2) จากรูป 1 ในกิจกรรม 9.1 (พ.ศ. 2507–2551) ปริมาณ $\\text{CO}_2$ เพิ่มจาก ~320 ppm สู่ ~385 ppm พร้อมกับผลต่างอุณหภูมิเฉลี่ยที่สูงขึ้นในทิศทางเดียวกัน'
      },
      {
        topic: 'ผลกระทบต่อน้ำแข็งขั้วโลก (รูป 9.8)',
        prompt: 'ข้อมูลจากศูนย์ข้อมูลน้ำแข็งและหิมะแห่งชาติสหรัฐฯ (NSIDC) และ NASA แสดงพื้นที่น้ำแข็งปกคลุมมหาสมุทรอาร์กติกในเดือนกันยายนลดลงจากมากกว่า $7$ ล้าน $\\text{km}^2$ (ปี พ.ศ. 2527) เหลือ $3.41$ ล้าน $\\text{km}^2$ (ปี พ.ศ. 2555) เหตุการณ์นี้สะท้อนข้อเท็จจริงใด?',
        options: [
          'แม้อุณหภูมิเฉลี่ยของโลกจะเพิ่มขึ้นยังไม่ถึง $1^\\circ\\text{C}$ ก็ส่งผลให้พืดน้ำแข็งขั้วโลกลดลงกว่าครึ่งหนึ่งแล้ว',
          'น้ำแข็งในมหาสมุทรอาร์กติกเพิ่มขึ้นเป็นสองเท่าในระยะเวลา 28 ปี',
          'การละลายของน้ำแข็งเกิดเฉพาะในเดือนมกราคมเท่านั้น',
          'พื้นที่น้ำแข็งอาร์กติกไม่มีผลต่อสมดุลรังสีของโลก'
        ],
        correct: 0,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงหน้า 240):\n1) หนังสือเรียนระบุชัดเจนว่าแม้อุณหภูมิเฉลี่ยของอากาศจะเพิ่มขึ้นไม่ถึง $1^\\circ\\text{C}$ แต่เกิดผลกระทบชัดเจน\n2) พื้นที่น้ำแข็งอาร์กติกเดือนกันยายนลดลงจาก $> 7$ ล้าน $\\text{km}^2$ (14 ก.ย. 2527) เหลือ $3.41$ ล้าน $\\text{km}^2$ (13 ก.ย. 2555) หรือลดลงกว่าครึ่งหนึ่ง'
      },
      {
        topic: 'การเพิ่มระดับน้ำทะเลและหมู่เกาะมัลดีฟส์',
        prompt: 'จากรูป 9.9 ข้อมูลของ NASA ระหว่างปี พ.ศ. 2557–2560 ระดับน้ำทะเลมีอัตราการเปลี่ยนแปลงเพิ่มขึ้น $3.4$ มิลลิเมตรต่อปี หากอัตรานี้คงที่ต่อเนื่องเป็นเวลา 50 ปี ระดับน้ำทะเลจะสูงขึ้นเท่าใด และส่งผลกระทบต่อประเทศหมู่เกาะเช่นมัลดีฟส์อย่างไร?',
        options: [
          'สูงขึ้น $17$ มิลลิเมตร และทำให้พื้นดินขยายตัวมากขึ้น',
          'สูงขึ้น $170$ มิลลิเมตร ($17$ เซนติเมตร) ทำให้ชายฝั่งถูกน้ำทะเลท่วมและกัดเซาะ ประชาชนต้องย้ายถิ่นเข้าสู่ตอนกลางเกาะ',
          'สูงขึ้น $3.4$ เมตร ทำให้น้ำทะเลกลายเป็นน้ำจืด',
          'ระดับน้ำทะเลลดลง $17$ เซนติเมตร เนื่องจากน้ำระเหยเป็นไอน้ำทั้งหมด'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการคำนวณและวิเคราะห์:\n1) อัตราการเพิ่มขึ้นของระดับน้ำทะเล $\\frac{\\mathrm{d}h}{\\mathrm{d}t} = 3.4\\text{ mm/yr}$\n2) ในเวลา $\\Delta t = 50$ ปี ระดับน้ำทะเลจะสูงขึ้น $\\Delta h = 3.4 \\times 50 = 170\\text{ mm} = 17\\text{ cm}$\n3) ส่งผลกระทบต่อประเทศหมู่เกาะที่เป็นที่ราบระดับน้ำทะเล เช่น มัลดีฟส์ ทำให้น้ำท่วมชายฝั่งและต้องย้ายถิ่นเข้าสู่ตอนกลางเกาะมากขึ้น'
      },
      {
        topic: 'การเคลื่อนที่ของแผ่นทวีปกับภูมิอากาศ (แบบฝึกหัดข้อ 4)',
        prompt: 'เมื่อประมาณ $225$ ล้านปีก่อน โลกมีมหาทวีปขนาดใหญ่เพียงแผ่นเดียวเรียกว่า <strong>พันเจีย (Pangaea)</strong> ต่อมาทวีปเคลื่อนตัวแยกออกจากกันจนเป็นปัจจุบัน ภูมิอากาศของแต่ละทวีปเปลี่ยนแปลงไปหรือไม่ เพราะเหตุใด?',
        options: [
          'ไม่เปลี่ยนแปลง เพราะขนาดของโลกและระยะห่างจากดวงอาทิตย์คงที่',
          'เปลี่ยนแปลงไป เพราะตำแหน่งละติจูดของทวีปเปลี่ยน ทำให้ปริมาณรังสีดวงอาทิตย์ที่ได้รับ กระแสน้ำในมหาสมุทร และกระแสลมเปลี่ยนไป',
          'ไม่เปลี่ยนแปลง เพราะแก๊สไนโตรเจนมีปริมาณเท่าเดิมเสมอ',
          'เปลี่ยนแปลงเฉพาะทวีปแอนตาร์กติกาเท่านั้น ทวีปอื่นคงเดิม'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) เมื่อแผ่นทวีปแยกออกจากมหาทวีปพันเจีย ตำแหน่งละติจูดของแผ่นดินเปลี่ยนไป (เช่น บางทวีปเคลื่อนเข้าใกล้ขั้วโลกหรือเส้นศูนย์สูตร)\n2) ส่งผลต่อมุมตกกระทบของรังสีดวงอาทิตย์ ($\\theta$) ปริมาณพลังงานที่ได้รับ รวมถึงทิศทางกระแสน้ำในมหาสมุทรและกระแสลม\n3) ดังนั้นภูมิอากาศของแต่ละทวีปจึงเปลี่ยนแปลงไปอย่างมาก'
      },
      {
        topic: 'ความร่วมมือระหว่างประเทศ: ข้อตกลงปารีส',
        prompt: 'ข้อตกลงปารีส (Paris Agreement) ซึ่งได้รับการรับรองเมื่อวันที่ 12 ธันวาคม พ.ศ. 2558 ภายใต้กรอบอนุสัญญา UNFCCC มีเป้าหมายหลักประการใด?',
        options: [
          'ยุติการใช้พลังงานแสงอาทิตย์และพลังงานลมทั่วโลกภายในปี พ.ศ. 2573',
          'จำกัดการเพิ่มขึ้นของอุณหภูมิเฉลี่ยของโลกไม่ให้เกิน $2^\\circ\\text{C}$ จากยุคปฏิวัติอุตสาหกรรม',
          'ลดระดับน้ำทะเลลงให้เท่ากับเมื่อ 225 ล้านปีก่อน',
          'อนุญาตให้แต่ละประเทศปล่อยแก๊สเรือนกระจกเพิ่มได้ร้อยละ 50 ต่อปี'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงหน้า 241):\n1) ข้อตกลงปารีส (12 ธ.ค. 2558) เป็นตราสารกฎหมายภายใต้ UNFCCC ต่อจากพิธีสารเกียวโตและข้อแก้ไขโดฮา\n2) เป้าหมายสำคัญคือ กำหนดกติการะหว่างประเทศให้จำกัดการเพิ่มอุณหภูมิเฉลี่ยของโลกไม่ให้เกิน $2^\\circ\\text{C}$ เมื่อเทียบกับยุคปฏิวัติอุตสาหกรรม'
      },
      {
        topic: 'แผนแม่บทรองรับการเปลี่ยนแปลงสภาพภูมิอากาศของไทย',
        prompt: 'ตามแผนแม่บทรองรับการเปลี่ยนแปลงสภาพภูมิอากาศ พ.ศ. 2558–2593 ของประเทศไทย เป้าหมายการลดการปล่อยแก๊สเรือนกระจก (Mitigation) ภายในปี พ.ศ. 2573 คือร้อยละเท่าใด และครอบคลุมกี่ด้าน?',
        options: [
          'ลดลงร้อยละ $5$–$10$ ครอบคลุม 3 ด้าน',
          'ลดลงร้อยละ $20$–$25$ ครอบคลุม 8 ด้าน (เช่น การผลิตไฟฟ้า คมนาคมขนส่ง อาคาร อุตสาหกรรม ของเสีย เกษตร ป่าไม้ การจัดการเมือง)',
          'ลดลงร้อยละ $80$–$90$ ครอบคลุมเฉพาะภาคการท่องเที่ยว',
          'ลดลงร้อยละ $100$ ภายในปี พ.ศ. 2565 เฉพาะภาคป่าไม้'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงหน้า 241):\n1) ประเทศไทยกำหนดเป้าหมายลดการปล่อยแก๊สเรือนกระจกร้อยละ $20$–$25$ ภายใน พ.ศ. 2573\n2) มีแนวทางและมาตรการรองรับ 8 ด้าน ได้แก่ การผลิตไฟฟ้า, การคมนาคมขนส่ง, การใช้พลังงานภายในอาคาร, ภาคอุตสาหกรรม, ภาคของเสีย, ภาคการเกษตร, ภาคป่าไม้ และการจัดการเมือง'
      },
      {
        topic: 'การลดแก๊สเรือนกระจก (Mitigation) vs การปรับตัว (Adaptation)',
        prompt: 'การกระทำในข้อใดจัดเป็น<strong>การลดการปล่อยแก๊สเรือนกระจก (Mitigation)</strong> และข้อใดเป็น<strong>การปรับตัวต่อผลกระทบ (Adaptation)</strong> ตามลำดับ?',
        options: [
          'สร้างเขื่อนกั้นน้ำทะเลหนุน (Mitigation) / ใช้พลังงานแสงอาทิตย์แทนถ่านหิน (Adaptation)',
          'ปลูกป่าเพิ่มแหล่งกักเก็บคาร์บอนและใช้รถไฟฟ้า (Mitigation) / พัฒนาพันธุ์ข้าวทนแล้งและระบบเตือนภัยน้ำท่วม (Adaptation)',
          'การเฝ้าระวังโรคติดเชื้อนำโดยยุงลาย (Mitigation) / การส่งเสริมท่องเที่ยวเชิงนิเวศ (Adaptation)',
          'ทั้งการปลูกป่าและการสร้างเขื่อนล้วนเป็นการปรับตัวทั้งหมด'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์:\n1) Mitigation คือการลดต้นเหตุที่ทำให้เกิดภาวะโลกร้อน เช่น ลดการใช้เชื้อเพลิงฟอสซิล ใช้พลังงานสะอาด เพิ่มพื้นที่ป่าไม้กักเก็บคาร์บอน\n2) Adaptation คือการเตรียมพร้อมและปรับระบบเพื่อลดความเสียหายจากผลกระทบที่เกิดขึ้นแล้ว เช่น จัดการน้ำ พัฒนาพันธุ์พืชทนแล้ง เฝ้าระวังโรค และสร้างระบบเตือนภัย'
      },
      {
        topic: 'การจำแนกแผนการปรับตัว 6 ด้านของไทย (รูป 9.10)',
        prompt: 'การเฝ้าระวังป้องกันโรคติดเชื้อที่แพร่ระบาดมากขึ้นเมื่ออุณหภูมิและความชื้นสูงขึ้น สอดคล้องกับแผนการปรับตัวด้านใดในรูป 9.10 และการจัดการน้ำอย่างบูรณาการเพื่อรับมือภัยแล้ง-อุทกภัยอยู่ในด้านใด?',
        options: [
          'ด้านการท่องเที่ยว และด้านภาคของเสีย',
          'ด้านสาธารณสุข และด้านการจัดการน้ำ อุทกภัย และภัยแล้ง',
          'ด้านการตั้งถิ่นฐานและความมั่นคงของมนุษย์ และด้านอุตสาหกรรม',
          'ด้านการเกษตร และด้านคมนาคมขนส่ง'
        ],
        correct: 1,
        explanation: 'ขั้นตอนการวิเคราะห์ (อ้างอิงรูป 9.10 หน้า 242):\n1) แผนการปรับตัว 6 ด้านประกอบด้วย: การจัดการน้ำ อุทกภัย และภัยแล้ง, การท่องเที่ยว, การเกษตรและความมั่นคงทางอาหาร, การตั้งถิ่นฐานและความมั่นคงของมนุษย์, สาธารณสุข, การจัดการทรัพยากรธรรมชาติ\n2) การเฝ้าระวังโรคจากสภาพภูมิอากาศอยู่ในด้าน<strong>สาธารณสุข</strong> และการจัดการน้ำแบบบูรณาการอยู่ในด้าน<strong>การจัดการน้ำ อุทกภัย และภัยแล้ง</strong>'
      }
    ]
  }
};

function initQuizEngine() {
  const container = document.getElementById('quizContainer');
  const btnSet1 = document.getElementById('btnSelectSet1');
  const btnSet2 = document.getElementById('btnSelectSet2');
  if (!container || !btnSet1 || !btnSet2) return;

  let activeSetKey = 'set1';
  let currentIndex = 0;
  let userAnswers = new Array(10).fill(null);
  let checkedFlags = new Array(10).fill(false);
  let showSummary = false;

  function switchSet(key) {
    activeSetKey = key;
    currentIndex = 0;
    userAnswers = new Array(10).fill(null);
    checkedFlags = new Array(10).fill(false);
    showSummary = false;

    btnSet1.classList.toggle('active', key === 'set1');
    btnSet1.setAttribute('aria-selected', String(key === 'set1'));
    btnSet2.classList.toggle('active', key === 'set2');
    btnSet2.setAttribute('aria-selected', String(key === 'set2'));

    renderQuiz();
  }

  btnSet1.addEventListener('click', () => switchSet('set1'));
  btnSet2.addEventListener('click', () => switchSet('set2'));

  function formatExplanationHTML(text) {
    return text
      .split('\n')
      .map((line) => `<p style="margin:0.35rem 0;">${line}</p>`)
      .join('');
  }

  function renderSummary() {
    const currentSet = QUIZ_SETS[activeSetKey];
    const total = currentSet.questions.length;
    let score = 0;
    const rowsHtml = currentSet.questions
      .map((q, idx) => {
        const isCorrect = userAnswers[idx] === q.correct;
        if (isCorrect) score++;
        return `
          <div class="breakdown-row">
            <div>
              <strong>ข้อ ${idx + 1}: ${q.topic}</strong>
              <div style="font-size:0.88rem;color:#475569;">${q.prompt}</div>
            </div>
            <span class="breakdown-badge ${isCorrect ? 'pass' : 'fail'}">
              ${isCorrect ? '✓ ถูกต้อง' : '✕ ผิด'}
            </span>
          </div>
        `;
      })
      .join('');

    const pct = Math.round((score / total) * 100);
    let levelText = 'ยอดเยี่ยมมาก! มีความเข้าใจในหลักการทางวิทยาศาสตร์อย่างลึกซึ้ง';
    if (pct < 50) levelText = 'ควรทบทวนเนื้อหาบทที่ 9 และทดลองใช้แบบจำลองเพิ่มเติมอีกครั้ง';
    else if (pct < 80) levelText = 'ทำได้ดี! ลองทบทวนข้อที่ยังคลาดเคลื่อนเพื่อความแม่นยำยิ่งขึ้น';

    const otherSetKey = activeSetKey === 'set1' ? 'set2' : 'set1';
    const otherSetLabel = activeSetKey === 'set1' ? 'ทำแบบทดสอบชุดที่ 2 ต่อ' : 'ทำแบบทดสอบชุดที่ 1';

    container.innerHTML = `
      <div class="quiz-summary-screen">
        <div class="score-circle">
          <strong>${score}/${total}</strong>
          <span>${pct}%</span>
        </div>
        <h3>สรุปผลคะแนน: ${currentSet.title}</h3>
        <p style="color:#334155;max-width:620px;margin:0.4rem auto 1rem;">${levelText}</p>
        <div class="hero-actions" style="justify-content:center;margin-bottom:1.25rem;">
          <button type="button" class="btn btn-primary" id="btnRetrySet">ทำชุดนี้อีกครั้ง</button>
          <button type="button" class="btn btn-emerald" id="btnSwitchOtherSet">${otherSetLabel}</button>
        </div>
        <div class="breakdown-list">
          ${rowsHtml}
        </div>
      </div>
    `;

    document.getElementById('btnRetrySet').addEventListener('click', () => switchSet(activeSetKey));
    document.getElementById('btnSwitchOtherSet').addEventListener('click', () => switchSet(otherSetKey));
    renderMath(container);
  }

  function renderQuiz() {
    if (showSummary) {
      renderSummary();
      return;
    }

    const currentSet = QUIZ_SETS[activeSetKey];
    const total = currentSet.questions.length;
    const q = currentSet.questions[currentIndex];
    const selectedOpt = userAnswers[currentIndex];
    const isChecked = checkedFlags[currentIndex];
    const isCorrect = selectedOpt === q.correct;

    const progressPct = ((currentIndex + (isChecked ? 1 : 0)) / total) * 100;
    const thaiLetters = ['ก', 'ข', 'ค', 'ง'];

    const optionsHtml = q.options
      .map((optText, idx) => {
        let cls = 'option-label';
        if (isChecked) {
          cls += ' disabled';
          if (idx === q.correct) cls += ' correct';
          else if (idx === selectedOpt && selectedOpt !== q.correct) cls += ' incorrect';
        } else if (idx === selectedOpt) {
          cls += ' selected';
        }

        return `
          <label class="${cls}">
            <input type="radio" name="quizOption" value="${idx}" ${selectedOpt === idx ? 'checked' : ''} ${isChecked ? 'disabled' : ''} />
            <span><strong>${thaiLetters[idx]}.</strong> ${optText}</span>
          </label>
        `;
      })
      .join('');

    const feedbackHtml = isChecked
      ? `
        <div class="feedback-panel show ${isCorrect ? 'is-correct' : 'is-incorrect'}">
          <div class="feedback-heading">
            ${isCorrect ? '✓ คำตอบถูกต้อง!' : `✕ ยังไม่ถูกต้อง (คำตอบที่ถูกคือข้อ ${thaiLetters[q.correct]})`}
          </div>
          <div>${formatExplanationHTML(q.explanation)}</div>
        </div>
      `
      : '';

    container.innerHTML = `
      <div class="quiz-progress-bar">
        <span style="font-weight:700;color:#0f172a;">ข้อที่ ${currentIndex + 1} จาก ${total}</span>
        <div class="progress-track">
          <div class="progress-fill" style="width:${progressPct}%"></div>
        </div>
        <span style="font-size:0.88rem;color:#475569;">หัวข้อ: ${q.topic}</span>
      </div>

      <div class="quiz-question-card">
        <div class="question-meta">
          <span>${currentSet.title}</span>
          <span>1 ข้อต่อหน้าจอ</span>
        </div>
        <div class="question-prompt">${currentIndex + 1}. ${q.prompt}</div>

        <div class="options-list" id="quizOptionsList">
          ${optionsHtml}
        </div>

        ${feedbackHtml}

        <div class="quiz-actions">
          <button type="button" class="btn btn-secondary btn-sm" id="btnPrevQ" ${currentIndex === 0 ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>
            ← ข้อก่อนหน้า
          </button>
          <div style="display:flex;gap:0.65rem;flex-wrap:wrap;">
            ${!isChecked
              ? `<button type="button" class="btn btn-primary" id="btnSubmitQ" ${selectedOpt === null ? 'disabled style="opacity:0.5;cursor:not-allowed;"' : ''}>ส่งคำตอบ</button>`
              : currentIndex < total - 1
                ? `<button type="button" class="btn btn-emerald" id="btnNextQ">ข้อถัดไป →</button>`
                : `<button type="button" class="btn btn-emerald" id="btnFinishQ">ดูสรุปผลคะแนน ✓</button>`
            }
          </div>
        </div>
      </div>
    `;

    // Bind option clicks
    if (!isChecked) {
      container.querySelectorAll('input[name="quizOption"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
          userAnswers[currentIndex] = Number(e.target.value);
          renderQuiz();
        });
      });
    }

    const btnPrev = document.getElementById('btnPrevQ');
    if (btnPrev && currentIndex > 0) {
      btnPrev.addEventListener('click', () => {
        currentIndex--;
        renderQuiz();
      });
    }

    const btnSubmit = document.getElementById('btnSubmitQ');
    if (btnSubmit) {
      btnSubmit.addEventListener('click', () => {
        if (userAnswers[currentIndex] === null) return;
        checkedFlags[currentIndex] = true;
        renderQuiz();
      });
    }

    const btnNext = document.getElementById('btnNextQ');
    if (btnNext) {
      btnNext.addEventListener('click', () => {
        currentIndex++;
        renderQuiz();
      });
    }

    const btnFinish = document.getElementById('btnFinishQ');
    if (btnFinish) {
      btnFinish.addEventListener('click', () => {
        showSummary = true;
        renderQuiz();
      });
    }

    renderMath(container);
  }

  renderQuiz();
}

/* =========================================================
   6. Bootstrap Application
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  initUIHelpers();
  initEnergySimulator();
  initMilankovitchSimulator();
  initSeaLevelSimulator();
  initQuizEngine();
  renderMath(document.body);
});
