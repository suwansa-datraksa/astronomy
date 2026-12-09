/* ==========================================================
   INTERACTIVE SIMULATIONS & CLASSROOM MODELS
   บทที่ 6 การแปรสัณฐานของแผ่นธรณี (Plate Tectonics)
   1. การแผ่ขยายพื้นสมุทรและหลักฐานสนับสนุน (Sea-Floor Spreading)
   2. วงจรการพาความร้อน (Convection Cell & Activity 6.2)
   3. รูปแบบแนวรอยต่อของแผ่นธรณี (6 Plate Boundary Scenarios)
   ========================================================== */

(function () {
  'use strict';

  const FONT_FAMILY = "'Noto Sans Thai', 'Sarabun', sans-serif";

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function rgbLerp(c1, c2, t) {
    const r = Math.round(lerp(c1[0], c2[0], t));
    const g = Math.round(lerp(c1[1], c2[1], t));
    const b = Math.round(lerp(c1[2], c2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  /**
   * Maps normalized oceanic crust age [0 = newest, 1 = oldest] to a geological spectrum.
   */
  function ageColor(normAge) {
    const stops = [
      [239, 68, 68],    // 0.0: bright volcanic red
      [249, 115, 22],   // 0.2: orange
      [250, 204, 21],   // 0.4: warm yellow
      [34, 197, 94],    // 0.6: emerald
      [14, 165, 233],   // 0.8: sky blue
      [30, 58, 138]     // 1.0: deep navy
    ];
    const scaled = clamp(normAge, 0, 1) * (stops.length - 1);
    const idx = Math.min(Math.floor(scaled), stops.length - 2);
    const frac = scaled - idx;
    return rgbLerp(stops[idx], stops[idx + 1], frac);
  }

  /**
   * Configures a canvas with capped devicePixelRatio for crisp HiDPI rendering.
   */
  function setupHiDPICanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, W: logicalW, H: logicalH };
  }

  function drawRoundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lineWidth = 2.5, headLen = 9) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) return;
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.translate(x2, y2);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-headLen, -headLen * 0.55);
    ctx.lineTo(-headLen * 0.78, 0);
    ctx.lineTo(-headLen, headLen * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawLabelBadge(ctx, text, x, y, opts = {}) {
    const {
      bg = 'rgba(255, 255, 255, 0.94)',
      color = '#0F172A',
      border = 'rgba(21, 101, 192, 0.35)',
      fontSize = 12,
      bold = true,
      maxW = 960,
      targetX = null,
      targetY = null
    } = opts;

    ctx.save();
    ctx.font = `${bold ? '700' : '600'} ${fontSize}px ${FONT_FAMILY}`;
    const padX = 10;
    const textW = ctx.measureText(text).width;
    const boxW = textW + padX * 2;
    const boxH = fontSize + 10;
    const bx = clamp(x - boxW / 2, 8, maxW - boxW - 8);
    const by = y - boxH / 2;

    if (targetX !== null && targetY !== null) {
      ctx.strokeStyle = bg;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx + boxW / 2, by + (targetY > y ? boxH : 0));
      ctx.lineTo(targetX, targetY);
      ctx.stroke();

      ctx.fillStyle = border;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.shadowColor = 'rgba(15, 23, 42, 0.28)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    drawRoundRect(ctx, bx, by, boxW, boxH, 999);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + boxW / 2, by + boxH / 2 + 0.5);
    ctx.restore();
  }

  function observeVisibility(element, callback) {
    if (!('IntersectionObserver' in window)) {
      callback(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => callback(e.isIntersecting));
      },
      { threshold: 0.05 }
    );
    obs.observe(element);
  }

  function createLoop(canvas, isActiveFn, stepFn, drawFn) {
    let visible = true;
    let lastTs = 0;

    observeVisibility(canvas, (v) => {
      visible = v;
      if (visible) lastTs = performance.now();
    });

    function frame(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      if (visible && isActiveFn()) {
        stepFn(dt);
        drawFn();
      }
      requestAnimationFrame(frame);
    }

    drawFn();
    requestAnimationFrame(frame);
    return {
      renderNow: drawFn
    };
  }

  // ==========================================================
  // MODULE 1: SEA-FLOOR SPREADING & SUPPORTING EVIDENCE
  // ==========================================================
  function initSeafloorSim() {
    const canvas = document.getElementById('sfCanvas');
    if (!canvas) return;

    const { ctx, W, H } = setupHiDPICanvas(canvas, 960, 460);
    const centerX = W / 2;
    const maxDist = 408;

    const el = {
      tabs: document.querySelectorAll('#sfTabs .sim-tab'),
      ctrlSim: document.getElementById('sfControlsSim'),
      ctrlModel: document.getElementById('sfControlsModel'),
      playBtn: document.getElementById('sfPlayBtn'),
      resetBtn: document.getElementById('sfResetBtn'),
      flipBtn: document.getElementById('sfFlipBtn'),
      polarityBadge: document.getElementById('sfPolarityBadge'),
      autoFlip: document.getElementById('sfAutoFlip'),
      speed: document.getElementById('sfSpeed'),
      speedVal: document.getElementById('sfSpeedVal'),
      layer: document.getElementById('sfLayer'),
      showSediment: document.getElementById('sfShowSediment'),
      showTrench: document.getElementById('sfShowTrench'),
      modelPlayBtn: document.getElementById('sfModelPlayBtn'),
      modelResetBtn: document.getElementById('sfModelResetBtn'),
      modelTime: document.getElementById('sfModelTime'),
      modelTimeVal: document.getElementById('sfModelTimeVal'),
      mirrorDist: document.getElementById('sfMirrorDist'),
      mirrorDistVal: document.getElementById('sfMirrorDistVal'),
      statTime: document.getElementById('sfStatTime'),
      statDist: document.getElementById('sfStatDist'),
      statAge: document.getElementById('sfStatAge'),
      statMag: document.getElementById('sfStatMag'),
      statSed: document.getElementById('sfStatSed'),
      insight: document.getElementById('sfInsight')
    };

    const magmaParts = Array.from({ length: 24 }, (_, i) => ({
      x: (Math.random() - 0.5) * 28,
      y: Math.random() * 140,
      r: 2 + Math.random() * 3.5,
      spd: 28 + (i % 5) * 9
    }));

    const state = {
      mode: 'sim',
      playing: true,
      speed: 4,
      simTimeMa: 9.0,
      polarity: 1,
      autoFlip: true,
      flipCountdownMa: 1.4,
      layer: 'magnetic',
      showSediment: true,
      showTrench: true,
      stripes: [],
      probeDist: 135,
      probeSide: 1,
      dragging: false,
      compassAngle: 0,
      pulsePhase: 0,
      // Paper-strip classroom model state
      modelPlaying: false,
      modelProgress: 70, // 0..100 => 0..10.0 Ma
      mirrorPct: 45
    };

    function seedInitialStripes() {
      // Seed realistic alternating historical stripes; birthMa = time when stripe's outer edge left the ridge
      state.simTimeMa = 9.0;
      state.polarity = 1;
      state.flipCountdownMa = 1.4;
      state.stripes = [
        { startDist: 0, endDist: 44, polarity: 1, birthMa: 7.9 },
        { startDist: 44, endDist: 108, polarity: -1, birthMa: 6.3 },
        { startDist: 108, endDist: 176, polarity: 1, birthMa: 4.6 },
        { startDist: 176, endDist: 234, polarity: -1, birthMa: 3.1 },
        { startDist: 234, endDist: 304, polarity: 1, birthMa: 1.4 },
        { startDist: 304, endDist: 368, polarity: -1, birthMa: 0.0 }
      ];
    }
    seedInitialStripes();

    function syncPolarityBadge() {
      if (state.polarity > 0) {
        el.polarityBadge.textContent = 'ขั้วปกติ (N↑)';
        el.polarityBadge.classList.remove('reversed');
      } else {
        el.polarityBadge.textContent = 'ขั้วกลับด้าน (S↓)';
        el.polarityBadge.classList.add('reversed');
      }
    }

    function flipPolarity() {
      state.polarity *= -1;
      state.stripes.unshift({
        startDist: 0,
        endDist: 0,
        polarity: state.polarity,
        birthMa: state.simTimeMa
      });
      state.flipCountdownMa = 1.2 + Math.random() * 0.9;
      syncPolarityBadge();
    }

    function sampleStripeAt(dist) {
      for (let i = 0; i < state.stripes.length; i++) {
        const s = state.stripes[i];
        if (dist >= s.startDist && dist <= s.endDist) {
          const width = Math.max(s.endDist - s.startDist, 0.001);
          const frac = (dist - s.startDist) / width;
          const youngerBirth = i > 0 ? state.stripes[i - 1].birthMa : state.simTimeMa;
          const olderBirth = s.birthMa;
          const birth = lerp(youngerBirth, olderBirth, frac);
          return {
            polarity: s.polarity,
            ageMa: Math.max(0, state.simTimeMa - birth),
            found: true
          };
        }
      }
      const last = state.stripes[state.stripes.length - 1];
      return {
        polarity: last ? last.polarity : 1,
        ageMa: state.simTimeMa,
        found: false
      };
    }

    function updateTelemetry() {
      if (state.mode === 'sim') {
        const d = Math.round(state.probeDist);
        const sample = sampleStripeAt(state.probeDist);
        const sedM = Math.round(state.probeDist * 1.15);

        el.statTime.textContent = `${state.simTimeMa.toFixed(1)} ล้านปี`;
        el.statDist.textContent = `±${d} กม. (${state.probeSide >= 0 ? 'ฝั่งขวา' : 'ฝั่งซ้าย'})`;
        el.statAge.textContent = `${sample.ageMa.toFixed(1)} ล้านปี`;
        el.statMag.textContent = sample.polarity > 0 ? 'ปกติ (Normal ↑)' : 'กลับขั้ว (Reversed ↓)';
        el.statMag.style.color = sample.polarity > 0 ? '#1E3A8A' : '#B45309';
        el.statSed.textContent = `${sedM} ม.`;

        if (d < 35) {
          el.insight.textContent = 'บริเวณสันเขากลางสมุทร (Mid-Ocean Ridge): แมกมาแทรกดันขึ้นมาแข็งตัวเป็นหินบะซอลต์อายุน้อยที่สุด (ใกล้ 0 ล้านปี) และแทบไม่มีตะกอนสะสมตัว';
        } else {
          el.insight.textContent = `ณ ระยะห่าง ±${d} กม. จากสันเขาทั้งฝั่งซ้ายและขวา พบหินบะซอลต์อายุเท่ากัน (~${sample.ageMa.toFixed(1)} ล้านปี) มีภาวะแม่เหล็กแบบ "${sample.polarity > 0 ? 'ปกติ N↑' : 'กลับขั้ว S↓'}" และชั้นตะกอนหนา ~${sedM} ม. เหมือนกันแบบสมมาตร`;
        }
      } else {
        const m = getPaperModelMetrics();

        el.modelTimeVal.textContent = `${m.ma.toFixed(1)} ล้านปี`;
        el.mirrorDistVal.textContent = `±${m.probeKm} กม.`;
        el.statTime.textContent = `${m.ma.toFixed(1)} ล้านปี`;
        el.statDist.textContent = `±${m.probeKm} กม. (จุด A & A')`;
        el.statAge.textContent = `${m.ageAtProbe.toFixed(1)} ล้านปี`;
        el.statMag.textContent = m.polarity > 0 ? 'ปกติ (แถบน้ำเงิน ↑)' : 'กลับขั้ว (แถบเหลือง ↓)';
        el.statMag.style.color = m.polarity > 0 ? '#1E3A8A' : '#B45309';
        el.statSed.textContent = `${Math.round(m.probeKm * 1.1)} ม.`;
        el.insight.textContent = `แบบจำลองแถบกระดาษ: แถบใหม่เกิดขึ้นตรงรอยแยกและพับแยกออกซ้าย-ขวาเท่ากัน จุด A และ A' ที่ห่างจากรอยแยก ±${m.probeKm} กม. จึงมีอายุหิน ~${m.ageAtProbe.toFixed(1)} ล้านปี และทิศทางแม่เหล็กเหมือนกัน`;
      }
    }

    const PAPER_BANDS = [
      { start: 0.00, end: 0.16, polarity: 1 },
      { start: 0.16, end: 0.34, polarity: -1 },
      { start: 0.34, end: 0.54, polarity: 1 },
      { start: 0.54, end: 0.77, polarity: -1 },
      { start: 0.77, end: 1.00, polarity: 1 },
      { start: 1.00, end: 1.24, polarity: -1 },
      { start: 1.24, end: 1.50, polarity: 1 },
      { start: 1.50, end: 1.80, polarity: -1 }
    ];

    function getPaperBandPolarity(posFromTip) {
      const clamped = clamp(posFromTip, 0, 1.7999);
      for (let i = 0; i < PAPER_BANDS.length; i++) {
        if (clamped < PAPER_BANDS[i].end) {
          return PAPER_BANDS[i].polarity;
        }
      }
      return PAPER_BANDS[PAPER_BANDS.length - 1].polarity;
    }

    function getPaperModelMetrics() {
      const maxStripLen = 355;
      const slitHalf = 6;
      const ma = (state.modelProgress / 100) * 10.0;
      const stripLen = (state.modelProgress / 100) * maxStripLen;
      const pinDist = (state.mirrorPct / 100) * stripLen;
      const probeKm = Math.round(pinDist);
      const ageAtProbe = pinDist / 35.5;
      // Nudge just inside the emerging fold so pinDist=0 matches the band visible at the slit
      const posFromTip = Math.max(0, (stripLen - pinDist) / maxStripLen - 1e-6);
      const polarity = getPaperBandPolarity(posFromTip);
      return {
        maxStripLen,
        slitHalf,
        ma,
        stripLen,
        pinDist,
        probeKm,
        ageAtProbe,
        posFromTip,
        polarity
      };
    }

    function step(dt) {
      state.pulsePhase += dt * 3.5;

      // Smoothly animate compass needle toward active polarity
      const targetAngle = state.polarity > 0 ? 0 : Math.PI;
      let diff = targetAngle - state.compassAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      state.compassAngle += diff * Math.min(1, dt * 8);

      // Magma particles rising in conduit
      magmaParts.forEach((p) => {
        p.y -= p.spd * dt;
        if (p.y < 0) p.y = 140;
      });

      if (state.mode === 'sim' && state.playing) {
        const dMa = (state.speed / 4) * 0.45 * dt;
        const dDist = state.speed * 4.5 * dt;
        state.simTimeMa += dMa;

        if (state.autoFlip) {
          state.flipCountdownMa -= dMa;
          if (state.flipCountdownMa <= 0) {
            flipPolarity();
          }
        }

        for (let i = 0; i < state.stripes.length; i++) {
          state.stripes[i].endDist += dDist;
          if (i > 0) state.stripes[i].startDist += dDist;
        }
        state.stripes = state.stripes.filter((s) => s.startDist < maxDist + 20);
        if (state.stripes.length && state.stripes[state.stripes.length - 1].endDist > maxDist + 20) {
          state.stripes[state.stripes.length - 1].endDist = maxDist + 20;
        }
      } else if (state.mode === 'model' && state.modelPlaying) {
        state.modelProgress += dt * 11;
        if (state.modelProgress > 100) state.modelProgress = 10;
        el.modelTime.value = Math.round(state.modelProgress);
      }

      updateTelemetry();
    }

    function drawAnomalyChart() {
      const top = 10;
      const chartH = 72;
      const midY = top + chartH / 2 + 4;

      drawRoundRect(ctx, 24, top, W - 48, chartH, 10);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Zero baseline
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(40, midY);
      ctx.lineTo(W - 40, midY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Title & axis hint
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 11px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText('กราฟความเข้มสนามแม่เหล็ก (Magnetometer Profile)', 36, top + 14);
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.fillStyle = '#1E3A8A';
      ctx.textAlign = 'right';
      ctx.fillText('+ ปกติ (N↑)', W - 36, top + 14);
      ctx.fillStyle = '#B45309';
      ctx.fillText('− กลับขั้ว (S↓)', W - 36, top + chartH - 7);

      // Symmetric magnetic anomaly curve
      const span = 385;
      ctx.beginPath();
      for (let dx = -span; dx <= span; dx += 3) {
        const d = Math.abs(dx);
        const s = sampleStripeAt(d);
        const amp = s.found ? s.polarity * 18 : 0;
        const px = centerX + dx;
        const py = midY - amp;
        if (dx === -span) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#0F766E';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Probe & mirror hairlines
      const probeX = centerX + state.probeSide * state.probeDist;
      const mirrorX = centerX - state.probeSide * state.probeDist;
      [probeX, mirrorX].forEach((xPos, idx) => {
        ctx.save();
        ctx.strokeStyle = idx === 0 ? '#DC2626' : '#0EA5E9';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(xPos, top + 20);
        ctx.lineTo(xPos, top + chartH - 4);
        ctx.stroke();
        ctx.restore();
      });
    }

    function drawSimMode() {
      // Sky & Ocean backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 102);
      skyGrad.addColorStop(0, '#E0F2FE');
      skyGrad.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, 102);

      const oceanGrad = ctx.createLinearGradient(0, 102, 0, 310);
      oceanGrad.addColorStop(0, '#0284C7');
      oceanGrad.addColorStop(0.55, '#0369A1');
      oceanGrad.addColorStop(1, '#0C4A6E');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, 102, W, 215);

      // Subtle animated water wave surface
      ctx.beginPath();
      ctx.moveTo(0, 102);
      for (let x = 0; x <= W; x += 16) {
        ctx.lineTo(x, 102 + Math.sin(x * 0.03 + state.pulsePhase * 0.8) * 2.2);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Asthenosphere / Mantle background
      const mantleGrad = ctx.createLinearGradient(0, 310, 0, H);
      mantleGrad.addColorStop(0, '#B91C1C');
      mantleGrad.addColorStop(0.45, '#DC2626');
      mantleGrad.addColorStop(1, '#7C2D12');
      ctx.fillStyle = mantleGrad;
      ctx.fillRect(0, 310, W, H - 310);

      // Sub-lithospheric glowing upwelling plume
      const plumeGrad = ctx.createRadialGradient(centerX, 340, 10, centerX, 360, 190);
      plumeGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      plumeGrad.addColorStop(0.45, 'rgba(249, 115, 22, 0.55)');
      plumeGrad.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = plumeGrad;
      ctx.fillRect(centerX - 200, 230, 400, 230);

      // Draw symmetrical seafloor basalt stripes (ocean crust top y=245..310, elevated ridge near center)
      const baseTop = 250;
      const crustH = 62;
      const ridgeProfile = (d) => {
        if (d < 10) return -18;
        if (d < 85) return -26 * Math.exp(-Math.pow((d - 18) / 42, 2));
        return 0;
      };

      const maxAgeSpan = Math.max(state.simTimeMa, 8.0);
      for (let i = state.stripes.length - 1; i >= 0; i--) {
        const s = state.stripes[i];
        const youngerBirth = i > 0 ? state.stripes[i - 1].birthMa : state.simTimeMa;
        const midBirth = lerp(youngerBirth, s.birthMa, 0.5);
        const ageMid = Math.max(0, state.simTimeMa - midBirth);
        const normAge = clamp(ageMid / maxAgeSpan, 0, 1);
        const w = s.endDist - s.startDist;
        if (w <= 0.3) continue;

        [-1, 1].forEach((side) => {
          const steps = Math.max(1, Math.ceil(w / 10));
          for (let k = 0; k < steps; k++) {
            const d0 = s.startDist + (w * k) / steps;
            const d1 = s.startDist + (w * (k + 1)) / steps;
            if (d0 > maxDist) continue;
            const clampedD1 = Math.min(d1, maxDist);

            const x0 = centerX + side * d0;
            const x1 = centerX + side * clampedD1;
            const y0 = baseTop + ridgeProfile(d0);
            const y1 = baseTop + ridgeProfile(clampedD1);

            ctx.beginPath();
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
            ctx.lineTo(x1, baseTop + crustH);
            ctx.lineTo(x0, baseTop + crustH);
            ctx.closePath();

            if (state.layer === 'magnetic') {
              ctx.fillStyle = s.polarity > 0 ? '#1E3A8A' : '#F59E0B';
            } else if (state.layer === 'age') {
              ctx.fillStyle = ageColor(normAge);
            } else {
              ctx.fillStyle = ageColor(normAge);
            }
            ctx.fill();

            if (state.layer === 'both') {
              ctx.fillStyle = s.polarity > 0 ? 'rgba(30, 58, 138, 0.38)' : 'rgba(255, 251, 235, 0.32)';
              ctx.fill();
            }
          }

          // Stripe boundary line & polarity arrow inside sufficiently wide bands
          if (w > 18 && s.endDist < maxDist - 12) {
            const midD = (s.startDist + Math.min(s.endDist, maxDist)) / 2;
            const mx = centerX + side * midD;
            const my = baseTop + crustH * 0.52;

            ctx.save();
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.lineWidth = 1;
            const bx = centerX + side * s.endDist;
            ctx.beginPath();
            ctx.moveTo(bx, baseTop + ridgeProfile(s.endDist));
            ctx.lineTo(bx, baseTop + crustH);
            ctx.stroke();

            if (state.layer !== 'age') {
              const arrowColor = state.layer === 'magnetic' && s.polarity < 0 ? '#451A03' : '#FFFFFF';
              if (s.polarity > 0) drawArrow(ctx, mx, my + 12, mx, my - 12, arrowColor, 2.2, 6);
              else drawArrow(ctx, mx, my - 12, mx, my + 12, arrowColor, 2.2, 6);
            }
            ctx.restore();
          }
        });
      }

      // Optional Sediment Wedge thickening away from ridge
      if (state.showSediment) {
        [-1, 1].forEach((side) => {
          ctx.beginPath();
          ctx.moveTo(centerX + side * 12, baseTop + ridgeProfile(12));
          for (let d = 12; d <= maxDist; d += 12) {
            const x = centerX + side * d;
            const surfY = baseTop + ridgeProfile(d);
            const sedThick = (d / maxDist) * 20;
            ctx.lineTo(x, surfY - sedThick);
          }
          for (let d = maxDist; d >= 12; d -= 12) {
            ctx.lineTo(centerX + side * d, baseTop + ridgeProfile(d));
          }
          ctx.closePath();
          ctx.fillStyle = '#D6C39F';
          ctx.fill();
          ctx.strokeStyle = '#A8936C';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
      }

      // Optional Subduction Trenches at outer ocean edges
      if (state.showTrench) {
        [-1, 1].forEach((side) => {
          const edgeX = centerX + side * (maxDist - 8);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(edgeX, baseTop);
          ctx.lineTo(edgeX + side * 52, baseTop + 98);
          ctx.lineTo(edgeX + side * 24, baseTop + 128);
          ctx.lineTo(edgeX - side * 8, baseTop + crustH);
          ctx.closePath();
          ctx.fillStyle = '#0F172A';
          ctx.fill();

          // Overriding continental shelf / trench edge
          const rimStart = side < 0 ? 0 : edgeX + side * 6;
          const rimW = side < 0 ? edgeX - 6 : W - (edgeX + side * 6);
          ctx.fillStyle = '#57534E';
          ctx.beginPath();
          if (side < 0) {
            ctx.moveTo(0, baseTop - 16);
            ctx.lineTo(edgeX - 6, baseTop + 18);
            ctx.lineTo(edgeX - 24, baseTop + crustH + 10);
            ctx.lineTo(0, baseTop + crustH + 10);
          } else {
            ctx.moveTo(W, baseTop - 16);
            ctx.lineTo(edgeX + 6, baseTop + 18);
            ctx.lineTo(edgeX + 24, baseTop + crustH + 10);
            ctx.lineTo(W, baseTop + crustH + 10);
          }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      }

      // Central magma fissure & rising particles
      ctx.save();
      const fissureGrad = ctx.createLinearGradient(0, 232, 0, H);
      fissureGrad.addColorStop(0, '#FEF08A');
      fissureGrad.addColorStop(0.25, '#F97316');
      fissureGrad.addColorStop(1, '#DC2626');
      ctx.fillStyle = fissureGrad;
      ctx.beginPath();
      ctx.moveTo(centerX - 8, 236);
      ctx.lineTo(centerX + 8, 236);
      ctx.lineTo(centerX + 24, 340);
      ctx.lineTo(centerX + 42, H);
      ctx.lineTo(centerX - 42, H);
      ctx.lineTo(centerX - 24, 340);
      ctx.closePath();
      ctx.fill();

      magmaParts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(centerX + p.x * (p.y / 140), 238 + p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
        ctx.fill();
      });
      ctx.restore();

      // Convection divergence arrows below plates
      drawArrow(ctx, centerX - 35, 365, centerX - 185, 365, '#FDE047', 4, 12);
      drawArrow(ctx, centerX + 35, 365, centerX + 185, 365, '#FDE047', 4, 12);
      drawArrow(ctx, centerX, 435, centerX, 345, '#FEF08A', 4, 12);

      // Top Magnetometer Anomaly Chart
      drawAnomalyChart();

      // Interactive Research Ship + Mirror Marker
      const probeX = centerX + state.probeSide * state.probeDist;
      const mirrorX = centerX - state.probeSide * state.probeDist;

      if (state.showSediment) {
        // Mirror Ghost Marker
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(mirrorX, 114);
        ctx.lineTo(mirrorX, baseTop + ridgeProfile(state.probeDist));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(mirrorX, baseTop + ridgeProfile(state.probeDist), 5, 0, Math.PI * 2);
        ctx.fill();
        drawLabelBadge(ctx, 'จุดสมมาตรอีกฝั่ง', mirrorX, 132, {
          bg: 'rgba(14, 116, 144, 0.9)',
          color: '#FFFFFF',
          border: '#7DD3FC',
          fontSize: 10.5,
          maxW: W
        });

        // Probe cable & sonar ping
        const targetY = baseTop + ridgeProfile(state.probeDist) - (state.probeDist / maxDist) * 20;
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(probeX, 114);
        ctx.lineTo(probeX, targetY);
        ctx.stroke();

        const pingR = (state.pulsePhase % 1.5) * 14 + 4;
        ctx.strokeStyle = `rgba(248, 113, 113, ${1 - (state.pulsePhase % 1.5) / 1.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(probeX, targetY, pingR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(probeX, targetY, 5.5, 0, Math.PI * 2);
        ctx.fill();

        // Research ship silhouette
        ctx.save();
        ctx.translate(probeX, 102);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(28, 0);
        ctx.lineTo(20, 11);
        ctx.lineTo(-20, 11);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(-20, 8, 40, 3.5);
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(-10, -9, 18, 9);
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(10, -13, 4, 13);
        ctx.restore();

        drawLabelBadge(ctx, 'เรือสำรวจ (ลากเพื่อวัด)', probeX, 128, {
          bg: '#FEF2F2',
          color: '#991B1B',
          border: '#EF4444',
          fontSize: 10.5,
          maxW: W
        });
        ctx.restore();
      }

      // Live Magnetic Field Compass Widget (Top Right of Ocean)
      ctx.save();
      const compX = W - 64;
      const compY = 148;
      ctx.beginPath();
      ctx.arc(compX, compY, 30, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(compX, compY);
      ctx.rotate(state.compassAngle);
      // North needle tip
      ctx.fillStyle = '#3B82F6';
      ctx.beginPath();
      ctx.moveTo(0, -21);
      ctx.lineTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
      // South needle tip
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.moveTo(0, 21);
      ctx.lineTo(6, 0);
      ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 10px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText(state.polarity > 0 ? 'สนามแม่เหล็ก: ปกติ' : 'สนามแม่เหล็ก: กลับขั้ว', compX, compY + 42);
      ctx.restore();

      // Age color legend bar if age or both mode
      if (state.layer === 'age' || state.layer === 'both') {
        const lgX = 24;
        const lgY = 92;
        const lgW = 190;
        drawRoundRect(ctx, lgX, lgY, lgW, 38, 8);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fill();

        const barGrad = ctx.createLinearGradient(lgX + 10, 0, lgX + lgW - 10, 0);
        barGrad.addColorStop(0, ageColor(0));
        barGrad.addColorStop(0.35, ageColor(0.35));
        barGrad.addColorStop(0.7, ageColor(0.7));
        barGrad.addColorStop(1, ageColor(1));
        ctx.fillStyle = barGrad;
        ctx.fillRect(lgX + 10, lgY + 8, lgW - 20, 10);

        ctx.fillStyle = '#F8FAFC';
        ctx.font = `600 9.5px ${FONT_FAMILY}`;
        ctx.textAlign = 'left';
        ctx.fillText('ใหม่ (0 ล้านปี)', lgX + 10, lgY + 30);
        ctx.textAlign = 'right';
        ctx.fillText('อายุมาก', lgX + lgW - 10, lgY + 30);
      }

      // Labels
      drawLabelBadge(ctx, 'สันเขากลางสมุทร (Mid-Ocean Ridge)', centerX, 206, {
        bg: '#FEF3C7',
        color: '#92400E',
        border: '#F59E0B',
        targetX: centerX,
        targetY: 230,
        maxW: W
      });
      if (state.showTrench) {
        drawLabelBadge(ctx, 'ร่องลึกก้นสมุทร (มุดตัว)', 78, 224, {
          bg: 'rgba(15, 23, 42, 0.88)',
          color: '#FFFFFF',
          border: '#64748B',
          fontSize: 10.5,
          maxW: W
        });
        drawLabelBadge(ctx, 'ร่องลึกก้นสมุทร (มุดตัว)', W - 78, 224, {
          bg: 'rgba(15, 23, 42, 0.88)',
          color: '#FFFFFF',
          border: '#64748B',
          fontSize: 10.5,
          maxW: W
        });
      }
      drawLabelBadge(ctx, 'แมกมาแทรกดันจากฐานธรณีภาค', centerX, 405, {
        bg: 'rgba(124, 45, 18, 0.92)',
        color: '#FEF08A',
        border: '#F97316',
        fontSize: 11.5,
        maxW: W
      });
    }

    function drawPaperModelMode() {
      // Classroom tabletop background
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#F1F5F9');
      bgGrad.addColorStop(0.55, '#E2E8F0');
      bgGrad.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Header instruction banner
      drawRoundRect(ctx, 24, 16, W - 48, 48, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = `700 14px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.fillText('แบบจำลองแถบกระดาษสมมาตร (Paper-Strip Sea-Floor Spreading Model)', centerX, 34);
      ctx.fillStyle = '#475569';
      ctx.font = `500 11.5px ${FONT_FAMILY}`;
      ctx.fillText('เปรียบเทียบแถบกระดาษ 2 แผ่นที่สอดขึ้นมาจากรอยแยกตรงกลางแล้วพับแยกออกซ้าย-ขวาเท่ากัน', centerX, 53);

      // Wooden tabletop deck
      const deckY = 210;
      const deckH = 180;
      drawRoundRect(ctx, 52, deckY, W - 104, deckH, 16);
      ctx.fillStyle = '#D9B99B';
      ctx.fill();
      ctx.strokeStyle = '#9C7A54';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Tabletop underside / slit throat
      ctx.fillStyle = '#334155';
      ctx.fillRect(centerX - 18, deckY - 4, 36, deckH + 14);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(centerX - 5, deckY, 10, deckH);

      // Symmetrical paper strips emerging out to stripLen
      const m = getPaperModelMetrics();
      const { maxStripLen, slitHalf, stripLen, pinDist } = m;
      const stripY = deckY - 26;
      const stripH = 56;

      // Continuous vertical throat strips feeding upward from inside the central slit
      const throatTop = stripY + stripH - 4;
      const throatBot = deckY + deckH - 18;
      const throatH = throatBot - throatTop;
      const maxPos = stripLen / maxStripLen;
      const maxThroatPos = (stripLen + throatH) / maxStripLen;

      [-1, 1].forEach((side) => {
        const tx = side < 0 ? centerX - slitHalf - 9 : centerX + slitHalf;
        // White paper backing in throat
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(tx, throatTop, 9, throatH);

        // Paint bands continuously downward from maxPos so colors match across the fold
        PAPER_BANDS.forEach((b) => {
          if (b.end <= maxPos || b.start >= maxThroatPos) return;
          const yStart = Math.max(0, b.start * maxStripLen - stripLen);
          const yEnd = Math.min(throatH, b.end * maxStripLen - stripLen);
          if (yEnd <= yStart) return;
          ctx.fillStyle = b.polarity > 0 ? '#1E3A8A' : '#F59E0B';
          ctx.fillRect(tx + 1, throatTop + yStart, 7, yEnd - yStart);
        });

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx, throatTop, 9, throatH);
      });

      // Upward feed indicator inside slit
      drawArrow(ctx, centerX, throatBot - 16, centerX, throatTop + 18, '#FEF08A', 2.2, 6);

      // Left & Right horizontal folded strips
      const drawStripBands = (side) => {
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.2)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 4;

        const xStart = centerX + side * slitHalf;
        const xEnd = centerX + side * (slitHalf + stripLen);
        const rx = Math.min(xStart, xEnd);
        const rw = Math.abs(xEnd - xStart);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(rx, stripY, rw, stripH);
        ctx.restore();

        // Exact band rectangles emerging from the central fold (0 -> stripLen)
        PAPER_BANDS.forEach((b) => {
          if (b.start >= maxPos || b.end <= 0) return;
          const dOuter = Math.min(stripLen, stripLen - b.start * maxStripLen);
          const dInner = Math.max(0, stripLen - b.end * maxStripLen);
          if (dOuter <= dInner) return;

          const bxInner = centerX + side * (slitHalf + dInner);
          const bxOuter = centerX + side * (slitHalf + dOuter);
          const rectX = Math.min(bxInner, bxOuter);
          const rectW = Math.abs(bxOuter - bxInner);

          ctx.fillStyle = b.polarity > 0 ? '#1E3A8A' : '#F59E0B';
          ctx.fillRect(rectX, stripY + 4, rectW, stripH - 8);

          // Crisp dividing seam line between bands
          if (dOuter < stripLen - 0.5) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(bxOuter, stripY + 4);
            ctx.lineTo(bxOuter, stripY + stripH - 4);
            ctx.stroke();
          }

          // Centered polarity arrow inside every wide-enough band
          if (rectW >= 22) {
            const midX = (bxInner + bxOuter) / 2;
            const col = b.polarity > 0 ? '#FFFFFF' : '#451A03';
            if (b.polarity > 0) drawArrow(ctx, midX, stripY + 40, midX, stripY + 14, col, 2.5, 6);
            else drawArrow(ctx, midX, stripY + 14, midX, stripY + 40, col, 2.5, 6);
          }
        });

        // Crisp border & outward pull arrow
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rx, stripY, rw, stripH);

        drawArrow(ctx, centerX + side * 24, stripY - 18, centerX + side * Math.min(stripLen + 10, maxStripLen), stripY - 18, '#0F766E', 3, 10);
      };

      drawStripBands(-1);
      drawStripBands(1);

      // Symmetrical Ruler scale aligned strictly to strip origin (centerX ± slitHalf)
      const rulerY = deckY + 56;
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(centerX - slitHalf - maxStripLen, rulerY);
      ctx.lineTo(centerX + slitHalf + maxStripLen, rulerY);
      ctx.stroke();

      ctx.fillStyle = '#334155';
      ctx.font = `600 10.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      [50, 100, 150, 200, 250, 300].forEach((km) => {
        const isMajor = km % 100 === 0;
        [-1, 1].forEach((side) => {
          const tx = centerX + side * (slitHalf + km);
          ctx.beginPath();
          ctx.moveTo(tx, rulerY - (isMajor ? 6 : 3.5));
          ctx.lineTo(tx, rulerY + (isMajor ? 6 : 3.5));
          ctx.stroke();
          if (isMajor) {
            ctx.fillText(`${km} กม.`, tx, rulerY + 20);
          }
        });
      });

      // Readable 0 km origin pill over center of ruler
      ctx.save();
      drawRoundRect(ctx, centerX - 22, rulerY + 10, 44, 18, 9);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 10px ${FONT_FAMILY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('0 กม.', centerX, rulerY + 19.5);
      ctx.restore();

      // Symmetrical Comparison Pins A and A' with guaranteed non-overlapping badges
      const pinXLeft = centerX - (slitHalf + pinDist);
      const pinXRight = centerX + (slitHalf + pinDist);
      const minHalfGap = 66;
      const leftLabelX = Math.min(pinXLeft, centerX - minHalfGap);
      const rightLabelX = Math.max(pinXRight, centerX + minHalfGap);

      [
        { x: pinXLeft, lx: leftLabelX, label: 'จุด A (ฝั่งซ้าย)' },
        { x: pinXRight, lx: rightLabelX, label: "จุด A' (ฝั่งขวา)" }
      ].forEach((pin) => {
        ctx.save();
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(pin.lx, stripY - 42);
        ctx.lineTo(pin.x, stripY - 24);
        ctx.lineTo(pin.x, stripY + stripH + 14);
        ctx.stroke();

        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(pin.x, stripY + stripH / 2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawLabelBadge(ctx, pin.label, pin.lx, stripY - 54, {
          bg: '#FEE2E2',
          color: '#991B1B',
          border: '#DC2626',
          fontSize: 11.5,
          maxW: W
        });
      });

      // Summary comparison pill on tabletop synced with telemetry & age
      drawLabelBadge(
        ctx,
        `ระยะจากรอยแยกเท่ากัน (±${m.probeKm} กม.) → อายุหิน ${m.ageAtProbe.toFixed(1)} ล้านปี & ขั้วแม่เหล็กเหมือนกัน (${m.polarity > 0 ? 'ปกติ N↑' : 'กลับขั้ว S↓'})`,
        centerX,
        deckY + 135,
        {
          bg: '#ECFDF5',
          color: '#065F46',
          border: '#10B981',
          fontSize: 12.2,
          maxW: W
        }
      );

      drawLabelBadge(ctx, 'รอยแยกสันเขากลางสมุทร (แผ่นใหม่แทรกตัวขึ้น)', centerX, 418, {
        bg: '#FEF3C7',
        color: '#92400E',
        border: '#F59E0B',
        targetX: centerX,
        targetY: deckY + deckH - 8,
        maxW: W
      });
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (state.mode === 'sim') drawSimMode();
      else drawPaperModelMode();
    }

    const loop = createLoop(
      canvas,
      () => (state.mode === 'sim' ? state.playing : state.modelPlaying) || state.mode === 'sim',
      step,
      draw
    );

    // Pointer scrubbing for Research Ship
    function updateProbeFromPointer(clientX) {
      if (state.mode !== 'sim') return;
      const rect = canvas.getBoundingClientRect();
      const lx = ((clientX - rect.left) / rect.width) * W;
      const delta = lx - centerX;
      state.probeSide = delta >= 0 ? 1 : -1;
      state.probeDist = clamp(Math.abs(delta), 0, maxDist - 15);
      updateTelemetry();
      loop.renderNow();
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (state.mode !== 'sim') return;
      state.dragging = true;
      canvas.setPointerCapture(e.pointerId);
      updateProbeFromPointer(e.clientX);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!state.dragging) return;
      updateProbeFromPointer(e.clientX);
    });
    canvas.addEventListener('pointerup', () => { state.dragging = false; });
    canvas.addEventListener('pointercancel', () => { state.dragging = false; });

    // UI Controls
    el.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        el.tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        state.mode = tab.dataset.mode;
        el.ctrlSim.hidden = state.mode !== 'sim';
        el.ctrlModel.hidden = state.mode !== 'model';
        canvas.classList.toggle('interactive-probe', state.mode === 'sim');
        updateTelemetry();
        loop.renderNow();
      });
    });

    el.playBtn.addEventListener('click', () => {
      state.playing = !state.playing;
      el.playBtn.textContent = state.playing ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
    });
    el.resetBtn.addEventListener('click', () => {
      seedInitialStripes();
      syncPolarityBadge();
      updateTelemetry();
      loop.renderNow();
    });
    el.flipBtn.addEventListener('click', () => {
      flipPolarity();
      updateTelemetry();
      loop.renderNow();
    });
    el.autoFlip.addEventListener('change', (e) => {
      state.autoFlip = e.target.checked;
    });
    el.speed.addEventListener('input', (e) => {
      state.speed = Number(e.target.value);
      el.speedVal.textContent = `${state.speed.toFixed(1)} ซม./ปี`;
    });
    el.layer.addEventListener('change', (e) => {
      state.layer = e.target.value;
      loop.renderNow();
    });
    el.showSediment.addEventListener('change', (e) => {
      state.showSediment = e.target.checked;
      loop.renderNow();
    });
    el.showTrench.addEventListener('change', (e) => {
      state.showTrench = e.target.checked;
      loop.renderNow();
    });

    el.modelPlayBtn.addEventListener('click', () => {
      state.modelPlaying = !state.modelPlaying;
      el.modelPlayBtn.textContent = state.modelPlaying ? '⏸ หยุดเวลา' : '▶ เล่นเวลา';
    });
    el.modelResetBtn.addEventListener('click', () => {
      state.modelPlaying = false;
      el.modelPlayBtn.textContent = '▶ เล่นเวลา';
      state.modelProgress = 70;
      el.modelTime.value = 70;
      state.mirrorPct = 45;
      el.mirrorDist.value = 45;
      updateTelemetry();
      loop.renderNow();
    });
    el.modelTime.addEventListener('input', (e) => {
      state.modelProgress = Number(e.target.value);
      updateTelemetry();
      loop.renderNow();
    });
    el.mirrorDist.addEventListener('input', (e) => {
      state.mirrorPct = Number(e.target.value);
      updateTelemetry();
      loop.renderNow();
    });

    syncPolarityBadge();
    updateTelemetry();
  }

  // ==========================================================
  // MODULE 2: CONVECTION CELL & ACTIVITY 6.2 VIRTUAL LAB
  // ==========================================================
  function initConvectionSim() {
    const canvas = document.getElementById('ccCanvas');
    if (!canvas) return;

    const { ctx, W, H } = setupHiDPICanvas(canvas, 960, 450);

    const el = {
      tabs: document.querySelectorAll('#ccTabs .sim-tab'),
      ctrlMantle: document.getElementById('ccControlsMantle'),
      ctrlBeaker: document.getElementById('ccControlsBeaker'),
      playBtn: document.getElementById('ccPlayBtn'),
      resetBtn: document.getElementById('ccResetBtn'),
      heat: document.getElementById('ccHeat'),
      heatVal: document.getElementById('ccHeatVal'),
      cells: document.getElementById('ccCells'),
      showArrows: document.getElementById('ccShowArrows'),
      showThermal: document.getElementById('ccShowThermal'),
      showForces: document.getElementById('ccShowForces'),
      burnerBtn: document.getElementById('ccBurnerBtn'),
      resetFoamBtn: document.getElementById('ccResetFoamBtn'),
      flame: document.getElementById('ccFlame'),
      flameVal: document.getElementById('ccFlameVal'),
      showAnalogy: document.getElementById('ccShowAnalogy'),
      l1: document.getElementById('ccLabel1'),
      l2: document.getElementById('ccLabel2'),
      l3: document.getElementById('ccLabel3'),
      l4: document.getElementById('ccLabel4'),
      v1: document.getElementById('ccVal1'),
      v2: document.getElementById('ccVal2'),
      v3: document.getElementById('ccVal3'),
      v4: document.getElementById('ccVal4'),
      insight: document.getElementById('ccInsight')
    };

    const mantleTracers = Array.from({ length: 170 }, () => ({
      u: Math.random(),
      v: Math.random(),
      trail: []
    }));

    const beakerTracers = Array.from({ length: 145 }, () => ({
      u: 0.04 + Math.random() * 0.92,
      v: 0.05 + Math.random() * 0.9,
      size: 1.6 + Math.random() * 1.8
    }));

    const state = {
      mode: 'mantle',
      playing: true,
      heat: 75,
      numCells: 2,
      showArrows: true,
      showThermal: true,
      showForces: true,
      plateOffset: 0,
      time: 0,
      // Beaker lab state (Activity 6.2)
      burnerOn: false,
      flameLevel: 6,
      oilTemp: 25.0,
      foamSep: 28, // center-to-center half offset in px; starts side by side
      showAnalogy: true
    };

    /**
     * Divergence-free stream-function velocity field in normalized cell box [0..1] x [0..1].
     * For 2 cells: upwelling at u = 0.5, downwelling at u = 0 and u = 1.
     * For 3 cells: upwelling at u = 1/3 and u = 1, downwelling at u = 0 and u = 2/3.
     */
    function cellVelocity(u, v, nCells) {
      const k = nCells * Math.PI;
      const vx = -Math.PI * Math.sin(k * u) * Math.cos(Math.PI * v);
      const vy = k * Math.cos(k * u) * Math.sin(Math.PI * v);
      return { vx, vy };
    }

    function resetMantle() {
      state.plateOffset = 0;
      mantleTracers.forEach((p) => {
        p.u = Math.random();
        p.v = Math.random();
        p.trail = [];
      });
    }

    function resetFoam() {
      state.foamSep = 28;
    }

    function updateTelemetry() {
      if (state.mode === 'mantle') {
        const tempC = Math.round(1200 + (state.heat / 100) * 3800);
        const cmYr = (state.heat / 100) * 7.2;
        el.l1.textContent = 'อุณหภูมิแก่นโลกจำลอง';
        el.l2.textContent = 'ความเร็วการพาความร้อน';
        el.l3.textContent = 'สถานะความหนาแน่น';
        el.l4.textContent = 'อัตราเคลื่อนที่แผ่นธรณี';

        el.v1.textContent = `${tempC.toLocaleString()} °C`;
        el.v2.textContent = state.heat === 0 ? 'หยุดนิ่ง (0%)' : state.heat < 35 ? 'ช้ามาก' : state.heat < 70 ? 'ปานกลาง' : 'สูง (หมุนวนชัดเจน)';
        el.v3.textContent = state.heat === 0 ? 'สมดุล (ไม่มีการยกตัว)' : 'ร้อน: เบา/ลอยขึ้น | เย็น: หนัก/จมลง';
        el.v4.textContent = `${cmYr.toFixed(1)} ซม./ปี`;

        if (state.heat === 0) {
          el.insight.textContent = 'เมื่อไม่มีพลังงานความร้อนจากแก่นโลก เนื้อโลกจะไม่เกิดการขยายตัวและการหมุนวน แผ่นธรณีด้านบนจึงหยุดเคลื่อนที่';
        } else if (state.numCells === 2) {
          el.insight.textContent = 'วงจร 2 วงจร: แมกมาและเนื้อโลกที่ร้อนจัดลอยตัวขึ้นตรงกลาง แล้วแยกออกซ้าย–ขวา พาแผ่นธรณีทั้งสองฝั่งเคลื่อนที่แยกออกจากกันเกิดสันเขากลางสมุทร';
        } else {
          el.insight.textContent = 'วงจร 3 วงจร: แสดงครบทั้งบริเวณที่เนื้อโลกลอยตัวขึ้น (แผ่นธรณีแยกตัวทางซ้าย) และบริเวณที่เนื้อโลกเย็นตัวจมลง (แผ่นธรณีมุดตัวทางขวา)';
        }
      } else {
        const targetGapCm = ((state.foamSep - 28) / 102) * 8.5;
        const speedNorm = clamp((state.oilTemp - 26) / 48, 0, 1);

        el.l1.textContent = 'สถานะตะเกียงแอลกอฮอล์';
        el.l2.textContent = 'อุณหภูมิน้ำมันด้านล่าง';
        el.l3.textContent = 'ระยะห่างระหว่างแผ่นโฟม';
        el.l4.textContent = 'การเคลื่อนที่ของผงวัสดุ';

        el.v1.textContent = state.burnerOn ? `🔥 กำลังให้ความร้อน (ระดับ ${state.flameLevel})` : '🧯 ดับไฟอยู่';
        el.v2.textContent = `${state.oilTemp.toFixed(1)} °C`;
        el.v3.textContent = `${targetGapCm.toFixed(1)} ซม.`;
        el.v4.textContent = speedNorm < 0.04 ? 'หยุดนิ่งไม่เคลื่อนที่' : 'ลอยขึ้นตรงกลางและไหลวนลงด้านข้าง';

        if (!state.burnerOn && speedNorm < 0.05) {
          el.insight.textContent = 'ก่อนจุดไฟ: น้ำมันพืชมีอุณหภูมิสม่ำเสมอ ผงพริกป่น/ขี้เลื่อย และแผ่นโฟมที่วางชิดกันตรงกลางบีกเกอร์จึงยังไม่เคลื่อนที่ กด "จุดไฟตะเกียงแอลกอฮอล์" เพื่อเริ่มทดลอง';
        } else if (state.burnerOn) {
          el.insight.textContent = 'ขณะจุดไฟ: น้ำมันด้านล่างร้อนขึ้น ขยายตัวและลอยขึ้นตรงกลางบีกเกอร์ เมื่อชนผิวน้ำมันด้านบนจะถ่ายโอนความร้อนให้แผ่นโฟมและอากาศ ก่อนเย็นตัวจมลงด้านข้าง พาแผ่นโฟมแยกออกจากกัน';
        } else {
          el.insight.textContent = 'หลังดับไฟ: น้ำมันพืชค่อย ๆ คายความร้อนและอุณหภูมิลดลง การไหลวนของผงวัสดุและแผ่นโฟมจะช้าลงจนหยุดนิ่งในที่สุด';
        }
      }
    }

    function step(dt) {
      state.time += dt;

      if (state.mode === 'mantle' && state.playing) {
        const heatFactor = state.heat / 100;
        const speedScale = 0.068 * heatFactor;
        state.plateOffset = (state.plateOffset + dt * 48 * heatFactor) % 60;

        mantleTracers.forEach((p) => {
          const { vx, vy } = cellVelocity(p.u, p.v, state.numCells);
          p.trail.push({ u: p.u, v: p.v });
          if (p.trail.length > 7) p.trail.shift();
          p.u += vx * speedScale * dt;
          p.v += vy * speedScale * dt;

          // Keep tracers safely inside mantle domain with soft respawn if escaping boundaries
          if (p.u <= 0.01 || p.u >= 0.99 || p.v <= 0.01 || p.v >= 0.99) {
            p.u = clamp(p.u, 0.02, 0.98);
            p.v = clamp(p.v, 0.02, 0.98);
            if (Math.random() < 0.03) {
              p.u = Math.random();
              p.v = Math.random();
              p.trail = [];
            }
          }
        });
      } else if (state.mode === 'beaker') {
        const targetTemp = state.burnerOn ? 25 + state.flameLevel * 7.2 : 25.0;
        const rate = state.burnerOn ? 0.24 : 0.14;
        state.oilTemp += (targetTemp - state.oilTemp) * Math.min(1, dt * rate);

        const convect = clamp((state.oilTemp - 26) / 52, 0, 1.3);
        if (convect > 0.01) {
          beakerTracers.forEach((p) => {
            const { vx, vy } = cellVelocity(p.u, p.v, 2);
            p.u += vx * 0.065 * convect * dt;
            p.v += vy * 0.065 * convect * dt;
            p.u = clamp(p.u, 0.03, 0.97);
            p.v = clamp(p.v, 0.04, 0.96);
          });
          state.foamSep = clamp(state.foamSep + dt * 22 * convect, 28, 128);
        }
      }

      updateTelemetry();
    }

    function drawMantleMode() {
      const mX = 48;
      const mW = W - 96;
      const mY = 120;
      const mH = 248;

      // Sky & Ocean Top Backdrop
      const skyG = ctx.createLinearGradient(0, 0, 0, mY);
      skyG.addColorStop(0, '#DBEAFE');
      skyG.addColorStop(1, '#E0F2FE');
      ctx.fillStyle = skyG;
      ctx.fillRect(0, 0, W, mY);

      // Core Layer (Bottom)
      const heatNorm = state.heat / 100;
      const coreGrad = ctx.createLinearGradient(0, mY + mH, 0, H);
      coreGrad.addColorStop(0, rgbLerp([120, 53, 15], [254, 240, 138], heatNorm));
      coreGrad.addColorStop(0.35, rgbLerp([88, 28, 135], [249, 115, 22], heatNorm));
      coreGrad.addColorStop(1, rgbLerp([55, 48, 107], [220, 38, 38], heatNorm));
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, mY + mH, W, H - (mY + mH));

      // Mantle Layer Background
      const mantleBg = ctx.createLinearGradient(0, mY, 0, mY + mH);
      mantleBg.addColorStop(0, '#581C87');
      mantleBg.addColorStop(0.5, '#991B1B');
      mantleBg.addColorStop(1, '#DC2626');
      ctx.fillStyle = mantleBg;
      ctx.fillRect(mX, mY, mW, mH);

      // Side crust framing
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, mY, mX, mH);
      ctx.fillRect(mX + mW, mY, W - (mX + mW), mH);

      // Optional thermal plume heat overlay
      if (state.showThermal && heatNorm > 0.02) {
        const plumeCenters = state.numCells === 2 ? [mX + mW * 0.5] : [mX + mW / 3, mX + mW];
        plumeCenters.forEach((px) => {
          const g = ctx.createRadialGradient(px, mY + mH - 12, 10, px, mY + mH * 0.45, 190);
          g.addColorStop(0, `rgba(254, 240, 138, ${0.85 * heatNorm})`);
          g.addColorStop(0.45, `rgba(251, 146, 60, ${0.42 * heatNorm})`);
          g.addColorStop(1, 'rgba(220, 38, 38, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(mX, mY, mW, mH);
        });

        const coolCenters = state.numCells === 2 ? [mX, mX + mW] : [mX, mX + (mW * 2) / 3];
        coolCenters.forEach((cx) => {
          const g = ctx.createRadialGradient(cx, mY + 25, 10, cx, mY + mH * 0.5, 160);
          g.addColorStop(0, `rgba(59, 130, 246, ${0.38 * heatNorm})`);
          g.addColorStop(1, 'rgba(88, 28, 135, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(mX, mY, mW, mH);
        });
      }

      // Draw Mantle Tracer Particles & Trails
      mantleTracers.forEach((p) => {
        const px = mX + p.u * mW;
        const py = mY + p.v * mH;
        const { vy } = cellVelocity(p.u, p.v, state.numCells);
        // Hot upwelling vs cooling downwelling color
        const tempFactor = clamp(0.5 - vy * 0.08 + (p.v - 0.5) * 0.6, 0, 1);
        const col = rgbLerp([147, 197, 253], [254, 240, 138], tempFactor);

        if (p.trail.length > 1) {
          ctx.beginPath();
          p.trail.forEach((pt, idx) => {
            const tx = mX + pt.u * mW;
            const ty = mY + pt.v * mH;
            if (idx === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
          });
          ctx.lineTo(px, py);
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(px, py, 2.7, 0, Math.PI * 2);
        ctx.fill();
      });

      // Optional Convection Loop Arrows
      if (state.showArrows && heatNorm > 0.02) {
        for (let c = 0; c < state.numCells; c++) {
          const uLeft = c / state.numCells;
          const uRight = (c + 1) / state.numCells;
          const xL = mX + (uLeft + 0.07) * mW;
          const xR = mX + (uRight - 0.07) * mW;
          const xMid = (xL + xR) / 2;
          const yTopA = mY + 34;
          const yBotA = mY + mH - 34;
          const isClockwise = (state.numCells === 2 && c === 1) || (state.numCells === 3 && c === 1);

          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 3;
          drawRoundRect(ctx, xL, yTopA, xR - xL, yBotA - yTopA, 38);
          ctx.stroke();
          ctx.restore();

          if (isClockwise) {
            drawArrow(ctx, xMid - 28, yTopA, xMid + 32, yTopA, '#FEF08A', 3.5, 11);
            drawArrow(ctx, xR, yTopA + 40, xR, yBotA - 40, '#93C5FD', 3.5, 11);
            drawArrow(ctx, xMid + 28, yBotA, xMid - 32, yBotA, '#FDBA74', 3.5, 11);
            drawArrow(ctx, xL, yBotA - 40, xL, yTopA + 40, '#FDE047', 3.5, 11);
          } else {
            drawArrow(ctx, xMid + 28, yTopA, xMid - 32, yTopA, '#FEF08A', 3.5, 11);
            drawArrow(ctx, xL, yTopA + 40, xL, yBotA - 40, '#93C5FD', 3.5, 11);
            drawArrow(ctx, xMid - 28, yBotA, xMid + 32, yBotA, '#FDBA74', 3.5, 11);
            drawArrow(ctx, xR, yBotA - 40, xR, yTopA + 40, '#FDE047', 3.5, 11);
          }
        }
      }

      // Ocean Water above oceanic lithosphere
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(mX, 82, mW, mY - 82);

      // Draw Lithosphere & Plates on Top
      if (state.numCells === 2) {
        const ridgeX = mX + mW * 0.5;
        // Left & Right sliding oceanic + continental plates
        ctx.fillStyle = '#334155';
        ctx.fillRect(mX, 94, ridgeX - mX - 8, 26);
        ctx.fillRect(ridgeX + 8, 94, mX + mW - ridgeX - 8, 26);

        // Moving conveyor markers on ocean crust
        ctx.save();
        ctx.beginPath();
        ctx.rect(mX, 94, mW, 26);
        ctx.clip();
        ctx.fillStyle = '#64748B';
        for (let d = 20; d < mW * 0.5; d += 60) {
          const lx = ridgeX - 8 - ((d + state.plateOffset) % (mW * 0.5));
          const rx = ridgeX + 8 + ((d + state.plateOffset) % (mW * 0.5));
          ctx.fillRect(lx - 4, 94, 8, 26);
          ctx.fillRect(rx - 4, 94, 8, 26);
        }
        ctx.restore();

        // Continents riding above sea level on outer flanks
        ctx.fillStyle = '#65A30D';
        drawRoundRect(ctx, mX + 10, 68, 145, 28, 6);
        ctx.fill();
        drawRoundRect(ctx, mX + mW - 155, 68, 145, 28, 6);
        ctx.fill();

        // Central Mid-Ocean Ridge volcanic vent
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(ridgeX - 18, mY);
        ctx.lineTo(ridgeX - 5, 88);
        ctx.lineTo(ridgeX + 5, 88);
        ctx.lineTo(ridgeX + 18, mY);
        ctx.closePath();
        ctx.fill();

        if (state.showForces) {
          drawArrow(ctx, ridgeX - 30, 84, ridgeX - 125, 84, '#FFFFFF', 3.5, 10);
          drawArrow(ctx, ridgeX + 30, 84, ridgeX + 125, 84, '#FFFFFF', 3.5, 10);
          drawLabelBadge(ctx, 'แผ่นธรณีแยกตัว (สันเขากลางสมุทร)', ridgeX, 42, {
            bg: '#FEF3C7',
            color: '#92400E',
            border: '#F59E0B',
            targetX: ridgeX,
            targetY: 88,
            maxW: W
          });
        }
      } else {
        // 3-Cell layout: Upwelling Ridge at 1/3, Subduction Trench at 2/3!
        const ridgeX = mX + mW / 3;
        const trenchX = mX + (mW * 2) / 3;

        // Left oceanic plate moving left
        ctx.fillStyle = '#334155';
        ctx.fillRect(mX, 94, ridgeX - mX - 7, 26);
        // Middle oceanic plate moving right from ridge into subduction trench
        ctx.fillRect(ridgeX + 7, 94, trenchX - ridgeX - 7, 26);

        // Subducting slab plunging down at trenchX
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(trenchX, 94);
        ctx.lineTo(trenchX + 75, mY + 135);
        ctx.lineTo(trenchX + 52, mY + 148);
        ctx.lineTo(trenchX - 6, 120);
        ctx.closePath();
        ctx.fillStyle = '#1E293B';
        ctx.fill();
        ctx.restore();

        // Conveyor markers on middle oceanic slab
        ctx.save();
        ctx.beginPath();
        ctx.rect(ridgeX + 7, 94, trenchX - ridgeX - 7, 26);
        ctx.clip();
        ctx.fillStyle = '#64748B';
        const span = trenchX - ridgeX;
        for (let d = 15; d < span; d += 60) {
          const sx = ridgeX + 7 + ((d + state.plateOffset) % span);
          ctx.fillRect(sx - 4, 94, 8, 26);
        }
        ctx.restore();

        // Right overriding continental plate + volcanic mountain above sea level
        ctx.fillStyle = '#65A30D';
        ctx.beginPath();
        ctx.moveTo(trenchX + 8, 96);
        ctx.lineTo(trenchX + 62, 72);
        ctx.lineTo(trenchX + 94, 40);
        ctx.lineTo(trenchX + 124, 72);
        ctx.lineTo(mX + mW, 72);
        ctx.lineTo(mX + mW, mY);
        ctx.lineTo(trenchX + 8, mY);
        ctx.closePath();
        ctx.fill();

        // Magma conduit from subducting slab up to coastal volcano
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(trenchX + 50, mY + 42);
        ctx.lineTo(trenchX + 94, 40);
        ctx.lineTo(trenchX + 98, 40);
        ctx.lineTo(trenchX + 64, mY + 42);
        ctx.closePath();
        ctx.fill();

        // Ridge vent at 1/3
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(ridgeX - 16, mY);
        ctx.lineTo(ridgeX - 5, 88);
        ctx.lineTo(ridgeX + 5, 88);
        ctx.lineTo(ridgeX + 16, mY);
        ctx.closePath();
        ctx.fill();

        if (state.showForces) {
          drawArrow(ctx, ridgeX + 22, 82, ridgeX + 115, 82, '#FFFFFF', 3.5, 10);
          drawArrow(ctx, trenchX + 170, 68, trenchX + 85, 68, '#FFFFFF', 3.5, 10);
          drawLabelBadge(ctx, 'แมกมาลอยตัว (แยกตัว)', ridgeX, 40, {
            bg: '#FEF3C7',
            color: '#92400E',
            border: '#F59E0B',
            targetX: ridgeX,
            targetY: 88,
            maxW: W
          });
          drawLabelBadge(ctx, 'เนื้อโลกเย็นตัวจมลง (เขตมุดตัว)', trenchX + 52, 30, {
            bg: '#FEE2E2',
            color: '#991B1B',
            border: '#EF4444',
            targetX: trenchX + 4,
            targetY: 96,
            maxW: W
          });
        }
      }

      drawLabelBadge(ctx, 'แก่นโลก (แหล่งความร้อน)', W / 2, mY + mH + 42, {
        bg: 'rgba(124, 45, 18, 0.92)',
        color: '#FEF08A',
        border: '#F59E0B',
        fontSize: 13,
        maxW: W
      });
      drawLabelBadge(ctx, 'เนื้อโลก (Mantle — เกิดวงจรการพาความร้อน)', mX + 165, mY + 26, {
        bg: 'rgba(15, 23, 42, 0.78)',
        color: '#F8FAFC',
        border: 'rgba(255,255,255,0.35)',
        fontSize: 11.5,
        maxW: W
      });
    }

    function drawBeakerMode() {
      // Bright Science Lab Backdrop
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#F0F9FF');
      bg.addColorStop(0.84, '#E0F2FE');
      bg.addColorStop(1, '#CBD5E1');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Lab bench surface
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(0, 396, W, 6);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(0, 402, W, H - 402);

      const cx = W / 2;
      const bLeft = 305;
      const bRight = 655;
      const bW = bRight - bLeft;
      const bTop = 104;
      const bBot = 314;
      const oilTop = 148;
      const oilH = bBot - oilTop;

      // Tripod stand & wire gauze
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bLeft + 15, bBot + 6);
      ctx.lineTo(bLeft - 14, 396);
      ctx.moveTo(bRight - 15, bBot + 6);
      ctx.lineTo(bRight + 14, 396);
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.fillRect(bLeft - 12, bBot + 2, bW + 24, 8);

      // Alcohol Burner
      ctx.save();
      drawRoundRect(ctx, cx - 44, 354, 88, 42, 12);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
      ctx.fill();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Alcohol liquid inside burner
      drawRoundRect(ctx, cx - 39, 371, 78, 22, 8);
      ctx.fillStyle = '#60A5FA';
      ctx.fill();
      // Metal collar & wick
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(cx - 14, 344, 28, 10);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(cx - 3, 332, 6, 12);

      // Flame when lit
      if (state.burnerOn) {
        const flicker = Math.sin(state.time * 18) * 3;
        const fH = 14 + state.flameLevel * 2.2;
        const fW = 9 + state.flameLevel * 0.9;

        ctx.beginPath();
        ctx.moveTo(cx - fW, 332);
        ctx.quadraticCurveTo(cx - fW * 0.7, 332 - fH * 0.7, cx + flicker * 0.6, 332 - fH);
        ctx.quadraticCurveTo(cx + fW * 0.7, 332 - fH * 0.7, cx + fW, 332);
        ctx.closePath();
        ctx.fillStyle = 'rgba(249, 115, 22, 0.88)';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(cx - fW * 0.5, 332);
        ctx.quadraticCurveTo(cx, 332 - fH * 0.55, cx + fW * 0.5, 332);
        ctx.closePath();
        ctx.fillStyle = '#38BDF8';
        ctx.fill();
      }
      ctx.restore();

      // Vegetable Oil inside Beaker
      const oilG = ctx.createLinearGradient(0, oilTop, 0, bBot);
      oilG.addColorStop(0, '#FEF9C3');
      oilG.addColorStop(1, '#FDE047');
      ctx.fillStyle = oilG;
      ctx.fillRect(bLeft + 4, oilTop, bW - 8, oilH - 4);

      // Thermal glow at center bottom of oil when heated
      const heatRatio = clamp((state.oilTemp - 25) / 60, 0, 1);
      if (heatRatio > 0.02) {
        const tg = ctx.createRadialGradient(cx, bBot - 4, 8, cx, bBot - 50, 145);
        tg.addColorStop(0, `rgba(239, 68, 68, ${0.5 * heatRatio})`);
        tg.addColorStop(0.55, `rgba(249, 115, 22, ${0.28 * heatRatio})`);
        tg.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = tg;
        ctx.fillRect(bLeft + 4, oilTop, bW - 8, oilH - 4);

        // Subtle convection flow guide curves
        ctx.save();
        ctx.globalAlpha = 0.45 * heatRatio;
        drawArrow(ctx, cx, bBot - 22, cx, oilTop + 26, '#DC2626', 3, 10);
        drawArrow(ctx, cx - 22, oilTop + 24, cx - 125, oilTop + 24, '#EA580C', 2.5, 9);
        drawArrow(ctx, cx + 22, oilTop + 24, cx + 125, oilTop + 24, '#EA580C', 2.5, 9);
        drawArrow(ctx, bLeft + 34, oilTop + 34, bLeft + 34, bBot - 28, '#0284C7', 2.5, 9);
        drawArrow(ctx, bRight - 34, oilTop + 34, bRight - 34, bBot - 28, '#0284C7', 2.5, 9);
        ctx.restore();
      }

      // Suspended Spice / Sawdust Particles
      beakerTracers.forEach((p) => {
        const px = bLeft + 10 + p.u * (bW - 20);
        const py = oilTop + 8 + p.v * (oilH - 18);
        ctx.fillStyle = '#9A3412';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Two Floating Foam Plates on Oil Surface
      const foamW = 48;
      const foamH = 14;
      const foamY = oilTop - 8;
      [-1, 1].forEach((side, idx) => {
        const fx = cx + side * state.foamSep - foamW / 2;
        drawRoundRect(ctx, fx, foamY, foamW, foamH, 4);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#0F172A';
        ctx.font = `700 10px ${FONT_FAMILY}`;
        ctx.textAlign = 'center';
        ctx.fillText(idx === 0 ? 'โฟม A' : 'โฟม B', fx + foamW / 2, foamY + 10);
      });

      // Beaker Glass Outline & mL Graduations
      ctx.save();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bLeft - 8, bTop);
      ctx.lineTo(bLeft, bTop + 12);
      ctx.lineTo(bLeft, bBot);
      ctx.lineTo(bRight, bBot);
      ctx.lineTo(bRight, bTop + 12);
      ctx.lineTo(bRight + 8, bTop);
      ctx.stroke();

      // Graduations (200 - 1000 mL)
      ctx.fillStyle = '#334155';
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.textAlign = 'right';
      [200, 400, 600, 800, 1000].forEach((ml, i) => {
        const gy = bBot - 32 - i * 38;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(bRight - 14, gy);
        ctx.lineTo(bRight, gy);
        ctx.stroke();
        ctx.fillText(`${ml} mL`, bRight - 18, gy + 3);
      });
      ctx.restore();

      // Lab Thermometer on Left
      const thX = 235;
      drawRoundRect(ctx, thX - 9, 130, 18, 170, 9);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      const mercH = clamp(((state.oilTemp - 20) / 85) * 145, 14, 145);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(thX - 3, 290 - mercH, 6, mercH);
      ctx.beginPath();
      ctx.arc(thX, 298, 11, 0, Math.PI * 2);
      ctx.fill();
      drawLabelBadge(ctx, `${state.oilTemp.toFixed(1)} °C`, thX, 114, {
        bg: '#FEF2F2',
        color: '#991B1B',
        border: '#EF4444',
        fontSize: 11.5,
        maxW: W
      });

      // Analogy Comparison Callouts
      if (state.showAnalogy) {
        drawLabelBadge(ctx, 'แผ่นโฟม = แผ่นธรณีภาค', cx, 78, {
          bg: '#E0F2FE',
          color: '#075985',
          border: '#0284C7',
          targetX: cx - state.foamSep,
          targetY: foamY,
          maxW: W
        });
        drawLabelBadge(ctx, 'น้ำมันพืช + ผงวัสดุ = เนื้อโลกที่พาความร้อน', 812, 232, {
          bg: '#FEF9C3',
          color: '#854D0E',
          border: '#EAB308',
          targetX: bRight - 4,
          targetY: 232,
          maxW: W
        });
        drawLabelBadge(ctx, 'ตะเกียงแอลกอฮอล์ = ความร้อนจากแก่นโลก', 790, 368, {
          bg: '#FFEDD5',
          color: '#9A3412',
          border: '#F97316',
          targetX: cx + 46,
          targetY: 368,
          maxW: W
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (state.mode === 'mantle') drawMantleMode();
      else drawBeakerMode();
    }

    const loop = createLoop(
      canvas,
      () => (state.mode === 'mantle' ? state.playing : true),
      step,
      draw
    );

    el.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        el.tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        state.mode = tab.dataset.mode;
        el.ctrlMantle.hidden = state.mode !== 'mantle';
        el.ctrlBeaker.hidden = state.mode !== 'beaker';
        updateTelemetry();
        loop.renderNow();
      });
    });

    el.playBtn.addEventListener('click', () => {
      state.playing = !state.playing;
      el.playBtn.textContent = state.playing ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
    });
    el.resetBtn.addEventListener('click', () => {
      resetMantle();
      loop.renderNow();
    });
    el.heat.addEventListener('input', (e) => {
      state.heat = Number(e.target.value);
      el.heatVal.textContent = `${state.heat}%`;
      updateTelemetry();
      loop.renderNow();
    });
    el.cells.addEventListener('change', (e) => {
      state.numCells = Number(e.target.value);
      resetMantle();
      updateTelemetry();
      loop.renderNow();
    });
    el.showArrows.addEventListener('change', (e) => {
      state.showArrows = e.target.checked;
      loop.renderNow();
    });
    el.showThermal.addEventListener('change', (e) => {
      state.showThermal = e.target.checked;
      loop.renderNow();
    });
    el.showForces.addEventListener('change', (e) => {
      state.showForces = e.target.checked;
      loop.renderNow();
    });

    el.burnerBtn.addEventListener('click', () => {
      state.burnerOn = !state.burnerOn;
      el.burnerBtn.textContent = state.burnerOn ? '🧯 ดับไฟตะเกียง' : '🔥 จุดไฟตะเกียงแอลกอฮอล์';
      el.burnerBtn.classList.toggle('danger', state.burnerOn);
      updateTelemetry();
      loop.renderNow();
    });
    el.resetFoamBtn.addEventListener('click', () => {
      resetFoam();
      updateTelemetry();
      loop.renderNow();
    });
    el.flame.addEventListener('input', (e) => {
      state.flameLevel = Number(e.target.value);
      el.flameVal.textContent = `ระดับ ${state.flameLevel}`;
      updateTelemetry();
    });
    el.showAnalogy.addEventListener('change', (e) => {
      state.showAnalogy = e.target.checked;
      loop.renderNow();
    });

    updateTelemetry();
  }

  // ==========================================================
  // MODULE 3: PLATE BOUNDARY TYPES (6 INTERACTIVE SCENARIOS)
  // ==========================================================
  function initBoundariesSim() {
    const canvas = document.getElementById('pbCanvas');
    if (!canvas) return;

    const { ctx, W, H } = setupHiDPICanvas(canvas, 960, 460);

    const el = {
      tabs: document.querySelectorAll('#pbTabs .sim-tab'),
      playBtn: document.getElementById('pbPlayBtn'),
      resetBtn: document.getElementById('pbResetBtn'),
      quakeBtn: document.getElementById('pbQuakeBtn'),
      time: document.getElementById('pbTime'),
      timeVal: document.getElementById('pbTimeVal'),
      speed: document.getElementById('pbSpeed'),
      speedVal: document.getElementById('pbSpeedVal'),
      showLabels: document.getElementById('pbShowLabels'),
      showQuakes: document.getElementById('pbShowQuakes'),
      showVectors: document.getElementById('pbShowVectors'),
      factForce: document.getElementById('pbFactForce'),
      factLandform: document.getElementById('pbFactLandform'),
      factHazard: document.getElementById('pbFactHazard'),
      factExample: document.getElementById('pbFactExample'),
      insight: document.getElementById('pbInsight')
    };

    const BOUNDARY_META = {
      'div-oo': {
        force: 'แรงดึง (Tension Force)',
        landform: 'สันเขากลางสมุทร (Mid-Ocean Ridge)',
        hazard: 'แผ่นดินไหวตื้น, ภูเขาไฟปะทุใต้น้ำ',
        example: 'สันเขากลางมหาสมุทรแอตแลนติก',
        insight: (p) => `แผ่นธรณีมหาสมุทรแยกออกจากกันแล้ว ${Math.round(p * 400)} กม. แมกมาแทรกดันขึ้นมาแข็งตัวเป็นหินบะซอลต์ใหม่ ขยายพื้นมหาสมุทรออกไปทั้งสองฝั่ง`
      },
      'div-cc': {
        force: 'แรงดึง (Tension Force)',
        landform: 'หุบเขาทรุด (Rift Valley) → ทะเลเกิดใหม่',
        hazard: 'แผ่นดินไหวตื้น, ภูเขาไฟตามแนวรอยแตก',
        example: 'หุบเขาทรุดแอฟริกาตะวันออก, ทะเลแดง',
        insight: (p) => {
          if (p < 0.34) return 'ระยะที่ 1 (โก่งตัวและยืดออก): แมกมาจากฐานธรณีภาคดันแผ่นธรณีทวีปให้โก่งตัวขึ้นและเริ่มเกิดรอยเลื่อนปกติ';
          if (p < 0.68) return 'ระยะที่ 2 (หุบเขาทรุด): เปลือกโลกทวีปตอนบนยืดบางและทรุดตัวลงเกิดเป็นหุบเขาทรุดขนาดใหญ่ (เช่น หุบเขาทรุดแอฟริกาตะวันออก)';
          return 'ระยะที่ 3 (มหาสมุทรเกิดใหม่): แผ่นทวีปแยกขาดจากกัน น้ำทะเลไหลเข้ามาท่วมและเริ่มมีหินบะซอลต์เกิดใหม่ตรงกลาง (เช่น ทะเลแดง)';
        }
      },
      'conv-oo': {
        force: 'แรงอัด (Compression Force)',
        landform: 'ร่องลึกก้นสมุทร + หมู่เกาะภูเขาไฟรูปโค้ง (Island Arc)',
        hazard: 'แผ่นดินไหวระดับตื้นถึงลึก, ภูเขาไฟระเบิดรุนแรง',
        example: 'หมู่เกาะญี่ปุ่น, มาเรียนา, อินโดนีเซีย',
        insight: (p) => p < 0.35
          ? 'แผ่นธรณีมหาสมุทรที่มีอายุมากและความหนาแน่นมากกว่าเริ่มมุดตัวลงใต้แผ่นมหาสมุทรอีกแผ่น เกิดร่องลึกก้นสมุทรบริเวณเขตมุดตัว'
          : 'แผ่นที่มุดตัวลึกเข้าสู่ฐานธรณีภาคเกิดการหลอมเหลวเป็นแมกมาพุ่งขึ้นสู่ผิวน้ำ สะสมตัวเป็นหมู่เกาะภูเขาไฟรูปโค้งเหนือระดับน้ำทะเล'
      },
      'conv-oc': {
        force: 'แรงอัด (Compression Force)',
        landform: 'ร่องลึกก้นสมุทร + แนวภูเขาไฟชายฝั่ง (Volcanic Arc)',
        hazard: 'แผ่นดินไหวรุนแรง (แนว Benioff), ภูเขาไฟบนขอบทวีป',
        example: 'เทือกเขาแอนดีส, ร่องลึกก้นสมุทรเปรู-ชิลี',
        insight: (p) => p < 0.35
          ? 'แผ่นธรณีมหาสมุทรที่มีความหนาแน่นมากกว่ามุดตัวลงใต้แผ่นธรณีทวีป เกิดร่องลึกก้นสมุทรนอกชายฝั่ง'
          : 'การหลอมเหลวในเขตมุดตัวสร้างแมกมาแทรกตัวผ่านเปลือกโลกทวีป พุ่งปะทุเป็นแนวภูเขาไฟชายฝั่ง (เช่น แนวเทือกเขาแอนดีส)'
      },
      'conv-cc': {
        force: 'แรงอัด (Compression Force)',
        landform: 'แนวเทือกเขาสูง + ชั้นหินคดโค้ง (Fold Mountain)',
        hazard: 'แผ่นดินไหวตื้นรุนแรงมาก (ไม่เกิดภูเขาไฟปะทุ)',
        example: 'เทือกเขาหิมาลัย (แผ่นอินเดีย-ออสเตรเลีย + ยูเรเซีย)',
        insight: (p) => p < 0.3
          ? 'แผ่นธรณีทวีปทั้งสองเคลื่อนที่เข้าหากัน เนื่องจากมีความหนาแน่นต่ำและหนาใกล้เคียงกันจึงไม่มุดตัวลงลึก'
          : `เปลือกโลกทวีปชนกันอย่างรุนแรง ชั้นหินตะกอนบีบอัดเกิดเป็นชั้นหินคดโค้ง (Fold) และโก่งดันตัวสูงขึ้นเป็นแนวเทือกเขาหิมาลัย`
      },
      'transform': {
        force: 'แรงเฉือน (Shear Force)',
        landform: 'แนวรอยเลื่อนขนาดใหญ่ (Transform Fault)',
        hazard: 'แผ่นดินไหวระดับตื้นรุนแรง (ไม่มีภูเขาไฟ/ไม่สร้างทำลายแผ่น)',
        example: 'รอยเลื่อนซานแอนเดรียส, รอยเลื่อนอัลไพน์',
        insight: () => 'แผ่นธรณีสองแผ่นเลื่อนผ่านกันในแนวราบ แรงเสียดทานทำให้สะสมความเค้นจนแผ่นหินโค้งงอ เมื่อหลุดลั่นจะเกิดแผ่นดินไหวและทำให้แม่น้ำ/ถนนเลื่อนหลุดออกจากแนวเดิม'
      }
    };

    const state = {
      type: 'div-oo',
      playing: true,
      progress: 0.35, // 0..1
      speed: 5,
      showLabels: true,
      showQuakes: true,
      showVectors: true,
      quakes: [],
      quakeTimer: 0,
      time: 0,
      // Transform stick-slip physics
      strain: 0.35,
      slipOffset: 16,
      slipFlash: 0,
      shockwaves: []
    };

    function spawnQuake(x, y, depthRatio = 0.2) {
      if (!state.showQuakes) return;
      const color = depthRatio < 0.35 ? '#FACC15' : depthRatio < 0.7 ? '#F97316' : '#EF4444';
      state.quakes.push({ x, y, r: 2, maxR: 18 + Math.random() * 12, color, alpha: 1 });
    }

    function triggerTransformSlip() {
      const jump = 10 + state.strain * 16;
      state.slipOffset = (state.slipOffset + jump) % 130;
      state.strain = 0;
      state.slipFlash = 1.0;
      state.shockwaves.push({ r: 6, alpha: 1 });
      spawnQuake(480, 215, 0.15);
      spawnQuake(480, 250, 0.2);
    }

    function applyMetaUI() {
      const meta = BOUNDARY_META[state.type];
      el.factForce.textContent = meta.force;
      el.factLandform.textContent = meta.landform;
      el.factHazard.textContent = meta.hazard;
      el.factExample.textContent = meta.example;
      el.quakeBtn.hidden = state.type !== 'transform';
      el.insight.textContent = meta.insight(state.progress);
      el.timeVal.textContent = state.type === 'transform'
        ? `เลื่อน ${Math.round(state.slipOffset)} ม.`
        : `${(state.progress * 50).toFixed(1)} ล้านปี`;
    }

    function step(dt) {
      state.time += dt;

      if (state.playing) {
        if (state.type === 'transform') {
          state.strain += (state.speed / 5) * 0.24 * dt;
          if (state.strain >= 1.0) {
            triggerTransformSlip();
          }
          state.progress = (state.slipOffset / 130);
        } else {
          state.progress += (state.speed / 5) * 0.085 * dt;
          if (state.progress > 1) state.progress = 0;
        }
        el.time.value = Math.round(state.progress * 100);
        applyMetaUI();
      }

      if (state.slipFlash > 0) state.slipFlash = Math.max(0, state.slipFlash - dt * 2.5);
      state.shockwaves.forEach((s) => {
        s.r += dt * 160;
        s.alpha -= dt * 1.4;
      });
      state.shockwaves = state.shockwaves.filter((s) => s.alpha > 0);

      // Update earthquakes
      state.quakes.forEach((q) => {
        q.r += dt * 24;
        q.alpha = Math.max(0, 1 - q.r / q.maxR);
      });
      state.quakes = state.quakes.filter((q) => q.alpha > 0);

      state.quakeTimer += dt;
      if (state.playing && state.quakeTimer > 0.65) {
        state.quakeTimer = 0;
        if (state.type === 'div-oo') spawnQuake(480 + (Math.random() - 0.5) * 28, 232 + Math.random() * 20, 0.1);
        else if (state.type === 'div-cc') spawnQuake(480 + (Math.random() - 0.5) * 90, 210 + Math.random() * 28, 0.15);
        else if (state.type === 'conv-oo') {
          const d = Math.random();
          spawnQuake(395 + d * 175, 222 + d * 155, d);
        } else if (state.type === 'conv-oc') {
          const d = Math.random();
          spawnQuake(390 + d * 195, 228 + d * 150, d);
        } else if (state.type === 'conv-cc') {
          spawnQuake(480 + (Math.random() - 0.5) * 140, 185 + Math.random() * 60, 0.2);
        }
      }
    }

    function drawSkyOceanMantle(oceanTopY = 128, mantleTopY = 278) {
      const sky = ctx.createLinearGradient(0, 0, 0, oceanTopY);
      sky.addColorStop(0, '#E0F2FE');
      sky.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, oceanTopY);

      const ocean = ctx.createLinearGradient(0, oceanTopY, 0, mantleTopY);
      ocean.addColorStop(0, '#0284C7');
      ocean.addColorStop(1, '#0C4A6E');
      ctx.fillStyle = ocean;
      ctx.fillRect(0, oceanTopY, W, mantleTopY - oceanTopY);

      const mantle = ctx.createLinearGradient(0, mantleTopY, 0, H);
      mantle.addColorStop(0, '#B91C1C');
      mantle.addColorStop(0.55, '#DC2626');
      mantle.addColorStop(1, '#7C2D12');
      ctx.fillStyle = mantle;
      ctx.fillRect(0, mantleTopY, W, H - mantleTopY);
    }

    function drawQuakes() {
      if (!state.showQuakes) return;
      state.quakes.forEach((q) => {
        ctx.save();
        ctx.strokeStyle = q.color;
        ctx.globalAlpha = q.alpha;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = q.color;
        ctx.beginPath();
        ctx.arc(q.x, q.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // 1. Ocean - Ocean Divergent (New basalt extrudes at center ridge and pushes older crust outward)
    function drawDivOO() {
      drawSkyOceanMantle(115, 290);
      const cx = W / 2;
      const split = state.progress * 260;
      const bandW = 44;
      const bandColors = ['#1E3A8A', '#0F172A', '#1D4ED8', '#1E293B'];

      // Asthenosphere rising plume
      const pg = ctx.createRadialGradient(cx, 320, 10, cx, 330, 210);
      pg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      pg.addColorStop(0.5, 'rgba(249, 115, 22, 0.5)');
      pg.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = pg;
      ctx.fillRect(cx - 230, 210, 460, 250);

      [-1, 1].forEach((side) => {
        // Original older oceanic crust pushed outward from cx ± split
        const oldStart = cx + side * split;
        const oldEnd = side < 0 ? 0 : W;
        ctx.fillStyle = '#334155';
        ctx.fillRect(Math.min(oldStart, oldEnd), 222, Math.abs(oldEnd - oldStart), 66);

        // Moving geological block markers on the older outer crust so outward push is clearly visible
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = 2;
        for (let off = 45; off < 460; off += 50) {
          const sx = cx + side * (split + off);
          if (sx > 0 && sx < W) {
            ctx.beginPath();
            ctx.moveTo(sx, 224);
            ctx.lineTo(sx, 286);
            ctx.stroke();
          }
        }
        ctx.restore();

        // Newly formed basalt bands emerging at cx (d = 0) and moving outward toward split
        const numBands = Math.ceil(split / bandW);
        for (let k = 0; k < numBands; k++) {
          const dOuter = split - k * bandW;
          const dInner = Math.max(0, split - (k + 1) * bandW);
          if (dOuter <= dInner) continue;

          const xA = cx + side * dInner;
          const xB = cx + side * dOuter;
          ctx.fillStyle = bandColors[k % bandColors.length];
          ctx.fillRect(Math.min(xA, xB), 222, Math.abs(xB - xA), 66);

          // Glowing fresh cooling basalt right next to the central magma conduit
          if (dInner === 0) {
            const freshW = Math.min(10, dOuter);
            const fxA = cx + side * 0;
            const fxB = cx + side * freshW;
            ctx.fillStyle = 'rgba(249, 115, 22, 0.55)';
            ctx.fillRect(Math.min(fxA, fxB), 222, Math.abs(fxB - fxA), 66);
          }

          // Dividing hairline between consecutive bands that translates outward with dOuter
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(xB, 222);
          ctx.lineTo(xB, 288);
          ctx.stroke();
        }
      });

      // Elevated Mid-Ocean Ridge Volcano Slope + Glowing Rift
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(cx - 70, 222);
      ctx.lineTo(cx - 12, 188);
      ctx.lineTo(cx - 5, 198);
      ctx.lineTo(cx + 5, 198);
      ctx.lineTo(cx + 12, 188);
      ctx.lineTo(cx + 70, 222);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(cx - 7, 198);
      ctx.lineTo(cx + 7, 198);
      ctx.lineTo(cx + 26, H);
      ctx.lineTo(cx - 26, H);
      ctx.closePath();
      ctx.fill();

      if (state.showVectors) {
        drawArrow(ctx, cx - 38, 174, cx - 155, 174, '#FFFFFF', 4, 12);
        drawArrow(ctx, cx + 38, 174, cx + 155, 174, '#FFFFFF', 4, 12);
        drawArrow(ctx, cx, 420, cx, 325, '#FEF08A', 4, 12);
        drawArrow(ctx, cx - 35, 345, cx - 165, 345, '#FDE047', 3.5, 11);
        drawArrow(ctx, cx + 35, 345, cx + 165, 345, '#FDE047', 3.5, 11);
      }

      if (state.showLabels) {
        drawLabelBadge(ctx, 'สันเขากลางสมุทร (Mid-Ocean Ridge)', cx, 144, {
          bg: '#FEF3C7', color: '#92400E', border: '#F59E0B', targetX: cx, targetY: 192, maxW: W
        });
        drawLabelBadge(ctx, 'หินเกิดใหม่ตรงกลาง', cx - 145, 256, {
          bg: '#E0F2FE', color: '#075985', border: '#0284C7', targetX: cx - 14, targetY: 256, maxW: W
        });
        drawLabelBadge(ctx, 'เปลือกโลกเดิมถูกดันออกด้านข้าง', cx + 295, 256, {
          bg: '#F1F5F9', color: '#1E293B', border: '#64748B', maxW: W
        });
        drawLabelBadge(ctx, 'แมกมาแทรกตัวจากฐานธรณีภาค', cx, 400, {
          bg: 'rgba(124,45,18,0.92)', color: '#FEF08A', border: '#F97316', maxW: W
        });
      }
    }

    // 2. Continent - Continent Divergent (3 Stages: Upwarp -> Rift Valley -> Red Sea)
    function drawDivCC() {
      const sky = ctx.createLinearGradient(0, 0, 0, 210);
      sky.addColorStop(0, '#E0F2FE');
      sky.addColorStop(1, '#F0F9FF');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 230);

      const mantle = ctx.createLinearGradient(0, 230, 0, H);
      mantle.addColorStop(0, '#B91C1C');
      mantle.addColorStop(1, '#7C2D12');
      ctx.fillStyle = mantle;
      ctx.fillRect(0, 230, W, H - 230);

      const cx = W / 2;
      const p = state.progress;
      const domeY = Math.sin(clamp(p * 3, 0, 1) * Math.PI) * 18;
      const gap = Math.max(0, (p - 0.18) / 0.82) * 180;
      const drop = clamp((p - 0.2) / 0.45, 0, 1) * 58;

      // Mantle upwelling plume
      const pg = ctx.createRadialGradient(cx, 310, 12, cx, 320, 210);
      pg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      pg.addColorStop(1, 'rgba(185, 28, 28, 0)');
      ctx.fillStyle = pg;
      ctx.fillRect(cx - 220, 200, 440, 260);

      // Flooded seawater in Stage 3 (Red Sea stage)
      if (p > 0.62) {
        const floodW = gap * 1.15;
        ctx.fillStyle = '#0284C7';
        ctx.fillRect(cx - floodW, 178, floodW * 2, 74);
        // Nascent basaltic ocean floor in Stage 3
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(cx - gap * 0.72, 234, gap * 1.44, 34);
      }

      // Left and Right Continental Crust Halves
      [-1, 1].forEach((side) => {
        const innerX = cx + side * gap * 0.65;
        const outerX = side < 0 ? 0 : W;

        // Granitic crust + top soil
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.moveTo(outerX, 170);
        ctx.lineTo(innerX - side * 50, 170 - domeY);
        ctx.lineTo(innerX, 170 - domeY + drop * 0.55);
        ctx.lineTo(innerX + side * 20, 275);
        ctx.lineTo(outerX, 275);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#65A30D';
        ctx.beginPath();
        ctx.moveTo(outerX, 162);
        ctx.lineTo(innerX - side * 50, 162 - domeY);
        ctx.lineTo(innerX, 162 - domeY + drop * 0.55);
        ctx.lineTo(innerX, 174 - domeY + drop * 0.55);
        ctx.lineTo(innerX - side * 50, 174 - domeY);
        ctx.lineTo(outerX, 174);
        ctx.closePath();
        ctx.fill();
      });

      // Central Graben block dropping down in Rift Valley stage
      if (p > 0.15 && p < 0.78) {
        const gW = 45 + gap * 0.55;
        ctx.fillStyle = '#92400E';
        ctx.fillRect(cx - gW, 175 + drop, gW * 2, 70);
        ctx.fillStyle = '#65A30D';
        ctx.fillRect(cx - gW, 170 + drop, gW * 2, 10);
      }

      // Central magma dike
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(cx - 8, 222 + (p < 0.65 ? drop * 0.5 : 14));
      ctx.lineTo(cx + 8, 222 + (p < 0.65 ? drop * 0.5 : 14));
      ctx.lineTo(cx + 26, H);
      ctx.lineTo(cx - 26, H);
      ctx.closePath();
      ctx.fill();

      if (state.showVectors) {
        drawArrow(ctx, cx - 55, 130, cx - 175, 130, '#0F172A', 4, 12);
        drawArrow(ctx, cx + 55, 130, cx + 175, 130, '#0F172A', 4, 12);
      }

      if (state.showLabels) {
        const stageTitle = p < 0.34 ? 'ระยะโก่งตัว (เริ่มแยก)' : p < 0.68 ? 'หุบเขาทรุด (Rift Valley)' : 'ทะเลเกิดใหม่ (เช่น ทะเลแดง)';
        drawLabelBadge(ctx, stageTitle, cx, 100, {
          bg: '#E3F2FD', color: '#0D47A1', border: '#1565C0', targetX: cx, targetY: 182, maxW: W
        });
        drawLabelBadge(ctx, 'แผ่นธรณีทวีป', 140, 215, {
          bg: '#ECFDF5', color: '#065F46', border: '#10B981', maxW: W
        });
        drawLabelBadge(ctx, 'แผ่นธรณีทวีป', W - 140, 215, {
          bg: '#ECFDF5', color: '#065F46', border: '#10B981', maxW: W
        });
      }
    }

    // 3. Ocean - Ocean Convergent (Trench + Island Arc)
    function drawConvOO() {
      drawSkyOceanMantle(138, 282);

      // Left oceanic plate bending & subducting downward
      const slabShift = state.progress * 60;
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(0, 218);
      ctx.lineTo(380, 218);
      ctx.quadraticCurveTo(435, 224, 595, 395 + slabShift * 0.35);
      ctx.lineTo(565, 425 + slabShift * 0.35);
      ctx.quadraticCurveTo(410, 270, 370, 272);
      ctx.lineTo(0, 272);
      ctx.closePath();
      ctx.fill();

      // Right overriding oceanic plate
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.moveTo(415, 232);
      ctx.lineTo(W, 218);
      ctx.lineTo(W, 272);
      ctx.lineTo(445, 272);
      ctx.closePath();
      ctx.fill();

      // Flux melting magma diapirs & Island Arc growth
      const islandH = 22 + state.progress * 96;
      const arcX = 635;
      for (let m = 0; m < 3; m++) {
        const my = 325 - m * 42 - ((state.time * 18 + m * 20) % 28);
        ctx.fillStyle = 'rgba(249, 115, 22, 0.85)';
        ctx.beginPath();
        ctx.ellipse(arcX - 18 + m * 10, my, 12, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Volcanic Island cone
      ctx.fillStyle = '#44403C';
      ctx.beginPath();
      ctx.moveTo(arcX - 75, 225);
      ctx.lineTo(arcX - 12, 225 - islandH);
      ctx.lineTo(arcX + 12, 225 - islandH);
      ctx.lineTo(arcX + 75, 225);
      ctx.closePath();
      ctx.fill();

      // Volcano crater & ash plume once emergent
      const peakY = 225 - islandH;
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(arcX - 9, peakY - 2, 18, 5);
      if (peakY < 138) {
        for (let s = 0; s < 4; s++) {
          const sy = peakY - 12 - ((state.time * 22 + s * 14) % 52);
          ctx.fillStyle = `rgba(100, 116, 139, ${0.65 - (peakY - sy) / 90})`;
          ctx.beginPath();
          ctx.arc(arcX + Math.sin(sy * 0.12) * 8, sy, 8 + s * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (state.showVectors) {
        drawArrow(ctx, 135, 194, 295, 194, '#FFFFFF', 4, 12);
        drawArrow(ctx, 845, 194, 710, 194, '#FFFFFF', 4, 12);
        drawArrow(ctx, 455, 268, 540, 355, '#FEF08A', 3.5, 10);
      }

      if (state.showLabels) {
        drawLabelBadge(ctx, 'ร่องลึกก้นสมุทร (Trench)', 398, 170, {
          bg: '#FEE2E2', color: '#991B1B', border: '#EF4444', targetX: 404, targetY: 228, maxW: W
        });
        drawLabelBadge(ctx, 'หมู่เกาะภูเขาไฟรูปโค้ง (Island Arc)', arcX, Math.min(peakY - 28, 92), {
          bg: '#FFEDD5', color: '#9A3412', border: '#F97316', targetX: arcX, targetY: peakY, maxW: W
        });
        drawLabelBadge(ctx, 'เขตมุดตัว (Subduction Zone)', 510, 412, {
          bg: 'rgba(15,23,42,0.88)', color: '#FEF08A', border: '#F59E0B', maxW: W
        });
      }
    }

    // 4. Ocean - Continent Convergent (Trench + Coastal Volcanic Arc)
    function drawConvOC() {
      drawSkyOceanMantle(135, 290);

      // Keep ocean only over left half; extend matching sky gradient over continental half
      const contSky = ctx.createLinearGradient(0, 0, 0, 168);
      contSky.addColorStop(0, '#E0F2FE');
      contSky.addColorStop(1, '#BAE6FD');
      ctx.fillStyle = contSky;
      ctx.fillRect(438, 0, W - 438, 168);

      // Left oceanic plate subducting beneath continent
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(0, 224);
      ctx.lineTo(375, 224);
      ctx.quadraticCurveTo(425, 232, 610, 412);
      ctx.lineTo(575, 438);
      ctx.quadraticCurveTo(405, 274, 365, 274);
      ctx.lineTo(0, 274);
      ctx.closePath();
      ctx.fill();

      // Right overriding thick Continental Lithosphere
      ctx.fillStyle = '#92400E';
      ctx.beginPath();
      ctx.moveTo(410, 238);
      ctx.lineTo(445, 166);
      ctx.lineTo(W, 166);
      ctx.lineTo(W, 290);
      ctx.lineTo(475, 290);
      ctx.closePath();
      ctx.fill();

      // Top vegetation layer on continent
      ctx.fillStyle = '#65A30D';
      ctx.beginPath();
      ctx.moveTo(435, 178);
      ctx.lineTo(445, 162);
      ctx.lineTo(W, 162);
      ctx.lineTo(W, 178);
      ctx.closePath();
      ctx.fill();

      // Coastal Volcanic Arc growing with progress
      const mH = 42 + state.progress * 55;
      const vX = 630;
      ctx.fillStyle = '#57534E';
      ctx.beginPath();
      ctx.moveTo(vX - 78, 164);
      ctx.lineTo(vX - 10, 164 - mH);
      ctx.lineTo(vX + 10, 164 - mH);
      ctx.lineTo(vX + 78, 164);
      ctx.closePath();
      ctx.fill();

      // Magma conduit from subducting slab up through continent
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(540, 336);
      ctx.lineTo(vX - 6, 164 - mH);
      ctx.lineTo(vX + 6, 164 - mH);
      ctx.lineTo(570, 336);
      ctx.closePath();
      ctx.fill();

      // Smoke plume
      for (let s = 0; s < 4; s++) {
        const sy = 152 - mH - ((state.time * 20 + s * 14) % 48);
        ctx.fillStyle = 'rgba(100, 116, 139, 0.55)';
        ctx.beginPath();
        ctx.arc(vX + Math.sin(sy * 0.1) * 7, sy, 7 + s * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (state.showVectors) {
        drawArrow(ctx, 130, 198, 290, 198, '#FFFFFF', 4, 12);
        drawArrow(ctx, 845, 135, 725, 135, '#0F172A', 4, 12);
      }

      if (state.showLabels) {
        drawLabelBadge(ctx, 'ร่องลึกก้นสมุทร (เช่น เปรู-ชิลี)', 388, 166, {
          bg: '#FEE2E2', color: '#991B1B', border: '#EF4444', targetX: 398, targetY: 232, maxW: W
        });
        drawLabelBadge(ctx, 'แนวภูเขาไฟชายฝั่ง (เช่น เทือกเขาแอนดีส)', vX + 45, 58, {
          bg: '#FFEDD5', color: '#9A3412', border: '#F97316', targetX: vX, targetY: 164 - mH, maxW: W
        });
        drawLabelBadge(ctx, 'แผ่นมหาสมุทร (หนาแน่นกว่า)', 155, 250, {
          bg: '#E0F2FE', color: '#075985', border: '#0284C7', maxW: W
        });
        drawLabelBadge(ctx, 'แผ่นทวีป', 825, 232, {
          bg: '#ECFDF5', color: '#065F46', border: '#10B981', maxW: W
        });
      }
    }

    // 5. Continent - Continent Convergent (Folded Rock Strata & Himalayan Uplift)
    function drawConvCC() {
      const sky = ctx.createLinearGradient(0, 0, 0, 215);
      sky.addColorStop(0, '#DBEAFE');
      sky.addColorStop(1, '#F0F9FF');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 225);

      const mantle = ctx.createLinearGradient(0, 225, 0, H);
      mantle.addColorStop(0, '#B91C1C');
      mantle.addColorStop(1, '#7C2D12');
      ctx.fillStyle = mantle;
      ctx.fillRect(0, 225, W, H - 225);

      const cx = W / 2;
      const p = state.progress;
      const uplift = p * 112;
      const rootDepth = p * 72;

      // Deformed Continental Crust + Isostatic Crustal Root
      ctx.fillStyle = '#78350F';
      ctx.beginPath();
      ctx.moveTo(0, 178);
      for (let x = 0; x <= W; x += 12) {
        const dist = Math.abs(x - cx);
        const bell = Math.exp(-Math.pow(dist / 165, 2));
        const peak = bell * uplift + Math.sin(dist * 0.055) * bell * 16 * p;
        ctx.lineTo(x, 178 - peak);
      }
      ctx.lineTo(W, 290);
      for (let x = W; x >= 0; x -= 12) {
        const dist = Math.abs(x - cx);
        const root = Math.exp(-Math.pow(dist / 150, 2)) * rootDepth;
        ctx.lineTo(x, 290 + root);
      }
      ctx.closePath();
      ctx.fill();

      // Multi-colored Sedimentary Strata demonstrating Folded Rocks (ชั้นหินคดโค้ง)
      const strataColors = ['#D97706', '#FBBF24', '#94A3B8', '#65A30D'];
      strataColors.forEach((col, idx) => {
        const baseOff = 78 - idx * 24;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 8) {
          const dist = Math.abs(x - cx);
          const bell = Math.exp(-Math.pow(dist / 165, 2));
          const foldWave = Math.cos(dist * 0.065) * 18 * p * bell;
          const arch = bell * uplift * (0.95 - idx * 0.04);
          const y = 178 + baseOff - arch + foldWave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = col;
        ctx.lineWidth = 14;
        ctx.stroke();
      });

      // Snow caps on Himalayan peaks once high enough
      if (uplift > 45) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx - 58, 178 - uplift * 0.72);
        ctx.lineTo(cx, 178 - uplift - 8);
        ctx.lineTo(cx + 58, 178 - uplift * 0.72);
        ctx.quadraticCurveTo(cx, 178 - uplift * 0.56, cx - 58, 178 - uplift * 0.72);
        ctx.closePath();
        ctx.fill();
      }

      if (state.showVectors) {
        drawArrow(ctx, 90, 142, 240, 142, '#0F172A', 4.5, 12);
        drawArrow(ctx, W - 90, 142, W - 240, 142, '#0F172A', 4.5, 12);
      }

      if (state.showLabels) {
        drawLabelBadge(ctx, 'แนวเทือกเขาสูง (เช่น เทือกเขาหิมาลัย)', cx, 42, {
          bg: '#E3F2FD', color: '#0D47A1', border: '#1565C0', targetX: cx, targetY: Math.max(66, 176 - uplift), maxW: W
        });
        drawLabelBadge(ctx, 'ชั้นหินคดโค้ง (Fold) จากแรงอัด', cx - 190, 295, {
          bg: '#FEF3C7', color: '#92400E', border: '#F59E0B', targetX: cx - 75, targetY: 205, maxW: W
        });
        drawLabelBadge(ctx, 'ไม่มีการมุดตัวลึก / ไม่มีภูเขาไฟ', cx + 215, 345, {
          bg: '#FEE2E2', color: '#991B1B', border: '#EF4444', maxW: W
        });
      }
    }

    // 6. Transform Boundary (2.5D Isometric Block Cutaway + Stick-Slip Faulting)
    function drawTransform() {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#F1F5F9');
      bg.addColorStop(1, '#E2E8F0');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const cx = W / 2;
      const slide = (state.slipOffset - 60) * 0.52;
      const elasticBend = state.strain * 16;
      // Unit vector parallel to oblique fault trace (dxTop=70, dyTop=-78)
      const faultLen = Math.hypot(70, -78);
      const dirX = 70 / faultLen;
      const dirY = -78 / faultLen;

      // Draw a 2.5D block helper (both blocks translate strictly parallel to the fault plane)
      const drawPlateBlock = (isLeft) => {
        const shiftX = isLeft ? slide * dirX : -slide * dirX;
        const shiftY = isLeft ? slide * dirY : -slide * dirY;

        ctx.save();
        ctx.translate(shiftX, shiftY);

        const x0 = isLeft ? 150 : cx + 3;
        const x1 = isLeft ? cx - 3 : 810;
        const dxTop = 70;
        const dyTop = -78;
        const frontY = 232;
        const wallH = 128;

        // Top surface terrain
        ctx.beginPath();
        ctx.moveTo(x0, frontY);
        ctx.lineTo(x1, frontY);
        ctx.lineTo(x1 + dxTop, frontY + dyTop);
        ctx.lineTo(x0 + dxTop, frontY + dyTop);
        ctx.closePath();
        ctx.fillStyle = '#84CC16';
        ctx.fill();
        ctx.strokeStyle = '#3F6212';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Front cutaway rock strata wall
        const strata = [
          { h: 24, color: '#A16207' },
          { h: 36, color: '#CA8A04' },
          { h: 34, color: '#78716C' },
          { h: 34, color: '#44403C' }
        ];
        let cy = frontY;
        strata.forEach((st) => {
          ctx.fillStyle = st.color;
          ctx.fillRect(x0, cy, x1 - x0, st.h);
          cy += st.h;
        });
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x0, frontY, x1 - x0, wallH);

        // Right side cutaway wall for right block
        if (!isLeft) {
          cy = frontY;
          strata.forEach((st) => {
            ctx.beginPath();
            ctx.moveTo(x1, cy);
            ctx.lineTo(x1 + dxTop, cy + dyTop);
            ctx.lineTo(x1 + dxTop, cy + dyTop + st.h);
            ctx.lineTo(x1, cy + st.h);
            ctx.closePath();
            ctx.fillStyle = st.color;
            ctx.fill();
            ctx.strokeStyle = 'rgba(15,23,42,0.45)';
            ctx.stroke();
            cy += st.h;
          });
        }

        // Surface Highway Road (endpoints aligned flush with slanted 2.5D fault edge)
        const sRoad = (24 / 78) * dxTop;
        ctx.beginPath();
        if (isLeft) {
          ctx.moveTo(x0 + 35 + sRoad, frontY - 24);
          ctx.quadraticCurveTo(x1 - 35 + sRoad, frontY - 24, x1 + sRoad, frontY - 24 + elasticBend);
        } else {
          ctx.moveTo(x0 + sRoad, frontY - 24 - elasticBend);
          ctx.quadraticCurveTo(x0 + 35 + sRoad, frontY - 24, x1 + 35 + sRoad, frontY - 24);
        }
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Surface Winding Blue River (endpoints aligned flush with slanted 2.5D fault edge)
        const sRiver = (54 / 78) * dxTop;
        ctx.beginPath();
        if (isLeft) {
          ctx.moveTo(x0 + 55 + sRiver, frontY - 56);
          ctx.quadraticCurveTo(x1 - 45 + sRiver, frontY - 48, x1 + sRiver, frontY - 54 + elasticBend);
        } else {
          ctx.moveTo(x0 + sRiver, frontY - 54 - elasticBend);
          ctx.quadraticCurveTo(x0 + 45 + sRiver, frontY - 58, x1 + 55 + sRiver, frontY - 48);
        }
        ctx.strokeStyle = '#0EA5E9';
        ctx.lineWidth = 11;
        ctx.stroke();

        ctx.restore();
      };

      drawPlateBlock(true);
      drawPlateBlock(false);

      // Fault trace glow & shockwaves spanning full displaced contact face
      ctx.save();
      ctx.strokeStyle = state.slipFlash > 0 ? `rgba(239, 68, 68, ${state.slipFlash})` : '#DC2626';
      ctx.lineWidth = 3 + state.slipFlash * 4;
      ctx.beginPath();
      ctx.moveTo(cx - dirX * 48, 232 - dirY * 48);
      ctx.lineTo(cx + 70 + dirX * 48, 154 + dirY * 48);
      ctx.stroke();

      state.shockwaves.forEach((sw) => {
        ctx.strokeStyle = `rgba(220, 38, 38, ${sw.alpha})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx + 35, 194, sw.r, sw.r * 0.55, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();

      // Strain Meter Gauge (Top Left)
      drawRoundRect(ctx, 24, 18, 220, 62, 12);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 11.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'left';
      ctx.fillText('ความเค้นสะสมก่อนเกิดแผ่นดินไหว', 36, 38);
      ctx.fillStyle = '#E2E8F0';
      drawRoundRect(ctx, 36, 48, 196, 14, 7);
      ctx.fill();
      ctx.fillStyle = state.strain > 0.75 ? '#EF4444' : state.strain > 0.45 ? '#F59E0B' : '#10B981';
      drawRoundRect(ctx, 36, 48, Math.max(8, 196 * state.strain), 14, 7);
      ctx.fill();

      if (state.showVectors) {
        drawArrow(ctx, cx - 80, 110, cx - 20, 68, '#6A1B9A', 4.5, 12);
        drawArrow(ctx, cx + 115, 108, cx + 55, 152, '#6A1B9A', 4.5, 12);
      }

      if (state.showLabels) {
        drawLabelBadge(ctx, 'แนวรอยเลื่อนซานแอนเดรียส (Transform Fault)', cx + 125, 38, {
          bg: '#F3E5F5', color: '#4A148C', border: '#7B1FA2', targetX: cx + 42, targetY: 174, maxW: W
        });
        drawLabelBadge(ctx, 'แม่น้ำและถนนเลื่อนหลุดจากแนวเดิม', 290, 412, {
          bg: '#E0F2FE', color: '#075985', border: '#0284C7', targetX: cx - 10, targetY: 198, maxW: W
        });
        drawLabelBadge(ctx, 'ไม่สร้างและไม่ทำลายแผ่นธรณี', 730, 412, {
          bg: '#FEF3C7', color: '#92400E', border: '#F59E0B', maxW: W
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      if (state.type === 'div-oo') drawDivOO();
      else if (state.type === 'div-cc') drawDivCC();
      else if (state.type === 'conv-oo') drawConvOO();
      else if (state.type === 'conv-oc') drawConvOC();
      else if (state.type === 'conv-cc') drawConvCC();
      else drawTransform();

      drawQuakes();
    }

    const loop = createLoop(
      canvas,
      () => state.playing || state.quakes.length > 0 || state.shockwaves.length > 0 || state.slipFlash > 0,
      step,
      draw
    );

    el.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        el.tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        state.type = tab.dataset.type;
        state.quakes = [];
        state.progress = 0.35;
        state.strain = 0.35;
        state.slipOffset = 16;
        el.time.value = 35;
        applyMetaUI();
        loop.renderNow();
      });
    });

    el.playBtn.addEventListener('click', () => {
      state.playing = !state.playing;
      el.playBtn.textContent = state.playing ? '⏸ หยุดชั่วคราว' : '▶ เล่นต่อ';
    });
    el.resetBtn.addEventListener('click', () => {
      state.progress = 0;
      state.strain = 0;
      state.slipOffset = 0;
      state.quakes = [];
      state.shockwaves = [];
      el.time.value = 0;
      applyMetaUI();
      loop.renderNow();
    });
    el.quakeBtn.addEventListener('click', () => {
      if (state.type === 'transform') {
        triggerTransformSlip();
        applyMetaUI();
        loop.renderNow();
      }
    });
    el.time.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      state.progress = val / 100;
      if (state.type === 'transform') {
        state.slipOffset = state.progress * 120;
      }
      applyMetaUI();
      loop.renderNow();
    });
    el.speed.addEventListener('input', (e) => {
      state.speed = Number(e.target.value);
      el.speedVal.textContent = `${state.speed} ซม./ปี`;
    });
    el.showLabels.addEventListener('change', (e) => {
      state.showLabels = e.target.checked;
      loop.renderNow();
    });
    el.showQuakes.addEventListener('change', (e) => {
      state.showQuakes = e.target.checked;
      loop.renderNow();
    });
    el.showVectors.addEventListener('change', (e) => {
      state.showVectors = e.target.checked;
      loop.renderNow();
    });

    applyMetaUI();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSeafloorSim();
    initConvectionSim();
    initBoundariesSim();
  });
})();
