/* ==========================================================================
   app.js — เว็บไซต์สื่อการเรียนรู้ เรื่อง การเกิดลมฟ้าอากาศและภูมิอากาศ
   ประกอบด้วย:
   1. KaTeX Helper & Navigation / ScrollSpy
   2. Simulator 1: Solar Angle, Orbit Position & Albedo Simulator (Canvas)
   3. Simulator 2: Coriolis Effect (Activity 8.2) & 3-Cell Wind Belts Simulator (Canvas)
   4. Simulator 3: ENSO (Normal / El Nino / La Nina) Interactive Switcher (Canvas)
   5. Quiz Engine (2 Sets x 10 Questions = 20 Questions with Step-by-Step Explanations)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. KaTeX Auto-Render Helper
     ------------------------------------------------------------------------ */
  function renderMath(targetEl) {
    if (typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(targetEl || document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false },
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderMath(document.body);
    initNavigation();
    initSolarSimulator();
    initCoriolisSimulator();
    initEnsoSimulator();
    initQuizEngine();
  });

  window.addEventListener('load', function () {
    renderMath(document.body);
  });

  /* ------------------------------------------------------------------------
     2. Navigation, Hamburger TOC Drawer & Reading Progress
     ------------------------------------------------------------------------ */
  function initNavigation() {
    const tocToggleBtn = document.getElementById('tocToggleBtn');
    const tocCloseBtn = document.getElementById('tocCloseBtn');
    const tocSidebar = document.getElementById('tocSidebar');
    const tocBackdrop = document.getElementById('tocBackdrop');
    const progressBar = document.getElementById('readingProgressBar');
    const navLinks = document.querySelectorAll('.nav-link, .toc-link');

    function setTocOpen(isOpen) {
      if (!tocSidebar || !tocBackdrop || !tocToggleBtn) return;
      tocSidebar.classList.toggle('open', isOpen);
      tocBackdrop.classList.toggle('open', isOpen);
      tocToggleBtn.setAttribute('aria-expanded', String(isOpen));
      tocSidebar.setAttribute('aria-hidden', String(!isOpen));
      tocBackdrop.setAttribute('aria-hidden', String(!isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    if (tocToggleBtn && tocSidebar) {
      tocToggleBtn.addEventListener('click', function () {
        const isCurrentlyOpen = tocSidebar.classList.contains('open');
        setTocOpen(!isCurrentlyOpen);
      });
    }

    if (tocCloseBtn) {
      tocCloseBtn.addEventListener('click', function () {
        setTocOpen(false);
      });
    }

    if (tocBackdrop) {
      tocBackdrop.addEventListener('click', function () {
        setTocOpen(false);
      });
    }

    if (tocSidebar) {
      tocSidebar.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          setTocOpen(false);
        });
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && tocSidebar && tocSidebar.classList.contains('open')) {
        setTocOpen(false);
      }
    });

    const sections = Array.from(document.querySelectorAll('section[id], h3[id], div[id^="sim-"]'));

    function updateScrollUI() {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      if (progressBar) {
        progressBar.style.width = pct.toFixed(1) + '%';
      }

      let currentId = '';
      const scrollPos = window.scrollY + 130;
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= scrollPos) {
          currentId = sections[i].id;
        }
      }

      navLinks.forEach(function (a) {
        const href = a.getAttribute('href');
        if (href === '#' + currentId) {
          a.classList.add('active');
        } else {
          a.classList.remove('active');
        }
      });
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();
  }

  /* ------------------------------------------------------------------------
     3. Simulation 1: Solar Angle & Albedo Simulator
     ------------------------------------------------------------------------ */
  function initSolarSimulator() {
    const canvas = document.getElementById('solarCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const elLat = document.getElementById('simLatitude');
    const elSeason = document.getElementById('simSeason');
    const elSurface = document.getElementById('simSurface');
    const elCloud = document.getElementById('simCloud');

    const valLat = document.getElementById('valLatitude');
    const valCloud = document.getElementById('valCloud');

    const outAngle = document.getElementById('outIncidenceAngle');
    const outArea = document.getElementById('outBeamArea');
    const outAlbedo = document.getElementById('outAlbedo');
    const outAbsorbed = document.getElementById('outAbsorbedFlux');
    const outSpecHeat = document.getElementById('outSpecificHeat');
    const outTempRate = document.getElementById('outTempRate');
    const outDesc = document.getElementById('outSolarDesc');

    const SEASONS = {
      jun21: { declination: 23.5, label: '21 มิ.ย. (ตั้งฉาก 23.5°N)' },
      sep22: { declination: 0, label: '22 ก.ย. (ตั้งฉาก 0°)' },
      dec21: { declination: -23.5, label: '21 ธ.ค. (ตั้งฉาก 23.5°S)' },
      mar21: { declination: 0, label: '21 มี.ค. (ตั้งฉาก 0°)' }
    };

    const SURFACES = {
      snow: { name: 'หิมะ / น้ำแข็ง', albedo: 0.82, c: 2100, color: '#e0f2fe', topColor: '#ffffff', stroke: '#0284c7' },
      concrete: { name: 'คอนกรีตแห้ง', albedo: 0.55, c: 880, color: '#cbd5e1', topColor: '#e2e8f0', stroke: '#64748b' },
      sand: { name: 'ทราย / ทะเลทราย', albedo: 0.35, c: 830, color: '#fde047', topColor: '#fef08a', stroke: '#ca8a04' },
      grass: { name: 'ป่าไม้ / สนามหญ้า', albedo: 0.20, c: 1500, color: '#4ade80', topColor: '#86efac', stroke: '#15803d' },
      water: { name: 'พื้นน้ำมหาสมุทร', albedo: 0.10, c: 4184, color: '#0284c7', topColor: '#38bdf8', stroke: '#0369a1' },
      darksoil: { name: 'ดินดำ', albedo: 0.08, c: 800, color: '#57534e', topColor: '#78716c', stroke: '#292524' }
    };

    let animPhase = 0;

    function formatLat(lat) {
      if (Math.abs(lat) < 0.05) return '0.0° (ศูนย์สูตร)';
      return Math.abs(lat).toFixed(1) + (lat > 0 ? '°N' : '°S');
    }

    function drawArrow(x1, y1, x2, y2, color, width, headSize) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const ang = Math.atan2(dy, dx);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headSize * Math.cos(ang - Math.PI / 6), y2 - headSize * Math.sin(ang - Math.PI / 6));
      ctx.lineTo(x2 - headSize * Math.cos(ang + Math.PI / 6), y2 - headSize * Math.sin(ang + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function updateAndDraw() {
      const lat = parseFloat(elLat.value);
      const season = SEASONS[elSeason.value];
      const surface = SURFACES[elSurface.value];
      const cloudPct = parseFloat(elCloud.value);

      valLat.textContent = formatLat(lat);
      valCloud.textContent = cloudPct + '%';

      const zenDist = Math.abs(lat - season.declination);
      const thetaDeg = Math.max(0, 90 - zenDist);
      const thetaRad = (thetaDeg * Math.PI) / 180;
      const sinTheta = Math.max(0, Math.sin(thetaRad));

      const I0 = 1000; // W/m^2 reference clear-sky perpendicular flux
      const cloudFactor = 1 - 0.65 * (cloudPct / 100);
      const Iincident = I0 * sinTheta * cloudFactor;
      const Ireflected = Iincident * surface.albedo;
      const Iabsorbed = Iincident - Ireflected;
      const relArea = sinTheta > 0.05 ? (1 / sinTheta) : Infinity;

      outAngle.textContent = thetaDeg.toFixed(1) + '°';
      outArea.textContent = Number.isFinite(relArea) ? relArea.toFixed(2) + 'x' : 'เฉียงขนานผิว';
      outAlbedo.textContent = surface.albedo.toFixed(2);
      outAbsorbed.textContent = Iabsorbed.toFixed(0) + ' W/m²';
      outSpecHeat.textContent = surface.c.toLocaleString('en-US') + ' J/kg·K';

      let tempRateText = 'ต่ำมาก (แทบไม่ร้อน)';
      const heatIndex = Iabsorbed / (surface.c / 1000);
      if (heatIndex > 450) tempRateText = 'สูงมาก (ร้อนขึ้นเร็ว)';
      else if (heatIndex > 250) tempRateText = 'ค่อนข้างสูง';
      else if (heatIndex > 110) tempRateText = 'ปานกลาง';
      else if (heatIndex > 35) tempRateText = 'ต่ำ (ร้อนขึ้นช้า)';
      outTempRate.textContent = tempRateText;

      outDesc.innerHTML =
        'ที่ละติจูด <strong>' + formatLat(lat) + '</strong> ในวันที่ ' + season.label +
        ' รังสีตกกระทบทำมุม <strong>' + thetaDeg.toFixed(1) + '°</strong> (ตกกระทบพื้นที่ ' + surface.name +
        ' ค่า $\\alpha = ' + surface.albedo.toFixed(2) + '$) พื้นผิวสะท้อนออก <strong>' + Ireflected.toFixed(0) +
        ' W/m²</strong> และดูดกลืนความร้อนสุทธิ <strong>' + Iabsorbed.toFixed(0) + ' W/m²</strong>';
      renderMath(outDesc);

      // Draw Canvas
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Background split: Left Globe (0..310), Right Surface Detail (315..660)
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      // Left Panel: Globe & Solar Beam
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(10, 10, 295, H - 20);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 13px Prompt, Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('1. สัณฐานโลกและมุมตกกระทบ', 157, 34);

      const cx = 130;
      const cy = 225;
      const R = 95;
      const declRad = (season.declination * Math.PI) / 180;

      // Sun rays coming horizontally from right to left (along x)
      for (let ry = cy - 82; ry <= cy + 82; ry += 28) {
        drawArrow(298, ry, cx + Math.sqrt(Math.max(0, R * R - (ry - cy) * (ry - cy))) + 6, ry, '#f59e0b', 2, 7);
      }
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 11px Sarabun, sans-serif';
      ctx.fillText('รังสีดวงอาทิตย์', 256, 56);

      // Earth sphere rotated by declination so subsolar point is always on right edge!
      const earthGrad = ctx.createRadialGradient(cx + 35, cy - 25, 10, cx, cy, R);
      earthGrad.addColorStop(0, '#38bdf8');
      earthGrad.addColorStop(0.6, '#0284c7');
      earthGrad.addColorStop(1, '#0c4a6e');
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = earthGrad;
      ctx.fill();

      // Night hemisphere shading on left
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, Math.PI / 2, Math.PI * 1.5);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.fill();
      ctx.restore();

      // Earth axis rotated by declRad (North pole tilted toward right when jun21)
      const axisAngle = -Math.PI / 2 + declRad;
      const npX = cx + (R + 22) * Math.cos(axisAngle);
      const npY = cy + (R + 22) * Math.sin(axisAngle);
      const spX = cx - (R + 22) * Math.cos(axisAngle);
      const spY = cy - (R + 22) * Math.sin(axisAngle);

      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(spX, spY);
      ctx.lineTo(npX, npY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fca5a5';
      ctx.font = 'bold 11px Sarabun, sans-serif';
      ctx.fillText('NP', npX, npY - 6);
      ctx.fillText('SP', spX, spY + 13);

      // Equator line perpendicular to axis
      const eqAng = declRad;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - R * Math.cos(eqAng), cy - R * Math.sin(eqAng));
      ctx.lineTo(cx + R * Math.cos(eqAng), cy + R * Math.sin(eqAng));
      ctx.stroke();

      // Observer point on sunlit side (relative angle from subsolar = -(lat - decl))
      const relLatRad = ((lat - season.declination) * Math.PI) / 180;
      const obsX = cx + R * Math.cos(relLatRad);
      const obsY = cy - R * Math.sin(relLatRad);

      ctx.beginPath();
      ctx.arc(obsX, obsY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Tangent line at observer
      const tx = -Math.sin(relLatRad);
      const ty = -Math.cos(relLatRad);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(obsX - tx * 24, obsY - ty * 24);
      ctx.lineTo(obsX + tx * 24, obsY + ty * 24);
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11.5px Sarabun, sans-serif';
      ctx.fillText('ตำแหน่ง: ' + formatLat(lat), 157, H - 38);
      ctx.fillText('มุมตกกระทบ θ = ' + thetaDeg.toFixed(1) + '°', 157, H - 20);

      // Right Panel: Surface Energy Balance & Albedo Visualization
      const rx = 315;
      const rw = W - rx - 10;
      const skyGrad = ctx.createLinearGradient(rx, 10, rx, 290);
      skyGrad.addColorStop(0, '#e0f2fe');
      skyGrad.addColorStop(1, '#f0f9ff');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(rx, 10, rw, H - 20);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx, 10, rw, H - 20);

      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 13px Prompt, Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('2. เมฆ การสะท้อน (Albedo) และการดูดกลืนความร้อน', rx + rw / 2, 34);

      // Ground Surface Block
      const groundY = 305;
      ctx.fillStyle = surface.color;
      ctx.fillRect(rx + 18, groundY, rw - 36, 75);
      ctx.fillStyle = surface.topColor;
      ctx.fillRect(rx + 18, groundY, rw - 36, 14);
      ctx.strokeStyle = surface.stroke;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 18, groundY, rw - 36, 75);

      ctx.fillStyle = surface.albedo < 0.25 ? '#ffffff' : '#0f172a';
      ctx.font = 'bold 13px Sarabun, sans-serif';
      ctx.fillText(surface.name + ' (α = ' + surface.albedo.toFixed(2) + ')', rx + rw / 2, groundY + 46);

      // Draw incoming ray beam at angle thetaDeg onto center of ground
      const hitX = rx + rw / 2 - 20;
      const hitY = groundY;
      const rayLen = 215;
      const displayTheta = Math.max(8, thetaDeg) * (Math.PI / 180);
      const srcX = hitX - rayLen * Math.cos(displayTheta);
      const srcY = hitY - rayLen * Math.sin(displayTheta);

      // Beam Footprint highlight on ground
      const beamHalf = 22;
      const spreadHalf = Math.min(115, beamHalf / Math.sin(displayTheta));
      ctx.fillStyle = 'rgba(249, 115, 22, 0.25)';
      ctx.beginPath();
      ctx.moveTo(srcX - beamHalf * Math.sin(displayTheta), srcY + beamHalf * Math.cos(displayTheta));
      ctx.lineTo(srcX + beamHalf * Math.sin(displayTheta), srcY - beamHalf * Math.cos(displayTheta));
      ctx.lineTo(hitX + spreadHalf, hitY);
      ctx.lineTo(hitX - spreadHalf, hitY);
      ctx.closePath();
      ctx.fill();

      // Sun badge at ray origin if above top
      const sunX = Math.max(rx + 42, Math.min(rx + rw - 42, srcX));
      const sunY = Math.max(72, srcY);
      ctx.beginPath();
      ctx.arc(sunX, sunY, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fill();

      // Animated pulse dashes along incoming beam
      const offset = (animPhase * 2.5) % 24;
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 12]);
      ctx.lineDashOffset = -offset;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(hitX, hitY);
      ctx.stroke();
      ctx.setLineDash([]);
      drawArrow(hitX - 24 * Math.cos(displayTheta), hitY - 24 * Math.sin(displayTheta), hitX, hitY, '#ea580c', 3, 9);

      // Clouds & Aerosols Layer
      if (cloudPct > 0) {
        const nClouds = Math.ceil(cloudPct / 18);
        for (let i = 0; i < nClouds; i++) {
          const clX = rx + 65 + i * 52;
          const clY = 148 + (i % 2) * 18;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(clX, clY, 16, 0, Math.PI * 2);
          ctx.arc(clX + 14, clY - 6, 18, 0, Math.PI * 2);
          ctx.arc(clX + 28, clY, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = '#475569';
        ctx.font = '11px Sarabun, sans-serif';
        ctx.fillText('เมฆและละอองลอยลดความเข้มรังสี ' + (cloudPct * 0.65).toFixed(0) + '%', rx + rw / 2, 192);
      }

      // Reflected Arrow (length & thickness proportional to albedo)
      if (Iincident > 5) {
        const reflLen = 40 + surface.albedo * 120;
        const rxEnd = hitX + reflLen * Math.cos(displayTheta);
        const ryEnd = hitY - reflLen * Math.sin(displayTheta);
        drawArrow(hitX, hitY, rxEnd, ryEnd, '#0284c7', 1.5 + surface.albedo * 3.5, 8);
        ctx.fillStyle = '#0369a1';
        ctx.font = 'bold 11.5px Sarabun, sans-serif';
        ctx.fillText('สะท้อน: ' + Ireflected.toFixed(0) + ' W/m²', Math.min(rx + rw - 65, rxEnd + 10), Math.max(70, ryEnd - 8));
      }

      // Absorbed Energy Bar at bottom of right panel
      const barX = rx + 24;
      const barW = rw - 48;
      const barY = 392;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(barX, barY, barW, 14);
      const fillW = Math.min(barW, (Iabsorbed / 1000) * barW);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(barX, barY, fillW, 14);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11px Sarabun, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('ดูดกลืนความร้อน: ' + Iabsorbed.toFixed(0) + ' / 1,000 W/m²', barX, barY - 4);
    }

    function loop() {
      animPhase += 0.5;
      updateAndDraw();
      requestAnimationFrame(loop);
    }

    elLat.addEventListener('input', updateAndDraw);
    elSeason.addEventListener('change', updateAndDraw);
    elSurface.addEventListener('change', updateAndDraw);
    elCloud.addEventListener('input', updateAndDraw);

    loop();
  }

  /* ------------------------------------------------------------------------
     4. Simulation 2: Coriolis Effect & 3-Cell Global Wind Belts Simulator
     ------------------------------------------------------------------------ */
  function initCoriolisSimulator() {
    const canvas = document.getElementById('coriolisCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const modeBtns = document.querySelectorAll('.sim-tab-btn[data-coriolis-mode]');
    const diskControls = document.getElementById('coriolisDiskControls');
    const beltsControls = document.getElementById('coriolisBeltsControls');

    const elHemi = document.getElementById('simHemisphere');
    const elDir = document.getElementById('simDirection');
    const elSpin = document.getElementById('simEarthSpin');
    const btnLaunch = document.getElementById('btnLaunchParcel');
    const btnReset = document.getElementById('btnResetCoriolis');
    const elCell = document.getElementById('simHighlightCell');

    const outDeflect = document.getElementById('outCoriolisDeflect');
    const outSpin = document.getElementById('outCoriolisSpin');
    const outDesc = document.getElementById('outCoriolisDesc');

    let mode = 'disk';
    let diskAngle = 0;
    let parcelActive = false;
    let parcelT = 0;
    let trailRotating = [];
    let trailStatic = [];
    let beltPhase = 0;

    function resetParcel() {
      parcelActive = false;
      parcelT = 0;
      diskAngle = 0;
      trailRotating = [];
      trailStatic = [];
      updateDiskReadout();
    }

    function launchParcel() {
      resetParcel();
      parcelActive = true;
    }

    function updateDiskReadout() {
      if (mode === 'disk') {
        const isNorth = elHemi.value === 'north';
        const isSpinning = elSpin.checked;
        const fromPole = elDir.value === 'poleToEq';

        outSpin.textContent = isSpinning
          ? (isNorth ? 'ทวนเข็มนาฬิกา' : 'ตามเข็มนาฬิกา')
          : 'โลกหยุดนิ่ง (Ω = 0)';

        if (!isSpinning) {
          outDeflect.textContent = 'ไม่เบี่ยงเบน (เส้นตรง)';
          outDesc.textContent = 'เมื่อโลกไม่หมุนรอบตัวเอง (Ω = 0) แรงคอริออลิสมีค่าเป็นศูนย์ มวลอากาศจึงเคลื่อนที่เป็นเส้นตรงจากความกดอากาศสูงไปยังต่ำ';
        } else {
          outDeflect.textContent = isNorth ? 'เบนไปทางขวา' : 'เบนไปทางซ้าย';
          const dirLabel = fromPole ? 'ขั้วโลกไปยังศูนย์สูตร' : 'ศูนย์สูตรไปยังขั้วโลก';
          outDesc.textContent =
            'ใน' + (isNorth ? 'ซีกโลกเหนือ' : 'ซีกโลกใต้') +
            ' แผ่นจำลองหมุน' + (isNorth ? 'ทวนเข็มนาฬิกา' : 'ตามเข็มนาฬิกา') +
            ' เมื่อปล่อยดินน้ำมัน/มวลอากาศจาก' + dirLabel +
            ' เส้นทางสีแดงจะเบนไปทาง' + (isNorth ? 'ขวา' : 'ซ้าย') + 'ของเส้นทางสีเหลือง (โลกไม่หมุน) เสมอ';
        }
      } else {
        const cell = elCell.value;
        outSpin.textContent = '3 วงจร / ซีกโลก';
        if (cell === 'hadley') {
          outDeflect.textContent = 'ลมค้า (ตะวันออก)';
          outDesc.textContent = 'แฮดลีย์เซลล์ (0°–30°): อากาศร้อนยกตัวที่ศูนย์สูตร (ITCZ ฝนชุก) และจมตัวที่ 30° (แห้งแล้ง/ทะเลทราย) ลมผิวพื้นพัดเข้าหาศูนย์สูตรเป็นลมค้า';
        } else if (cell === 'ferrel') {
          outDeflect.textContent = 'ลมตะวันตก';
          outDesc.textContent = 'เฟอร์เรลเซลล์ (30°–60°): ขับเคลื่อนระหว่างแฮดลีย์และโพลาร์เซลล์ ลมผิวพื้นพัดจาก 30° ไป 60° เบนเป็นลมตะวันตก ไปปะทะอากาศเย็นที่ 60° แล้วยกตัว';
        } else if (cell === 'polar') {
          outDeflect.textContent = 'ลมตะวันออกขั้วโลก';
          outDesc.textContent = 'โพลาร์เซลล์ (60°–90°): อากาศเย็นจัดจมตัวที่ขั้วโลกแล้วพัดลงมาทาง 60° เบนเป็นลมตะวันออก เกิดภูมิอากาศอบอุ่นชื้นที่ 60° จนถึงหนาวจัดที่ขั้วโลก';
        } else {
          outDeflect.textContent = 'เบนขวา (N) / ซ้าย (S)';
          outDesc.textContent = 'แสดงวงจรลมทั้ง 3 แถบละติจูดครบทั้งซีกโลกเหนือและซีกโลกใต้ พร้อมภาคตัดขวางการยกตัวและจมตัวของอากาศ';
        }
      }
    }

    function drawDiskMode() {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, W, H);

      const cx = W / 2;
      const cy = H / 2 + 8;
      const R = 175;
      const isNorth = elHemi.value === 'north';
      const isSpinning = elSpin.checked;
      const fromPole = elDir.value === 'poleToEq';

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px Prompt, Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        'จำลองกิจกรรม 8.2: แผ่นจำลอง' + (isNorth ? 'ซีกโลกเหนือ (หมุนทวนเข็มนาฬิกา)' : 'ซีกโลกใต้ (หมุนตามเข็มนาฬิกา)'),
        cx,
        28
      );

      // Draw rotating disc
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(diskAngle);

      const discGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, R);
      discGrad.addColorStop(0, '#bae6fd');
      discGrad.addColorStop(0.55, '#38bdf8');
      discGrad.addColorStop(1, '#0284c7');
      ctx.beginPath();
      ctx.arc(0, 0, R, 0, Math.PI * 2);
      ctx.fillStyle = discGrad;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Latitude rings (30, 60)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1;
      [R * 0.33, R * 0.67].forEach(function (rr) {
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Longitude spokes every 45°
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(R * Math.cos(ang), R * Math.sin(ang));
        ctx.stroke();
      }

      // Red reference meridian on the rotating Earth
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, R);
      ctx.stroke();

      // Pole label at center
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.fillStyle = isNorth ? '#16a34a' : '#dc2626';
      ctx.font = 'bold 12px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isNorth ? 'NP' : 'SP', 0, 0);

      // Draw static-Earth yellow dashed straight reference path (along disc's rotating meridian or space? Let's show both clearly!)
      // Trail recorded in rotating Earth frame (Coriolis curve!)
      if (trailRotating.length > 1) {
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(trailRotating[0].x, trailRotating[0].y);
        for (let i = 1; i < trailRotating.length; i++) {
          ctx.lineTo(trailRotating[i].x, trailRotating[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Draw inertial (non-rotating) straight path in yellow dashed line
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 16);
      ctx.lineTo(0, R - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Current parcel dot (in space inertial frame, at y = start + dir*v*t)
      if (parcelActive || parcelT > 0) {
        const rStart = fromPole ? 16 : R - 12;
        const rEnd = fromPole ? R - 12 : 16;
        const curY = rStart + (rEnd - rStart) * parcelT;
        ctx.beginPath();
        ctx.arc(0, curY, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();

      // Spin direction indicator curved arrows outside disc
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (isNorth) {
        // Counter-clockwise indicator at bottom-right
        ctx.arc(cx, cy, R + 18, 0.35, 1.05);
      } else {
        // Clockwise indicator
        ctx.arc(cx, cy, R + 18, 0.35, 1.05);
      }
      ctx.stroke();

      // Legend box bottom-left
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.fillRect(16, H - 78, 250, 64);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(16, H - 78, 250, 64);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 11.5px Sarabun, sans-serif';
      ctx.fillText('เส้นประเหลือง: ทิศทางเมื่อโลกไม่หมุน', 28, H - 56);
      ctx.fillStyle = '#dc2626';
      ctx.fillText('เส้นทึบแดง: เส้นทางจริงบนโลกกำลังหมุน', 28, H - 36);
      ctx.fillStyle = '#475569';
      ctx.font = '11px Sarabun, sans-serif';
      ctx.fillText('ขอบวงกลม = เส้นศูนย์สูตร (0°)', 28, H - 19);
    }

    function drawBeltsMode() {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, W, H);

      const hl = elCell.value;
      const cx = 215;
      const cy = 230;
      const R = 162;

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px Prompt, Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('วงจรการหมุนเวียนอากาศ 3 เซลล์และลมประจำถิ่น', cx, 28);

      // Sphere background
      const grad = ctx.createLinearGradient(0, cy - R, 0, cy + R);
      grad.addColorStop(0, '#60a5fa');
      grad.addColorStop(0.25, '#38bdf8');
      grad.addColorStop(0.5, '#f97316');
      grad.addColorStop(0.75, '#38bdf8');
      grad.addColorStop(1, '#60a5fa');

      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Latitude bands
      const bands = [
        { name: '60°N (L)', y: cy - R * Math.sin(Math.PI / 3) },
        { name: '30°N (H)', y: cy - R * Math.sin(Math.PI / 6) },
        { name: '0° (ITCZ)', y: cy },
        { name: '30°S (H)', y: cy + R * Math.sin(Math.PI / 6) },
        { name: '60°S (L)', y: cy + R * Math.sin(Math.PI / 3) }
      ];

      bands.forEach(function (b) {
        const dy = b.y - cy;
        const dx = Math.sqrt(Math.max(0, R * R - dy * dy));
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(cx - dx, b.y);
        ctx.lineTo(cx + dx, b.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 11px Sarabun, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(b.name, cx - dx - 6, b.y + 4);
      });

      // Animated wind arrows on globe
      const shift = Math.sin(beltPhase) * 6;
      function beltArrow(x1, y1, x2, y2, active) {
        ctx.save();
        ctx.strokeStyle = active ? '#ffffff' : 'rgba(255,255,255,0.28)';
        ctx.fillStyle = active ? '#ffffff' : 'rgba(255,255,255,0.28)';
        ctx.lineWidth = active ? 2.5 : 1.5;
        const ax1 = x1 + shift * 0.4;
        const ax2 = x2 + shift * 0.4;
        const ang = Math.atan2(y2 - y1, ax2 - ax1);
        ctx.beginPath();
        ctx.moveTo(ax1, y1);
        ctx.quadraticCurveTo((ax1 + ax2) / 2 - 8, (y1 + y2) / 2, ax2, y2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax2, y2);
        ctx.lineTo(ax2 - 8 * Math.cos(ang - 0.5), y2 - 8 * Math.sin(ang - 0.5));
        ctx.lineTo(ax2 - 8 * Math.cos(ang + 0.5), y2 - 8 * Math.sin(ang + 0.5));
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      const isH = hl === 'all' || hl === 'hadley';
      const isF = hl === 'all' || hl === 'ferrel';
      const isP = hl === 'all' || hl === 'polar';

      // NH Polar Easterlies (N -> SW)
      beltArrow(cx - 20, cy - 144, cx - 55, cy - 126, isP);
      beltArrow(cx + 40, cy - 144, cx + 5, cy - 126, isP);
      // NH Westerlies (S -> NE)
      beltArrow(cx - 75, cy - 72, cx - 35, cy - 104, isF);
      beltArrow(cx + 10, cy - 72, cx + 50, cy - 104, isF);
      // NH NE Trade Winds (N -> SW)
      beltArrow(cx - 45, cy - 58, cx - 85, cy - 14, isH);
      beltArrow(cx + 45, cy - 58, cx + 5, cy - 14, isH);
      // SH SE Trade Winds (S -> NW)
      beltArrow(cx - 45, cy + 58, cx - 85, cy + 14, isH);
      beltArrow(cx + 45, cy + 58, cx + 5, cy + 14, isH);
      // SH Westerlies (N -> SE)
      beltArrow(cx - 75, cy + 72, cx - 35, cy + 104, isF);
      beltArrow(cx + 10, cy + 72, cx + 50, cy + 104, isF);
      // SH Polar Easterlies (S -> NW)
      beltArrow(cx + 25, cy + 144, cx - 10, cy + 126, isP);

      // Right Side: Cross section 0° to 90°N
      const px = 420;
      const pw = 220;
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 13.5px Prompt, Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ภาคตัดขวางซีกโลกเหนือ (0°–90°N)', px + pw / 2, 32);

      // Ground vertical bar on left of profile or bottom? Let's draw vertical cross-section aligned with latitudes!
      // y=cy (0°) up to y=cy-R (90°N)
      ctx.strokeStyle = '#16a34a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(px + 20, cy + 5);
      ctx.lineTo(px + 20, cy - R);
      ctx.stroke();

      // Tropopause curve
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px + 185, cy);
      ctx.quadraticCurveTo(px + 150, cy - R * 0.55, px + 110, cy - R);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 11px Sarabun, sans-serif';
      ctx.fillText('โทรโพพอส', px + 165, cy - R + 20);

      // Draw 3 Cell Loops aligned vertically
      function drawCellBox(yBot, yTop, name, windName, color, active, clockwiseLoop) {
        const alpha = active ? 1 : 0.25;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        const ym = (yBot + yTop) / 2;
        ctx.strokeRect(px + 34, yTop + 6, 110, yBot - yTop - 12);
        ctx.fillStyle = color;
        ctx.font = 'bold 11.5px Sarabun, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(name, px + 89, ym - 4);
        ctx.font = '10.5px Sarabun, sans-serif';
        ctx.fillText(windName, px + 89, ym + 11);
        ctx.fillStyle = '#0f172a';
        ctx.fillText(clockwiseLoop ? 'ยกตัวที่ล่าง / จมตัวที่บน' : 'จมตัวที่ล่าง / ยกตัวที่บน', px + 89, ym + 25);
        ctx.restore();
      }

      drawCellBox(cy, cy - R * 0.5, 'แฮดลีย์เซลล์ (0°–30°)', 'ลมค้า (Trade Wind)', '#dc2626', isH, true);
      drawCellBox(cy - R * 0.5, cy - R * 0.86, 'เฟอร์เรลเซลล์ (30°–60°)', 'ลมตะวันตก', '#0284c7', isF, false);
      drawCellBox(cy - R * 0.86, cy - R, 'โพลาร์เซลล์ (60°–90°)', 'ลมตะวันออก', '#1d4ed8', isP, true);

      // Key notes below cross section
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(405, 260, 238, 160);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(405, 260, 238, 160);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px Prompt, sans-serif';
      ctx.fillText('สรุปภูมิอากาศตามเขตละติจูด', 418, 282);
      ctx.font = '11.5px Sarabun, sans-serif';
      ctx.fillStyle = '#334155';
      ctx.fillText('• 0° (ITCZ): ยกตัวรุนแรง เมฆมาก ฝนชุก', 418, 304);
      ctx.fillText('• 30° N/S: อากาศจมตัว แห้งแล้ง ทะเลทราย', 418, 326);
      ctx.fillText('• 60° N/S: ปะทะแล้วยกตัว อบอุ่นและชื้น', 418, 348);
      ctx.fillText('• 90° N/S: จมตัว หนาวจัด พืดน้ำแข็ง', 418, 370);
      ctx.fillStyle = '#0369a1';
      ctx.font = 'bold 11px Sarabun, sans-serif';
      ctx.fillText('ทุกวงจรเบี่ยงเบนทิศทางจากแรงคอริออลิส', 418, 400);
    }

    function step() {
      if (mode === 'disk') {
        const isNorth = elHemi.value === 'north';
        const isSpinning = elSpin.checked;
        const fromPole = elDir.value === 'poleToEq';
        const R = 175;

        if (parcelActive) {
          parcelT += 0.008;
          if (isSpinning) {
            // North counter-clockwise = negative angle in canvas screen coords (y down)!
            // Wait: in canvas, +angle is clockwise; -angle is counter-clockwise!
            diskAngle += isNorth ? -0.013 : 0.013;
          }
          const rStart = fromPole ? 16 : R - 12;
          const rEnd = fromPole ? R - 12 : 16;
          const curY = rStart + (rEnd - rStart) * Math.min(1, parcelT);

          // Inertial point (0, curY) transformed back into disc's rotated coordinate frame (-diskAngle)
          const cosA = Math.cos(-diskAngle);
          const sinA = Math.sin(-diskAngle);
          trailRotating.push({
            x: 0 * cosA - curY * sinA,
            y: 0 * sinA + curY * cosA
          });

          if (parcelT >= 1) {
            parcelT = 1;
            parcelActive = false;
          }
        }
        drawDiskMode();
      } else {
        beltPhase += 0.04;
        drawBeltsMode();
      }
      requestAnimationFrame(step);
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        modeBtns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        mode = btn.dataset.coriolisMode;
        if (mode === 'disk') {
          diskControls.style.display = 'flex';
          beltsControls.style.display = 'none';
          launchParcel();
        } else {
          diskControls.style.display = 'none';
          beltsControls.style.display = 'flex';
        }
        updateDiskReadout();
      });
    });

    elHemi.addEventListener('change', launchParcel);
    elDir.addEventListener('change', launchParcel);
    elSpin.addEventListener('change', launchParcel);
    btnLaunch.addEventListener('click', launchParcel);
    btnReset.addEventListener('click', resetParcel);
    elCell.addEventListener('change', updateDiskReadout);

    launchParcel();
    step();
  }

  /* ------------------------------------------------------------------------
     5. Simulation 3: ENSO Interactive Switcher
     ------------------------------------------------------------------------ */
  function initEnsoSimulator() {
    const canvas = document.getElementById('ensoCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const btns = document.querySelectorAll('.sim-tab-btn[data-enso]');
    const outTrade = document.getElementById('outEnsoTradeWind');
    const outThermo = document.getElementById('outEnsoThermocline');
    const outThai = document.getElementById('outEnsoThaiImpact');
    const outWest = document.getElementById('outEnsoWestImpact');
    const outEast = document.getElementById('outEnsoEastImpact');

    const STATES = {
      normal: {
        title: 'สภาวะปกติ (Normal Conditions)',
        bgTop: '#f0f9ff',
        tradeStrength: 1.0,
        westThermoDepth: 115,
        eastThermoDepth: 32,
        upwellingRate: 1.0,
        rainPosX: 215,
        rainIntensity: 1.0,
        fishCount: 7,
        tradeText: 'ลมค้าพัดจากทิศตะวันออกไปตะวันตกอย่างสม่ำเสมอ พัดน้ำอุ่นผิวหน้าไปสะสมทางแปซิฟิกตะวันตก',
        thermoText: 'ชั้นเทอร์โมไคลน์ลึกทางตะวันตกและตื้นทางตะวันออก น้ำชั้นล่างเย็นที่มีสารอาหารสูงยกตัวขึ้น (น้ำผุด) ได้ดีฝั่งเปรู',
        thaiText: 'ปริมาณฝนและอุณหภูมิในประเทศไทยอยู่ในเกณฑ์ปกติตามฤดูกาล',
        westText: 'น้ำผิวหน้าอุณหภูมิสูง อากาศยกตัวเกิดเมฆคิวมูโลนิมบัสและฝนตกปกติ (ไทย อินโดนีเซีย ออสเตรเลีย)',
        eastText: 'น้ำผิวหน้าเย็น อากาศแห้ง น้ำผุดอุดมด้วยสารอาหาร ทำให้มีสัตว์น้ำชุกชุม เป็นแหล่งประมงสำคัญของเปรู-เอกวาดอร์'
      },
      elnino: {
        title: 'ปรากฏการณ์เอลนีโญ (El Niño)',
        bgTop: '#fff7ed',
        tradeStrength: 0.25,
        westThermoDepth: 62,
        eastThermoDepth: 88,
        upwellingRate: 0.2,
        rainPosX: 600,
        rainIntensity: 1.35,
        fishCount: 2,
        tradeText: 'ลมค้าอ่อนกำลังลงกว่าปกติ น้ำอุ่นไหลไปสะสมทางตะวันตกน้อยลง และแผ่กลับมายังตอนกลางและฝั่งตะวันออก',
        thermoText: 'ชั้นเทอร์โมไคลน์แบนราบและจมลึกลงทางตะวันออก ทำให้น้ำชั้นล่างเย็นยกตัวขึ้นมาได้น้อยลงมาก',
        thaiText: 'ปริมาณฝนต่ำกว่าปกติและอุณหภูมิอากาศสูงกว่าปกติ (เคยเกิดรุนแรง พ.ศ. 2540–2541 ทำให้แล้งทั่วประเทศ)',
        westText: 'น้ำผิวหน้าเย็นลงกว่าปกติ อากาศจมตัว เกิดความแห้งแล้งรุนแรงในอินโดนีเซีย ออสเตรเลีย ปาปัวนิวกินี และไทย',
        eastText: 'น้ำผิวหน้าอุ่นกว่าปกติ เกิดเมฆฝนตกหนัก น้ำท่วมและดินถล่มในเปรู-เอกวาดอร์ และชาวประมงจับปลาได้น้อยลง'
      },
      lanina: {
        title: 'ปรากฏการณ์ลานีญา (La Niña)',
        bgTop: '#eff6ff',
        tradeStrength: 1.7,
        westThermoDepth: 145,
        eastThermoDepth: 20,
        upwellingRate: 1.65,
        rainPosX: 185,
        rainIntensity: 1.6,
        fishCount: 11,
        tradeText: 'ลมค้ามีกำลังแรงกว่าปกติ พัดพาเอามวลน้ำอุ่นไปสะสมอัดแน่นอยู่ทางชายฝั่งแปซิฟิกตะวันตกมากขึ้น',
        thermoText: 'ชั้นเทอร์โมไคลน์เอียงชันมาก น้ำชั้นล่างเย็นที่อุดมด้วยสารอาหารยกตัวขึ้นฝั่งเปรูได้มากขึ้นกว่าปกติ',
        thaiText: 'ฝนตกชุกมากกว่าปกติ น้ำท่วม ดินถล่ม และฤดูหนาวเย็นกว่าปกติ (รุนแรง พ.ศ. 2542–2543 อุณหภูมิต่ำสุดทำลายสถิติ)',
        westText: 'น้ำผิวหน้าอุ่นกว่าปกติมาก เกิดเมฆหนาทึบและฝนตกชุก น้ำท่วมและแผ่นดินถล่มในอินโดนีเซีย ออสเตรเลีย และไทย',
        eastText: 'น้ำผิวหน้าเย็นกว่าปกติมาก อากาศแห้งแล้งในเปรู-เอกวาดอร์ แต่มีน้ำผุดมาก ทำให้ผลผลิตประมงอุดมสมบูรณ์มาก'
      }
    };

    let currentKey = 'normal';
    let t = 0;

    function applyText(state) {
      outTrade.textContent = state.tradeText;
      outThermo.textContent = state.thermoText;
      outThai.textContent = state.thaiText;
      outWest.textContent = state.westText;
      outEast.textContent = state.eastText;
    }

    function drawEnso() {
      const s = STATES[currentKey];
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Sky background
      ctx.fillStyle = s.bgTop;
      ctx.fillRect(0, 0, W, 195);

      // Header Banner
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 16px Prompt, Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('มหาสมุทรแปซิฟิกแถบศูนย์สูตร — ' + s.title, W / 2, 28);

      const seaTop = 185;
      const seaBot = 368;
      const seaLeft = 115;
      const seaRight = 785;

      // Deep Cold Ocean
      ctx.fillStyle = '#bfdbfe';
      ctx.fillRect(seaLeft, seaTop, seaRight - seaLeft, seaBot - seaTop);

      // Warm Water Layer Polygon (sloped thermocline)
      const wDepth = s.westThermoDepth;
      const eDepth = s.eastThermoDepth;
      const warmGrad = ctx.createLinearGradient(seaLeft, seaTop, seaLeft, seaTop + 150);
      warmGrad.addColorStop(0, '#ef4444');
      warmGrad.addColorStop(1, '#fb923c');
      ctx.fillStyle = warmGrad;
      ctx.beginPath();
      ctx.moveTo(seaLeft, seaTop);
      ctx.lineTo(seaRight, seaTop);
      ctx.lineTo(seaRight, seaTop + eDepth);
      ctx.bezierCurveTo(560, seaTop + eDepth + 5, 340, seaTop + wDepth - 5, seaLeft, seaTop + wDepth);
      ctx.closePath();
      ctx.fill();

      // Thermocline dashed line
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(seaRight, seaTop + eDepth);
      ctx.bezierCurveTo(560, seaTop + eDepth + 5, 340, seaTop + wDepth - 5, seaLeft, seaTop + wDepth);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px Sarabun, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('ชั้นน้ำอุ่นผิวหน้า (Warm Pool)', seaLeft + 14, seaTop + 24);
      ctx.fillStyle = '#1e3a8a';
      ctx.fillText('มวลน้ำชั้นล่างเย็นและมีสารอาหารสูง', 360, seaBot - 16);

      // West Landmass (Thailand / Indonesia / Australia)
      ctx.fillStyle = currentKey === 'elnino' ? '#fde047' : '#4ade80';
      ctx.strokeStyle = currentKey === 'elnino' ? '#ca8a04' : '#15803d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(15, 130);
      ctx.lineTo(seaLeft, 165);
      ctx.lineTo(seaLeft, seaBot);
      ctx.lineTo(15, seaBot);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12.5px Prompt, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ทิศตะวันตก', 65, 225);
      ctx.font = '11.5px Sarabun, sans-serif';
      ctx.fillText('ไทย / อินโดนีเซีย', 65, 245);
      ctx.fillText('ออสเตรเลีย', 65, 262);

      // East Landmass (Peru / Ecuador / South America)
      ctx.fillStyle = currentKey === 'lanina' ? '#fde047' : '#86efac';
      ctx.strokeStyle = currentKey === 'lanina' ? '#ca8a04' : '#16a34a';
      ctx.beginPath();
      ctx.moveTo(seaRight, 165);
      ctx.lineTo(W - 15, 128);
      ctx.lineTo(W - 15, seaBot);
      ctx.lineTo(seaRight, seaBot);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12.5px Prompt, sans-serif';
      ctx.fillText('ทิศตะวันออก', W - 65, 225);
      ctx.font = '11.5px Sarabun, sans-serif';
      ctx.fillText('เปรู / เอกวาดอร์', W - 65, 245);
      ctx.fillText('(อเมริกาใต้)', W - 65, 262);

      // Animated Trade Winds Arrows (East -> West)
      const windY = 148;
      const windSpeed = s.tradeStrength * 2.2;
      const numWindArrows = currentKey === 'elnino' ? 2 : (currentKey === 'lanina' ? 5 : 3);
      for (let i = 0; i < numWindArrows; i++) {
        const span = 500;
        const offset = ((t * windSpeed * 35) + i * (span / numWindArrows)) % span;
        const ax = 710 - offset;
        ctx.strokeStyle = '#0f172a';
        ctx.fillStyle = '#0f172a';
        ctx.lineWidth = currentKey === 'lanina' ? 3.5 : (currentKey === 'elnino' ? 1.8 : 2.6);
        ctx.beginPath();
        ctx.moveTo(ax, windY);
        ctx.lineTo(ax - 55, windY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax - 62, windY);
        ctx.lineTo(ax - 50, windY - 5);
        ctx.lineTo(ax - 50, windY + 5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px Sarabun, sans-serif';
      ctx.fillText(
        currentKey === 'elnino'
          ? 'ลมค้าอ่อนกำลังลงมาก (East → West)'
          : currentKey === 'lanina'
          ? 'ลมค้ากำลังแรงมาก (East → West)'
          : 'ลมค้าพัดสม่ำเสมอ (East → West)',
        W / 2,
        130
      );

      // Convective Rain Cloud at active warm pool
      const cxCloud = s.rainPosX;
      const cyCloud = 86;
      ctx.fillStyle = '#64748b';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cxCloud - 30, cyCloud + 6, 22, 0, Math.PI * 2);
      ctx.arc(cxCloud, cyCloud - 6, 28, 0, Math.PI * 2);
      ctx.arc(cxCloud + 32, cyCloud + 6, 22, 0, Math.PI * 2);
      ctx.fill();

      // Animated Raindrops
      const dropCount = Math.round(6 * s.rainIntensity);
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2;
      for (let d = 0; d < dropCount; d++) {
        const dx = cxCloud - 34 + (d * 68) / Math.max(1, dropCount - 1);
        const dy = cyCloud + 26 + ((t * 60 + d * 17) % 45);
        ctx.beginPath();
        ctx.moveTo(dx, dy);
        ctx.lineTo(dx - 3, dy + 11);
        ctx.stroke();
      }
      ctx.fillStyle = '#1d4ed8';
      ctx.font = 'bold 11.5px Sarabun, sans-serif';
      ctx.fillText(
        currentKey === 'elnino' ? 'เมฆฝนย้ายมาตอนกลาง–ตะวันออก' : 'อากาศร้อนชื้นยกตัวเกิดฝนชุก',
        cxCloud,
        52
      );

      // Upwelling Arrows in East Pacific
      const upCount = currentKey === 'elnino' ? 1 : 3;
      for (let u = 0; u < upCount; u++) {
        const ux = seaRight - 42 - u * 26;
        const uyBot = seaBot - 15;
        const uyTop = seaTop + 32 + (currentKey === 'elnino' ? 50 : 0);
        const pulseY = uyBot - ((t * 35 * s.upwellingRate + u * 20) % Math.max(25, uyBot - uyTop));
        ctx.strokeStyle = '#1d4ed8';
        ctx.fillStyle = '#1d4ed8';
        ctx.lineWidth = currentKey === 'lanina' ? 3.2 : 2.2;
        ctx.beginPath();
        ctx.moveTo(ux, uyBot);
        ctx.lineTo(ux, uyTop);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ux, pulseY, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 11px Sarabun, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        currentKey === 'elnino' ? 'น้ำผุดลดลงมาก' : 'น้ำผุด (Upwelling)',
        seaRight - 14,
        seaBot - 14
      );

      // Fish indicators in East Pacific
      for (let f = 0; f < s.fishCount; f++) {
        const fx = seaRight - 145 + (f % 4) * 24;
        const fy = seaTop + 32 + Math.floor(f / 4) * 20 + Math.sin(t * 2 + f) * 2;
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.ellipse(fx, fy, 7, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx + 6, fy);
        ctx.lineTo(fx + 11, fy - 3.5);
        ctx.lineTo(fx + 11, fy + 3.5);
        ctx.closePath();
        ctx.fill();
      }
    }

    function loop() {
      t += 0.016;
      drawEnso();
      requestAnimationFrame(loop);
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        btns.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        currentKey = btn.dataset.enso;
        applyText(STATES[currentKey]);
      });
    });

    applyText(STATES[currentKey]);
    loop();
  }

  /* ------------------------------------------------------------------------
     6. Quiz Engine: 2 Sets x 10 Questions = 20 Complete Questions
     NOTE: All vector quantities strictly use \overset{\rightharpoonup}{...}.
     ------------------------------------------------------------------------ */
  const QUIZ_BANK = {
    1: {
      title: 'แบบทดสอบชุดที่ 1: รังสีดวงอาทิตย์และการหมุนเวียนของอากาศ',
      questions: [
        {
          topic: '8.1.1 สัณฐานโลกและความเข้มรังสีดวงอาทิตย์',
          q: 'หากความเข้มรังสีดวงอาทิตย์ที่ตกกระทบพื้นผิวโลกในแนวตั้งฉากมีค่า $I_0 = 1{,}000\\ \\text{W/m}^2$ ณ บริเวณละติจูดหนึ่งที่มีมุมตกกระทบ $\\theta = 30^\\circ$ ในวันที่ท้องฟ้าปลอดโปร่ง พื้นผิวบริเวณนั้นจะได้รับความเข้มรังสีเท่าใด',
          options: [
            '$250\\ \\text{W/m}^2$',
            '$500\\ \\text{W/m}^2$',
            '$866\\ \\text{W/m}^2$',
            '$1{,}000\\ \\text{W/m}^2$'
          ],
          answer: 1,
          explanation:
            '<strong>วิธีคำนวณทีละขั้น:</strong><br>' +
            '1) ใช้สมการความเข้มรังสีตามมุมตกกระทบ $I = I_0 \\sin\\theta$<br>' +
            '2) แทนค่า $I_0 = 1{,}000\\ \\text{W/m}^2$ และ $\\theta = 30^\\circ$ จะได้ $I = 1{,}000 \\times \\sin 30^\\circ = 1{,}000 \\times 0.5 = 500\\ \\text{W/m}^2$<br>' +
            '3) เนื่องจากลำแสงตกเฉียง $\\theta = 30^\\circ$ จึงแผ่กระจายออกบนพื้นที่กว้างขึ้นเป็น $2$ เท่า ($A = A_0 / \\sin 30^\\circ = 2A_0$) ความเข้มต่อตารางเมตรจึงลดลงเหลือครึ่งหนึ่ง'
        },
        {
          topic: '8.1.1 แกนโลกเอียงและตำแหน่งในวงโคจร (รูป 8.3)',
          q: 'ในช่วงเวลาประมาณวันที่ 21 ธันวาคม (ตำแหน่งที่ 3 ในวงโคจรรอบดวงอาทิตย์) รังสีดวงอาทิตย์จะตกกระทบตั้งฉากกับพื้นผิวโลก ณ ละติจูดใด',
          options: [
            'เส้นศูนย์สูตร ($0^\\circ$)',
            'ละติจูด $23.5^\\circ\\text{N}$',
            'ละติจูด $23.5^\\circ\\text{S}$',
            'ละติจูด $66.5^\\circ\\text{S}$'
          ],
          answer: 2,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'แกนหมุนโลกเอียง $23.5^\\circ$ กับแนวตั้งฉากของระนาบการโคจร ในตำแหน่งที่ 3 (ประมาณวันที่ 21 ธันวาคม) ขั้วโลกใต้จะหันเอียงเข้าหาดวงอาทิตย์มากที่สุด ทำให้รังสีดวงอาทิตย์ตกตั้งฉากที่ละติจูด $23.5^\\circ\\text{S}$ (ซีกโลกใต้เข้าสู่ฤดูร้อน และซีกโลกเหนือเป็นฤดูหนาว)'
        },
        {
          topic: '8.1.2 เมฆและละอองลอยในชั้นบรรยากาศ',
          q: 'เหตุใดบริเวณเขตอุตสาหกรรมที่มีฝุ่นควันและละอองลอย (Aerosol) หนาแน่น จึงมีความเข้มรังสีดวงอาทิตย์ที่ตกถึงพื้นผิวโลกน้อยกว่าบริเวณป่าไม้ที่ท้องฟ้าปลอดโปร่งในละติจูดเดียวกัน',
          options: [
            'ละอองลอยทำให้มุมตกกระทบ $\\theta$ ลดลงเข้าใกล้ศูนย์องศา',
            'ละอองลอยและเมฆในชั้นโทรโพสเฟียร์ดูดกลืน สะท้อน และกระเจิงรังสีดวงอาทิตย์ไว้บางส่วน',
            'ละอองลอยเพิ่มค่าความจุความร้อนจำเพาะของพื้นผิวโลกให้สูงขึ้น',
            'ป่าไม้สร้างรังสีอินฟราเรดจากดวงอาทิตย์ได้มากกว่าเขตอุตสาหกรรม'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'เมฆและละอองลอย เช่น ฝุ่น เกลือ เขม่า และซัลเฟตที่แขวนลอยอยู่ในชั้นโทรโพสเฟียร์ จะทำหน้าที่ดูดกลืน สะท้อน และกระเจิงรังสีดวงอาทิตย์ก่อนที่จะทะลุลงมายังพื้นผิวโลก ทำให้ความเข้มรังสีสุทธิที่ตกถึงพื้นผิวลดลง'
        },
        {
          topic: '8.1.3 อัตราส่วนรังสีสะท้อน (Albedo)',
          q: 'กำหนดให้รังสีดวงอาทิตย์ตกกระทบบนทุ่งหิมะด้วยความเข้ม $I_{\\text{incident}} = 800\\ \\text{W/m}^2$ ถ้าหิมะมีอัตราส่วนรังสีสะท้อน $\\alpha = 0.80$ พื้นผิวหิมะจะดูดกลืนความเข้มรังสีไว้เท่าใด และหากหิมะหลอมเหลวจนเหลือพื้นดินดำ ($\\alpha = 0.10$) การดูดกลืนความร้อนจะเป็นอย่างไร',
          options: [
            'หิมะดูดกลืน $160\\ \\text{W/m}^2$ และเมื่อเหลือดินดำจะดูดกลืนเพิ่มขึ้นเป็น $720\\ \\text{W/m}^2$',
            'หิมะดูดกลืน $640\\ \\text{W/m}^2$ และเมื่อเหลือดินดำจะดูดกลืนลดลงเหลือ $80\\ \\text{W/m}^2$',
            'หิมะดูดกลืน $160\\ \\text{W/m}^2$ และเมื่อเหลือดินดำจะดูดกลืนลดลงเหลือ $80\\ \\text{W/m}^2$',
            'หิมะดูดกลืน $800\\ \\text{W/m}^2$ และเมื่อเหลือดินดำจะดูดกลืนเท่าเดิม'
          ],
          answer: 0,
          explanation:
            '<strong>วิธีคำนวณทีละขั้น:</strong><br>' +
            '1) ใช้สมการ $I_{\\text{absorbed}} = (1 - \\alpha) I_{\\text{incident}}$<br>' +
            '2) กรณีหิมะ ($\\alpha = 0.80$): $I_{\\text{absorbed}} = (1 - 0.80) \\times 800 = 0.20 \\times 800 = 160\\ \\text{W/m}^2$<br>' +
            '3) กรณีดินดำ ($\\alpha = 0.10$): $I_{\\text{absorbed}} = (1 - 0.10) \\times 800 = 0.90 \\times 800 = 720\\ \\text{W/m}^2$<br>' +
            'ดังนั้นเมื่อหิมะขั้วโลกหลอมเหลว ค่า Albedo ลดลงมาก ทำให้พื้นผิวดูดกลืนพลังงานความร้อนเพิ่มขึ้นอย่างรวดเร็ว'
        },
        {
          topic: '8.1.3 ความจุความร้อนจำเพาะของพื้นผิวโลก',
          q: 'หากพื้นทรายแห้ง ($c = 830\\ \\text{J/(kg}\\cdot\\text{K)}$) และพื้นน้ำ ($c = 4{,}184\\ \\text{J/(kg}\\cdot\\text{K)}$) มวลเท่ากัน ได้รับพลังงานความร้อน $Q$ เท่ากันในตอนกลางวัน ข้อใดสรุปได้ถูกต้องตามสมการ $Q = m c \\Delta T$',
          options: [
            'พื้นน้ำจะมีอุณหภูมิสูงขึ้น ($\\Delta T$) มากกว่าพื้นทรายประมาณ $5$ เท่า',
            'พื้นทรายจะมีอุณหภูมิสูงขึ้น ($\\Delta T$) มากกว่าพื้นน้ำอย่างชัดเจน ทำให้อากาศเหนือพื้นทรายร้อนกว่า',
            'ทั้งสองพื้นผิวจะมีอุณหภูมิเพิ่มขึ้นเท่ากันเพราะรับพลังงาน $Q$ เท่ากัน',
            'พื้นน้ำจะคายความร้อนจนมีอุณหภูมิลดลงในทันทีที่รับพลังงาน $Q$'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'จากสมการ $\\Delta T = \\frac{Q}{m c}$ เมื่อ $Q$ และ $m$ เท่ากัน การเปลี่ยนแปลงอุณหภูมิ $\\Delta T$ จะแปรผกผันกับค่าความจุความร้อนจำเพาะ ($c$) เนื่องจากทรายมีค่า $c$ น้อยกว่าน้ำประมาณ $5$ เท่า พื้นทรายจึงมี $\\Delta T$ สูงกว่าน้ำประมาณ $5$ เท่า หรือร้อนขึ้นเร็วกว่าน้ำมาก'
        },
        {
          topic: '8.2.1 ความกดอากาศและแรงเกรเดียนต์ความกดอากาศ',
          q: 'พิจารณาแผนที่อากาศที่พบความกดอากาศสูง ($H$) ปกคลุมประเทศจีน และหย่อมความกดอากาศต่ำ ($L$) ปกคลุมภาคใต้ของไทย ทิศทางของแรงเกรเดียนต์ความกดอากาศ $\\overset{\\rightharpoonup}{F}_P$ และการเคลื่อนที่ของอากาศในแนวดิ่งเหนือบริเวณทั้งสองเป็นอย่างไร',
          options: [
            '$\\overset{\\rightharpoonup}{F}_P$ ชี้จาก $L \\to H$; เหนือ $H$ อากาศยกตัวเกิดเมฆมาก',
            '$\\overset{\\rightharpoonup}{F}_P$ ชี้จาก $H \\to L$; เหนือ $H$ อากาศจมตัวฟ้าโปร่ง และเหนือ $L$ อากาศยกตัวเกิดเมฆมาก',
            '$\\overset{\\rightharpoonup}{F}_P$ ชี้จาก $H \\to L$; เหนือ $H$ อากาศยกตัว และเหนือ $L$ อากาศจมตัว',
            '$\\overset{\\rightharpoonup}{F}_P$ ขนานกับเส้นความกดอากาศเท่าเสมอและไม่มีการเคลื่อนที่ในแนวดิ่ง'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'จากสมการ $\\overset{\\rightharpoonup}{F}_P = -\\frac{1}{\\rho} \\overset{\\rightharpoonup}{\\nabla} P$ เครื่องหมายลบแสดงว่าแรงเกรเดียนต์ความกดอากาศชี้จากบริเวณความกดอากาศสูง ($H$) ไปยังความกดอากาศต่ำ ($L$) และในแนวดิ่ง อากาศเหนือ $H$ อุณหภูมิต่ำความหนาแน่นสูงจึง<strong>จมตัวลง</strong> (ท้องฟ้าแจ่มใส) ขณะที่อากาศเหนือ $L$ อุณหภูมิสูงจึง<strong>ยกตัวขึ้น</strong> (เกิดเมฆมากและฝน)'
        },
        {
          topic: '8.2.1 มรสุมในประเทศไทย',
          q: 'เหตุใดในช่วงฤดูหนาว (พฤศจิกายน – กุมภาพันธ์) ที่มีมรสุมตะวันออกเฉียงเหนือพัดปกคลุมประเทศไทย ภาคเหนือและภาคอีสานจึงมีอากาศหนาวเย็นและแห้ง แต่ภาคใต้ฝั่งตะวันออกกลับมีฝนตกชุก',
          options: [
            'เพราะภาคใต้ฝั่งตะวันออกอยู่ใต้ความกดอากาศสูงของประเทศจีนโดยตรง',
            'เพราะลมมรสุมตะวันออกเฉียงเหนือเคลื่อนที่ผ่านอ่าวไทยจึงรับความชื้นก่อนพัดขึ้นฝั่งภาคใต้ฝั่งตะวันออก',
            'เพราะในฤดูหนาวมีมรสุมตะวันตกเฉียงใต้พัดมาจากมหาสมุทรอินเดียเข้าสู่ภาคใต้',
            'เพราะภาคใต้ไม่มีแรงคอริออลิสมากระทำต่อลมมรสุม'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'มรสุมตะวันออกเฉียงเหนือพัดอากาศเย็นและแห้งจาก $H$ ในประเทศจีนเข้าสู่ไทย ทำให้ภาคตอนบนหนาวเย็นและแห้ง แต่เมื่อมวลอากาศเย็นนี้พัดผ่านอ่าวไทยซึ่งเป็นพื้นน้ำ จะรับไอน้ำและความชื้นเพิ่มมากขึ้นก่อนปะทะชายฝั่งภาคใต้ฝั่งตะวันออก จึงเกิดเมฆและฝนตกชุก'
        },
        {
          topic: '8.2.2 แรงคอริออลิส (Coriolis Force)',
          q: 'บนแผนที่อากาศในซีกโลกใต้ มีเส้นความกดอากาศเท่า (Isobar) สองเส้น โดยเส้นทางทิศเหนือมีค่า $1{,}004\\ \\text{hPa}$ และเส้นทางทิศใต้มีค่า $1{,}016\\ \\text{hPa}$ ทิศทางของแรงเกรเดียนต์ความกดอากาศ $\\overset{\\rightharpoonup}{F}_P$ และทิศทางลมจริงที่ได้รับผลจากแรงคอริออลิส $\\overset{\\rightharpoonup}{F}_C$ จะเป็นอย่างไร',
          options: [
            '$\\overset{\\rightharpoonup}{F}_P$ ชี้ไปทางทิศเหนือ และลมเบนไปทางขวา (มุ่งตะวันออกเฉียงเหนือ)',
            '$\\overset{\\rightharpoonup}{F}_P$ ชี้ไปทางทิศเหนือ และลมเบนไปทางซ้าย (มุ่งตะวันตกเฉียงเหนือ)',
            '$\\overset{\\rightharpoonup}{F}_P$ ชี้ไปทางทิศใต้ และลมเบนไปทางซ้าย (มุ่งตะวันออกเฉียงใต้)',
            '$\\overset{\\rightharpoonup}{F}_P$ ชี้ไปทางทิศใต้ และลมเบนไปทางขวา (มุ่งตะวันตกเฉียงใต้)'
          ],
          answer: 1,
          explanation:
            '<strong>วิธีวิเคราะห์ทีละขั้น:</strong><br>' +
            '1) อากาศเคลื่อนที่จากความกดอากาศสูงไปต่ำ ($1{,}016\\ \\text{hPa}$ ทางใต้ $\\to$ $1{,}004\\ \\text{hPa}$ ทางเหนือ) ดังนั้น $\\overset{\\rightharpoonup}{F}_P$ ชี้ขึ้นไปทาง<strong>ทิศเหนือ</strong><br>' +
            '2) เมื่ออยู่ใน<strong>ซีกโลกใต้</strong> แรงคอริออลิส $\\overset{\\rightharpoonup}{F}_C = -2(\\overset{\\rightharpoonup}{\\Omega} \\times \\overset{\\rightharpoonup}{v})$ ทำให้ลมเบนไปทาง<strong>ซ้าย</strong>ของทิศทางเคลื่อนที่เดิม<br>' +
            '3) เมื่อหันหน้าไปทางทิศเหนือ ทางซ้ายมือคือทิศตะวันตก ดังนั้นลมจึงเบนโค้งมุ่งไปทาง<strong>ทิศตะวันตกเฉียงเหนือ</strong>'
        },
        {
          topic: '8.2.2 ขนาดของแรงคอริออลิสตามละติจูด',
          q: 'จากสมการขนาดของแรงคอริออลิสต่อหนึ่งหน่วยมวล $F_C = 2 \\Omega v \\sin\\phi$ หากมวลอากาศเคลื่อนที่ด้วยอัตราเร็ว $v$ เท่ากัน ณ บริเวณใดบนโลกที่มวลอากาศได้รับแรงคอริออลิสมีค่าเป็นศูนย์',
          options: [
            'บริเวณขั้วโลกเหนือและขั้วโลกใต้ ($\\phi = 90^\\circ$)',
            'บริเวณละติจูด $60^\\circ$ เหนือและใต้',
            'บริเวณแนวความกดอากาศสูงกึ่งเขตร้อน ($\\phi = 30^\\circ$)',
            'บริเวณเส้นศูนย์สูตร ($\\phi = 0^\\circ$)'
          ],
          answer: 3,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'จากสูตร $F_C = 2 \\Omega v \\sin\\phi$ ที่บริเวณเส้นศูนย์สูตรค่าละติจูด $\\phi = 0^\\circ$ ซึ่ง $\\sin 0^\\circ = 0$ ดังนั้นแรงคอริออลิสในแนวราบจึงมีค่าเป็นศูนย์ และจะมีค่าเพิ่มขึ้นเรื่อย ๆ เมื่อเข้าใกล้ขั้วโลก ($\\sin 90^\\circ = 1$)'
        },
        {
          topic: '8.2.3 แบบจำลองการหมุนเวียนอากาศ 3 วงจร',
          q: 'ข้อใดจับคู่เขตละติจูด แรง/วงจรการหมุนเวียน ลมผิวพื้น และลักษณะภูมิอากาศตามแบบจำลอง 3 วงจรได้ถูกต้องที่สุด',
          options: [
            'ละติจูด $30^\\circ$ — แนวปะทะอากาศของเฟอร์เรลเซลล์และโพลาร์เซลล์ อากาศยกตัว จึงชุ่มชื้นฝนชุก',
            'ละติจูด $0^\\circ$–$30^\\circ$ — แฮดลีย์เซลล์ ลมผิวพื้นคือลมค้า ศูนย์สูตรอากาศยกตัว (ITCZ) ร้อนชื้นตลอดปี',
            'ละติจูด $30^\\circ$–$60^\\circ$ — โพลาร์เซลล์ ลมผิวพื้นคือลมตะวันออก ภูมิอากาศหนาวจัดมีพืดน้ำแข็ง',
            'ละติจูด $60^\\circ$ — แนวความกดอากาศสูงกึ่งขั้วโลก อากาศจมตัว จึงแห้งแล้งเป็นทะเลทราย'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            '• $0^\\circ$–$30^\\circ$ คือ <strong>แฮดลีย์เซลล์</strong> ลมผิวพื้นคือลมค้า ที่ $0^\\circ$ เป็นร่องความกดอากาศต่ำ (ITCZ) อากาศยกตัวรุนแรง เกิดฝนชุกและภูมิอากาศร้อนชื้น<br>' +
            '• ที่ $30^\\circ$ อากาศจมตัวเป็นแนวความกดอากาศสูงกึ่งเขตร้อน จึงแห้งแล้งถึงทะเลทราย<br>' +
            '• $30^\\circ$–$60^\\circ$ คือ เฟอร์เรลเซลล์ (ลมตะวันตก) และที่ $60^\\circ$ อากาศอุ่นปะทะอากาศเย็นแล้วยกตัวจึงอบอุ่นและชื้นตลอดปี'
        }
      ]
    },
    2: {
      title: 'แบบทดสอบชุดที่ 2: การหมุนเวียนน้ำผิวหน้ามหาสมุทรและเอลนีโญ-ลานีญา',
      questions: [
        {
          topic: '8.3 กลไกการหมุนเวียนน้ำผิวหน้ามหาสมุทร',
          q: 'ปัจจัยหลัก 3 ประการที่ควบคุมรูปแบบและทิศทางการไหลของวงจรกระแสน้ำวน (Ocean Gyres) บนผิวหน้ามหาสมุทรคือข้อใด',
          options: [
            'แรงโน้มถ่วงของดวงจันทร์ ความเค็มของน้ำทะเล และภูเขาไฟใต้สมุทร',
            'ลมประจำเขตละติจูด แรงคอริออลิส และแนวขอบทวีป',
            'อัตราส่วนรังสีสะท้อนของน้ำแข็ง เมฆคิวมูโลนิมบัส และแรงเสียดทานอากาศระดับบน',
            'ความลึกของร่องลึกก้นสมุทร การเปลี่ยนขั้วแม่เหล็กโลก และกระแสน้ำขึ้น-น้ำลง'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'ตามเนื้อหาบทที่ 8.3 กระแสน้ำผิวหน้ามหาสมุทรขับเคลื่อนด้วย <strong>ลมประจำเขตละติจูด</strong> (ลมค้าและลมตะวันตก) ที่พัดผ่านผิวน้ำ จากนั้น<strong>แรงคอริออลิส</strong>ทำให้ทิศทางการไหลรวมของกระแสน้ำเบี่ยงเบนไปจากทิศลม และ<strong>แนวขอบทวีป</strong>ขวางกั้นให้กระแสน้ำเลี้ยวไหลวนครบเป็นวงจร (Ocean Gyres)'
        },
        {
          topic: '8.3 การเบี่ยงเบนของกระแสน้ำผิวหน้าจากแรงคอริออลิส',
          q: 'บริเวณแถบศูนย์สูตรในซีกโลกเหนือได้รับอิทธิพลจากลมค้าตะวันออกเฉียงเหนือ (พัดมุ่งทิศตะวันตกเฉียงใต้) แรงคอริออลิส $\\overset{\\rightharpoonup}{F}_C$ จะส่งผลให้ทิศทางรวมของกระแสน้ำผิวหน้ามหาสมุทรเบนไปทางใดเมื่อเทียบกับทิศทางลม',
          options: [
            'เบนไปทางขวาของทิศทางลม ทำให้กระแสน้ำไหลไปทางทิศตะวันตก',
            'เบนไปทางซ้ายของทิศทางลม ทำให้กระแสน้ำไหลไปทางทิศตะวันออก',
            'ไหลตามทิศทางลมโดยตรงไม่เกิดการเบี่ยงเบน',
            'จมตัวลงสู่ก้นมหาสมุทรในแนวดิ่งทันที'
          ],
          answer: 0,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'จากรูป 8.19 สสวท. ใน<strong>ซีกโลกเหนือ</strong> เมื่อลมค้าพัดไปทางทิศตะวันตกเฉียงใต้ แรงคอริออลิสจะเบี่ยงเบนกระแสน้ำผิวหน้าออกไปทาง<strong>ขวา</strong>ของทิศทางลม ส่วนในซีกโลกใต้ลมค้าพัดไปทางทิศตะวันตกเฉียงเหนือและกระแสน้ำเบนไปทาง<strong>ซ้าย</strong>ของทิศทางลม ผลลัพธ์ร่วมกันทำให้กระแสน้ำผิวหน้าแถบศูนย์สูตรไหลไปทาง<strong>ทิศตะวันตก</strong>'
        },
        {
          topic: '8.3 ทิศทางวงจรกระแสน้ำวน (Ocean Gyres)',
          q: 'ข้อใดกล่าวถึงทิศทางการหมุนเวียนของวงจรกระแสน้ำวน (Ocean Gyres) และกระแสน้ำรอบทวีปแอนตาร์กติกาได้ถูกต้อง',
          options: [
            'ซีกโลกเหนือหมุนทวนเข็มนาฬิกา ซีกโลกใต้หมุนตามเข็มนาฬิกา',
            'ซีกโลกเหนือหมุนตามเข็มนาฬิกา ซีกโลกใต้หมุนทวนเข็มนาฬิกา และกระแสน้ำรอบแอนตาร์กติกาไหลไปทางทิศตะวันออก',
            'ทั้งซีกโลกเหนือและซีกโลกใต้หมุนตามเข็มนาฬิกาเหมือนกันทั้งหมด',
            'กระแสน้ำรอบทวีปแอนตาร์กติกาที่ละติจูด $60^\\circ\\text{S}$ ไหลไปทางทิศตะวันตกตามลมค้า'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            '1) บริเวณศูนย์สูตรน้ำไหลไปตะวันตก พอชนขอบทวีปด้านตะวันตกของมหาสมุทร ในซีกโลกเหนือน้ำเลี้ยวขึ้นเหนือและถูกลมตะวันตกพัดไปตะวันออก จึงหมุน<strong>ตามเข็มนาฬิกา</strong> ส่วนในซีกโลกใต้น้ำเลี้ยวลงใต้และถูกพัดไปตะวันออก จึงหมุน<strong>ทวนเข็มนาฬิกา</strong><br>' +
            '2) กระแสน้ำรอบทวีปแอนตาร์กติกาอยู่ใต้ลมตะวันตกจึงไหลไปทาง<strong>ทิศตะวันออก</strong>'
        },
        {
          topic: '8.3 กระแสน้ำอุ่นและกระแสน้ำเย็นกับภูมิอากาศชายฝั่ง (กิจกรรม 8.3)',
          q: 'เมืองพอร์ตโนลลอท (Port Nolloth) และเมืองมทุนซินี (Mtunzini) ในประเทศแอฟริกาใต้ตั้งอยู่บนละติจูด $30^\\circ\\text{S}$ เหมือนกัน แต่เมืองมทุนซินี (ชายฝั่งตะวันออก) มีอุณหภูมิสูงกว่า ฝนตกชุกกว่า และเป็นป่าไม้ ส่วนพอร์ตโนลลอท (ชายฝั่งตะวันตก) แห้งแล้งเป็นทะเลทราย เพราะเหตุใด',
          options: [
            'มทุนซินีรับรังสีดวงอาทิตย์ในแนวตั้งฉากตลอดปี ส่วนพอร์ตโนลลอทรับรังสีเฉียง',
            'มทุนซินีมีกระแสน้ำอุ่นอะกะลัสไหลผ่าน ทำให้น้ำระเหยมากและฝนชุก ส่วนพอร์ตโนลลอทมีกระแสน้ำเย็นเบงเกวลาไหลผ่าน',
            'มทุนซินีอยู่ใต้แนวกดอากาศสูงขั้วโลก ส่วนพอร์ตโนลลอทอยู่ใต้ร่องมรสุม ITCZ',
            'ชายฝั่งตะวันตกของแอฟริกาใต้มีค่า Albedo ของน้ำทะเลเท่ากับ $0.90$'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'แม้ทั้งสองเมืองอยู่ละติจูดเดียวกัน ($30^\\circ\\text{S}$) และได้รับรังสีดวงอาทิตย์เท่ากัน แต่ชายฝั่งตะวันออกมี<strong>กระแสน้ำอุ่นอะกะลัส (Agulhas Current)</strong> ไหลผ่าน ถ่ายโอนความร้อนสู่อากาศ น้ำจึงระเหยมากและฝนชุกเกิดป่าไม้ ส่วนชายฝั่งตะวันตกมี<strong>กระแสน้ำเย็นเบงเกวลา (Benguela Current)</strong> ไหลผ่าน ทำให้อากาศเย็นและระเหยน้ำน้อย ชายฝั่งจึงเป็นทะเลทราย'
        },
        {
          topic: '8.3 ความอุดมสมบูรณ์ในมหาสมุทร (Kuril Bank)',
          q: 'บริเวณคูริลแบงค์ (Kuril Bank) นอกชายฝั่งประเทศญี่ปุ่นมีกระแสน้ำอุ่นกุโรชิโอไหลมาบรรจบกับกระแสน้ำเย็นโอยาชิโอ ส่งผลต่อระบบนิเวศทางทะเลและลมฟ้าอากาศอย่างไร',
          options: [
            'น้ำทะเลขาดสารอาหาร ทำให้สัตว์น้ำอพยพหนีและท้องฟ้าแจ่มใสตลอดปี',
            'มีสารอาหารจากกระแสน้ำเย็นสูง เหมาะแก่การเจริญเติบโตของแพลงก์ตอน จึงมีสัตว์น้ำชุกชุม และเกิดหมอกหนาปกคลุม',
            'เกิดพายุทอร์นาโดรุนแรงตลอดเวลาและน้ำทะเลกลายเป็นน้ำแข็งทั้งหมด',
            'กระแสน้ำทั้งสองหักล้างกันจนหยุดนิ่งไม่มีการหมุนเวียน'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'กระแสน้ำเย็นโอยาชิโออุดมด้วยแร่ธาตุสารอาหาร เมื่อไหลมาบรรจบกับกระแสน้ำอุ่นกุโรชิโอ จึงกระตุ้นการเจริญเติบโตของแพลงก์ตอนพืชและแพลงก์ตอนสัตว์ ส่งผลให้สัตว์น้ำชุกชุมเป็นแหล่งประมงสำคัญของโลก ขณะเดียวกันการปะทะของมวลอากาศเหนือกระแสน้ำอุ่นและน้ำเย็นยังก่อให้เกิด<strong>หมอกหนาทึบ</strong>ทำให้ทัศนวิสัยต่ำ ต้องระมัดระวังในการเดินเรือ'
        },
        {
          topic: '8.4 สภาวะปกติในมหาสมุทรแปซิฟิก',
          q: 'ในสภาวะปกติบริเวณศูนย์สูตรของมหาสมุทรแปซิฟิก ลักษณะของลมค้า อุณหภูมิน้ำผิวหน้า และปรากฏการณ์น้ำผุด (Upwelling) เป็นอย่างไร',
          options: [
            'ลมค้าพัดจากตะวันออกไปตะวันตก น้ำอุ่นสะสมฝั่งตะวันตก (ไทย/อินโดนีเซีย) และเกิดน้ำผุดอุดมด้วยสารอาหารฝั่งตะวันออก (เปรู)',
            'ลมค้าพัดจากตะวันตกไปตะวันออก น้ำอุ่นสะสมฝั่งเปรู และเกิดน้ำผุดฝั่งอินโดนีเซีย',
            'ลมค้าหยุดพัด ทำให้อุณหภูมิน้ำผิวมหาสมุทรเท่ากันตลอดแนวเส้นศูนย์สูตร',
            'น้ำผุดเกิดขึ้นเฉพาะทางชายฝั่งตะวันตกของมหาสมุทรแปซิฟิกเท่านั้น'
          ],
          answer: 0,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'ในสภาวะปกติ ลมค้าพัดจากตะวันออกไปตะวันตกอย่างสม่ำเสมอ พัดน้ำอุ่นผิวหน้าไปสะสมทางฝั่งตะวันตกของมหาสมุทรแปซิฟิก เกิดเมฆฝนตามปกติ ส่วนทางฝั่งตะวันออก (เปรูและเอกวาดอร์) น้ำชั้นล่างเย็นที่มีสารอาหารสูงจึงยกตัวขึ้นมาแทนที่ (Upwelling) ทำให้มีสัตว์น้ำชุกชุม'
        },
        {
          topic: '8.4 กลไกการเกิดปรากฏการณ์เอลนีโญ (El Niño)',
          q: 'ข้อใดอธิบายการเปลี่ยนแปลงทางกายภาพของมหาสมุทรแปซิฟิกขณะเกิดปรากฏการณ์เอลนีโญ (El Niño) ได้ถูกต้อง',
          options: [
            'ลมค้ามีกำลังแรงกว่าปกติ น้ำอุ่นไหลไปฝั่งตะวันตกมากขึ้น น้ำผุดฝั่งเปรูเพิ่มขึ้น',
            'ลมค้าอ่อนกำลังกว่าปกติ น้ำอุ่นไหลไปฝั่งตะวันตกน้อยลง ทำให้น้ำผิวหน้าตอนกลางและฝั่งตะวันออกอุ่นกว่าปกติ และน้ำผุดฝั่งเปรูเกิดน้อยลง',
            'ลมค้าอ่อนกำลังลง ทำให้ฝั่งตะวันตกของแปซิฟิกมีอุณหภูมิน้ำผิวหน้าสูงกว่าปกติมาก',
            'น้ำชั้นล่างเย็นยกตัวขึ้นท่วมผิวน้ำฝั่งอินโดนีเซียและประเทศไทย'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'เมื่อ<strong>ลมค้าอ่อนกำลังกว่าปกติ</strong> น้ำอุ่นผิวหน้าจะถูกพัดไปสะสมยังฝั่งตะวันตกได้น้อยลง (น้ำผิวหน้าฝั่งตะวันตกจึงเย็นลงกว่าปกติ) น้ำอุ่นจึงกระจายตัวอยู่ที่ตอนกลางและฝั่งตะวันออกของแปซิฟิกทำให้น้ำผิวหน้าบริเวณนั้นอุ่นกว่าปกติ และน้ำชั้นล่างเย็นทางฝั่งตะวันออกยกตัวขึ้นด้านบนได้น้อยลง'
        },
        {
          topic: '8.4 ผลกระทบจากเอลนีโญต่อประมงและภูมิอากาศ',
          q: 'ในช่วงที่เกิดปรากฏการณ์เอลนีโญอย่างรุนแรง ชายฝั่งประเทศเปรูและเอกวาดอร์ (แปซิฟิกตะวันออก) กับประเทศอินโดนีเซียและไทย (แปซิฟิกตะวันตก) จะได้รับผลกระทบอย่างไร',
          options: [
            'เปรูฝนตกหนัก น้ำท่วม ดินถล่ม และจับปลาได้น้อยลง ส่วนไทยและอินโดนีเซียเกิดความแห้งแล้ง',
            'เปรูแห้งแล้งและจับปลาได้มากขึ้น ส่วนไทยและอินโดนีเซียเกิดน้ำท่วมใหญ่',
            'ทั้งสองฝั่งของมหาสมุทรแปซิฟิกเกิดฝนตกหนักและน้ำท่วมพร้อมกัน',
            'ทั้งสองฝั่งเกิดภัยแล้งพร้อมกันและชาวประมงจับปลาได้เพิ่มขึ้น'
          ],
          answer: 0,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'ในช่วงเอลนีโญ น้ำผิวหน้าฝั่งตะวันออก (เปรูและเอกวาดอร์) อุ่นกว่าปกติ ทำให้มีเมฆและฝนตกหนักเกิดน้ำท่วม-ดินถล่ม อีกทั้งน้ำผุดลดลงสารอาหารน้อยจึงจับปลาได้น้อยลง ขณะที่ฝั่งตะวันตก (อินโดนีเซีย ออสเตรเลีย และไทย) น้ำผิวหน้าเย็นลง อากาศแห้ง จึงมีฝนน้อยและเกิดภัยแล้ง (เช่น พ.ศ. 2540–2541 ในไทย)'
        },
        {
          topic: '8.4 กลไกและผลกระทบของปรากฏการณ์ลานีญา (La Niña)',
          q: 'ในเหตุการณ์ลานีญาอย่างรุนแรง (เช่น พ.ศ. 2542–2543) ส่งผลให้เกิดการเปลี่ยนแปลงในประเทศไทยและชายฝั่งประเทศเปรูอย่างไร',
          options: [
            'ลมค้าอ่อนกำลัง ไทยแล้งและร้อนจัด ส่วนเปรูมีฝนตกหนัก',
            'ลมค้ามีกำลังแรงกว่าปกติ ไทยมีฝนตกชุกกว่าปกติ น้ำท่วม ดินถล่ม และฤดูหนาวเย็นลงมาก ส่วนเปรูแห้งแล้งแต่ประมงอุดมสมบูรณ์',
            'ลมค้ามีกำลังแรงกว่าปกติ ไทยเกิดภัยแล้ง ส่วนเปรูมีน้ำท่วมและจับปลาได้น้อยลง',
            'ไม่ส่งผลต่อปริมาณฝนในประเทศไทย แต่ทำให้พายุในมหาสมุทรแอตแลนติกลดลง'
          ],
          answer: 1,
          explanation:
            '<strong>คำอธิบาย:</strong><br>' +
            'ช่วงลานีญา<strong>ลมค้ามีกำลังแรงกว่าปกติ</strong> พัดน้ำอุ่นไปสะสมฝั่งตะวันตกมากขึ้น ทำให้น้ำผิวหน้าใกล้เอเชียตะวันออกเฉียงใต้อุ่นกว่าปกติ อากาศยกตัวดีมาก ไทยจึงมีฝนตกชุกกว่าปกติ เกิดน้ำท่วม ดินถล่ม และอุณหภูมิฤดูหนาวต่ำลงมาก (เช่น สถิติ พ.ศ. 2542–2543) ส่วนฝั่งเปรูน้ำผุดมากขึ้น น้ำผิวหน้าเย็นกว่าปกติ อากาศแห้งแล้ง แต่มีสารอาหารมากทำให้ประมงอุดมสมบูรณ์มาก'
        },
        {
          topic: '8.4 การประยุกต์วิเคราะห์ข้อมูล ENSO เชิงปริมาณ',
          q: 'หากนักอุตุนิยมวิทยาตรวจพบดัชนีความผิดปกติของอุณหภูมิน้ำผิวหน้ามหาสมุทรแปซิฟิกตอนกลาง (Niño 3.4) มีค่า $+2.1^\\circ\\text{C}$ ต่อเนื่องหลายเดือน และตรวจพบความเร็วลมค้า $\\overset{\\rightharpoonup}{v}_{\\text{trade}}$ ลดลงต่ำกว่าค่าเฉลี่ยมาก รัฐบาลไทยควรเตรียมรับมือภัยพิบัติใดเป็นอันดับแรก',
          options: [
            'เตรียมรับมือภาวะน้ำท่วมฉับพลันและอุณหภูมิฤดูหนาวต่ำสุดเป็นประวัติการณ์จากลานีญา',
            'เตรียมแผนบริหารจัดการน้ำเพื่อรับมือภาวะภัยแล้ง การขาดแคลนน้ำเพื่อการเกษตร และอากาศร้อนจัดจากเอลนีโญ',
            'เตรียมรับมือกระแสน้ำเย็นเบงเกวลาไหลเข้าสู่อ่าวไทยโดยตรง',
            'ไม่ต้องเตรียมรับมือใด ๆ เพราะอุณหภูมิที่แปซิฟิกตอนกลางสูงขึ้นไม่สัมพันธ์กับสภาพอากาศในไทย'
          ],
          answer: 1,
          explanation:
            '<strong>วิธีวิเคราะห์ทีละขั้น:</strong><br>' +
            '1) อุณหภูมิน้ำผิวหน้าแปซิฟิกตอนกลางสูงกว่าปกติถึง $+2.1^\\circ\\text{C}$ ร่วมกับขนาดความเร็วลมค้า $\\overset{\\rightharpoonup}{v}_{\\text{trade}}$ อ่อนกำลังลงอย่างมาก เป็นสัญญาณบ่งชี้ชัดเจนถึง<strong>ปรากฏการณ์เอลนีโญกำลังแรง</strong><br>' +
            '2) ในช่วงเอลนีโญ ประเทศไทยมีแนวโน้มปริมาณฝนต่ำกว่าปกติและอุณหภูมิอากาศสูงกว่าปกติ จึงต้องวางแผนกักเก็บและบริหารจัดการน้ำเพื่อรับมือ<strong>ภาวะภัยแล้ง</strong>เป็นสำคัญ'
        }
      ]
    }
  };

  function initQuizEngine() {
    const setBtns = document.querySelectorAll('.quiz-set-btn');
    const activeView = document.getElementById('quizActiveView');
    const summaryView = document.getElementById('quizSummary');

    const elSetTitle = document.getElementById('quizSetTitle');
    const elProgText = document.getElementById('quizProgressText');
    const elProgBar = document.getElementById('quizProgressBar');
    const elScoreLive = document.getElementById('quizScoreLive');

    const elTopic = document.getElementById('quizQTopic');
    const elQText = document.getElementById('quizQText');
    const elOptions = document.getElementById('quizOptions');

    const btnSubmit = document.getElementById('btnSubmitAnswer');
    const btnNext = document.getElementById('btnNextQuestion');
    const elFeedback = document.getElementById('quizFeedback');
    const elFeedbackBadge = document.getElementById('quizFeedbackBadge');
    const elFeedbackExp = document.getElementById('quizFeedbackExplanation');

    const elSumScore = document.getElementById('summaryScore');
    const elSumPct = document.getElementById('summaryPercent');
    const elSumGrade = document.getElementById('summaryGrade');
    const elSumSub = document.getElementById('summarySubtitle');
    const elSumReview = document.getElementById('summaryReviewList');
    const btnRetry = document.getElementById('btnRetryQuiz');
    const btnSwitch = document.getElementById('btnSwitchSet');

    if (!activeView) return;

    let currentSetId = 1;
    let currentIndex = 0;
    let score = 0;
    let selectedOption = null;
    let answered = false;
    let history = [];

    function startSet(setId) {
      currentSetId = setId;
      currentIndex = 0;
      score = 0;
      selectedOption = null;
      answered = false;
      history = [];

      setBtns.forEach(function (b) {
        b.classList.toggle('active', Number(b.dataset.set) === setId);
      });

      activeView.style.display = 'block';
      summaryView.classList.remove('visible');
      renderQuestion();
    }

    function renderQuestion() {
      const setObj = QUIZ_BANK[currentSetId];
      const qObj = setObj.questions[currentIndex];
      const total = setObj.questions.length;

      selectedOption = null;
      answered = false;

      elSetTitle.textContent = setObj.title;
      elProgText.textContent = 'ข้อที่ ' + (currentIndex + 1) + ' / ' + total;
      elProgBar.style.width = (((currentIndex + 1) / total) * 100) + '%';
      elScoreLive.textContent = 'คะแนน: ' + score;

      elTopic.textContent = qObj.topic;
      elQText.innerHTML = 'ข้อที่ ' + (currentIndex + 1) + '. ' + qObj.q;

      elOptions.innerHTML = '';
      const choiceLabels = ['ก.', 'ข.', 'ค.', 'ง.'];
      qObj.options.forEach(function (optText, idx) {
        const label = document.createElement('label');
        label.className = 'quiz-option-label';
        label.innerHTML =
          '<input type="radio" name="quizOption" value="' + idx + '">' +
          '<span><strong>' + choiceLabels[idx] + '</strong> ' + optText + '</span>';

        label.addEventListener('click', function () {
          if (answered) return;
          selectedOption = idx;
          elOptions.querySelectorAll('.quiz-option-label').forEach(function (l) {
            l.classList.remove('selected');
          });
          label.classList.add('selected');
          const radio = label.querySelector('input[type="radio"]');
          if (radio) radio.checked = true;
          btnSubmit.disabled = false;
        });

        elOptions.appendChild(label);
      });

      btnSubmit.style.display = 'inline-flex';
      btnSubmit.disabled = true;
      btnNext.style.display = 'none';
      elFeedback.className = 'quiz-feedback-box';
      elFeedbackBadge.textContent = '';
      elFeedbackExp.innerHTML = '';

      renderMath(activeView);
    }

    function submitAnswer() {
      if (answered || selectedOption === null) return;
      answered = true;

      const setObj = QUIZ_BANK[currentSetId];
      const qObj = setObj.questions[currentIndex];
      const isCorrect = selectedOption === qObj.answer;

      if (isCorrect) score += 1;
      elScoreLive.textContent = 'คะแนน: ' + score;

      history.push({
        qNum: currentIndex + 1,
        qText: qObj.q,
        chosen: selectedOption,
        correct: qObj.answer,
        options: qObj.options,
        isCorrect: isCorrect
      });

      const labels = elOptions.querySelectorAll('.quiz-option-label');
      labels.forEach(function (lbl, idx) {
        const radio = lbl.querySelector('input[type="radio"]');
        if (radio) radio.disabled = true;
        if (idx === qObj.answer) {
          lbl.classList.add('correct');
        } else if (idx === selectedOption && !isCorrect) {
          lbl.classList.add('incorrect');
        }
      });

      elFeedback.className = 'quiz-feedback-box visible ' + (isCorrect ? 'is-correct' : 'is-incorrect');
      elFeedbackBadge.textContent = isCorrect
        ? '✅ ถูกต้อง! ยอดเยี่ยมมาก'
        : '❌ ยังไม่ถูกต้อง — คำตอบที่ถูกคือข้อ ' + ['ก.', 'ข.', 'ค.', 'ง.'][qObj.answer];
      elFeedbackExp.innerHTML = qObj.explanation;

      btnSubmit.style.display = 'none';
      btnNext.style.display = 'inline-flex';
      btnNext.textContent = currentIndex < setObj.questions.length - 1 ? 'ข้อถัดไป →' : 'ดูผลสรุปคะแนน 🏆';

      renderMath(elFeedback);
    }

    function nextStep() {
      const total = QUIZ_BANK[currentSetId].questions.length;
      if (currentIndex < total - 1) {
        currentIndex += 1;
        renderQuestion();
      } else {
        showSummary();
      }
    }

    function showSummary() {
      const setObj = QUIZ_BANK[currentSetId];
      const total = setObj.questions.length;
      const pct = Math.round((score / total) * 100);

      activeView.style.display = 'none';
      summaryView.classList.add('visible');

      elSumScore.textContent = score + '/' + total;
      elSumPct.textContent = pct + '%';

      let gradeMsg = 'ควรทบทวนเนื้อหาเพิ่มเติม';
      if (pct >= 80) gradeMsg = 'ยอดเยี่ยม! เชี่ยวชาญเนื้อหาบทที่ 8';
      else if (pct >= 60) gradeMsg = 'ผ่านเกณฑ์ดี ทบทวนบางประเด็นอีกเล็กน้อย';
      elSumGrade.textContent = gradeMsg;
      elSumSub.textContent = setObj.title + ' — คุณตอบถูก ' + score + ' จากทั้งหมด ' + total + ' ข้อ';
      btnSwitch.textContent = currentSetId === 1 ? 'ไปทำแบบทดสอบชุดที่ 2 →' : 'ไปทำแบบทดสอบชุดที่ 1 →';

      elSumReview.innerHTML = '';
      const choiceLabels = ['ก.', 'ข.', 'ค.', 'ง.'];
      history.forEach(function (item) {
        const div = document.createElement('div');
        div.className = 'summary-review-item ' + (item.isCorrect ? 'ok' : 'bad');
        div.innerHTML =
          '<div><strong>ข้อ ' + item.qNum + ':</strong> ' + item.qText + '</div>' +
          '<div style="margin-top:0.35rem; font-size:0.86rem;">' +
          (item.isCorrect
            ? '✅ ตอบถูก: ' + choiceLabels[item.correct] + ' ' + item.options[item.correct]
            : '❌ คุณตอบ: ' + choiceLabels[item.chosen] + ' | <strong>เฉลย: ' + choiceLabels[item.correct] + ' ' + item.options[item.correct] + '</strong>') +
          '</div>';
        elSumReview.appendChild(div);
      });

      renderMath(summaryView);
    }

    setBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        startSet(Number(btn.dataset.set));
      });
    });

    btnSubmit.addEventListener('click', submitAnswer);
    btnNext.addEventListener('click', nextStep);
    btnRetry.addEventListener('click', function () { startSet(currentSetId); });
    btnSwitch.addEventListener('click', function () { startSet(currentSetId === 1 ? 2 : 1); });

    startSet(1);
  }
})();
