/* ==========================================================================
   ข้อมูลสารสนเทศทางอุตุนิยมวิทยากับการใช้ประโยชน์ (ม.6 บทที่ 10)
   Interactive Simulations, UI Helpers & 20-Question Quiz Engine
   ========================================================================== */

(function () {
  'use strict';

  function renderMath(target) {
    if (typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(target || document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false,
      strict: false
    });
  }

  /* ------------------------------------------------------------------------
     1. Navigation, Progress Bar, Reveal Boxes & UTC Converter
     ------------------------------------------------------------------------ */
  function initUIHelpers() {
    const progressEl = document.getElementById('read-progress');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navEl = document.getElementById('main-nav');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));

    if (menuBtn && navEl) {
      menuBtn.addEventListener('click', () => {
        const isOpen = navEl.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });
      navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          navEl.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const trackedSections = ['intro', 'sec-surface-map', 'sec-other-data', 'sec-applications', 'sec-summary', 'sec-quiz']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function updateScrollUI() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      if (progressEl) progressEl.style.width = `${pct.toFixed(1)}%`;

      let currentId = 'intro';
      const offset = 130;
      for (const sec of trackedSections) {
        if (sec.getBoundingClientRect().top <= offset) {
          currentId = sec.id;
        }
      }
      navLinks.forEach((link) => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === `#${currentId}`);
      });
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    document.querySelectorAll('.reveal-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const box = targetId ? document.getElementById(targetId) : null;
        if (!box) return;
        const willShow = box.hasAttribute('hidden');
        if (willShow) {
          box.removeAttribute('hidden');
          btn.textContent = 'ซ่อนแนวคำตอบ';
          renderMath(box);
        } else {
          box.setAttribute('hidden', '');
          btn.textContent = 'ดูแนวคำตอบตามหนังสือเรียน';
        }
      });
    });

    // Interactive UTC <-> ICT (UTC+7) Converter
    const utcSlider = document.getElementById('utc-input');
    const utcDisp = document.getElementById('utc-display');
    const thDisp = document.getElementById('th-time-display');
    const dayNote = document.getElementById('utc-day-note');

    function updateUtcWidget() {
      if (!utcSlider || !utcDisp || !thDisp || !dayNote) return;
      const utc = Number(utcSlider.value);
      const sum = utc + 7;
      const thHour = sum % 24;
      const nextDay = sum >= 24;
      utcDisp.textContent = `${String(utc).padStart(2, '0')}:00 UTC`;
      thDisp.textContent = `${String(thHour).padStart(2, '0')}:00 น.`;
      dayNote.textContent = nextDay ? '(วันถัดไป +1 วัน)' : '(วันเดียวกัน)';
    }

    if (utcSlider) {
      utcSlider.addEventListener('input', updateUtcWidget);
      updateUtcWidget();
    }
  }

  /* ------------------------------------------------------------------------
     2. Canvas Utility & Geographic Polygons (Shared by Sims 2 & 3)
     ------------------------------------------------------------------------ */
  function setupHiDPICanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function compassLabel(deg) {
    const dirs = [
      { code: 'N', th: 'เหนือ' },
      { code: 'NNE', th: 'ตะวันออกเฉียงเหนือค่อนเหนือ' },
      { code: 'NE', th: 'ตะวันออกเฉียงเหนือ' },
      { code: 'ENE', th: 'ตะวันออกเฉียงเหนือค่อนตะวันออก' },
      { code: 'E', th: 'ตะวันออก' },
      { code: 'ESE', th: 'ตะวันออกเฉียงใต้ค่อนตะวันออก' },
      { code: 'SE', th: 'ตะวันออกเฉียงใต้' },
      { code: 'SSE', th: 'ตะวันออกเฉียงใต้ค่อนใต้' },
      { code: 'S', th: 'ใต้' },
      { code: 'SSW', th: 'ตะวันตกเฉียงใต้ค่อนใต้' },
      { code: 'SW', th: 'ตะวันตกเฉียงใต้' },
      { code: 'WSW', th: 'ตะวันตกเฉียงใต้ค่อนตะวันตก' },
      { code: 'W', th: 'ตะวันตก' },
      { code: 'WNW', th: 'ตะวันตกเฉียงเหนือค่อนตะวันตก' },
      { code: 'NW', th: 'ตะวันตกเฉียงเหนือ' },
      { code: 'NNW', th: 'ตะวันตกเฉียงเหนือค่อนเหนือ' }
    ];
    const norm = ((deg % 360) + 360) % 360;
    const idx = Math.round(norm / 22.5) % 16;
    return dirs[idx];
  }

  function formatPressureCode(pHpa) {
    const tenths = Math.round(pHpa * 10);
    const code = ((tenths % 1000) + 1000) % 1000;
    return String(code).padStart(3, '0');
  }

  function drawPoly(ctx, pts, close = true) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    if (close) ctx.closePath();
  }

  /* ------------------------------------------------------------------------
     3. Simulation 1: Interactive Station Model Decoder
     ------------------------------------------------------------------------ */
  function initStationModelSim() {
    const canvas = document.getElementById('sim-station-canvas');
    if (!canvas) return;
    const W = 660;
    const H = 440;
    const ctx = setupHiDPICanvas(canvas, W, H);

    const els = {
      temp: document.getElementById('st-temp'),
      dew: document.getElementById('st-dew'),
      pressure: document.getElementById('st-pressure'),
      cloud: document.getElementById('st-cloud'),
      windDir: document.getElementById('st-wind-dir'),
      windSpd: document.getElementById('st-wind-spd'),
      wx: document.getElementById('st-wx'),
      tendency: document.getElementById('st-tendency'),
      pastWx: document.getElementById('st-past-wx'),
      guides: document.getElementById('st-show-guides'),
      tempVal: document.getElementById('st-temp-val'),
      dewVal: document.getElementById('st-dew-val'),
      pressureVal: document.getElementById('st-pressure-val'),
      windDirVal: document.getElementById('st-wind-dir-val'),
      windSpdVal: document.getElementById('st-wind-spd-val'),
      readout: document.getElementById('st-readout')
    };

    const PRESETS = {
      textbook: {
        temp: 29, dew: 20, pressure: 999.8, cloud: 7,
        windDir: 155, windSpd: 15, wx: 'thunder', tendency: 'rise_fall', pastWx: 'shower'
      },
      summer: {
        temp: 39, dew: 23, pressure: 1005.4, cloud: 2,
        windDir: 195, windSpd: 10, wx: 'none', tendency: 'falling', pastWx: 'none'
      },
      winter: {
        temp: 16, dew: 9, pressure: 1022.6, cloud: 1,
        windDir: 40, windSpd: 25, wx: 'none', tendency: 'rising', pastWx: 'none'
      },
      typhoon: {
        temp: 25, dew: 25, pressure: 976.2, cloud: 8,
        windDir: 75, windSpd: 65, wx: 'heavy_rain', tendency: 'falling', pastWx: 'thunder'
      }
    };

    const presetBtns = Array.from(document.querySelectorAll('[data-station-preset]'));
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-station-preset');
        const p = PRESETS[key];
        if (!p) return;
        presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
        els.temp.value = p.temp;
        els.dew.value = p.dew;
        els.pressure.value = p.pressure.toFixed(1);
        els.cloud.value = String(p.cloud);
        els.windDir.value = p.windDir;
        els.windSpd.value = p.windSpd;
        els.wx.value = p.wx;
        els.tendency.value = p.tendency;
        els.pastWx.value = p.pastWx;
        drawStation();
      });
    });

    function drawCloudCircle(cx, cy, r, oktas) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      if (oktas === 1) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx, cy + r);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (oktas === 2) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, -Math.PI / 2, 0);
        ctx.closePath();
        ctx.fillStyle = '#0f172a';
        ctx.fill();
      } else if (oktas === 3) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, -Math.PI / 2, 0);
        ctx.closePath();
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx, cy + r);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (oktas === 4) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fillStyle = '#0f172a';
        ctx.fill();
      } else if (oktas === 5) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2);
        ctx.closePath();
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx - r, cy);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      } else if (oktas === 6) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r, Math.PI, Math.PI / 2, false);
        ctx.closePath();
        ctx.fillStyle = '#0f172a';
        ctx.fill();
      } else if (oktas === 7) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - 3.2, cy - r + 1, 6.4, r * 2 - 2);
      } else if (oktas === 8) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
      } else if (oktas === 9) {
        ctx.beginPath();
        const d = r * 0.7;
        ctx.moveTo(cx - d, cy - d);
        ctx.lineTo(cx + d, cy + d);
        ctx.moveTo(cx + d, cy - d);
        ctx.lineTo(cx - d, cy + d);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.restore();
    }

    function drawWindBarb(cx, cy, r, dirDeg, spdKnots) {
      ctx.save();
      ctx.strokeStyle = '#0f172a';
      ctx.fillStyle = '#0f172a';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (spdKnots === 0) {
        ctx.beginPath();
        ctx.arc(cx, cy, r + 9, 0, Math.PI * 2);
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
        return;
      }

      const rad = (dirDeg * Math.PI) / 180;
      const ux = Math.sin(rad);
      const uy = -Math.cos(rad);
      // Northern Hemisphere clockwise normal (left-hand when looking inward toward station)
      const px = -uy;
      const py = ux;

      const shaftLen = 96;
      const sx = cx + ux * r;
      const sy = cy + uy * r;
      const ex = cx + ux * (r + shaftLen);
      const ey = cy + uy * (r + shaftLen);

      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.lineWidth = 3.2;
      ctx.stroke();

      let rem = Math.round(spdKnots / 5) * 5;
      let distFromTip = 0;

      // 50-knot pennants
      while (rem >= 50) {
        const b1x = cx + ux * (r + shaftLen - distFromTip);
        const b1y = cy + uy * (r + shaftLen - distFromTip);
        const b2x = cx + ux * (r + shaftLen - distFromTip - 16);
        const b2y = cy + uy * (r + shaftLen - distFromTip - 16);
        const tipX = b1x + px * 25 - ux * 3;
        const tipY = b1y + py * 25 - uy * 3;
        ctx.beginPath();
        ctx.moveTo(b1x, b1y);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(b2x, b2y);
        ctx.closePath();
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        rem -= 50;
        distFromTip += 21;
      }

      // 10-knot full barbs
      let hadBarb = distFromTip > 0;
      while (rem >= 10) {
        const bx = cx + ux * (r + shaftLen - distFromTip);
        const by = cy + uy * (r + shaftLen - distFromTip);
        const tx = bx + px * 26 + ux * 8;
        const ty = by + py * 26 + uy * 8;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
        rem -= 10;
        distFromTip += 12;
        hadBarb = true;
      }

      // 5-knot half barb (offset inward if it is the sole barb on the shaft)
      if (rem >= 5) {
        const offset = hadBarb ? distFromTip : 12;
        const bx = cx + ux * (r + shaftLen - offset);
        const by = cy + uy * (r + shaftLen - offset);
        const tx = bx + px * 15 + ux * 4.5;
        const ty = by + py * 15 + uy * 4.5;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tx, ty);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawPresentWeather(x, y, type) {
      if (type === 'none') return;
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#0f172a';
      ctx.fillStyle = '#0f172a';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (type === 'mist') {
        ctx.strokeStyle = '#64748b';
        ctx.beginPath();
        ctx.moveTo(-14, -5); ctx.lineTo(14, -5);
        ctx.moveTo(-14, 5); ctx.lineTo(14, 5);
        ctx.stroke();
      } else if (type === 'fog') {
        ctx.strokeStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(-14, -8); ctx.lineTo(14, -8);
        ctx.moveTo(-14, 0); ctx.lineTo(14, 0);
        ctx.moveTo(-14, 8); ctx.lineTo(14, 8);
        ctx.stroke();
      } else if (type === 'drizzle') {
        ctx.fillStyle = '#0284c7';
        ctx.strokeStyle = '#0284c7';
        [-7, 7].forEach((dx) => {
          ctx.beginPath();
          ctx.arc(dx, -3, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(dx + 2, -2);
          ctx.quadraticCurveTo(dx + 1, 6, dx - 3, 9);
          ctx.stroke();
        });
      } else if (type === 'rain') {
        ctx.fillStyle = '#0369a1';
        [[-7, 0], [7, 0]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(dx, dy, 4.2, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (type === 'heavy_rain') {
        ctx.fillStyle = '#0369a1';
        [[-8, -5], [8, -5], [0, 6]].forEach(([dx, dy]) => {
          ctx.beginPath();
          ctx.arc(dx, dy, 4.2, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (type === 'thunder') {
        ctx.strokeStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(-8, -12);
        ctx.lineTo(-8, 12);
        ctx.moveTo(-8, -10);
        ctx.lineTo(7, -10);
        ctx.lineTo(-2, 0);
        ctx.lineTo(10, 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, 12);
        ctx.lineTo(4, 12);
        ctx.moveTo(10, 12);
        ctx.lineTo(10, 6);
        ctx.stroke();
      } else if (type === 'snow') {
        ctx.strokeStyle = '#0284c7';
        for (let a = 0; a < 3; a++) {
          const ang = (a * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(-10 * Math.cos(ang), -10 * Math.sin(ang));
          ctx.lineTo(10 * Math.cos(ang), 10 * Math.sin(ang));
          ctx.stroke();
        }
      } else if (type === 'hail') {
        ctx.fillStyle = '#1d4ed8';
        ctx.beginPath();
        ctx.moveTo(0, -11);
        ctx.lineTo(10, 8);
        ctx.lineTo(-10, 8);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function drawTendency(x, y, type) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (type === 'rising') {
        ctx.moveTo(-12, 8); ctx.lineTo(12, -8);
      } else if (type === 'steady') {
        ctx.moveTo(-12, 0); ctx.lineTo(12, 0);
      } else if (type === 'falling') {
        ctx.moveTo(-12, -8); ctx.lineTo(12, 8);
      } else if (type === 'rise_fall') {
        ctx.moveTo(-12, 7); ctx.lineTo(0, -7); ctx.lineTo(12, 3);
      } else if (type === 'fall_rise') {
        ctx.moveTo(-12, -6); ctx.lineTo(0, 7); ctx.lineTo(12, -4);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawPastWeather(x, y, type) {
      if (type === 'none') return;
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = '#0f172a';
      ctx.fillStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      if (type === 'shower') {
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-8, -5); ctx.lineTo(8, -5); ctx.lineTo(0, 9); ctx.closePath();
        ctx.stroke();
      } else if (type === 'rain') {
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === 'thunder') {
        ctx.beginPath();
        ctx.moveTo(-6, -10); ctx.lineTo(-6, 10);
        ctx.moveTo(-6, -8); ctx.lineTo(6, -8); ctx.lineTo(-1, 0); ctx.lineTo(8, 10);
        ctx.stroke();
      } else if (type === 'fog') {
        ctx.beginPath();
        ctx.moveTo(-11, -6); ctx.lineTo(11, -6);
        ctx.moveTo(-11, 0); ctx.lineTo(11, 0);
        ctx.moveTo(-11, 6); ctx.lineTo(11, 6);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawGuideTag(x1, y1, x2, y2, text, align = 'left') {
      ctx.save();
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '600 13px Sarabun, sans-serif';
      const pad = 8;
      const tw = ctx.measureText(text).width + pad * 2;
      const bx = align === 'left' ? x2 - tw : x2;
      const by = y2 - 13;
      ctx.fillStyle = '#f0f9ff';
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0c4a6e';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, bx + pad, y2);
      ctx.restore();
    }

    function drawStation() {
      const T = Number(els.temp.value);
      let Td = Number(els.dew.value);
      if (Td > T) {
        Td = T;
        els.dew.value = String(Td);
      }
      const P = Number(els.pressure.value);
      const oktas = Number(els.cloud.value);
      const dirDeg = Number(els.windDir.value);
      const spdKt = Number(els.windSpd.value);
      const wx = els.wx.value;
      const tend = els.tendency.value;
      const pastWx = els.pastWx.value;
      const showGuides = els.guides.checked;

      const comp = compassLabel(dirDeg);
      els.tempVal.textContent = `${T} °C`;
      els.dewVal.textContent = `${Td} °C`;
      els.pressureVal.textContent = `${P.toFixed(1)} hPa`;
      els.windDirVal.textContent = `${dirDeg}° (${comp.code})`;
      els.windSpdVal.textContent = `${spdKt} knots`;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      // Subtle coordinate grid
      ctx.strokeStyle = '#f1f5f9';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 40; gy < H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // Faint compass rose ring around station
      const cx = W / 2;
      const cy = H / 2;
      const r = 24;
      ctx.save();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, 134, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '700 12px Prompt, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'center';
      ctx.fillText('N (0°)', cx, cy - 144);
      ctx.fillText('S (180°)', cx, cy + 154);
      ctx.fillText('E (90°)', cx + 156, cy + 4);
      ctx.fillText('W (270°)', cx - 158, cy + 4);
      ctx.restore();

      // Draw Wind Barb behind circle edge
      drawWindBarb(cx, cy, r, dirDeg, spdKt);
      // Draw Station Cloud Cover Circle
      drawCloudCircle(cx, cy, r, oktas);

      // Text Elements
      const pCode = formatPressureCode(P);
      ctx.save();
      ctx.font = '700 26px "JetBrains Mono", monospace';
      ctx.fillStyle = '#dc2626';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(T), cx - 44, cy - 38);
      ctx.fillText(String(Td), cx - 44, cy + 42);

      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.fillText(pCode, cx + 44, cy - 38);
      ctx.restore();

      // Present weather, tendency, past weather
      drawPresentWeather(cx - 56, cy + 2, wx);
      drawTendency(cx + 62, cy, tend);
      drawPastWeather(cx + 62, cy + 44, pastWx);

      if (showGuides) {
        drawGuideTag(cx - 78, cy - 38, 175, 118, `อุณหภูมิอากาศ: ${T} °C`, 'left');
        drawGuideTag(cx - 80, cy + 2, 168, 220, 'สภาพอากาศปัจจุบัน', 'left');
        drawGuideTag(cx - 78, cy + 42, 175, 318, `จุดน้ำค้าง: ${Td} °C`, 'left');
        drawGuideTag(cx, cy - 28, 330, 42, `เมฆปกคลุม: ${oktas === 9 ? 'ถูกบดบัง' : `${oktas}/8`}`, 'right');
        drawGuideTag(cx + 96, cy - 38, 490, 118, `ความกดฯ: ${pCode} → ${P.toFixed(1)} hPa`, 'right');
        drawGuideTag(cx + 84, cy, 498, 220, 'แนวโน้มความกดฯ 3 ชม.', 'right');
        drawGuideTag(cx + 82, cy + 44, 490, 318, 'สภาพอากาศที่ผ่านมา', 'right');
      }

      // Compute Relative Humidity via Magnus-Tetens formula
      const rh = Math.min(100, Math.round(100 * Math.exp((17.625 * Td) / (243.04 + Td) - (17.625 * T) / (243.04 + T))));
      const ms = (spdKt * 0.5144).toFixed(1);
      const kmh = (spdKt * 1.852).toFixed(1);
      const firstDigit = Number(pCode[0]);
      const prefixRule = firstDigit <= 4 ? 'ขึ้นต้น 0–4 เติม 10 ข้างหน้า' : 'ขึ้นต้น 5–9 เติม 9 ข้างหน้า';

      const wxTextMap = {
        none: 'ไม่มีฝนหรือหมอก',
        mist: 'หมอกน้ำค้าง / ฟ้าหลัว',
        fog: 'หมอกหนา (ทัศนวิสัยต่ำ)',
        drizzle: 'ฝนละออง',
        rain: 'ฝนตกปานกลาง',
        heavy_rain: 'ฝนตกหนัก',
        thunder: 'พายุฝนฟ้าคะนอง',
        snow: 'หิมะตก',
        hail: 'พายุลูกเห็บ'
      };
      const tendTextMap = {
        rising: 'ความกดอากาศเพิ่มขึ้น (อากาศเริ่มเย็นลง/เสถียร)',
        steady: 'ความกดอากาศคงที่',
        falling: 'ความกดอากาศลดลง (แนวโน้มมีเมฆมากขึ้น/แปรปรวน)',
        rise_fall: 'เพิ่มขึ้นแล้วลดลง (สภาพอากาศกำลังแปรปรวน)',
        fall_rise: 'ลดลงแล้วเพิ่มขึ้น (แนวปะทะ/พายุเพิ่งผ่านพ้น)'
      };

      els.readout.innerHTML = `
        <h4>ผลการถอดรหัสสัญลักษณ์สถานีตรวจอากาศผิวพื้น</h4>
        <div class="readout-grid">
          <div class="readout-metric">
            <div class="readout-metric-label">ความกดอากาศระดับน้ำทะเล ($P_0$)</div>
            <div class="readout-metric-val">รหัส ${pCode} $\\rightarrow$ $${P.toFixed(1)}\\text{ hPa}$</div>
          </div>
          <div class="readout-metric">
            <div class="readout-metric-label">อัตราเร็วลม ($|\\overset{\\rightharpoonup}{v}|$)</div>
            <div class="readout-metric-val">$${spdKt}\\text{ knots}$ ($${ms}\\text{ m/s}$ | $${kmh}\\text{ km/h}$)</div>
          </div>
          <div class="readout-metric">
            <div class="readout-metric-label">ทิศทางลม (พัดมาจาก)</div>
            <div class="readout-metric-val">${comp.code} ($${dirDeg}^\\circ$ — ${comp.th})</div>
          </div>
          <div class="readout-metric">
            <div class="readout-metric-label">ความชื้นสัมพัทธ์โดยประมาณ</div>
            <div class="readout-metric-val">$\\approx ${rh}\\%$ ($T - T_d = ${T - Td}^\\circ\\text{C}$)</div>
          </div>
        </div>
        <p style="margin-bottom:0;">
          <strong>คำอธิบายการอ่านค่า:</strong> รหัสความกดอากาศ <code>${pCode}</code> (${prefixRule}) ถอดรหัสได้ $${P.toFixed(1)}\\text{ hPa}$ • ท้องฟ้ามีเมฆปกคลุม ${oktas === 9 ? 'ถูกบดบัง ($9/8$)' : `$${oktas}/8$ ส่วน`} • สภาพอากาศปัจจุบัน: <strong>${wxTextMap[wx]}</strong> • ${tendTextMap[tend]}
        </p>
      `;
      renderMath(els.readout);
    }

    ['temp', 'dew', 'pressure', 'cloud', 'windDir', 'windSpd', 'wx', 'tendency', 'pastWx', 'guides'].forEach((k) => {
      els[k].addEventListener('input', () => {
        presetBtns.forEach((b) => b.classList.remove('active'));
        drawStation();
      });
      els[k].addEventListener('change', drawStation);
    });

    drawStation();
  }

  /* ------------------------------------------------------------------------
     4. Simulation 2: Surface Weather Map Explorer (Marching Squares Isobars)
     ------------------------------------------------------------------------ */
  function initWeatherMapSim() {
    const canvas = document.getElementById('sim-map-canvas');
    if (!canvas) return;
    const W = 760;
    const H = 480;
    const ctx = setupHiDPICanvas(canvas, W, H);

    const showWindEl = document.getElementById('map-show-wind');
    const showFrontsEl = document.getElementById('map-show-fronts');
    const showHotspotsEl = document.getElementById('map-show-hotspots');
    const hotspotBtnsEl = document.getElementById('map-hotspot-buttons');
    const readoutEl = document.getElementById('map-readout');

    // Simplified East/Southeast Asia coastlines in normalized [0..1] map coords
    const COAST_ASIA = [
      [0.02, 0.02], [0.58, 0.02], [0.64, 0.14], [0.62, 0.25], [0.67, 0.34],
      [0.64, 0.44], [0.57, 0.54], [0.49, 0.59], [0.43, 0.62], [0.45, 0.72],
      [0.42, 0.79], [0.35, 0.79], [0.32, 0.73], [0.29, 0.76], [0.29, 0.85],
      [0.34, 0.94], [0.29, 0.96], [0.24, 0.87], [0.24, 0.74], [0.20, 0.72],
      [0.14, 0.64], [0.06, 0.66], [0.02, 0.61]
    ];
    const THAI_BORDER = [
      [0.24, 0.75], [0.23, 0.65], [0.25, 0.60], [0.30, 0.60],
      [0.34, 0.63], [0.38, 0.64], [0.39, 0.69], [0.35, 0.74],
      [0.32, 0.74], [0.29, 0.76], [0.29, 0.85], [0.32, 0.89],
      [0.29, 0.90], [0.25, 0.85], [0.24, 0.75]
    ];
    const HAINAN = [[0.45, 0.62], [0.48, 0.61], [0.49, 0.64], [0.46, 0.65]];
    const TAIWAN = [[0.62, 0.48], [0.64, 0.48], [0.63, 0.54], [0.61, 0.53]];
    const JAPAN_MAIN = [
      [0.72, 0.34], [0.76, 0.30], [0.81, 0.29], [0.85, 0.24], [0.87, 0.16],
      [0.91, 0.14], [0.92, 0.19], [0.89, 0.22], [0.88, 0.29], [0.83, 0.34],
      [0.76, 0.35], [0.73, 0.37]
    ];
    const PHILIPPINES = [
      [0.64, 0.61], [0.68, 0.60], [0.69, 0.68], [0.67, 0.76], [0.64, 0.72], [0.63, 0.65]
    ];

    const SCENES = {
      summer: {
        title: 'ฤดูร้อนของไทย: ลิ่มความกดอากาศสูง (H) จากจีนปะทะหย่อมความกดอากาศต่ำ (L)',
        baseP: 1011,
        centers: [
          { type: 'H', x: 0.52, y: 0.24, amp: 16, sx: 0.20, sy: 0.14, label: 'H 1026' },
          { type: 'ridge', x: 0.42, y: 0.46, amp: 6, sx: 0.11, sy: 0.16 },
          { type: 'L', x: 0.30, y: 0.69, amp: -7, sx: 0.14, sy: 0.13, label: 'L 1004' },
          { type: 'L', x: 0.14, y: 0.54, amp: -6, sx: 0.13, sy: 0.13, label: 'L 1005' }
        ],
        trough: null,
        cyclone: null,
        fronts: [],
        hotspots: [
          {
            id: 1, name: 'ภาคเหนือ-อีสานของไทย (แนวปะทะอากาศร้อน–เย็น)',
            x: 0.33, y: 0.62,
            system: 'ขอบลิ่มความกดอากาศสูง (H) จากจีนปะทะหย่อมความกดอากาศต่ำ (L)',
            weather: 'อากาศร้อนอบอ้าวปะทะมวลอากาศเย็น เกิด<strong>พายุฤดูร้อน ลมกระโชกแรง พายุฝนฟ้าคะนอง และอาจมีลูกเห็บตก</strong>',
            advice: 'หลีกเลี่ยงการอยู่ในที่โล่งแจ้ง ใต้ต้นไม้ใหญ่ และป้ายโฆษณาที่ไม่แข็งแรง ระวังอันตรายจากฟ้าผ่า'
          },
          {
            id: 2, name: 'ใจกลางหย่อม L (ภาคกลางของไทย)',
            x: 0.29, y: 0.72,
            system: 'หย่อมความกดอากาศต่ำเนื่องจากความร้อน (Thermal Low)',
            weather: 'อากาศร้อนจัดถึงร้อนอบอ้าว แสงแดดแรง ความชื้นสูงและอากาศลอยตัวในช่วงบ่ายถึงค่ำ',
            advice: 'เฝ้าระวังโรคลมแดด ดื่มน้ำให้เพียงพอ และติดตามประกาศเตือนพายุฤดูร้อนจากกรมอุตุนิยมวิทยา'
          },
          {
            id: 3, name: 'ชายฝั่งตะวันออกของจีน (ศูนย์กลาง H)',
            x: 0.52, y: 0.26,
            system: 'บริเวณความกดอากาศสูง (H) อากาศเย็น',
            weather: 'อากาศจมตัวลง ท้องฟ้าโปร่ง อากาศเย็นและแห้ง ลมพัดออกตามเข็มนาฬิกา',
            advice: 'มวลอากาศเย็นนี้กำลังแผ่ลงมาทางทิศใต้–ตะวันตกเฉียงใต้คล้ายลิ่มเข้าหาประเทศไทย'
          }
        ]
      },
      rainy: {
        title: 'ฤดูฝน & พายุหมุนเขตร้อน: ร่องความกดอากาศต่ำและพายุไต้ฝุ่นทกซูรี (DOKSURI 1719)',
        baseP: 1012,
        centers: [
          { type: 'H', x: 0.80, y: 0.26, amp: 8, sx: 0.22, sy: 0.18, label: 'H 1020' },
          { type: 'L', x: 0.27, y: 0.65, amp: -8, sx: 0.13, sy: 0.10, label: 'L 1004' },
          { type: 'TY', x: 0.53, y: 0.67, amp: -44, sx: 0.065, sy: 0.065, label: 'TY DOKSURI 965 hPa' }
        ],
        trough: [[0.14, 0.64], [0.27, 0.66], [0.40, 0.67], [0.53, 0.67]],
        cyclone: { x: 0.53, y: 0.67, dirDeg: 292, speedKt: 12, maxWindKt: 70, name: 'DOKSURI (1719)' },
        fronts: [],
        hotspots: [
          {
            id: 1, name: 'ทะเลจีนใต้ / ชายฝั่งเวียดนาม (พายุทกซูรี)',
            x: 0.52, y: 0.67,
            system: 'พายุไต้ฝุ่นทกซูรี (DOKSURI 1719) ความกดฯ 965 hPa ลมสูงสุด 70 knots',
            weather: 'เส้น Isobars ชิดกันมาก ลมพัดแรงจัดทวนเข็มนาฬิกา เคลื่อนตัวทิศ WNW (12 knots) เกิดคลื่นลมแรง ฝนตกหนักมาก',
            advice: 'เรือทุกชนิดควรงดออกจากฝั่ง ชายฝั่งเวียดนามและเกาะไหหลำเฝ้าระวังคลื่นซัดฝั่ง น้ำท่วม และดินถล่ม'
          },
          {
            id: 2, name: 'ภาคเหนือ-อีสานของไทย (แนวร่องความกดอากาศต่ำ)',
            x: 0.33, y: 0.65,
            system: 'ร่องความกดอากาศต่ำ (Monsoon Trough) พาดผ่านประเทศไทย',
            weather: 'เกิดการลู่เข้าหากันและยกตัวของอากาศเป็นแนวยาว เมฆก่อตัวในแนวตั้ง <strong>ฝนตกหนักเป็นบริเวณกว้าง</strong>',
            advice: 'เฝ้าระวังน้ำท่วมฉับพลัน น้ำป่าไหลหลาก และแผ่นดินถล่มโดยเฉพาะพื้นที่ลาดเชิงเขา'
          },
          {
            id: 3, name: 'อ่าวไทยและทะเลอันดามัน',
            x: 0.33, y: 0.83,
            system: 'มรสุมตะวันตกเฉียงใต้กำลังแรงพัดเข้าสู่พายุและร่องมรสุม',
            weather: 'ลมพัดค่อนข้างแรง ทะเลมีคลื่นสูง มีฝนฟ้าคะนองกระจายตามชายฝั่ง',
            advice: 'ชาวเรือและนักท่องเที่ยวทางทะเลควรเดินเรือด้วยความระมัดระวัง ตรวจสอบพยากรณ์คลื่นลมก่อนออกเดินทาง'
          }
        ]
      },
      winter: {
        title: 'ฤดูหนาวของไทย: มวลอากาศเย็นกำลังแรง (H) จากจีนแผ่ปกคลุม (รูป 10.4)',
        baseP: 1010,
        centers: [
          { type: 'H', x: 0.36, y: 0.16, amp: 32, sx: 0.24, sy: 0.18, label: 'H 1042' },
          { type: 'H', x: 0.44, y: 0.42, amp: 12, sx: 0.14, sy: 0.16 },
          { type: 'L', x: 0.28, y: 0.93, amp: -4, sx: 0.16, sy: 0.12, label: 'L 1006' },
          { type: 'L', x: 0.66, y: 0.84, amp: -4, sx: 0.14, sy: 0.12, label: 'L 1006' }
        ],
        trough: null,
        cyclone: null,
        fronts: [],
        hotspots: [
          {
            id: 1, name: 'ภาคเหนือและภาคอีสานของไทย',
            x: 0.32, y: 0.63,
            system: 'บริเวณความกดอากาศสูง (H) จากจีนแผ่ปกคลุม เส้น Isobars ชิดกัน',
            weather: '<strong>ลมมรสุมตะวันออกเฉียงเหนือกำลังแรง อุณหภูมิลดต่ำลง อากาศหนาวเย็น</strong> และท้องฟ้าค่อนข้างโปร่ง',
            advice: 'สวมใส่เสื้อผ้ากันหนาว ดูแลสุขภาพระบบทางเดินหายใจ และระวังลมกระโชกแรงในช่วงที่อากาศเย็นระลอกใหม่แผ่ลงมา'
          },
          {
            id: 2, name: 'ภาคใต้ฝั่งตะวันออก (ชุมพร–สงขลา)',
            x: 0.30, y: 0.85,
            system: 'ลมมรสุมตะวันออกเฉียงเหนือพัดผ่านอ่าวไทยปะทะชายฝั่ง',
            weather: 'ลมเย็นรับความชื้นจากอ่าวไทยมาปะทะเทือกเขา ทำให้<strong>ภาคใต้ฝั่งตะวันออกมีฝนตกเพิ่มขึ้นและคลื่นลมแรง</strong>',
            advice: 'ประชาชนภาคใต้ฝั่งอ่าวไทยเฝ้าระวังฝนตกหนัก น้ำท่วมขัง และเรือประมงระมัดระวังคลื่นสูงในอ่าวไทย'
          },
          {
            id: 3, name: 'ตอนกลางประเทศจีน (ศูนย์กลาง H กำลังแรง)',
            x: 0.37, y: 0.22,
            system: 'ความกดอากาศสูงไซบีเรีย-จีน (> 1040 hPa)',
            weather: 'มวลอากาศเย็นจัดและความชื้นต่ำจมตัวลง เส้นความกดอากาศเท่าเรียงชิดมากทางขอบด้านใต้',
            advice: 'แสดงกำลังของลมมรสุมตะวันออกเฉียงเหนือที่จะพัดพามวลอากาศเย็นลงสู่เอเชียตะวันออกเฉียงใต้'
          }
        ]
      },
      fronts: {
        title: 'แนวปะทะอากาศบริเวณประเทศญี่ปุ่น (Cold / Warm / Stationary / Occluded Fronts)',
        baseP: 1016,
        centers: [
          { type: 'L', x: 0.72, y: 0.30, amp: -16, sx: 0.13, sy: 0.12, label: 'L 1000' },
          { type: 'H', x: 0.50, y: 0.28, amp: 10, sx: 0.18, sy: 0.16, label: 'H 1026' },
          { type: 'H', x: 0.88, y: 0.56, amp: 8, sx: 0.16, sy: 0.16, label: 'H 1024' }
        ],
        trough: null,
        cyclone: null,
        fronts: [
          { type: 'occluded', pts: [[0.72, 0.30], [0.76, 0.27], [0.80, 0.26]], flip: false },
          { type: 'cold', pts: [[0.80, 0.26], [0.78, 0.36], [0.72, 0.45], [0.64, 0.52]], flip: true },
          { type: 'warm', pts: [[0.80, 0.26], [0.87, 0.24], [0.94, 0.27]], flip: false },
          { type: 'stationary', pts: [[0.64, 0.52], [0.55, 0.55], [0.47, 0.57]], flip: false }
        ],
        hotspots: [
          {
            id: 1, name: 'ตอนใต้ของญี่ปุ่น (แนวปะทะอากาศเย็น — Cold Front)',
            x: 0.75, y: 0.40,
            system: 'แนวปะทะอากาศเย็นกำลังเคลื่อนไปทางทิศตะวันออกเฉียงใต้',
            weather: 'มวลอากาศเย็นดันอากาศอุ่นยกตัวรุนแรง เกิด<strong>ลมพัดแรง พายุฝนฟ้าคะนอง ฝนตกหนัก (หรือหิมะ) จากนั้นอุณหภูมิลดลง</strong>',
            advice: 'เตรียมเสื้อผ้ากันหนาว อุปกรณ์กันฝน และติดตามคำเตือนพายุฝนฟ้าคะนองหรือการชะลอตัวของการเดินทาง'
          },
          {
            id: 2, name: 'ตอนเหนือของญี่ปุ่น (แนวปะทะอากาศอุ่น — Warm Front)',
            x: 0.87, y: 0.24,
            system: 'แนวปะทะอากาศอุ่นกำลังเคลื่อนขึ้นไปทางทิศเหนือ',
            weather: 'มวลอากาศอุ่นไหลทับมวลอากาศเย็นอย่างช้า ๆ เกิดเมฆแผ่น <strong>ลมแรง ฝนตกพรำ ๆ เป็นบริเวณกว้างและนาน จากนั้นอุณหภูมิสูงขึ้น</strong>',
            advice: 'เตรียมเสื้อกันฝนหรืออุปกรณ์กันหิมะที่กันความชื้นต่อเนื่อง และระวังทัศนวิสัยลดลงจากฝนพรำ'
          },
          {
            id: 3, name: 'แนวทะเลจีนตะวันออก (แนวปะทะคงที่ — Stationary Front)',
            x: 0.56, y: 0.54,
            system: 'แนวปะทะอากาศคงที่ระหว่างมวลอากาศเย็นแผ่นดินกับอากาศอุ่นทะเล',
            weather: 'มวลอากาศทั้งสองยังเคลื่อนที่ผลักกันไม่มาก ทำให้เกิด<strong>เมฆมากและฝนตกต่อเนื่องในบริเวณแนวปะทะ</strong>',
            advice: 'เฝ้าระวังปริมาณฝนสะสมและการเปลี่ยนแปลงความเร็วของแนวปะทะจากแผนที่อากาศรอบถัดไป'
          }
        ]
      }
    };

    let currentSceneKey = 'summer';
    let selectedPt = { x: 0.33, y: 0.62, hotspot: null };

    function evalPressure(scene, nx, ny) {
      let p = scene.baseP;
      for (const c of scene.centers) {
        const dx = (nx - c.x) / c.sx;
        const dy = (ny - c.y) / c.sy;
        p += c.amp * Math.exp(-(dx * dx + dy * dy));
      }
      if (scene.trough) {
        // Gentle valley along trough segment
        for (let i = 0; i < scene.trough.length - 1; i++) {
          const [x1, y1] = scene.trough[i];
          const [x2, y2] = scene.trough[i + 1];
          const vx = x2 - x1;
          const vy = y2 - y1;
          const len2 = vx * vx + vy * vy || 1;
          const t = Math.max(0, Math.min(1, ((nx - x1) * vx + (ny - y1) * vy) / len2));
          const px = x1 + t * vx;
          const py = y1 + t * vy;
          const d2 = (nx - px) ** 2 + (ny - py) ** 2;
          p -= 2.2 * Math.exp(-d2 / 0.0025);
        }
      }
      return p;
    }

    function evalGradient(scene, nx, ny) {
      const eps = 0.004;
      const dpx = (evalPressure(scene, nx + eps, ny) - evalPressure(scene, nx - eps, ny)) / (2 * eps);
      const dpy = (evalPressure(scene, nx, ny + eps) - evalPressure(scene, nx, ny - eps)) / (2 * eps);
      return { dpx, dpy, mag: Math.hypot(dpx, dpy) };
    }

    // Marching Squares contour tracer for 2-hPa isobars
    function drawIsobars(scene) {
      const cols = 76;
      const rows = 48;
      const grid = [];
      let pMin = Infinity;
      let pMax = -Infinity;

      for (let j = 0; j <= rows; j++) {
        const row = [];
        const ny = j / rows;
        for (let i = 0; i <= cols; i++) {
          const nx = i / cols;
          const p = evalPressure(scene, nx, ny);
          if (p < pMin) pMin = p;
          if (p > pMax) pMax = p;
          row.push(p);
        }
        grid.push(row);
      }

      const startLevel = Math.ceil(pMin / 2) * 2;
      const endLevel = Math.floor(pMax / 2) * 2;
      const cellW = W / cols;
      const cellH = H / rows;

      function interp(v1, v2, level) {
        if (Math.abs(v2 - v1) < 1e-6) return 0.5;
        return (level - v1) / (v2 - v1);
      }

      const EDGE_TABLE = {
        1: [[3, 2]],
        2: [[2, 1]],
        3: [[3, 1]],
        4: [[0, 1]],
        5: [[0, 3], [1, 2]],
        6: [[0, 2]],
        7: [[0, 3]],
        8: [[0, 3]],
        9: [[0, 2]],
        10: [[0, 1], [3, 2]],
        11: [[0, 1]],
        12: [[3, 1]],
        13: [[2, 1]],
        14: [[3, 2]]
      };

      for (let level = startLevel; level <= endLevel; level += 2) {
        ctx.save();
        ctx.strokeStyle = level % 4 === 0 ? '#0369a1' : '#38bdf8';
        ctx.lineWidth = level % 4 === 0 ? 1.8 : 1.1;
        ctx.beginPath();

        let labelPlaced = false;
        let labelPt = null;

        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const v0 = grid[j][i];
            const v1 = grid[j][i + 1];
            const v2 = grid[j + 1][i + 1];
            const v3 = grid[j + 1][i];
            const idx = (v0 >= level ? 8 : 0) | (v1 >= level ? 4 : 0) | (v2 >= level ? 2 : 0) | (v3 >= level ? 1 : 0);
            const segs = EDGE_TABLE[idx];
            if (!segs) continue;

            const x0 = i * cellW;
            const y0 = j * cellH;
            const edgePt = (e) => {
              if (e === 0) return [x0 + interp(v0, v1, level) * cellW, y0];
              if (e === 1) return [x0 + cellW, y0 + interp(v1, v2, level) * cellH];
              if (e === 2) return [x0 + interp(v3, v2, level) * cellW, y0 + cellH];
              return [x0, y0 + interp(v0, v3, level) * cellH];
            };

            for (const [eA, eB] of segs) {
              const pA = edgePt(eA);
              const pB = edgePt(eB);
              ctx.moveTo(pA[0], pA[1]);
              ctx.lineTo(pB[0], pB[1]);
              if (!labelPlaced && level % 4 === 0 && i > 6 && i < cols - 8 && j > 5 && j < rows - 5 && ((i + j) % 17 === 0)) {
                labelPt = [(pA[0] + pB[0]) / 2, (pA[1] + pB[1]) / 2];
                labelPlaced = true;
              }
            }
          }
        }
        ctx.stroke();

        if (labelPt) {
          ctx.font = '700 10.5px "JetBrains Mono", monospace';
          const txt = String(level);
          const tw = ctx.measureText(txt).width + 6;
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          ctx.fillRect(labelPt[0] - tw / 2, labelPt[1] - 7, tw, 14);
          ctx.fillStyle = '#0c4a6e';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, labelPt[0], labelPt[1]);
        }
        ctx.restore();
      }
    }

    function drawFrontLine(front) {
      const ptsPx = front.pts.map(([nx, ny]) => [nx * W, ny * H]);
      const color = front.type === 'cold' ? '#1d4ed8'
        : front.type === 'warm' ? '#dc2626'
          : front.type === 'occluded' ? '#7c3aed' : '#0f172a';

      ctx.save();
      if (front.type !== 'stationary') {
        ctx.strokeStyle = color;
        ctx.lineWidth = 3.2;
        drawPoly(ctx, ptsPx, false);
        ctx.stroke();
      } else {
        for (let i = 0; i < ptsPx.length - 1; i++) {
          ctx.strokeStyle = i % 2 === 0 ? '#dc2626' : '#1d4ed8';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(ptsPx[i][0], ptsPx[i][1]);
          ctx.lineTo(ptsPx[i + 1][0], ptsPx[i + 1][1]);
          ctx.stroke();
        }
      }

      // Place triangles / semicircles perpendicular to each segment
      for (let i = 0; i < ptsPx.length - 1; i++) {
        const [x1, y1] = ptsPx[i];
        const [x2, y2] = ptsPx[i + 1];
        const dx = x2 - x1;
        const dy = y2 - y1;
        const segLen = Math.hypot(dx, dy) || 1;
        const tx = dx / segLen;
        const ty = dy / segLen;
        const sideSign = front.flip ? -1 : 1;
        const nx = ty * sideSign;
        const ny = -tx * sideSign;

        const steps = Math.max(1, Math.floor(segLen / 34));
        for (let s = 0; s < steps; s++) {
          const t = (s + 0.5) / steps;
          const mx = x1 + dx * t;
          const my = y1 + dy * t;

          const drawTri = (col, sgn) => {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(mx - tx * 7, my - ty * 7);
            ctx.lineTo(mx + tx * 7, my + ty * 7);
            ctx.lineTo(mx + nx * 13 * sgn, my + ny * 13 * sgn);
            ctx.closePath();
            ctx.fill();
          };

          const drawSemi = (col, sgn) => {
            ctx.fillStyle = col;
            const ang = Math.atan2(ty, tx);
            ctx.beginPath();
            ctx.arc(mx, my, 7.5, ang, ang + Math.PI, sgn > 0);
            ctx.closePath();
            ctx.fill();
          };

          if (front.type === 'cold') {
            drawTri('#1d4ed8', 1);
          } else if (front.type === 'warm') {
            drawSemi('#dc2626', 1);
          } else if (front.type === 'occluded') {
            if (s % 2 === 0) drawTri('#7c3aed', 1);
            else drawSemi('#7c3aed', 1);
          } else if (front.type === 'stationary') {
            if (i % 2 === 0) drawSemi('#dc2626', 1);
            else drawTri('#1d4ed8', -1);
          }
        }
      }
      ctx.restore();
    }

    function drawWindArrows(scene) {
      ctx.save();
      for (let gx = 0.08; gx <= 0.92; gx += 0.12) {
        for (let gy = 0.10; gy <= 0.90; gy += 0.14) {
          const grad = evalGradient(scene, gx, gy);
          if (grad.mag < 8) continue;
          // Force toward low pressure: (-dpx, -dpy)
          const fx = -grad.dpx;
          const fy = -grad.dpy;
          // Deflect +65 deg clockwise in NH screen coords (x right, y down)
          const theta = (65 * Math.PI) / 180;
          const wx = fx * Math.cos(theta) - fy * Math.sin(theta);
          const wy = fx * Math.sin(theta) + fy * Math.cos(theta);
          const wMag = Math.hypot(wx, wy) || 1;
          const ux = wx / wMag;
          const uy = wy / wMag;

          const len = Math.min(26, 12 + grad.mag * 0.14);
          const x0 = gx * W - (ux * len) / 2;
          const y0 = gy * H - (uy * len) / 2;
          const x1 = gx * W + (ux * len) / 2;
          const y1 = gy * H + (uy * len) / 2;

          ctx.strokeStyle = 'rgba(15, 23, 42, 0.52)';
          ctx.fillStyle = 'rgba(15, 23, 42, 0.62)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();

          const headAng = Math.atan2(uy, ux);
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 - 6 * Math.cos(headAng - 0.5), y1 - 6 * Math.sin(headAng - 0.5));
          ctx.lineTo(x1 - 6 * Math.cos(headAng + 0.5), y1 - 6 * Math.sin(headAng + 0.5));
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.restore();
    }

    function updateMapReadout(scene) {
      const { x, y, hotspot } = selectedPt;
      const pVal = evalPressure(scene, x, y);
      const grad = evalGradient(scene, x, y);

      // Convert normalized gradient to realistic wind speed (knots)
      const estKt = Math.min(80, Math.max(4, Math.round(grad.mag * 0.48)));
      const estMs = (estKt * 0.5144).toFixed(1);
      const strengthText = estKt >= 34 ? 'ลมแรงจัดระดับพายุ (เส้น Isobars ชิดมาก)'
        : estKt >= 18 ? 'ลมกำลังปานกลาง–ค่อนข้างแรง' : 'ลมกำลังอ่อน (เส้น Isobars ห่าง)';

      const fx = -grad.dpx;
      const fy = -grad.dpy;
      const theta = (65 * Math.PI) / 180;
      const wx = fx * Math.cos(theta) - fy * Math.sin(theta);
      const wy = fx * Math.sin(theta) + fy * Math.cos(theta);
      // Wind blows toward (wx, wy); wind FROM is opposite (-wx, -wy)
      const fromRad = Math.atan2(-wx, wy);
      const fromDeg = Math.round(((fromRad * 180) / Math.PI + 360) % 360);
      const comp = compassLabel(fromDeg);

      const lon = (90 + x * 58).toFixed(1);
      const lat = (48 - y * 45).toFixed(1);

      let diagnosisHtml = '';
      if (hotspot) {
        diagnosisHtml = `
          <p style="margin-bottom:0.45rem;"><strong>📍 จุดสังเกต #${hotspot.id}: ${hotspot.name}</strong></p>
          <p style="margin-bottom:0.45rem;"><strong>ระบบความกดอากาศเด่น:</strong> ${hotspot.system}</p>
          <p style="margin-bottom:0.45rem;"><strong>สภาพลมฟ้าอากาศ:</strong> ${hotspot.weather}</p>
          <p style="margin-bottom:0;"><strong>แนวทางเตรียมพร้อม:</strong> ${hotspot.advice}</p>
        `;
      } else {
        const autoWeather = pVal >= 1018
          ? 'อยู่ภายใต้อิทธิพลความกดอากาศสูง ($H$) อากาศจมตัวและมีแนวโน้มเย็นหรือท้องฟ้าโปร่ง'
          : pVal <= 1005
            ? 'อยู่ใกล้อิทธิพลความกดอากาศต่ำ ($L$) หรือพายุหมุน อากาศยกตัว มีเมฆมากและโอกาสเกิดฝนสูง'
            : 'อยู่บริเวณความกดอากาศปานกลาง พิจารณาความชิดของเส้น Isobars เพื่อประเมินแรงลม';
        diagnosisHtml = `
          <p style="margin-bottom:0.45rem;"><strong>📍 พิกัดที่คลิก:</strong> ประมาณ $${lat}^\\circ\\text{N},\\; ${lon}^\\circ\\text{E}$</p>
          <p style="margin-bottom:0;"><strong>การวิเคราะห์เบื้องต้น:</strong> ${autoWeather} โดยจุดที่คลิกมี${strengthText}</p>
        `;
      }

      readoutEl.innerHTML = `
        <h4>${scene.title}</h4>
        <div class="readout-grid">
          <div class="readout-metric">
            <div class="readout-metric-label">ความกดอากาศที่จุดเลือก</div>
            <div class="readout-metric-val">$${pVal.toFixed(1)}\\text{ hPa}$</div>
          </div>
          <div class="readout-metric">
            <div class="readout-metric-label">ความแรงลมประมาณการ ($|\\overset{\\rightharpoonup}{v}|$)</div>
            <div class="readout-metric-val">$\\approx ${estKt}\\text{ knots}$ ($${estMs}\\text{ m/s}$)</div>
          </div>
          <div class="readout-metric">
            <div class="readout-metric-label">ทิศทางลม (พัดมาจาก)</div>
            <div class="readout-metric-val">${comp.code} ($${fromDeg}^\\circ$)</div>
          </div>
        </div>
        ${diagnosisHtml}
      `;
      renderMath(readoutEl);
    }

    function renderHotspotButtons(scene) {
      hotspotBtnsEl.innerHTML = '';
      scene.hotspots.forEach((hs) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn';
        if (selectedPt.hotspot && selectedPt.hotspot.id === hs.id) btn.classList.add('active');
        btn.textContent = `จุดที่ ${hs.id}: ${hs.name.split('(')[0].trim()}`;
        btn.addEventListener('click', () => {
          selectedPt = { x: hs.x, y: hs.y, hotspot: hs };
          drawMap();
        });
        hotspotBtnsEl.appendChild(btn);
      });
    }

    function drawMap() {
      const scene = SCENES[currentSceneKey];
      ctx.clearRect(0, 0, W, H);

      // Sea background
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(0, 0, W, H);

      // Lat/Lon grid
      ctx.strokeStyle = 'rgba(3, 105, 161, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 0.1; gx < 1; gx += 0.15) {
        ctx.beginPath(); ctx.moveTo(gx * W, 0); ctx.lineTo(gx * W, H); ctx.stroke();
      }
      for (let gy = 0.15; gy < 1; gy += 0.2) {
        ctx.beginPath(); ctx.moveTo(0, gy * H); ctx.lineTo(W, gy * H); ctx.stroke();
      }

      // Draw Landmasses
      ctx.fillStyle = '#ecfdf5';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.2;
      [COAST_ASIA, HAINAN, TAIWAN, JAPAN_MAIN, PHILIPPINES].forEach((poly) => {
        drawPoly(ctx, poly.map(([nx, ny]) => [nx * W, ny * H]), true);
        ctx.fill();
        ctx.stroke();
      });

      // Highlight Thailand
      ctx.fillStyle = '#d1fae5';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 1.6;
      drawPoly(ctx, THAI_BORDER.map(([nx, ny]) => [nx * W, ny * H]), true);
      ctx.fill();
      ctx.stroke();

      // Geographic Labels
      ctx.save();
      ctx.font = '600 12px Sarabun, sans-serif';
      ctx.fillStyle = '#0f766e';
      ctx.fillText('ประเทศไทย', 0.25 * W, 0.72 * H);
      ctx.fillStyle = '#475569';
      ctx.fillText('จีน', 0.44 * W, 0.36 * H);
      ctx.fillText('ญี่ปุ่น', 0.78 * W, 0.26 * H);
      ctx.fillText('ทะเลจีนใต้', 0.49 * W, 0.78 * H);
      ctx.fillText('อ่าวไทย', 0.30 * W, 0.82 * H);
      ctx.restore();

      // Isobars
      drawIsobars(scene);

      // Wind Vectors
      if (showWindEl.checked) {
        drawWindArrows(scene);
      }

      // Trough / Cyclone / Fronts
      if (showFrontsEl.checked) {
        if (scene.trough) {
          ctx.save();
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 4;
          ctx.setLineDash([12, 8]);
          drawPoly(ctx, scene.trough.map(([nx, ny]) => [nx * W, ny * H]), false);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '700 12px Sarabun, sans-serif';
          ctx.fillStyle = '#b91c1c';
          ctx.fillText('ร่องความกดอากาศต่ำ (Trough)', 0.20 * W, 0.59 * H);
          ctx.restore();
        }

        if (scene.cyclone) {
          const cx = scene.cyclone.x * W;
          const cy = scene.cyclone.y * H;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.fillStyle = '#dc2626';
          ctx.strokeStyle = '#991b1b';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(0, 0, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(8, -8); ctx.quadraticCurveTo(22, -20, 22, 0);
          ctx.moveTo(-8, 8); ctx.quadraticCurveTo(-22, 20, -22, 0);
          ctx.stroke();
          ctx.font = '700 11px Prompt, sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('TY', 0, 1);

          // Movement track arrow (WNW)
          const rad = (scene.cyclone.dirDeg * Math.PI) / 180;
          const tx = Math.sin(rad) * 48;
          const ty = -Math.cos(rad) * 48;
          ctx.strokeStyle = '#dc2626';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 3]);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        scene.fronts.forEach(drawFrontLine);
      }

      // H / L Center Labels
      scene.centers.forEach((c) => {
        if (!c.label) return;
        const px = c.x * W;
        const py = c.y * H;
        ctx.save();
        ctx.font = '700 22px Prompt, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = c.type === 'H' ? '#1d4ed8' : '#dc2626';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        const sym = c.type === 'TY' ? '' : c.type;
        if (sym) {
          ctx.strokeText(sym, px, py);
          ctx.fillText(sym, px, py);
        }
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.strokeText(c.label, px, py + 20);
        ctx.fillText(c.label, px, py + 20);
        ctx.restore();
      });

      // Hotspots
      if (showHotspotsEl.checked) {
        scene.hotspots.forEach((hs) => {
          const hx = hs.x * W;
          const hy = hs.y * H;
          const isSel = selectedPt.hotspot && selectedPt.hotspot.id === hs.id;
          ctx.save();
          ctx.beginPath();
          ctx.arc(hx, hy, isSel ? 13 : 11, 0, Math.PI * 2);
          ctx.fillStyle = isSel ? '#0c4a6e' : '#f59e0b';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.font = '700 12px Prompt, sans-serif';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(hs.id), hx, hy + 1);
          ctx.restore();
        });
      }

      // Selected crosshairs
      ctx.save();
      const sx = selectedPt.x * W;
      const sy = selectedPt.y * H;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      renderHotspotButtons(scene);
      updateMapReadout(scene);
    }

    document.querySelectorAll('[data-map-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-map-scene');
        if (!SCENES[key]) return;
        currentSceneKey = key;
        document.querySelectorAll('[data-map-scene]').forEach((b) => b.classList.toggle('active', b === btn));
        const firstHs = SCENES[key].hotspots[0];
        selectedPt = { x: firstHs.x, y: firstHs.y, hotspot: firstHs };
        drawMap();
      });
    });

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0.02, Math.min(0.98, (e.clientY - rect.top) / rect.height));
      const scene = SCENES[currentSceneKey];
      let matched = null;
      for (const hs of scene.hotspots) {
        if (Math.hypot(nx - hs.x, ny - hs.y) < 0.035) {
          matched = hs;
          break;
        }
      }
      selectedPt = { x: matched ? matched.x : nx, y: matched ? matched.y : ny, hotspot: matched };
      drawMap();
    });

    [showWindEl, showFrontsEl, showHotspotsEl].forEach((el) => el.addEventListener('change', drawMap));

    selectedPt = { x: SCENES.summer.hotspots[0].x, y: SCENES.summer.hotspots[0].y, hotspot: SCENES.summer.hotspots[0] };
    drawMap();
  }

  /* ------------------------------------------------------------------------
     5. Simulation 3: Satellite & Radar Layer Switcher
     ------------------------------------------------------------------------ */
  function initSatRadSim() {
    const canvas = document.getElementById('sim-satrad-canvas');
    if (!canvas) return;
    const W = 760;
    const H = 480;
    const ctx = setupHiDPICanvas(canvas, W, H);

    const legendEl = document.getElementById('sr-legend');
    const readoutEl = document.getElementById('sr-readout');
    const frameSlider = document.getElementById('sr-frame-slider');
    const frameLabel = document.getElementById('sr-frame-label');
    const playBtn = document.getElementById('sr-play-btn');
    const zoneBtnsEl = document.getElementById('sr-zone-buttons');

    // Thailand regional outline centered in canvas
    const THAI_POLY = [
      [0.37, 0.14], [0.43, 0.10], [0.48, 0.15], [0.49, 0.21], [0.56, 0.22],
      [0.62, 0.27], [0.65, 0.35], [0.61, 0.43], [0.53, 0.45], [0.50, 0.52],
      [0.45, 0.51], [0.41, 0.56], [0.40, 0.68], [0.44, 0.77], [0.48, 0.85],
      [0.53, 0.89], [0.47, 0.91], [0.41, 0.86], [0.37, 0.76], [0.36, 0.60],
      [0.39, 0.53], [0.34, 0.47], [0.34, 0.34], [0.32, 0.24], [0.37, 0.14]
    ];

    const ZONES = [
      {
        id: 'cb',
        name: 'อีสานตอนบน (เมฆฝนฟ้าคะนอง Cb)',
        shortName: '1. อีสาน (เมฆฝนฟ้าคะนอง)',
        x: 0.54, y: 0.28, rx: 56, ry: 38, moveDx: 0.014, moveDy: -0.008,
        visAlpha: 88, visText: 'สีขาวสว่างจัด มีลักษณะเป็นก้อน พื้นผิวไม่เรียบ (หนามาก)',
        irTempC: -76, irText: 'สีขาวสว่าง (ใน Enhanced IR เป็นสีน้ำตาลแดงจัด $-76^\\circ\\text{C}$)',
        dbz: 48,
        conclusion: '<strong>ยืนยันเมฆฝนฟ้าคะนองรุนแรง (Cumulonimbus):</strong> ขาวสว่างทั้งใน Visible (เมฆหนา) และ IR (ยอดเมฆสูงและเย็นจัดมาก $-76^\\circ\\text{C}$) พร้อมค่าเรดาร์สูง $48\\text{ dBZ}$ มีฝนตกหนักและอาจมีลมกระโชกแรง'
      },
      {
        id: 'ci',
        name: 'ภาคเหนือ (เมฆซีร์รัสชั้นสูงบาง)',
        shortName: '2. ภาคเหนือ (เมฆซีร์รัส)',
        x: 0.41, y: 0.19, rx: 48, ry: 30, moveDx: 0.018, moveDy: 0.004,
        visAlpha: 22, visText: 'สีเทาเข้มเกือบกลมกลืนพื้นผิวโลก (เมฆบางมาก สะท้อนแสงน้อย)',
        irTempC: -52, irText: 'สีขาวถึงเทาอ่อน (ยอดเมฆสูงอุณหภูมิต่ำมาก $\\approx -52^\\circ\\text{C}$)',
        dbz: 5,
        conclusion: '<strong>เมฆชั้นสูงบาง (Cirrus) ไม่ใช่เมฆฝน:</strong> หากดูภาพ IR อย่างเดียวอาจเข้าใจผิดว่ามีเมฆฝนเพราะอยู่สูงและเย็น จึงต้องเทียบกับภาพ Visible (เห็นบางมาก) และเรดาร์ ($\\lt 20\\text{ dBZ}$) ซึ่งไม่มีฝนตก'
      },
      {
        id: 'mod',
        name: 'ภาคกลาง–สมุทรสาคร (กลุ่มฝนเคลื่อนตัว รูป 10.12)',
        shortName: '3. ภาคกลาง (กลุ่มฝนเรดาร์)',
        x: 0.42, y: 0.47, rx: 40, ry: 28, moveDx: 0.024, moveDy: -0.010,
        visAlpha: 66, visText: 'สีขาวถึงเทาอ่อน ลักษณะก้อนรวมตัวกัน',
        irTempC: -28, irText: 'สีเทาอ่อน (ใน Enhanced IR สีเขียว–เหลือง $-28^\\circ\\text{C}$)',
        dbz: 38,
        conclusion: '<strong>กลุ่มฝนตกปานกลางถึงค่อนข้างหนักกำลังเคลื่อนที่:</strong> เรดาร์ตรวจพบสีเหลือง–ส้ม ($38\\text{ dBZ}$) เมื่อเลื่อนเวลาต่อเนื่อง $T_0 \\rightarrow T_{+60}$ จะเห็นกลุ่มฝนเคลื่อนตัวไปทางตะวันออกเฉียงเหนือเข้าสู่กรุงเทพฯ'
      },
      {
        id: 'st',
        name: 'ภาคใต้ฝั่งอ่าวไทย (เมฆแผ่นชั้นต่ำ)',
        shortName: '4. อ่าวไทย (เมฆแผ่นชั้นต่ำ)',
        x: 0.43, y: 0.72, rx: 44, ry: 26, moveDx: -0.012, moveDy: 0.006,
        visAlpha: 52, visText: 'สีเทาอ่อน พื้นผิวเรียบหรือรูปทรงไม่ชัดเจน (เมฆแผ่น)',
        irTempC: 6, irText: 'สีเทาเข้ม (ยอดเมฆอยู่ต่ำ อุณหภูมิสูง $+6^\\circ\\text{C}$)',
        dbz: 24,
        conclusion: '<strong>เมฆแผ่นชั้นต่ำ (Stratus) ฝนตกเล็กน้อย:</strong> ยอดเมฆไม่สูงมากใน IR จึงมีสีเทา และเห็นพื้นผิวเรียบใน Visible เรดาร์แสดงสีเขียว ($24\\text{ dBZ}$) เป็นฝนตกเล็กน้อย'
      },
      {
        id: 'artifact',
        name: 'แนวรัศมีตะวันออก (สัญญาณรบกวนเรดาร์)',
        shortName: '5. สัญญาณรบกวนเรดาร์',
        x: 0.62, y: 0.49, rx: 32, ry: 12, moveDx: 0, moveDy: 0,
        visAlpha: 8, visText: 'ท้องฟ้าโปร่ง มองเห็นพื้นดินสีคล้ำไม่มีก้อนเมฆ',
        irTempC: 29, irText: 'สีเทาเข้มถึงดำ (แผ่รังสีสูง เป็นพื้นดินอุณหภูมิ $+29^\\circ\\text{C}$)',
        dbz: 45,
        isArtifact: true,
        conclusion: '<strong>⚠️ สัญญาณรบกวนเรดาร์ (False Echo):</strong> จอเรดาร์แสดงแถบยาวสีส้มตามแนวรัศมีออกไปทางตะวันออกจากสถานีสุวรรณภูมิ แต่ภาพดาวเทียมทั้ง VIS และ IR ยืนยันว่า<strong>ท้องฟ้าโปร่งไร้เมฆฝน</strong> จึงไม่ใช่ฝนจริง!'
      }
    ];

    let activeLayer = 'vis';
    let timeMode = 'day';
    let frameIdx = 0;
    let selectedZoneId = 'cb';
    let playTimer = null;
    const RADAR_CENTER = { x: 0.46, y: 0.49 }; // Suvarnabhumi Radar

    function rainRateFromDbz(dbz) {
      if (dbz < 20) return 0;
      const Z = Math.pow(10, dbz / 10);
      return Math.pow(Z / 200, 1 / 1.6);
    }

    function updateLegend() {
      if (activeLayer === 'vis') {
        legendEl.innerHTML = `
          <span><strong>Visible Albedo:</strong></span>
          <span class="swatch-bar" style="background:linear-gradient(90deg,#0f172a,#64748b,#ffffff);"></span>
          <span>พื้นโลก/เมฆบาง (สะท้อนต่ำ) → เมฆหนามาก (ขาวสว่าง) • ใช้เฉพาะกลางวัน</span>
        `;
      } else if (activeLayer === 'ir') {
        legendEl.innerHTML = `
          <span><strong>Infrared (IR):</strong></span>
          <span class="swatch-bar" style="background:linear-gradient(90deg,#0f172a,#64748b,#ffffff);"></span>
          <span>อุณหภูมิสูง/พื้นดิน (ดำ) → เมฆชั้นสูงเย็นจัด (ขาวสว่าง) • ใช้ได้ 24 ชม.</span>
        `;
      } else if (activeLayer === 'enh_ir') {
        legendEl.innerHTML = `
          <span><strong>Enhanced IR:</strong></span>
          <span class="swatch-bar" style="background:linear-gradient(90deg,#1e293b,#38bdf8,#4ade80,#facc15,#f97316,#7f1d1d);"></span>
          <span>$+40^\\circ\\text{C}$ (เทา) → $-20^\\circ\\text{C}$ (เขียว) → $-60$ ถึง $-80^\\circ\\text{C}$ (ส้ม–น้ำตาลแดง)</span>
        `;
      } else {
        legendEl.innerHTML = `
          <span><strong>เรดาร์ PPI (dBZ):</strong></span>
          <span class="swatch-bar" style="background:linear-gradient(90deg,#22c55e,#facc15,#f97316,#ef4444,#a855f7);"></span>
          <span>20 (ฝนอ่อน) | 30 (ปานกลาง) | 40 (ฝนหนัก) | 50+ dBZ (หนักมาก)</span>
        `;
      }
      renderMath(legendEl);
    }

    function updateReadout() {
      const z = ZONES.find((item) => item.id === selectedZoneId) || ZONES[0];
      const R = rainRateFromDbz(z.dbz);
      const rainText = z.isArtifact
        ? '$45\\text{ dBZ}$ (สัญญาณหลอก/รบกวน)'
        : z.dbz < 20
          ? `$${z.dbz}\\text{ dBZ}$ (ไม่มีฝน)`
          : `$${z.dbz}\\text{ dBZ}$ ($R \\approx ${R.toFixed(1)}\\text{ mm/h}$)`;

      const visNote = timeMode === 'night'
        ? `<span style="color:#dc2626;">เวลากลางคืนไม่มีแสงอาทิตย์ ภาพ Visible มืดสนิท (ต้องสลับดู IR/เรดาร์)</span>`
        : `${z.visText} ($\\alpha \\approx ${z.visAlpha}\\%$)`;

      readoutEl.innerHTML = `
        <h4>ผลการตรวจวัดหลากเซ็นเซอร์: ${z.name}</h4>
        <div class="readout-grid">
          <div class="readout-metric">
            <div class="readout-metric-label">ภาพดาวเทียม Visible</div>
            <div class="readout-metric-val">${timeMode === 'night' ? 'มืด (กลางคืน)' : `$\\alpha \\approx ${z.visAlpha}\\%$`}</div>
          </div>
          <div class="readout-metric">
            <div class="readout-metric-label">ภาพดาวเทียม IR (อุณหภูมิยอดเมฆ)</div>
            <div class="readout-metric-val">$${z.irTempC > 0 ? '+' : ''}${z.irTempC}^\\circ\\text{C}$</div>
          </div>
          <div class="readout-metric">
            <div class="readout-metric-label">เรดาร์ตรวจอากาศ (PPI)</div>
            <div class="readout-metric-val">${rainText}</div>
          </div>
        </div>
        <p style="margin-bottom:0.45rem;"><strong>ลักษณะที่ปรากฏในแต่ละชั้นข้อมูล:</strong><br>
        • <strong>VIS:</strong> ${visNote}<br>
        • <strong>IR / Enhanced IR:</strong> ${z.irText}</p>
        <p style="margin-bottom:0;">${z.conclusion}</p>
      `;
      renderMath(readoutEl);
    }

    function drawSatRad() {
      ctx.clearRect(0, 0, W, H);

      const isNight = timeMode === 'night';
      const isVisDark = activeLayer === 'vis' && isNight;

      // Base map background depending on layer
      if (isVisDark) {
        ctx.fillStyle = '#020617';
      } else if (activeLayer === 'vis') {
        ctx.fillStyle = '#0f3d5e';
      } else if (activeLayer === 'ir' || activeLayer === 'enh_ir') {
        ctx.fillStyle = '#1e293b';
      } else {
        ctx.fillStyle = '#0f172a';
      }
      ctx.fillRect(0, 0, W, H);

      // Map Grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0.1; gx < 1; gx += 0.1) {
        ctx.beginPath(); ctx.moveTo(gx * W, 0); ctx.lineTo(gx * W, H); ctx.stroke();
      }
      for (let gy = 0.1; gy < 1; gy += 0.15) {
        ctx.beginPath(); ctx.moveTo(0, gy * H); ctx.lineTo(W, gy * H); ctx.stroke();
      }

      // Thailand border & landmass
      drawPoly(ctx, THAI_POLY.map(([nx, ny]) => [nx * W, ny * H]), true);
      if (isVisDark) {
        ctx.fillStyle = '#090d16';
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
      } else if (activeLayer === 'vis') {
        ctx.fillStyle = '#1b4332';
        ctx.strokeStyle = '#fde047';
      } else if (activeLayer === 'radar') {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#64748b';
      } else {
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#fbbf24';
      }
      ctx.lineWidth = 1.6;
      ctx.fill();
      ctx.stroke();

      // Render Radar Range Rings if radar active
      if (activeLayer === 'radar') {
        const rcx = RADAR_CENTER.x * W;
        const rcy = RADAR_CENTER.y * H;
        ctx.save();
        [70, 140, 215].forEach((rad, i) => {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(rcx, rcy, rad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '600 10.5px "JetBrains Mono", monospace';
          ctx.fillStyle = '#7dd3fc';
          ctx.fillText(`${(i + 1) * 80} km`, rcx + 6, rcy - rad + 12);
        });
        ctx.beginPath();
        ctx.arc(rcx, rcy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.fill();
        ctx.font = '600 11px Sarabun, sans-serif';
        ctx.fillText('สถานีเรดาร์สุวรรณภูมิ', rcx + 8, rcy + 14);
        ctx.restore();
      }

      // Render Features if not Vis-at-Night
      if (!isVisDark) {
        ZONES.forEach((z) => {
          const cx = (z.x + z.moveDx * frameIdx) * W;
          const cy = (z.y + z.moveDy * frameIdx) * H;

          if (z.isArtifact) {
            if (activeLayer === 'radar') {
              // Draw long false echo spoke outward from radar station
              const rcx = RADAR_CENTER.x * W;
              const rcy = RADAR_CENTER.y * H;
              ctx.save();
              ctx.strokeStyle = '#f97316';
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(rcx + 36, rcy - 1);
              ctx.lineTo(rcx + 212, rcy - 4);
              ctx.stroke();
              ctx.restore();
            }
            return;
          }

          ctx.save();
          if (activeLayer === 'vis') {
            const alpha = z.visAlpha / 100;
            const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, z.rx);
            grad.addColorStop(0, `rgba(255,255,255,${Math.min(0.98, alpha + 0.08)})`);
            grad.addColorStop(0.65, `rgba(226,232,240,${alpha * 0.85})`);
            grad.addColorStop(1, 'rgba(226,232,240,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(cx, cy, z.rx, z.ry, 0, 0, Math.PI * 2);
            ctx.fill();
            // Add bumpy convective lobes for Cb
            if (z.id === 'cb') {
              [[-18, -10], [16, -8], [4, 12], [-14, 10]].forEach(([dx, dy]) => {
                ctx.beginPath();
                ctx.arc(cx + dx, cy + dy, 17, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(255,255,255,0.72)';
                ctx.fill();
              });
            }
          } else if (activeLayer === 'ir') {
            const b = Math.max(0.25, Math.min(0.98, (25 - z.irTempC) / 105));
            const v = Math.round(b * 255);
            const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, z.rx);
            grad.addColorStop(0, `rgba(${v},${v},${v},0.96)`);
            grad.addColorStop(0.65, `rgba(${v},${v},${v},0.72)`);
            grad.addColorStop(1, `rgba(${v},${v},${v},0)`);
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(cx, cy, z.rx, z.ry, 0, 0, Math.PI * 2);
            ctx.fill();
          } else if (activeLayer === 'enh_ir') {
            ctx.beginPath();
            ctx.ellipse(cx, cy, z.rx, z.ry, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.fill();
            if (z.irTempC <= -20) {
              ctx.beginPath();
              ctx.ellipse(cx, cy, z.rx * 0.72, z.ry * 0.72, 0, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(74, 222, 128, 0.78)';
              ctx.fill();
            }
            if (z.irTempC <= -45) {
              ctx.beginPath();
              ctx.ellipse(cx, cy, z.rx * 0.52, z.ry * 0.52, 0, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(250, 204, 21, 0.88)';
              ctx.fill();
            }
            if (z.irTempC <= -60) {
              ctx.beginPath();
              ctx.ellipse(cx, cy, z.rx * 0.36, z.ry * 0.36, 0, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(249, 115, 22, 0.94)';
              ctx.fill();
            }
            if (z.irTempC <= -72) {
              ctx.beginPath();
              ctx.ellipse(cx, cy, z.rx * 0.20, z.ry * 0.20, 0, 0, Math.PI * 2);
              ctx.fillStyle = '#7f1d1d';
              ctx.fill();
            }
          } else if (activeLayer === 'radar') {
            if (z.dbz >= 20) {
              ctx.beginPath();
              ctx.ellipse(cx, cy, z.rx * 0.78, z.ry * 0.74, 0, 0, Math.PI * 2);
              ctx.fillStyle = 'rgba(34, 197, 94, 0.82)';
              ctx.fill();
              if (z.dbz >= 30) {
                ctx.beginPath();
                ctx.ellipse(cx, cy, z.rx * 0.5, z.ry * 0.48, 0, 0, Math.PI * 2);
                ctx.fillStyle = 'rgba(250, 204, 21, 0.92)';
                ctx.fill();
              }
              if (z.dbz >= 40) {
                ctx.beginPath();
                ctx.ellipse(cx, cy, z.rx * 0.3, z.ry * 0.28, 0, 0, Math.PI * 2);
                ctx.fillStyle = '#f97316';
                ctx.fill();
              }
              if (z.dbz >= 47) {
                ctx.beginPath();
                ctx.ellipse(cx, cy, z.rx * 0.14, z.ry * 0.14, 0, 0, Math.PI * 2);
                ctx.fillStyle = '#ef4444';
                ctx.fill();
              }
            }
          }
          ctx.restore();
        });
      } else {
        // Night Visible explanation banner inside canvas
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 230, H / 2 - 48, 460, 96, 12);
        ctx.fill();
        ctx.stroke();
        ctx.font = '700 16px Prompt, sans-serif';
        ctx.fillStyle = '#fde68a';
        ctx.textAlign = 'center';
        ctx.fillText('เวลากลางคืน: ภาพถ่ายช่วงคลื่นแสง (Visible) มืดสนิท', W / 2, H / 2 - 12);
        ctx.font = '500 13.5px Sarabun, sans-serif';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText('เพราะไม่มีแสงอาทิตย์ตกกระทบให้เมฆสะท้อนกลับสู่ดาวเทียม', W / 2, H / 2 + 14);
        ctx.fillText('โปรดสลับไปยังชั้นข้อมูล อินฟราเรด (IR) หรือ เรดาร์ตรวจอากาศ', W / 2, H / 2 + 34);
        ctx.restore();
      }

      // Draw Zone Target Markers
      ZONES.forEach((z, idx) => {
        const zx = (z.x + z.moveDx * frameIdx) * W;
        const zy = (z.y + z.moveDy * frameIdx) * H;
        const isSel = z.id === selectedZoneId;
        ctx.save();
        ctx.beginPath();
        ctx.arc(zx, zy, isSel ? 13 : 10, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? '#f59e0b' : 'rgba(255, 255, 255, 0.85)';
        ctx.fill();
        ctx.strokeStyle = isSel ? '#ffffff' : '#0f172a';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.font = '700 11.5px Prompt, sans-serif';
        ctx.fillStyle = isSel ? '#ffffff' : '#0f172a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(idx + 1), zx, zy + 0.5);
        ctx.restore();
      });

      // Top HUD badge
      ctx.save();
      const layerNames = {
        vis: 'ดาวเทียมช่วงคลื่นแสง (Visible)',
        ir: 'ดาวเทียมช่วงคลื่นอินฟราเรด (IR)',
        enh_ir: 'ดาวเทียม IR ปรับสี (Enhanced IR)',
        radar: 'เรดาร์ตรวจอากาศ (PPI dBZ)'
      };
      const timeOffsets = ['08:10 UTC (15.10 น.)', '08:40 UTC (15.40 น.)', '09:10 UTC (16.10 น.)'];
      const hudText = `${layerNames[activeLayer]} • ${isNight ? 'กลางคืน' : 'กลางวัน'} • เฟรม ${timeOffsets[frameIdx]}`;
      ctx.font = '600 12.5px Sarabun, sans-serif';
      const tw = ctx.measureText(hudText).width + 24;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
      ctx.beginPath();
      ctx.roundRect(14, 14, tw, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(hudText, 26, 29);
      ctx.restore();

      updateLegend();
      updateReadout();
    }

    function renderZoneButtons() {
      zoneBtnsEl.innerHTML = '';
      ZONES.forEach((z) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn';
        if (z.id === selectedZoneId) btn.classList.add('active');
        btn.textContent = z.shortName;
        btn.addEventListener('click', () => {
          selectedZoneId = z.id;
          renderZoneButtons();
          drawSatRad();
        });
        zoneBtnsEl.appendChild(btn);
      });
    }

    document.querySelectorAll('[data-sr-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLayer = btn.getAttribute('data-sr-layer');
        document.querySelectorAll('[data-sr-layer]').forEach((b) => b.classList.toggle('active', b === btn));
        drawSatRad();
      });
    });

    document.querySelectorAll('[data-sr-time]').forEach((btn) => {
      btn.addEventListener('click', () => {
        timeMode = btn.getAttribute('data-sr-time');
        document.querySelectorAll('[data-sr-time]').forEach((b) => b.classList.toggle('active', b === btn));
        drawSatRad();
      });
    });

    const frameLabels = ['+0 นาที (T₀)', '+30 นาที (T₁)', '+60 นาที (T₂)'];
    frameSlider.addEventListener('input', () => {
      frameIdx = Number(frameSlider.value);
      frameLabel.textContent = frameLabels[frameIdx];
      drawSatRad();
    });

    playBtn.addEventListener('click', () => {
      if (playTimer) {
        clearInterval(playTimer);
        playTimer = null;
        playBtn.textContent = '▶ เล่นภาพต่อเนื่อง';
        playBtn.classList.remove('active');
      } else {
        playBtn.textContent = '⏸ หยุดเล่น';
        playBtn.classList.add('active');
        playTimer = setInterval(() => {
          frameIdx = (frameIdx + 1) % 3;
          frameSlider.value = String(frameIdx);
          frameLabel.textContent = frameLabels[frameIdx];
          drawSatRad();
        }, 1100);
      }
    });

    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      let best = ZONES[0];
      let bestDist = Infinity;
      ZONES.forEach((z) => {
        const zx = z.x + z.moveDx * frameIdx;
        const zy = z.y + z.moveDy * frameIdx;
        const d = Math.hypot(nx - zx, ny - zy);
        if (d < bestDist) {
          bestDist = d;
          best = z;
        }
      });
      selectedZoneId = best.id;
      renderZoneButtons();
      drawSatRad();
    });

    renderZoneButtons();
    drawSatRad();
  }

  /* ------------------------------------------------------------------------
     6. Quiz Engine: 2 Sets x 10 Questions = 20 Complete Questions
     ------------------------------------------------------------------------ */
  const QUIZ_SETS = {
    set1: {
      id: 'set1',
      title: 'ชุดที่ 1: ข้อมูลและสารสนเทศทางอุตุนิยมวิทยา',
      subtitle: 'แผนที่อากาศผิวพื้น • ภาพถ่ายดาวเทียม • เรดาร์ตรวจอากาศ • อากาศชั้นบน',
      questions: [
        {
          topic: 'สัญลักษณ์สถานีตรวจอากาศผิวพื้น (Station Model)',
          stem: 'จากสัญลักษณ์สถานีตรวจอากาศผิวพื้นตามรูปที่ 10.2 ในหนังสือเรียน (มุมบนขวาแสดงเลข $998$, มุมบนซ้ายแสดง $29$, มุมล่างซ้ายแสดง $20$, วงกลมตรงกลางทึบเกือบเต็มมีช่องว่างแนวตั้งตรงกลาง และก้านลมชี้ลงไปทาง $\\text{SSE}$ มีขีดยาว $1$ ขีดกับขีดสั้น $1$ ขีด) ข้อใดแปลความหมายได้ถูกต้องทั้งหมด?',
          options: [
            'ความกดอากาศ $998.0\\text{ hPa}$, อุณหภูมิ $20^\\circ\\text{C}$, ลมพัดไปทาง $\\text{SSE}$ ด้วยอัตราเร็ว $15\\text{ knots}$',
            'ความกดอากาศ $999.8\\text{ hPa}$, อุณหภูมิอากาศ $29^\\circ\\text{C}$, จุดน้ำค้าง $20^\\circ\\text{C}$, เมฆปกคลุม $7/8$ ส่วน, ลมพัดมาจากทิศ $\\text{SSE}$ ด้วยอัตราเร็ว $15\\text{ knots}$',
            'ความกดอากาศ $1099.8\\text{ hPa}$, อุณหภูมิอากาศ $29^\\circ\\text{C}$, จุดน้ำค้าง $20^\\circ\\text{C}$, เมฆปกคลุม $8/8$ ส่วน, ลม $25\\text{ knots}$',
            'ความกดอากาศ $999.8\\text{ hPa}$, จุดน้ำค้าง $29^\\circ\\text{C}$, อุณหภูมิอากาศ $20^\\circ\\text{C}$, ลมพัดจาก $\\text{NNW}$ ด้วยอัตราเร็ว $15\\text{ knots}$'
          ],
          correctIndex: 1,
          explanation: '<strong>ขั้นตอนการถอดรหัสตามมาตรฐาน WMO:</strong><br>1) <strong>ความกดอากาศ ($998$):</strong> เลขตัวแรกคือ $9$ (อยู่ในช่วง $5\\text{–}9$) จึงเติมเลข $9$ นำหน้าและใส่จุดทศนิยมหน้าหลักสุดท้าย ได้เป็น $999.8\\text{ hPa}$<br>2) <strong>อุณหภูมิและจุดน้ำค้าง:</strong> มุมบนซ้ายคืออุณหภูมิอากาศ ($29^\\circ\\text{C}$) มุมล่างซ้ายคืออุณหภูมิจุดน้ำค้าง ($20^\\circ\\text{C}$)<br>3) <strong>ปริมาณเมฆ:</strong> วงกลมทึบที่มีช่องเปิดแนวตั้งเล็กน้อยแทน $7/8$ ส่วน<br>4) <strong>ลม:</strong> ก้านลมชี้ไปยังทิศที่ลมพัดมาคือทิศ $\\text{SSE}$ ส่วนขนนกมีขีดยาว $1$ ($10\\text{ knots}$) $+$ ขีดสั้น $1$ ($5\\text{ knots}$) $= 15\\text{ knots}$'
        },
        {
          topic: 'การถอดรหัสความกดอากาศ 3 หลัก (WMO)',
          stem: 'หากสถานีตรวจอากาศผิวพื้นแห่งหนึ่งรายงานรหัสความกดอากาศบนแผนที่อากาศด้วยตัวเลข $042$ สถานีแห่งนี้มีความกดอากาศที่ปรับแก้สู่ระดับน้ำทะเลเท่าใด และเหตุใดจึงต้องปรับแก้สู่ระดับน้ำทะเล?',
          options: [
            '$904.2\\text{ hPa}$ เพราะความกดอากาศบริเวณพื้นดินต่ำกว่าในทะเลเสมอ',
            '$1004.2\\text{ hPa}$ เพื่อขจัดผลจากระดับความสูงของสถานีที่ต่างกัน ทำให้เปรียบเทียบและลากเส้นความกดอากาศเท่าได้ถูกต้อง',
            '$1042.0\\text{ hPa}$ เพื่อปรับแก้อิทธิพลของแรงคอริโอลิส',
            '$942.0\\text{ hPa}$ เพื่อแปลงจากหน่วย $\\text{mmHg}$ เป็น $\\text{hPa}$'
          ],
          correctIndex: 1,
          explanation: '<strong>ขั้นตอนการวิเคราะห์:</strong><br>1) รหัสความกดอากาศ <code>042</code> มีเลขตัวแรกเป็น $0$ (อยู่ในช่วง $0\\text{–}4$) จึงเติมเลข <code>10</code> ด้านหน้าและใส่จุดทศนิยมหน้าหลักสุดท้าย ได้ $1004.2\\text{ hPa}$<br>2) ตามความรู้เพิ่มเติมหน้า 250 สถานีตรวจอากาศแต่ละแห่งตั้งอยู่บนระดับความสูง $h$ ต่างกัน จึงต้องใช้ระดับน้ำทะเลเป็นจุดอ้างอิงตามสมการ $P_0 = P \\cdot \\exp\\left(\\frac{gh}{R_d \\bar{T}}\\right)$ เพื่อให้เห็นการเคลื่อนที่ของอากาศบริเวณกว้างได้อย่างแม่นยำ'
        },
        {
          topic: 'การแปลงเวลาสากลเชิงพิกัด (UTC)',
          stem: 'แผนที่อากาศผิวพื้นฉบับหนึ่งระบุเวลาตรวจวัดเป็น $18\\text{ UTC}$ ของวันที่ 14 ตุลาคม เวลาดังกล่าวตรงกับเวลาท้องถิ่นประเทศไทยกี่นาฬิกา และวันที่เท่าใด?',
          options: [
            '$11.00\\text{ น.}$ วันที่ 14 ตุลาคม',
            '$23.00\\text{ น.}$ วันที่ 14 ตุลาคม',
            '$01.00\\text{ น.}$ วันที่ 15 ตุลาคม',
            '$07.00\\text{ น.}$ วันที่ 15 ตุลาคม'
          ],
          correctIndex: 2,
          explanation: '<strong>ขั้นตอนการคำนวณ:</strong><br>เวลาท้องถิ่นประเทศไทยอยู่ที่เขตเวลา $\\text{UTC}+7$ ชั่วโมง คำนวณจาก:<br>$$t_{\\text{TH}} = 18 + 7 = 25\\text{ ชั่วโมง}$$<br>เมื่อลบ $24\\text{ ชั่วโมง}$ จะเหลือ $01.00\\text{ น.}$ และข้ามสู่วันถัดไป คือ <strong>เวลา $01.00\\text{ น.}$ ของวันที่ 15 ตุลาคม</strong>'
        },
        {
          topic: 'เส้นความกดอากาศเท่า (Isobars) และแรงความชันความกดอากาศ',
          stem: 'บนแผนที่อากาศผิวพื้น บริเวณ ก มีเส้น Isobars ขนาด $1016\\text{ hPa}$ และ $1018\\text{ hPa}$ อยู่ห่างกันมาก ส่วนบริเวณ ข มีเส้น $1020, 1022, 1024\\text{ hPa}$ เรียงชิดติดกันมาก ข้อใดเปรียบเทียบเวกเตอร์แรงความชันความกดอากาศ $\\overset{\\rightharpoonup}{F}_P$ และอัตราเร็วลมได้ถูกต้อง?',
          options: [
            'บริเวณ ก มีขนาด $|\\overset{\\rightharpoonup}{F}_P|$ มากกว่าและลมแรงกว่าบริเวณ ข',
            'บริเวณ ข มีขนาด $|\\overset{\\rightharpoonup}{F}_P|$ มากกว่าจึงมีลมกำลังแรงกว่าบริเวณ ก',
            'ทั้งสองบริเวณมีอัตราเร็วลมเท่ากัน เพราะผลต่างระหว่างเส้นเท่ากับ $2\\text{ hPa}$ เท่ากัน',
            'บริเวณ ข มีลมพัดอ่อนกว่าเพราะเส้นความกดอากาศที่ชิดกันขวางการเคลื่อนที่ของลม'
          ],
          correctIndex: 1,
          explanation: '<strong>ขั้นตอนการวิเคราะห์:</strong><br>จากสมการขนาดแรงความชันความกดอากาศ $|\\overset{\\rightharpoonup}{F}_P| = \\frac{1}{\\rho}\\frac{\\Delta P}{\\Delta n}$ เมื่อ $\\Delta P = 2\\text{ hPa}$ เท่ากัน บริเวณ ข มีระยะห่าง $\\Delta n$ น้อยมาก (เส้น Isobars ชิดกัน) จึงเกิดค่า $|\\overset{\\rightharpoonup}{F}_P|$ มาก ส่งผลให้<strong>ลมบริเวณ ข มีกำลังแรงกว่าบริเวณ ก</strong>'
        },
        {
          topic: 'หย่อม H, หย่อม L และฤดูกาลของประเทศไทย',
          stem: 'หากบนแผนที่อากาศผิวพื้นปรากฏสัญลักษณ์<strong>ร่องความกดอากาศต่ำ (Trough)</strong> พาดผ่านภาคเหนือและภาคกลางของประเทศไทย แสดงว่าขณะนั้นประเทศไทยน่าจะอยู่ในฤดูกาลใด และเกิดสภาพอากาศลักษณะใด?',
          options: [
            'ฤดูหนาว อากาศจมตัวและท้องฟ้าโปร่งตลอดสัปดาห์',
            'ฤดูฝน เกิดการยกตัวของอากาศเป็นแนวยาว ทำให้มีเมฆก่อตัวในแนวตั้งและฝนตกชุกกว่าช่วงอื่น',
            'ฤดูร้อน เกิดอากาศแห้งแล้งจัดไม่มีหยาดน้ำฟ้า',
            'ช่วงเปลี่ยนผ่านฤดูหนาวเข้าสู่ฤดูร้อน มีแต่หมอกหนาตอนเช้า'
          ],
          correctIndex: 1,
          explanation: '<strong>คำอธิบายตามหนังสือเรียน (หน้า 253):</strong><br>ใน<strong>ฤดูฝน</strong>ของประเทศไทยมักปรากฏ<strong>ร่องความกดอากาศต่ำ</strong>พาดผ่าน ซึ่งบ่งชี้ว่าอากาศบริเวณนั้นลู่เข้าหากันและยกตัวขึ้นเป็นแนวยาว เกิดเมฆก่อตัวในแนวตั้งและพายุฝนฟ้าคะนอง ส่งผลให้มีปริมาณฝนมากกว่าช่วงอื่นของปี จึงต้องเฝ้าระวังอุทกภัยและดินถล่ม'
        },
        {
          topic: 'แนวปะทะอากาศ (Weather Fronts)',
          stem: 'จากแผนที่อากาศบริเวณประเทศญี่ปุ่น (อ้างอิงรูป 10.6) ทางตอนใต้มีแนวปะทะอากาศเย็น (เส้นสีน้ำเงินสามเหลี่ยม) เคลื่อนที่ผ่าน ส่วนทางตอนเหนือมีแนวปะทะอากาศอุ่น (เส้นสีแดงครึ่งวงกลม) เคลื่อนที่ผ่าน ลักษณะอากาศและการเปลี่ยนแปลงอุณหภูมิของทั้งสองบริเวณแตกต่างกันอย่างไร?',
          options: [
            'ตอนใต้ฝนตกพรำ ๆ ยาวนานแล้วอุณหภูมิสูงขึ้น ส่วนตอนเหนือพายุฝนฟ้าคะนองแล้วอุณหภูมิลดลง',
            'ตอนใต้เกิดลมพัดแรง พายุฝนฟ้าคะนอง แล้วอุณหภูมิลดลง ส่วนตอนเหนือมีลมแรง ฝนตกพรำ ๆ เป็นบริเวณกว้างและนาน แล้วอุณหภูมิสูงขึ้น',
            'ทั้งสองบริเวณมีท้องฟ้าโปร่งหลังแนวปะทะผ่านและอุณหภูมิลดลงเหมือนกัน',
            'ทั้งสองบริเวณเป็นแนวปะทะคงที่จึงไม่มีการเปลี่ยนแปลงอุณหภูมิ'
          ],
          correctIndex: 1,
          explanation: '<strong>กลไกของแนวปะทะอากาศ (หน้า 255):</strong><br>• <strong>แนวปะทะอากาศเย็น (ตอนใต้):</strong> มวลอากาศเย็นดันอากาศอุ่นยกตัวรวดเร็ว $\\rightarrow$ ลมพัดแรง พายุฝนฟ้าคะนอง (หรือหิมะ) จากนั้น<strong>อุณหภูมิลดลง</strong><br>• <strong>แนวปะทะอากาศอุ่น (ตอนเหนือ):</strong> มวลอากาศอุ่นไหลทับอากาศเย็นช้า ๆ $\\rightarrow$ ฝนตกพรำ ๆ เป็นบริเวณกว้างและนาน จากนั้น<strong>อุณหภูมิสูงขึ้น</strong>'
        },
        {
          topic: 'ภาพถ่ายดาวเทียมช่วงคลื่นอินฟราเรด (IR)',
          stem: 'เหตุใดในภาพถ่ายดาวเทียมช่วงคลื่นอินฟราเรด เมฆฝนฟ้าคะนองที่มียอดเมฆสูงจึงปรากฏเป็นสีขาวสว่าง และในภาพอินฟราเรดที่ปรับสีแล้ว (Enhanced IR รูป 10.8 ข) บริเวณสีส้มถึงน้ำตาลแดงหมายถึงอะไร?',
          options: [
            'ยอดเมฆสะท้อนแสงอาทิตย์มากที่สุด สีส้มถึงน้ำตาลแดงคืออุณหภูมิสูง $+60$ ถึง $+80^\\circ\\text{C}$',
            'ยอดเมฆสูงมีอุณหภูมิต่ำมาก จึงแผ่รังสีอินฟราเรดน้อย (ตามกฎ $E = \\varepsilon\\sigma T^4$) และสีส้มถึงน้ำตาลแดงแสดงยอดเมฆที่มีอุณหภูมิต่ำมากช่วง $-80$ ถึง $-60^\\circ\\text{C}$',
            'ยอดเมฆอยู่ใกล้พื้นดินจึงมีอุณหภูมิสูงและแผ่รังสีอินฟราเรดมากที่สุด',
            'สีน้ำตาลแดงแสดงบริเวณพื้นดินแห้งแล้งที่ไม่มีเมฆปกคลุม'
          ],
          correctIndex: 1,
          explanation: '<strong>หลักการตรวจวัด IR:</strong><br>วัตถุที่มีอุณหภูมิต่ำจะแผ่รังสีอินฟราเรดน้อย ($E = \\varepsilon \\sigma T^4$) จึงถูกแสดงเป็นเฉดสีขาวสว่าง และเมื่อปรับสีในภาพ Enhanced IR (รูป 10.8 ข หน้า 258) ช่วง<strong>สีส้มถึงน้ำตาลแดงแสดงอุณหภูมิ $-80$ ถึง $-60^\\circ\\text{C}$</strong> โดยสีน้ำตาลแดง ($\\approx -80^\\circ\\text{C}$) ชี้ให้เห็นยอดเมฆที่สูงมากและฝนฟ้าคะนองรุนแรง'
        },
        {
          topic: 'ภาพถ่ายดาวเทียมช่วงคลื่นแสง (Visible)',
          stem: 'ข้อใดกล่าวถึงข้อจำกัดและจุดเด่นของภาพถ่ายดาวเทียมช่วงคลื่นแสง (Visible Satellite Image) ได้ถูกต้องที่สุด?',
          options: [
            'ตรวจวัดได้ทั้งกลางวันและกลางคืน แต่ไม่สามารถบอกความหนาของเมฆได้',
            'ตรวจวัดได้เฉพาะเวลากลางวันที่มีแสงอาทิตย์ แต่สามารถแสดงความหนา (Albedo) รูปทรง และความขรุขระของพื้นผิวเมฆได้ชัดเจน',
            'วัดปริมาณรังสีอินฟราเรดที่แผ่ออกจากพื้นผิวโลกได้แม่นยำในเวลากลางคืน',
            'วัดปริมาณน้ำฝนที่ตกถึงพื้นดินจริงได้โดยตรงในหน่วยมิลลิเมตรต่อชั่วโมง'
          ],
          correctIndex: 1,
          explanation: '<strong>หลักการของภาพช่วงคลื่นแสง (หน้า 258–259):</strong><br>ภาพช่วงคลื่นแสงวัด<strong>การสะท้อนแสงอาทิตย์ของวัตถุ</strong> ($\\alpha = I_{\\text{reflected}}/I_{\\text{incident}} \\times 100\\%$) จึงใช้งานได้<strong>เฉพาะเวลากลางวัน</strong> จุดเด่นคือบอกความหนาของเมฆ (หนามาก $=$ ขาวสว่าง) และแยกรูปทรงพื้นผิวของ<strong>เมฆก้อน</strong> (ขรุขระไม่เรียบ) ออกจาก<strong>เมฆแผ่น</strong> (พื้นผิวเรียบ) ได้ดี'
        },
        {
          topic: 'หลักการทำงานของเรดาร์ตรวจอากาศ',
          stem: 'ข้อใดอธิบายหลักการทำงานของเรดาร์ตรวจอากาศของกรมอุตุนิยมวิทยาและสิ่งที่ตรวจวัดได้ถูกต้องที่สุด?',
          options: [
            'ส่งคลื่นอัลตราไวโอเลตขึ้นในแนวดิ่งเพื่อวัดอุณหภูมิยอดเมฆ',
            'ปล่อยคลื่นไมโครเวฟที่มุมเงยต่ำสุดข้ามสิ่งกีดขวาง กวาดมุม $360^\\circ$ สร้างภาพแบบ PPI เพื่อตรวจวัดหยาดน้ำฟ้าที่เกิดขึ้นแล้วในบรรยากาศตั้งแต่ $20\\text{ dBZ}$ ขึ้นไป',
            'วัดปริมาณน้ำฝนที่ตกลงบนพื้นดินในอดีตย้อนหลัง $24$ ชั่วโมง',
            'พยากรณ์ฝนที่จะก่อตัวขึ้นใหม่ล่วงหน้า $7$ วันโดยไม่ต้องใช้ดาวเทียม'
          ],
          correctIndex: 1,
          explanation: '<strong>หลักการทำงานของเรดาร์ตรวจอากาศ (หน้า 260–264):</strong><br>เรดาร์ปล่อยคลื่นไมโครเวฟมุมเงยต่ำสุดที่พ้นสิ่งกีดขวาง กวาดมุม $360^\\circ$ เป็นภาพมุมมองด้านบนแบบ <strong>PPI (Plan Position Indicator)</strong> เพื่อตรวจวัด<strong>หยาดน้ำฟ้าที่เกิดขึ้นแล้วในบรรยากาศขณะตรวจวัด</strong> โดยฝนอ่อนที่สุดเริ่มตรวจพบตั้งแต่ $20\\text{ dBZ}$ ขึ้นไป'
        },
        {
          topic: 'ข้อมูลการตรวจอากาศชั้นบน (Radiosonde) และแบบจำลอง NWP',
          stem: 'ในการคำนวณทิศทางการเคลื่อนที่ของลมในแบบจำลองพยากรณ์อากาศเชิงตัวเลข (NWP) ตามสมการ $\\dfrac{d\\overset{\\rightharpoonup}{v}}{dt} = \\overset{\\rightharpoonup}{F}_P + \\overset{\\rightharpoonup}{F}_C + \\overset{\\rightharpoonup}{F}_f$ แรง $\\overset{\\rightharpoonup}{F}_C = -2(\\overset{\\rightharpoonup}{\\Omega} \\times \\overset{\\rightharpoonup}{v})$ มีบทบาทอย่างไร และข้อมูลอากาศชั้นบนจาก Radiosonde ถูกรวบรวมเวลาใดบ้าง?',
          options: [
            '$\\overset{\\rightharpoonup}{F}_C$ คือแรงโน้มถ่วงของโลก, ปล่อย Radiosonde เฉพาะเวลา $06\\text{ UTC}$',
            '$\\overset{\\rightharpoonup}{F}_C$ คือแรงคอริโอลิสจากการหมุนของโลกทำให้ลมในซีกโลกเหนือเบี่ยงเบนทางขวา, ปล่อย Radiosonde พร้อมกันทั่วโลกเวลา $00\\text{ UTC}$ และ $12\\text{ UTC}$',
            '$\\overset{\\rightharpoonup}{F}_C$ คือแรงเสียดทานจากภูเขา, ปล่อย Radiosonde เฉพาะวันที่เกิดพายุ',
            '$\\overset{\\rightharpoonup}{F}_C$ คือแรงหนีศูนย์กลางของดวงจันทร์, ปล่อย Radiosonde ทุกชั่วโมง'
          ],
          correctIndex: 1,
          explanation: '<strong>สรุปหลักอากาศชั้นบนและ NWP:</strong><br>• สถานีตรวจอากาศชั้นบนทั่วโลกปล่อยบอลลูนวิทยุหยั่งอากาศ (Radiosonde) พร้อมกันวันละ 2 ครั้ง คือ <strong>$00\\text{ UTC}$ ($07.00\\text{ น.}$)</strong> และ <strong>$12\\text{ UTC}$ ($19.00\\text{ น.}$)</strong><br>• แรงคอริโอลิส $\\overset{\\rightharpoonup}{F}_C = -2(\\overset{\\rightharpoonup}{\\Omega} \\times \\overset{\\rightharpoonup}{v})$ ทำให้กระแสลมในซีกโลกเหนือเบี่ยงเบนไปทางขวา ส่งผลให้ลมรอบหย่อม $L$ หมุนทวนเข็มนาฬิกาและรอบ $H$ หมุนตามเข็มนาฬิกา'
        }
      ]
    },
    set2: {
      id: 'set2',
      title: 'ชุดที่ 2: การวิเคราะห์ประยุกต์และการใช้ประโยชน์',
      subtitle: 'การแปลผลร่วมดาวเทียม–เรดาร์ • กิจกรรม สสวท. • เกษตร·คมนาคม·เตือนภัย·ท่องเที่ยว',
      questions: [
        {
          topic: 'การแปลผลภาพถ่ายดาวเทียม IR ร่วมกับ Visible',
          stem: 'ณ เวลา $13.00\\text{ น.}$ ภาพถ่ายดาวเทียมช่วงคลื่นอินฟราเรดแสดงพื้นที่ภาคเหนือเป็น<strong>สีขาวสว่าง</strong> แต่เมื่อเปิดภาพถ่ายดาวเทียมช่วงคลื่นแสงในเวลาเดียวกันกลับพบว่าบริเวณดังกล่าวมีลักษณะเป็น<strong>สีเทาเข้มเกือบกลมกลืนพื้นผิวโลก</strong> ข้อมูลทั้งสองสอดคล้องกับเมฆชนิดใดมากที่สุด?',
          options: [
            'เมฆคิวมูโลนิมบัส (เมฆฝนฟ้าคะนองก่อตัวแนวตั้งหนามาก)',
            'เมฆซีร์รัส (เมฆชั้นสูงบางที่ประกอบด้วยผลึกน้ำแข็ง แทบไม่ทำให้เกิดฝน)',
            'เมฆสเตรตัสระดับต่ำใกล้พื้นดินที่หนาทึบมาก',
            'หมอกควันไฟป่าที่ลอยติดพื้นดิน'
          ],
          correctIndex: 1,
          explanation: '<strong>ขั้นตอนการวิเคราะห์ร่วมกัน:</strong><br>1) <strong>IR สีขาวสว่าง:</strong> บอกว่ายอดเมฆอยู่สูงมากและอุณหภูมิต่ำมาก<br>2) <strong>Visible สีเทาเข้ม:</strong> บอกว่าอัตราส่วนรังสีสะท้อนต่ำ นั่นคือเมฆมี<strong>ความหนาน้อยมาก</strong> แสงอาทิตย์ทะลุผ่านได้เกือบหมด<br>3) เมื่อรวมข้อ 1 กับข้อ 2 จึงเป็น<strong>เมฆชั้นสูงบาง (เช่น เมฆซีร์รัส)</strong> ไม่ใช่เมฆฝนฟ้าคะนองที่ต้องขาวสว่างทั้งใน IR และ Visible'
        },
        {
          topic: 'การคำนวณอัตราการตกของฝนจากเรดาร์ (กิจกรรม 10.2)',
          stem: 'จากคำถามท้ายกิจกรรม 10.2 หน้า 262: หากเรดาร์ตรวจอากาศตรวจพบกลุ่มฝนสีส้มค่าการสะท้อน $40\\text{ dBZ}$ คงอยู่เหนือบริเวณหนึ่งต่อเนื่องเป็นเวลา $30\\text{ นาที}$ โดยใช้ความสัมพันธ์ $\\text{dBZ} = 10\\log_{10}(Z)$ และ $Z = 200\\,R^{1.6}$ พื้นที่ดังกล่าวจะมีปริมาณน้ำฝนสะสมประมาณเท่าใด?',
          options: [
            'ประมาณ $0.6\\text{ mm}$',
            'ประมาณ $5.8\\text{ mm}$',
            'ประมาณ $11.5\\text{ mm}$',
            'ประมาณ $40.0\\text{ mm}$'
          ],
          correctIndex: 1,
          explanation: '<strong>ขั้นตอนการคำนวณทีละขั้น:</strong><br>1) หาค่าแฟกเตอร์สะท้อน $Z$: จาก $40 = 10\\log_{10}(Z) \\Rightarrow Z = 10^4 = 10{,}000\\text{ mm}^6/\\text{m}^3$<br>2) หาอัตราการตกของฝน $R$: จาก $10{,}000 = 200\\,R^{1.6} \\Rightarrow R^{1.6} = 50 \\Rightarrow R = 50^{1/1.6} \\approx 11.53\\text{ mm/h}$<br>3) ปริมาณน้ำฝนในเวลา $\\Delta t = 30\\text{ นาที} = 0.5\\text{ ชั่วโมง}$:<br>$$\\text{ปริมาณฝน} = R \\times \\Delta t \\approx 11.53 \\times 0.5 \\approx 5.77 \\approx 5.8\\text{ mm}$$'
        },
        {
          topic: 'ข้อควรระวังสัญญาณรบกวนเรดาร์และการติดตามกลุ่มฝน',
          stem: 'เมื่อดูภาพเรดาร์ตรวจอากาศแบบ PPI พบเส้นแถบยาวสีส้มเข้ม ($45\\text{ dBZ}$) พุ่งออกจากสถานีเรดาร์เป็นเส้นตรงตามแนวรัศมี แต่พื้นที่ข้างเคียงไม่มีกลุ่มฝนและในภาพถ่ายดาวเทียมทั้งช่วง IR และ Visible ไม่ปรากฏเมฆปกคลุม ควรสรุปข้อมูลนี้อย่างไร?',
          options: [
            'เป็นพายุทอร์นาโดกำลังเคลื่อนที่เข้าสู่สถานีเรดาร์',
            'เป็นข้อมูลที่ไม่ได้แสดงความแรงฝนที่แท้จริง (สัญญาณรบกวนเรดาร์) ต้องยึดผลจากการตรวจสอบร่วมกับภาพถ่ายดาวเทียมว่าไม่มีเมฆฝน',
            'เป็นเมฆฝนฟ้าคะนองที่มองไม่เห็นด้วยดาวเทียม',
            'เป็นฝนตกหนักที่กำลังจะเกิดขึ้นในอีก $30$ นาทีข้างหน้า'
          ],
          correctIndex: 1,
          explanation: '<strong>คำอธิบายตามหนังสือเรียน (หน้า 264):</strong><br>ภาพเรดาร์อาจปรากฏแถบยาวออกจากสถานีไปตามแนวรัศมีตรวจวัดหรือบริเวณขอบรัศมีที่มีค่า $\\text{dBZ}$ สูงผิดปกติ ซึ่งไม่ได้แสดงถึงความแรงของฝนจริง ดังนั้นจึง<strong>ควรตรวจสอบข้อมูลร่วมกับภาพถ่ายดาวเทียมเสมอ</strong>'
        },
        {
          topic: 'การวิเคราะห์แผนที่อากาศฤดูหนาวและภาคใต้ของไทย',
          stem: 'เมื่อบริเวณความกดอากาศสูง ($H$) กำลังแรงจากประเทศจีนแผ่ลงมาปกคลุมประเทศไทยตอนบนในฤดูหนาว สภาพลมฟ้าอากาศระหว่าง<strong>ภาคเหนือ–อีสาน</strong> กับ <strong>ภาคใต้ฝั่งตะวันออก</strong> แตกต่างกันอย่างไร และเพราะเหตุใด?',
          options: [
            'ภาคเหนือ–อีสานฝนตกหนัก ส่วนภาคใต้ฝั่งตะวันออกหนาวจัดและแห้งแล้ง',
            'ภาคเหนือ–อีสานอุณหภูมิลดลงและแห้งเนื่องจากมวลอากาศเย็นแห้งจากจีน ส่วนภาคใต้ฝั่งตะวันออกมีฝนเพิ่มขึ้นเพราะลมมรสุมตะวันออกเฉียงเหนือพัดรับความชื้นจากอ่าวไทยเข้าปะทะฝั่ง',
            'ทั้งสองภูมิภาคมีฝนตกหนักต่อเนื่องเพราะอิทธิพลร่องความกดอากาศต่ำเหมือนกัน',
            'ภาคใต้ฝั่งตะวันตกมีฝนมากกว่าภาคใต้ฝั่งตะวันออกในฤดูหนาวเสมอ'
          ],
          correctIndex: 1,
          explanation: '<strong>คำอธิบายตามหนังสือเรียน (หน้า 253):</strong><br>มวลอากาศเย็นจากจีนที่แผ่ลงมาในฤดูหนาวทำให้เกือบทุกภาคของไทยมีอุณหภูมิลดต่ำลง แต่ลมมรสุมตะวันออกเฉียงเหนือที่พัดผ่าน<strong>อ่าวไทย</strong>จะรับไอน้ำและความชื้นเพิ่มมากขึ้นก่อนปะทะชายฝั่ง ทำให้<strong>ภาคใต้ฝั่งตะวันออกมีฝนเพิ่มขึ้น</strong> จึงต้องระมัดระวังปริมาณฝนมากและคลื่นลมแรง'
        },
        {
          topic: 'การแปลผลแผนที่พายุไต้ฝุ่นทกซูรี (รูป 10.5)',
          stem: 'จากข้อมูลแผนที่อากาศผิวพื้น (รูป 10.5 วันที่ 14 ก.ย. 2560 เวลา $19.00\\text{ น.}$) ระบุข้อมูลพายุไต้ฝุ่นทกซูรีว่า <code>TY "DOKSURI" (1719) 965 hPa, Move WNW 12 KTS, Max Winds 70 KT</code> ข้อใดสรุปผลกระทบและแปลงอัตราเร็วลมสูงสุดใกล้ศูนย์กลางได้ถูกต้อง?',
          options: [
            'ลมสูงสุด $\\approx 36.0\\text{ m/s}$ ($129.6\\text{ km/h}$) ทำให้เกาะไหหลำและเวียดนามรับผลกระทบโดยตรง และภาคเหนือ–อีสานของไทยมีฝนตกหนักเป็นบริเวณกว้าง',
            'ลมสูงสุด $\\approx 12.0\\text{ m/s}$ พายุกำลังเคลื่อนตัวไปทางทิศตะวันออกเข้าสู่มหาสมุทรแปซิฟิก',
            'ลมสูงสุด $\\approx 70.0\\text{ m/s}$ ภาคใต้ของไทยแห้งแล้งไม่มีคลื่นลม',
            'ความกดอากาศ $965\\text{ hPa}$ จัดเป็นหย่อมความกดอากาศสูงทำให้ท้องฟ้าโปร่ง'
          ],
          correctIndex: 0,
          explanation: '<strong>ขั้นตอนการคำนวณและแปลผล (หน้า 254):</strong><br>1) แปลงอัตราเร็วลมสูงสุด $70\\text{ knots}$: $$70 \\times 0.5144 \\approx 36.0\\text{ m/s} \\quad (\\text{หรือ } 70 \\times 1.852 \\approx 129.6\\text{ km/h})$$ ซึ่ง $\\ge 64\\text{ knots}$ จึงจัดเป็นพายุไต้ฝุ่น<br>2) เคลื่อนตัวทิศ $\\text{WNW}$ เข้าสู่เกาะไหหลำและชายฝั่งเวียดนามโดยตรง ส่วนไทยมีฝนตกทั่วประเทศ โดยเฉพาะภาคเหนือและอีสานมีฝนตกหนักมาก'
        },
        {
          topic: 'การประยุกต์ใช้เพื่อการเกษตร (กิจกรรม 10.3 สถานการณ์ที่ 1)',
          stem: 'เกษตรกรในภาคตะวันออกเฉียงเหนือวางแผนปลูกข้าวโพดหวาน (อุณหภูมิเหมาะสม $24\\text{–}35^\\circ\\text{C}$, ใส่ปุ๋ยวันหลังปลูก $20\\text{–}25$, ออกดอกผสมเกสร $53\\text{–}58$, เก็บเกี่ยว $70\\text{–}75$ วัน) เกษตรกรควรใช้ข้อมูลสารสนเทศทางอุตุนิยมวิทยาอย่างไรให้ได้ผลผลิตดีที่สุด?',
          options: [
            'หยอดเมล็ดก่อนวันพายุเข้า $1$ วัน และปล่อยให้ขาดน้ำช่วงออกดอกผสมเกสรเพื่อให้รากหยั่งลึก',
            'เลือกหยอดเมล็ดหลังวันฝนตก ตรวจสอบพยากรณ์ฝนไม่ให้ชะล้างปุ๋ยช่วงวันที่ $20\\text{–}25$ จัดเตรียมน้ำเสริมไม่ให้ขาดน้ำช่วงออกดอกและสร้างเมล็ด ($53\\text{–}75$ วัน) และเก็บเกี่ยวเมื่อท้องฟ้าโปร่งหลังวันที่ $70$',
            'ปลูกในช่วงที่อุณหภูมิสูงกว่า $38^\\circ\\text{C}$ เพราะข้าวโพดสร้างเมล็ดได้ดีที่สุดเมื่อร้อนจัด',
            'ใช้เฉพาะภาพถ่ายดาวเทียมช่วงคลื่นแสงเท่านั้นโดยไม่ต้องดูพยากรณ์อากาศ $7$ วันหรือรายปักษ์'
          ],
          correctIndex: 1,
          explanation: '<strong>วิเคราะห์ตามเงื่อนไขกิจกรรม 10.3 หน้า 266–267:</strong><br>• ควรเลือกหยอดเมล็ดหลังวันฝนตก (หรือให้น้ำทันที)<br>• ช่วงวิกฤตห้ามขาดน้ำคือระยะออกดอก ผสมเกสร สร้างเมล็ด ($53\\text{–}75$ วัน) และช่วงใส่ปุ๋ย ($20\\text{–}25$ วัน) ซึ่งต้องใช้<strong>พยากรณ์อากาศเพื่อการเกษตร $7$ วัน และรายปักษ์ ($14$ วัน)</strong> วางแผนการให้น้ำ<br>• อุณหภูมิต้องไม่เกิน $35^\\circ\\text{C}$ มิฉะนั้นการสร้างเมล็ดจะไม่ดี'
        },
        {
          topic: 'การคมนาคมและการเตือนภัยพายุหมุนเขตร้อน',
          stem: 'จากกรณีศึกษาพายุไต้ฝุ่นเชบีที่พัดถล่มตอนใต้ของประเทศญี่ปุ่นระหว่างวันที่ 4–5 กันยายน พ.ศ. 2561 (รูป 10.13) ข้อมูลสารสนเทศทางอุตุนิยมวิทยาช่วยลดความสูญเสียต่อชีวิตและทรัพย์สินได้อย่างไร?',
          options: [
            'ทำให้สามารถยิงสลายพายุไต้ฝุ่นเชบีกลางมหาสมุทรแปซิฟิกได้สำเร็จไม่ให้ขึ้นฝั่ง',
            'ช่วยให้สำนักอุตุนิยมวิทยาญี่ปุ่น (JMA) ติดตามเส้นทางและความรุนแรงของพายุ ประกาศยกเลิกเที่ยวบินกว่า $700$ เที่ยวบินและอพยพประชาชนกว่า $1$ ล้านคนได้ทันท่วงที',
            'ทำให้เรือสินค้าสามารถแล่นเข้าสู่ตาพายุได้อย่างปลอดภัย',
            'ช่วยลดระดับความเร็วลมของพายุไต้ฝุ่นเชบีให้กลายเป็นพายุดีเปรสชัน'
          ],
          correctIndex: 1,
          explanation: '<strong>สรุปกรณีศึกษาพายุไต้ฝุ่นเชบี (หน้า 269):</strong><br>เราไม่สามารถหยุดยั้งพายุได้ แต่ข้อมูลดาวเทียม แผนที่อากาศ เรดาร์ และแบบจำลอง NWP ช่วยให้สำนักอุตุนิยมวิทยาญี่ปุ่น (JMA) คาดการณ์เส้นทางพายุได้อย่างแม่นยำ <strong>ยกเลิกเที่ยวบินมากกว่า $700$ เที่ยวบิน</strong>เพื่อความปลอดภัยทางการบิน และ<strong>แจ้งเตือนอพยพประชาชนกว่า $1$ ล้านคนได้ทัน</strong> จึงลดการสูญเสียชีวิตลงได้อย่างมาก'
        },
        {
          topic: 'การวางแผนท่องเที่ยวและกิจกรรมทางทะเล (กิจกรรม 10.3 & แบบฝึกหัดข้อ 8)',
          stem: 'ครอบครัวนักเรียนวางแผนไปเที่ยวทะเลเกาะเสม็ด จ.ระยอง แต่เมื่อตรวจสอบ<strong>เรดาร์ตรวจอากาศสถานีระยอง</strong> ณ เวลาปัจจุบันพบกลุ่มฝนสีเหลืองถึงสีส้มปกคลุมชายฝั่งระยองและกำลังเคลื่อนตัวจากอ่าวไทยเข้าหาเกาะเสม็ด นักเรียนควรตัดสินใจวางแผนอย่างไร?',
          options: [
            'ออกเรือทันทีโดยไม่ต้องเตรียมอุปกรณ์กันฝนเพราะสีส้มในเรดาร์หมายถึงท้องฟ้าโปร่ง',
            'ชะลอการลงเรือข้ามฟากหรือเปลี่ยนไปทำกิจกรรมท่องเที่ยวในร่ม/บนฝั่งก่อน ติดตามเรดาร์ต่อเนื่องจนกลุ่มฝนเคลื่อนผ่านและตรวจสอบคลื่นลมกับกรมอุตุนิยมวิทยาก่อนลงทะเล',
            'เปลี่ยนเวลาลงทะเลเป็นช่วงกลางคืนเพราะเรดาร์จะไม่พบฝนในเวลากลางคืน',
            'ดูเฉพาะอุณหภูมิอากาศจากสถานีผิวพื้นอย่างเดียวโดยไม่ต้องสนใจเรดาร์'
          ],
          correctIndex: 1,
          explanation: '<strong>การประยุกต์ใช้ข้อมูลเรดาร์ในด้านการท่องเที่ยว (หน้า 268 & 275):</strong><br>กลุ่มฝนสีเหลืองถึงส้ม ($30\\text{–}45\\text{ dBZ}$) แสดงว่ามีฝนปานกลางถึงฝนหนักและอาจมีลมกระโชกแรงบริเวณทะเล จึงไม่ปลอดภัยต่อการเดินเรือหรือเล่นน้ำทะเล ควรปรับแผนไปท่องเที่ยวเชิงวัฒนธรรมหรือกิจกรรมในร่มชั่วคราว และติดตามการเคลื่อนตัวของกลุ่มฝนบนเรดาร์จนกว่าจะปลอดภัย'
        },
        {
          topic: 'การเลือกใช้สารสนเทศให้เหมาะกับสถานการณ์จริง',
          stem: 'นักบินวางแผนเส้นทางบินข้ามประเทศในเวลากลางคืน ต้องการหลีกเลี่ยง<strong>ยอดเมฆฝนฟ้าคะนองที่ก่อตัวสูงจัด</strong> ควบคู่กับการประเมิน<strong>กระแสลมระดับเพดานบิน</strong> และต้องการดู<strong>ตำแหน่งกลุ่มฝนรอบสนามบิน</strong>ก่อนลงจอด นักบินควรใช้ข้อมูลชุดใดร่วมกัน?',
          options: [
            'ภาพถ่ายดาวเทียมช่วงคลื่นแสง (Visible) + แผนที่ผิวพื้นเท่านั้น',
            'ภาพถ่ายดาวเทียมช่วงคลื่นอินฟราเรด (IR/Enhanced IR) + ข้อมูลลมชั้นบน/แบบจำลอง NWP + เรดาร์ตรวจอากาศรอบสนามบิน',
            'ตารางอุณหภูมิน้ำทะเล + ปริมาณน้ำฝนรายปี',
            'เฉพาะสัญลักษณ์อุณหภูมิจุดน้ำค้างที่สถานีผิวพื้น'
          ],
          correctIndex: 1,
          explanation: '<strong>การเลือกใช้สารสนเทศอย่างเหมาะสม:</strong><br>1) <strong>เวลากลางคืน:</strong> ภาพ Visible ใช้ไม่ได้ ต้องใช้ <strong>IR / Enhanced IR</strong> ดูตำแหน่งและความสูง-อุณหภูมิยอดเมฆฝนฟ้าคะนอง<br>2) <strong>ลมระดับเพดานบิน:</strong> ใช้ข้อมูลตรวจอากาศชั้นบน (Radiosonde/AMDAR) และแบบจำลอง <strong>NWP</strong><br>3) <strong>กลุ่มฝนรอบสนามบินขณะลงจอด:</strong> ใช้<strong>เรดาร์ตรวจอากาศ (PPI)</strong> ติดตามฝนและลมเฉือนแบบเรียลไทม์'
        },
        {
          topic: 'การบริหารจัดการน้ำและภัยพิบัติระยะยาว',
          stem: 'หากแบบจำลองพยากรณ์อากาศเชิงตัวเลขรายฤดูกาล ($3$ เดือน) และพยากรณ์อากาศเพื่อการเกษตรคาดการณ์ว่าปีนี้จะมีปริมาณฝนน้อยกว่าค่าเฉลี่ยและเสี่ยงเกิดสภาวะแห้งแล้ง หน่วยงานจัดการน้ำและเกษตรกรควรดำเนินการอย่างไร?',
          options: [
            'พร่องน้ำออกจากเขื่อนให้หมดและแนะนำให้เกษตรกรปลูกพืชที่ใช้น้ำมากที่สุด',
            'กักเก็บและจัดสรรน้ำในเขื่อนอย่างรัดกุม วางแผนปฏิบัติการทำฝนหลวงในพื้นที่ต้นน้ำเมื่อความชื้นเหมาะสม และเกษตรกรปรับแผนไปปลูกพืชใช้น้ำน้อยหรือติดตั้งระบบให้น้ำประหยัด',
            'รอให้เกิดภัยแล้งเต็มที่ก่อนแล้วจึงตรวจสอบเรดาร์ตรวจอากาศ',
            'ปล่อยน้ำท่วมพื้นที่เกษตรเพื่อเพิ่มความชื้นในดินล่วงหน้า'
          ],
          correctIndex: 1,
          explanation: '<strong>การประยุกต์ใช้ข้อมูลระยะยาว (หน้า 268 & 270):</strong><br>เมื่อข้อมูลพยากรณ์ราย $3$ เดือนชี้แนวโน้มภัยแล้ง หน่วยงานบริหารจัดการน้ำและฝนหลวงต้องวางแผน<strong>กักเก็บและจัดสรรน้ำอย่างประหยัด</strong> พร้อมเตรียมปฏิบัติการทำฝนหลวงเมื่อสภาพอากาศชั้นบนเอื้ออำนวย ส่วนเกษตรกรควรเลือก<strong>ปลูกพืชที่ใช้น้ำน้อยหรือติดตั้งอุปกรณ์จ่ายน้ำ</strong>เพื่อลดความเสี่ยงทางเศรษฐกิจ'
        }
      ]
    }
  };

  function initQuizEngine() {
    const root = document.getElementById('quiz-app');
    if (!root) return;

    const state = {
      activeSet: 'set1',
      index: 0,
      selectedOption: null,
      submitted: false,
      answers: {
        set1: Array(QUIZ_SETS.set1.questions.length).fill(null),
        set2: Array(QUIZ_SETS.set2.questions.length).fill(null)
      },
      completed: {
        set1: false,
        set2: false
      }
    };

    const LETTERS = ['ก', 'ข', 'ค', 'ง'];

    function renderQuiz() {
      const setObj = QUIZ_SETS[state.activeSet];
      const total = setObj.questions.length;
      const isDone = state.completed[state.activeSet];

      // Build Top Set Tabs
      const tabsHtml = `
        <div class="quiz-tabs" role="tablist" aria-label="เลือกชุดแบบทดสอบ">
          ${Object.values(QUIZ_SETS).map((s) => {
            const doneCount = state.answers[s.id].filter((a) => a !== null).length;
            const score = state.answers[s.id].reduce((acc, a, qi) => acc + (a === s.questions[qi].correctIndex ? 1 : 0), 0);
            const statusText = state.completed[s.id]
              ? `ทำครบแล้ว • ได้ ${score}/${s.questions.length} คะแนน`
              : `ทำแล้ว ${doneCount}/${s.questions.length} ข้อ`;
            return `
              <button type="button" class="quiz-tab-btn ${state.activeSet === s.id ? 'active' : ''}" data-quiz-set="${s.id}">
                <span class="quiz-tab-title">${s.title}</span>
                <span class="quiz-tab-meta">${s.subtitle} (${statusText})</span>
              </button>
            `;
          }).join('')}
        </div>
      `;

      if (isDone) {
        const userAns = state.answers[state.activeSet];
        const score = userAns.reduce((acc, a, qi) => acc + (a === setObj.questions[qi].correctIndex ? 1 : 0), 0);
        const pct = Math.round((score / total) * 100);
        const badge = pct >= 80 ? 'ดีเยี่ยม (เชี่ยวชาญเนื้อหาบทที่ 10)'
          : pct >= 60 ? 'ผ่านเกณฑ์ (เข้าใจสารสนเทศอุตุนิยมวิทยาได้ดี)'
            : 'ควรทบทวนเนื้อหาและทดลอง Simulation เพิ่มเติม';

        const otherSetId = state.activeSet === 'set1' ? 'set2' : 'set1';
        const otherSetTitle = state.activeSet === 'set1' ? 'ชุดที่ 2' : 'ชุดที่ 1';

        const reviewHtml = setObj.questions.map((q, qi) => {
          const picked = userAns[qi];
          const ok = picked === q.correctIndex;
          return `
            <div class="review-item ${ok ? 'ok' : 'bad'}">
              <div style="font-weight:700;margin-bottom:0.35rem;">
                ข้อ ${qi + 1}. ${ok ? '✅ ตอบถูกต้อง' : '❌ ยังไม่ถูกต้อง'} — <span style="color:#475569;font-weight:500;">${q.topic}</span>
              </div>
              <p style="margin-bottom:0.45rem;">${q.stem}</p>
              <p style="margin-bottom:0.45rem;font-size:0.93rem;">
                <strong>คำตอบที่เลือก:</strong> ${picked !== null ? `${LETTERS[picked]}. ${q.options[picked]}` : 'ไม่ได้เลือก'}<br>
                <strong>เฉลยที่ถูกต้อง:</strong> <span style="color:#15803d;font-weight:700;">${LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}</span>
              </p>
              <div style="font-size:0.92rem;color:#334155;background:#ffffff;padding:0.6rem 0.8rem;border-radius:8px;border:1px solid #e2e8f0;">
                ${q.explanation}
              </div>
            </div>
          `;
        }).join('');

        root.innerHTML = `
          ${tabsHtml}
          <div class="quiz-summary-card">
            <div class="score-circle">
              <div class="score-big">${score}/${total}</div>
              <div class="score-sub">${pct}%</div>
            </div>
            <h3>สรุปผลคะแนน ${setObj.title}</h3>
            <p style="font-weight:600;color:#0369a1;">ระดับผลการประเมิน: ${badge}</p>
            <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:0.75rem;margin-top:1rem;">
              <button type="button" id="quiz-retry-btn" class="btn btn-outline">ทำแบบทดสอบชุดนี้ใหม่อีกครั้ง</button>
              <button type="button" id="quiz-switch-btn" class="btn btn-primary">ไปยังแบบทดสอบ${otherSetTitle}</button>
            </div>
            <div class="review-list">
              <h4 style="margin-bottom:0.25rem;">ทบทวนคำตอบและคำอธิบายครบทั้ง ${total} ข้อ</h4>
              ${reviewHtml}
            </div>
          </div>
        `;

        bindTabHandlers();
        document.getElementById('quiz-retry-btn').addEventListener('click', () => {
          state.answers[state.activeSet] = Array(total).fill(null);
          state.completed[state.activeSet] = false;
          state.index = 0;
          state.selectedOption = null;
          state.submitted = false;
          renderQuiz();
        });
        document.getElementById('quiz-switch-btn').addEventListener('click', () => {
          state.activeSet = otherSetId;
          state.index = 0;
          state.selectedOption = state.answers[otherSetId][0];
          state.submitted = state.answers[otherSetId][0] !== null;
          renderQuiz();
        });
        renderMath(root);
        return;
      }

      // Single Question View (strictly 1 question per screen)
      const q = setObj.questions[state.index];
      const existingAns = state.answers[state.activeSet][state.index];
      if (existingAns !== null && !state.submitted) {
        state.selectedOption = existingAns;
        state.submitted = true;
      }
      const progressPct = ((state.index + (state.submitted ? 1 : 0)) / total) * 100;
      const isCorrect = state.submitted && state.selectedOption === q.correctIndex;

      const optionsHtml = q.options.map((opt, oi) => {
        let cls = 'quiz-option-btn';
        if (state.submitted) {
          if (oi === q.correctIndex) cls += ' correct';
          else if (oi === state.selectedOption) cls += ' incorrect';
        } else if (oi === state.selectedOption) {
          cls += ' selected';
        }
        return `
          <button type="button" class="${cls}" data-opt-idx="${oi}" ${state.submitted ? 'disabled' : ''}>
            <span class="opt-letter">${LETTERS[oi]}</span>
            <span>${opt}</span>
          </button>
        `;
      }).join('');

      const feedbackHtml = state.submitted ? `
        <div class="quiz-feedback ${isCorrect ? 'is-correct' : 'is-wrong'}">
          <div class="quiz-feedback-title">
            ${isCorrect ? '✅ ถูกต้อง! เก่งมากครับ' : `❌ ยังไม่ถูกต้อง — คำตอบที่ถูกคือข้อ ${LETTERS[q.correctIndex]}`}
          </div>
          <div>${q.explanation}</div>
        </div>
      ` : '';

      const actionHtml = !state.submitted
        ? `<button type="button" id="quiz-submit-btn" class="btn btn-primary" ${state.selectedOption === null ? 'disabled' : ''}>ส่งคำตอบและดูเฉลย</button>`
        : `<button type="button" id="quiz-next-btn" class="btn btn-accent">${state.index + 1 < total ? 'ข้อถัดไป →' : 'ดูสรุปผลคะแนนรวม'}</button>`;

      root.innerHTML = `
        ${tabsHtml}
        <div class="quiz-progress-row">
          <span>${setObj.title}</span>
          <span>ข้อที่ ${state.index + 1} / ${total}</span>
        </div>
        <div class="quiz-progress-track">
          <div class="quiz-progress-fill" style="width:${progressPct.toFixed(1)}%"></div>
        </div>

        <div class="quiz-question-card">
          <span class="quiz-topic-tag">${q.topic}</span>
          <div class="quiz-stem">${state.index + 1}. ${q.stem}</div>
          <div class="quiz-options">${optionsHtml}</div>
          ${feedbackHtml}
          <div class="quiz-actions">
            <span style="font-size:0.9rem;color:#64748b;">
              ${state.submitted ? 'อ่านคำอธิบายให้เข้าใจแล้วกดปุ่มเพื่อไปต่อ' : 'เลือกตัวเลือก ก–ง แล้วกดส่งคำตอบ'}
            </span>
            ${actionHtml}
          </div>
        </div>
      `;

      bindTabHandlers();

      root.querySelectorAll('[data-opt-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (state.submitted) return;
          state.selectedOption = Number(btn.getAttribute('data-opt-idx'));
          renderQuiz();
        });
      });

      const submitBtn = document.getElementById('quiz-submit-btn');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          if (state.selectedOption === null) return;
          state.answers[state.activeSet][state.index] = state.selectedOption;
          state.submitted = true;
          renderQuiz();
        });
      }

      const nextBtn = document.getElementById('quiz-next-btn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (state.index + 1 < total) {
            state.index += 1;
            const nextSaved = state.answers[state.activeSet][state.index];
            state.selectedOption = nextSaved;
            state.submitted = nextSaved !== null;
          } else {
            state.completed[state.activeSet] = true;
          }
          renderQuiz();
        });
      }

      renderMath(root);
    }

    function bindTabHandlers() {
      root.querySelectorAll('[data-quiz-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetSet = btn.getAttribute('data-quiz-set');
          if (!QUIZ_SETS[targetSet] || targetSet === state.activeSet) return;
          state.activeSet = targetSet;
          const firstUnanswered = state.answers[targetSet].findIndex((a) => a === null);
          state.index = firstUnanswered === -1 ? 0 : firstUnanswered;
          const saved = state.answers[targetSet][state.index];
          state.selectedOption = saved;
          state.submitted = saved !== null;
          renderQuiz();
        });
      });
    }

    renderQuiz();
  }

  /* ------------------------------------------------------------------------
     7. Bootstrap Everything on DOMContentLoaded
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initUIHelpers();
    initStationModelSim();
    initWeatherMapSim();
    initSatRadSim();
    initQuizEngine();
    renderMath(document.body);
  });
})();
