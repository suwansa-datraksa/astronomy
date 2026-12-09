// =========================================
// ดาวฤกษ์ - Stars Educational Website
// script.js
// =========================================

// ---- Navbar ----
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('nav-menu');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
  updateActiveNavLink();
});

hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('open');
});

// Close menu when clicking a link
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
  });
});

function updateActiveNavLink() {
  const sections = ['hero', 'properties', 'evolution', 'quiz'];
  let current = 'hero';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 120) current = id;
  });
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.section === current);
  });
}

// ---- Smooth Scroll ----
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ---- Star Field Animation ----
function createStarField() {
  const container = document.getElementById('star-field');
  if (!container) return;
  const count = 60;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star-dot';
    const size = Math.random() * 5 + 2;
    const hue = Math.random() > 0.5 ? 240 + Math.random() * 40 : 200 + Math.random() * 60;
    star.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random() * 100}%;
      top:${Math.random() * 100}%;
      background:hsl(${hue},80%,75%);
      --dur:${2 + Math.random() * 4}s;
      --op:${0.3 + Math.random() * 0.5};
      animation-delay:${Math.random() * 4}s;
    `;
    container.appendChild(star);
  }
}
createStarField();

// ---- Tabs System ----
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabId = btn.dataset.tab;
    const container = btn.closest('.tab-container');
    if (!container) return;
    container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    container.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const panel = container.querySelector(`#panel-${tabId}`);
    if (panel) {
      panel.classList.add('active');
      if (tabId === 'spectrum') {
        initOrResumeSpecLab();
        initOrResumeDopplerSim();
      } else if (container.querySelector('#specBenchCanvas')) {
        pauseSpecLoopOnly();
        pauseDopplerLoopOnly();
      }
      if (tabId === 'hr') {
        initOrRedrawHR();
      }
      if (tabId === 'lifecycle') {
        initOrResumeEvoSim();
      } else if (container.querySelector('#evoSimCanvas')) {
        pauseEvoLoopOnly();
      }
    }
  });
});

// ---- Fade-in Scroll Observer ----
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); }
  });
}, { threshold: 0.03 });

document.querySelectorAll('.concept-card, .interactive-card, .path-card, .region-card').forEach(el => {
  el.classList.add('fade-in');
  observer.observe(el);
});

// ---- Calculator: Distance Modulus ----
function fillDistPreset(mVal, MVal) {
  const appInput = document.getElementById('app-mag');
  const absInput = document.getElementById('abs-mag');
  if (appInput && absInput) {
    appInput.value = mVal;
    absInput.value = MVal;
    calcDistance();
  }
}

function formatSciOrNum(n) {
  if (!isFinite(n) || n <= 0) return '0';
  if (n < 0.01) {
    const exp = Math.floor(Math.log10(n));
    const mant = n / Math.pow(10, exp);
    return `${mant.toFixed(2)} × 10<sup>${exp}</sup>`;
  }
  if (n >= 1e9) return (n / 1e9).toFixed(2) + ' พันล้าน';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + ' ล้าน';
  if (n >= 1e3) return (n / 1e3).toFixed(2) + ' พัน';
  return n.toFixed(2);
}

function calcDistance() {
  const m = parseFloat(document.getElementById('app-mag').value);
  const M = parseFloat(document.getElementById('abs-mag').value);
  const result = document.getElementById('dist-result');

  if (isNaN(m) || isNaN(M)) {
    result.innerHTML = '<span style="color:#dc2626;">⚠️ กรุณากรอกค่า m และ M ให้ครบถ้วน</span>';
    result.classList.add('show');
    return;
  }

  const distMod = m - M;
  const sumPlus5 = distMod + 5;
  const logD = sumPlus5 / 5;
  const distParsec = Math.pow(10, logD);
  const distLY = distParsec * 3.2616;
  const distAU = distParsec * 206265;

  let starComment = '';
  if (distParsec < 0.01) starComment = '(อยู่ภายในระบบสุริยะ)';
  else if (distParsec < 2) starComment = '(ดาวใกล้เคียงมาก)';
  else if (distParsec < 100) starComment = '(อยู่ในย่านดาวใกล้)';
  else if (distParsec < 10000) starComment = '(อยู่ในทางช้างเผือก)';
  else starComment = '(อาจเป็นดาวในกาแล็กซีอื่น)';

  let compareRule = '';
  if (Math.abs(distMod) < 1e-6) compareRule = 'm = M → ดาวอยู่ห่าง 10 พาร์เซกพอดี';
  else if (distMod < 0) compareRule = 'm < M → ดาวดูสว่างกว่าที่ระยะมาตรฐาน แสดงว่าอยู่ใกล้กว่า 10 พาร์เซก';
  else compareRule = 'm > M → ดาวดูริบหรี่กว่าที่ระยะมาตรฐาน แสดงว่าอยู่ไกลกว่า 10 พาร์เซก';

  const mStr = m < 0 ? `(${m})` : `${m}`;
  const MStr = M < 0 ? `(${M})` : `${M}`;

  result.innerHTML = `
    <div>📐 <strong>ระยะทางโมดูลัส (m − M):</strong> <span class="result-val">${distMod.toFixed(2)}</span></div>
    <div style="margin-top:6px;">📏 <strong>ระยะทาง:</strong>
      <span class="result-val">${formatSciOrNum(distParsec)} พาร์เซก</span>
      &nbsp;≈&nbsp;
      <span class="result-val">${formatSciOrNum(distLY)} ปีแสง</span>
      ${distParsec < 0.1 ? `&nbsp;(≈ <span class="result-val">${distAU.toFixed(2)} AU</span>)` : ''}
      <span style="color:var(--text-muted);font-size:0.9rem;">${starComment}</span>
    </div>
    <div style="margin-top:6px;font-size:0.88rem;color:var(--text-2);">💡 ${compareRule}</div>

    <div class="calc-steps-box">
      <div class="calc-steps-heading">📝 แสดงวิธีทำทีละขั้นตอน</div>
      <ol class="worked-steps">
        <li><span class="worked-step-num">1</span> ตั้งสมการ: <code>m − M = 5 log(d / 10)</code> ⇒ <code>log d = (m − M + 5) / 5</code></li>
        <li><span class="worked-step-num">2</span> หาระยะทางโมดูลัส: <code>m − M = ${mStr} − ${MStr} = ${distMod.toFixed(2)}</code></li>
        <li><span class="worked-step-num">3</span> แทนค่าหา log d: <code>log d = (${distMod.toFixed(2)} + 5) / 5 = ${sumPlus5.toFixed(2)} / 5 = ${logD.toFixed(4)}</code></li>
        <li><span class="worked-step-num">4</span> ถอดลอการิทึม: <code>d = 10<sup>${logD.toFixed(4)}</sup> ≈ ${formatSciOrNum(distParsec)} pc</code> และ <code>× 3.2616 ≈ ${formatSciOrNum(distLY)} ปีแสง</code></li>
      </ol>
    </div>
  `;
  result.classList.add('show');
}

// ---- Calculator: Wien's Law ----
function fillTempPreset(nm) {
  const input = document.getElementById('wavelength');
  if (input) {
    input.value = nm;
    calcTemp();
  }
}

function getSpectralClassFromTemp(T) {
  if (T > 30000) return { type: 'O', color: 'น้ำเงิน', colorStyle: '#9BB2FF' };
  if (T > 10000) return { type: 'B', color: 'น้ำเงินแกมขาว', colorStyle: '#BBCCFF' };
  if (T > 7500) return { type: 'A', color: 'ขาว', colorStyle: '#F8F8FF' };
  if (T > 6000) return { type: 'F', color: 'เหลืองขาว', colorStyle: '#FFF5C8' };
  if (T > 4900) return { type: 'G', color: 'เหลือง', colorStyle: '#FFD000' };
  if (T > 3500) return { type: 'K', color: 'ส้ม', colorStyle: '#FF7300' };
  return { type: 'M', color: 'แดง', colorStyle: '#FF4800' };
}

function calcTemp() {
  const lambda = parseFloat(document.getElementById('wavelength').value);
  const result = document.getElementById('temp-result');

  if (isNaN(lambda) || lambda <= 0) {
    result.innerHTML = '<span style="color:#dc2626;">⚠️ กรุณากรอกความยาวคลื่นที่ถูกต้อง (nm)</span>';
    result.classList.add('show');
    return;
  }

  const lambdaM = lambda * 1e-9;
  const T = 2.898e-3 / lambdaM;
  const expM = Math.floor(Math.log10(lambdaM));
  const mantM = lambdaM / Math.pow(10, expM);

  const spec = getSpectralClassFromTemp(T);
  const formattedT = Math.round(T).toLocaleString('en-US');

  result.innerHTML = `
    <div>🌡️ <strong>อุณหภูมิผิวดาว:</strong> <span class="result-val">${formattedT} K</span></div>
    <div style="margin-top:8px;">🌈 <strong>ประเภทสเปกตรัม:</strong>
      <span style="background:${spec.colorStyle};color:#1e1b4b;border:1px solid rgba(0,0,0,0.18);padding:3px 12px;border-radius:20px;font-weight:800;">${spec.type}</span>
      — ดาว<span style="font-weight:600;">สี${spec.color}</span>
    </div>
    ${lambda < 380 ? '<div style="color:#7c3aed;margin-top:8px;">⚠️ λmax นี้อยู่ในย่านอัลตราไวโอเลต (UV) ดาวร้อนมากจึงแผ่รังสีสูงสุดนอกช่วงตามองเห็น</div>' : ''}
    ${lambda > 700 ? '<div style="color:#dc2626;margin-top:8px;">⚠️ λmax นี้อยู่ในย่านอินฟราเรด (IR) ดาวค่อนข้างเย็นจึงแผ่รังสีสูงสุดนอกช่วงตามองเห็น</div>' : ''}

    <div class="calc-steps-box">
      <div class="calc-steps-heading">📝 แสดงวิธีทำทีละขั้นตอน</div>
      <ol class="worked-steps">
        <li><span class="worked-step-num">1</span> แปลงหน่วย nm → m: <code>λ<sub>max</sub> = ${lambda} nm = ${lambda} × 10<sup>−9</sup> m = ${mantM.toFixed(2)} × 10<sup>${expM}</sup> m</code></li>
        <li><span class="worked-step-num">2</span> แทนค่าในกฎของวีน: <code>T = b / λ<sub>max</sub> = (2.898 × 10<sup>−3</sup> m·K) / (${mantM.toFixed(2)} × 10<sup>${expM}</sup> m)</code></li>
        <li><span class="worked-step-num">3</span> คำนวณผลลัพธ์: <code>T ≈ ${formattedT} K</code> → จัดอยู่ในสเปกตรัมชนิด <strong>${spec.type}</strong> (สี${spec.color})</li>
      </ol>
    </div>
  `;
  result.classList.add('show');
}

// ---- Hydrostatic Equilibrium Interactive ----
const hydroStates = {
  balanced: {
    badgeClass: 'balanced',
    badgeText: '⚖️ สภาวะสมดุล: P = Fg',
    title: 'ดาวฤกษ์อยู่ในสมดุลอุทกสถิต (เช่น ดาวแถบลำดับหลัก)',
    desc: 'แรงดันความร้อนและโฟตอนจากปฏิกิริยาฟิวชันที่ผลักออกด้านนอก (P) มีขนาดเท่ากับแรงโน้มถ่วงที่ดึงมวลแก๊สเข้าสู่ศูนย์กลาง (Fg) ดาวจึงรักษาทรงกลมและขนาดคงที่ได้ตลอดช่วงแถบลำดับหลัก',
    note: 'กลไกควบคุมอัตโนมัติ: หากแก่นร้อนขึ้นเล็กน้อย ดาวจะขยายตัวเพื่อลดอุณหภูมิและความดัน ทำให้กลับคืนสู่สมดุลเดิมได้เอง'
  },
  expand: {
    badgeClass: 'expand',
    badgeText: '🔥 แรงดันชนะ: P > Fg',
    title: 'เปลือกดาวขยายตัว (เช่น ช่วงวิวัฒน์เป็นดาวยักษ์แดง)',
    desc: 'เมื่อแก่นไฮโดรเจนเริ่มหมดและเกิดฟิวชันในเปลือกรอบแก่นด้วยอัตราสูง แรงดันจากภายใน (P) จะมากกว่าแรงดึงดูดจากแรงโน้มถ่วง (Fg) ทำให้ชั้นผิวนอกของดาวพองตัวออกและอุณหภูมิผิวลดลงจนเป็นสีส้ม-แดง',
    note: 'ตัวอย่าง: ดวงอาทิตย์ในอีก ~5,000 ล้านปีข้างหน้าจะเข้าสู่ภาวะนี้และขยายตัวเป็นดาวยักษ์แดง'
  },
  collapse: {
    badgeClass: 'collapse',
    badgeText: '🌀 แรงโน้มถ่วงชนะ: Fg > P',
    title: 'แก่นดาวยุบตัว (เมื่อเชื้อเพลิงนิวเคลียร์ลดลงหรือหมด)',
    desc: 'เมื่อปฏิกิริยาฟิวชันในแก่นลดลงจนแรงดันความร้อนไม่พอต้านทานน้ำหนักของเนื้อดาว แรงโน้มถ่วง (Fg) จะชนะและบีบอัดแก่นให้หดเล็กลง ความหนาแน่นและอุณหภูมิแก่นจึงพุ่งสูงขึ้นอย่างรวดเร็ว',
    note: 'ผลลัพธ์ขึ้นกับมวล: อาจจุดติดฟิวชันธาตุถัดไป หรือยุบตัวเป็นดาวแคระขาว / ซูเปอร์โนวา → ดาวนิวตรอน / หลุมดำ'
  }
};

function setHydroState(state) {
  const data = hydroStates[state];
  if (!data) return;

  document.querySelectorAll('.hydro-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.hydro === state);
  });

  const svg = document.getElementById('hydroSvg');
  if (svg) {
    svg.classList.remove('state-balanced', 'state-expand', 'state-collapse');
    svg.classList.add('state-' + state);
  }

  const descEl = document.getElementById('hydroDesc');
  if (descEl) {
    descEl.innerHTML = `
      <span class="hydro-status-badge ${data.badgeClass}">${data.badgeText}</span>
      <h5>${data.title}</h5>
      <p>${data.desc}</p>
      <p style="font-size:0.86rem;color:var(--text-2);background:var(--surface-2);padding:8px 12px;border-radius:8px;">💡 ${data.note}</p>
      <div class="hydro-legend">
        <span><span class="hydro-dot-in"></span>แรงโน้มถ่วงดึงเข้า (Fg)</span>
        <span><span class="hydro-dot-out"></span>แรงดันฟิวชันดันออก (P)</span>
      </div>
    `;
  }
}

// ---- Scientifically Accurate Interactive H-R Diagram ----
const HR_W = 760;
const HR_H = 540;
const HR_PAD = { left: 74, right: 68, top: 58, bottom: 60 };
const LOG_T_MAX = Math.log10(45000);
const LOG_T_MIN = Math.log10(2400);
const LOG_L_MAX = 6.5;
const LOG_L_MIN = -5.0;

let hrFilter = 'all';
let hrSelectedStar = null;
let hrHoveredStar = null;
let hrHoverPoint = null;
let hrListenersAttached = false;

const hrNotableStars = [
  { id: 'sun', name: 'ดวงอาทิตย์', en: 'Sun', T: 5778, logL: 0.0, group: 'main', spec: 'G2V', dist: '0.000016 ปีแสง (1 AU)', desc: 'ดาวฤกษ์มาตรฐานในแถบลำดับหลัก อายุ ~4.6 พันล้านปี กำลังหลอมไฮโดรเจนเป็นฮีเลียมในแก่นกลาง' },
  { id: 'siriusA', name: 'ซิริอัส A', en: 'Sirius A', T: 9940, logL: 1.405, group: 'main', spec: 'A1V', dist: '8.62 ปีแสง', desc: 'ดาวฤกษ์ที่สว่างที่สุดบนท้องฟ้ายามค่ำคืน อยู่ใกล้โลกและมีมวล ~2 เท่าของดวงอาทิตย์' },
  { id: 'vega', name: 'เวกา', en: 'Vega', T: 9602, logL: 1.603, group: 'main', spec: 'A0V', dist: '25 ปีแสง', desc: 'ดาวมาตรฐานอ้างอิงโชติมาตร 0 ในกลุ่มดาวพิณ หมุนรอบตัวเองเร็วมาก' },
  { id: 'procyonA', name: 'โพรซิออน A', en: 'Procyon A', T: 6530, logL: 0.84, group: 'main', spec: 'F5IV-V', dist: '11.5 ปีแสง', desc: 'ดาวสเปกตรัม F สีเหลืองขาวในกลุ่มดาวสุนัขเล็ก กำลังเริ่มเคลื่อนออกจากแถบลำดับหลัก' },
  { id: 'alphaCenB', name: 'อัลฟาเซนทอรี B', en: 'Alpha Centauri B', T: 5260, logL: -0.30, group: 'main', spec: 'K1V', dist: '4.37 ปีแสง', desc: 'ดาวคู่ในระบบดาวเพื่อนบ้านที่ใกล้ระบบสุริยะที่สุด สีส้มเหลืองเย็นกว่าดวงอาทิตย์เล็กน้อย' },
  { id: 'proxima', name: 'พร็อกซิมา เซนทอรี', en: 'Proxima Centauri', T: 3042, logL: -2.77, group: 'main', spec: 'M5.5V', dist: '4.24 ปีแสง', desc: 'ดาวแคระแดงที่อยู่ใกล้ดวงอาทิตย์ที่สุด มวล ~0.12 เท่าดวงอาทิตย์ อายุขัยยาวนานนับล้านล้านปี' },
  { id: 'spica', name: 'ดาวรวงข้าว (สไปกา)', en: 'Spica', T: 25300, logL: 4.31, group: 'main', spec: 'B1III-IV', dist: '250 ปีแสง', desc: 'ดาวคู่สีน้ำเงินขาวร้อนจัดในกลุ่มดาวหญิงสาว มีกำลังส่องสว่างมากกว่าดวงอาทิตย์กว่า 20,000 เท่า' },
  { id: 'alnitak', name: 'อัลนีแทค', en: 'Alnitak', T: 31000, logL: 5.40, group: 'main', spec: 'O9.5Iab', dist: '1,260 ปีแสง', desc: 'ดาวร้อนจัดชนิด O ในเข็มขัดนายพราน ผิวร้อนกว่า 30,000 K และสว่างมหาศาล' },
  { id: 'arcturus', name: 'ดาวดวงแก้ว (อาร์กทูรัส)', en: 'Arcturus', T: 4286, logL: 2.23, group: 'giant', spec: 'K1.5III', dist: '36.7 ปีแสง', desc: 'ดาวยักษ์ส้มในกลุ่มดาวคนเลี้ยงสัตว์ รัศมีใหญ่กว่าดวงอาทิตย์ ~25 เท่า เผาฮีเลียมที่แก่นกลาง' },
  { id: 'aldebaran', name: 'อัลเดบาราน', en: 'Aldebaran', T: 3910, logL: 2.64, group: 'giant', spec: 'K5III', dist: '65 ปีแสง', desc: 'ดาวยักษ์แดงตาวัวในกลุ่มดาววัว รัศมี ~44 เท่าของดวงอาทิตย์' },
  { id: 'pollux', name: 'พอลลักซ์', en: 'Pollux', T: 4666, logL: 1.51, group: 'giant', spec: 'K0III', dist: '33.8 ปีแสง', desc: 'ดาวยักษ์ส้มที่อยู่ใกล้โลกมากในกลุ่มดาวคนคู่ มีดาวเคราะห์โคจรรอบ' },
  { id: 'betelgeuse', name: 'บีเทลจุส', en: 'Betelgeuse', T: 3600, logL: 5.10, group: 'supergiant', spec: 'M1-2Ia-ab', dist: '~550 ปีแสง', desc: 'ดาวยักษ์ใหญ่แดงบนไหล่ขวาของนายพราน รัศมีใหญ่หลายร้อยเท่าของดวงอาทิตย์ ใกล้จุดจบซูเปอร์โนวา' },
  { id: 'antares', name: 'ปาริชาต (แอนทาเรส)', en: 'Antares', T: 3660, logL: 4.88, group: 'supergiant', spec: 'M1.5Iab', dist: '550 ปีแสง', desc: 'ดาวยักษ์ใหญ่แดงหัวใจแมงป่อง รัศมีเกือบ 700 เท่าของดวงอาทิตย์' },
  { id: 'rigel', name: 'ไรเจล', en: 'Rigel', T: 12100, logL: 5.08, group: 'supergiant', spec: 'B8Ia', dist: '860 ปีแสง', desc: 'ดาวยักษ์ใหญ่น้ำเงินสว่างที่สุดในกลุ่มดาวนายพราน มีกำลังส่องสว่างเกิน 100,000 เท่าของดวงอาทิตย์' },
  { id: 'deneb', name: 'เดเนบ (หางหงส์)', en: 'Deneb', T: 8525, logL: 5.29, group: 'supergiant', spec: 'A2Ia', dist: '~2,600 ปีแสง', desc: 'ดาวยักษ์ใหญ่ขาวในกลุ่มดาวหงส์ สว่างจริงเกือบ 200,000 เท่าของดวงอาทิตย์' },
  { id: 'siriusB', name: 'ซิริอัส B', en: 'Sirius B', T: 25200, logL: -1.25, group: 'whitedwarf', spec: 'DA2', dist: '8.62 ปีแสง', desc: 'ดาวแคระขาวคู่ของซิริอัส A มวลใกล้เคียงดวงอาทิตย์แต่อัดแน่นเหลือขนาดประมาณโลก' },
  { id: 'procyonB', name: 'โพรซิออน B', en: 'Procyon B', T: 7740, logL: -3.31, group: 'whitedwarf', spec: 'DQZ', dist: '11.5 ปีแสง', desc: 'ดาวแคระขาวที่เย็นตัวลงมามากแล้ว รัศมีเล็กกว่าโลกเล็กน้อยและริบหรี่มาก' }
];

function tempToX(T) {
  const clamped = Math.max(2400, Math.min(45000, T));
  const norm = (LOG_T_MAX - Math.log10(clamped)) / (LOG_T_MAX - LOG_T_MIN);
  return HR_PAD.left + norm * (HR_W - HR_PAD.left - HR_PAD.right);
}

function xToTemp(x) {
  const plotW = HR_W - HR_PAD.left - HR_PAD.right;
  const norm = Math.max(0, Math.min(1, (x - HR_PAD.left) / plotW));
  const logT = LOG_T_MAX - norm * (LOG_T_MAX - LOG_T_MIN);
  return Math.pow(10, logT);
}

function logLToY(logL) {
  const clamped = Math.max(LOG_L_MIN, Math.min(LOG_L_MAX, logL));
  const norm = (LOG_L_MAX - clamped) / (LOG_L_MAX - LOG_L_MIN);
  return HR_PAD.top + norm * (HR_H - HR_PAD.top - HR_PAD.bottom);
}

function yToLogL(y) {
  const plotH = HR_H - HR_PAD.top - HR_PAD.bottom;
  const norm = Math.max(0, Math.min(1, (y - HR_PAD.top) / plotH));
  return LOG_L_MAX - norm * (LOG_L_MAX - LOG_L_MIN);
}

function calcRadiusSolar(T, logL) {
  const L = Math.pow(10, logL);
  return Math.sqrt(L) * Math.pow(5778 / T, 2);
}

function tempToStarColor(T) {
  if (T >= 30000) return '#7ea6ff';
  if (T >= 15000) return '#9cbcff';
  if (T >= 10000) return '#bfd2ff';
  if (T >= 7500) return '#eef3ff';
  if (T >= 6000) return '#fff4cf';
  if (T >= 4900) return '#ffd754';
  if (T >= 3700) return '#ff8e3c';
  return '#ff5526';
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Generate deterministic realistic background scatter population once
const hrFieldStars = (() => {
  const rnd = seededRand(256802);
  const pts = [];
  // Main sequence locus: approx logL from logT
  for (let i = 0; i < 165; i++) {
    const u = Math.pow(rnd(), 0.72); // denser toward cooler stars
    const T = 40000 * Math.pow(2700 / 40000, u);
    const xNorm = (Math.log10(T) - Math.log10(5778));
    let logL = xNorm >= 0 ? 4.8 * Math.pow(xNorm / 0.85, 1.15) : 6.2 * xNorm;
    logL += (rnd() - 0.5) * 0.65;
    pts.push({ T, logL: Math.max(-4.3, Math.min(5.8, logL)), group: 'main' });
  }
  // Red Giants
  for (let i = 0; i < 45; i++) {
    const T = 3400 + rnd() * 2000;
    const logL = 1.1 + (5400 - T) / 1400 * 1.4 + (rnd() - 0.5) * 0.7;
    pts.push({ T, logL: Math.min(3.3, logL), group: 'giant' });
  }
  // Supergiants
  for (let i = 0; i < 24; i++) {
    const T = 3300 + rnd() * 23000;
    const logL = 4.2 + rnd() * 1.65;
    pts.push({ T, logL, group: 'supergiant' });
  }
  // White Dwarfs
  for (let i = 0; i < 32; i++) {
    const T = 5500 + rnd() * 26000;
    const logL = -4.2 + ((Math.log10(T) - 3.74) / 0.75) * 3.1 + (rnd() - 0.5) * 0.5;
    pts.push({ T, logL: Math.max(-4.5, Math.min(-0.8, logL)), group: 'whitedwarf' });
  }
  return pts;
})();

function formatLumText(logL) {
  const L = Math.pow(10, logL);
  if (L >= 100) return `${Math.round(L).toLocaleString('en-US')} L☉`;
  if (L >= 1) return `${L.toFixed(2)} L☉`;
  if (L >= 0.01) return `${L.toFixed(3)} L☉`;
  return `${L.toExponential(2)} L☉`;
}

function formatRadiusText(R) {
  if (R >= 100) return `${Math.round(R).toLocaleString('en-US')} R☉`;
  if (R >= 0.1) return `${R.toFixed(2)} R☉`;
  return `${R.toFixed(4)} R☉`;
}

function setHRFilter(filter) {
  hrFilter = filter;
  document.querySelectorAll('.hr-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.hrFilter === filter);
  });
  if (filter !== 'all' && hrSelectedStar && hrSelectedStar.group !== filter) {
    hrSelectedStar = null;
  }
  showHRGroupSummary(filter);
  drawHRDiagram();
}

function showHRGroupSummary(filter) {
  const panel = document.getElementById('hrInfo');
  if (!panel) return;
  const groupInfo = {
    all: `
      <h5>📊 สำรวจแผนภาพ H-R</h5>
      <p>คลิกที่ดาวตัวอย่างหรือตำแหน่งใดๆ บนแผนภาพเพื่อคำนวณอุณหภูมิ กำลังส่องสว่าง รัศมีดาว และตำแหน่งกลุ่มดาว</p>
      <p style="font-size:0.86rem;color:var(--primary-dark);">💡 แกน X นับจากร้อนมาก (ซ้าย) → เย็น (ขวา) และแกน Y แสดงกำลังส่องสว่างเทียบดวงอาทิตย์แบบลอการิทึม</p>
    `,
    main: `
      <h5>✨ แถบลำดับหลัก (Main Sequence — Class V)</h5>
      <p>แถบทแยงมุมหลักซึ่งมีดาวฤกษ์กว่า <strong>90%</strong> อาศัยอยู่ ดาวในช่วงนี้หลอมไฮโดรเจนเป็นฮีเลียมที่แก่นและอยู่ในสมดุลอุทกสถิตอย่างเสถียร</p>
      <p style="font-size:0.86rem;color:var(--primary-dark);">⭐ ดาวมวลมากอยู่ด้านบนซ้าย (ร้อนจัด สว่างมาก) ดาวมวลน้อยอยู่ด้านล่างขวา (เย็น สว่างน้อย)</p>
    `,
    giant: `
      <h5>🔴 ดาวยักษ์ (Giants — Class III)</h5>
      <p>ดาวมวลน้อย-ปานกลางที่ใช้ไฮโดรเจนที่แก่นหมดแล้ว เปลือกนอกขยายตัวมหาศาลทำให้อุณหภูมิผิวลดลงเหลือ ~3,500–5,000 K แต่พื้นที่ผิวใหญ่มากจึงส่องสว่าง 10–1,000 เท่าดวงอาทิตย์</p>
    `,
    supergiant: `
      <h5>🌟 ดาวยักษ์ใหญ่ (Supergiants — Class Ia / Ib)</h5>
      <p>ดาวที่มีมวลตั้งต้นสูงมาก (ตั้งแต่ ~9 M☉ ขึ้นไป) มีกำลังส่องสว่าง 10⁴–10⁶ L☉ และรัศมีใหญ่ได้หลายร้อยถึงพันเท่าดวงอาทิตย์ มีอายุขัยสั้นและจบด้วยซูเปอร์โนวา</p>
    `,
    whitedwarf: `
      <h5>⚪ ดาวแคระขาว (White Dwarfs — Class D)</h5>
      <p>แก่นคาร์บอน-ออกซิเจนที่เหลือหลังดาวมวลน้อย-ปานกลางพ่นเนบิวลาดาวเคราะห์ออกไป อุณหภูมิผิวสูงมากแต่รัศมีเพียง ~0.01 R☉ (ใกล้เคียงโลก) กำลังส่องสว่างจึงต่ำมาก</p>
    `
  };
  const quickBtns = ['sun', 'siriusA', 'betelgeuse', 'rigel', 'siriusB'].map(id => {
    const st = hrNotableStars.find(s => s.id === id);
    return `<button type="button" class="hr-quick-btn" onclick="selectHRStarById('${st.id}')">${st.name}</button>`;
  }).join('');
  panel.innerHTML = `${groupInfo[filter] || groupInfo.all}<div class="hr-quick-stars"><span style="width:100%;font-size:0.78rem;color:var(--text-muted);font-weight:700;">ดูข้อมูลดาวเด่น:</span>${quickBtns}</div>`;
}

function selectHRStarById(starId) {
  const star = hrNotableStars.find(s => s.id === starId);
  if (!star) return;
  hrSelectedStar = star;
  showHRStarDetails(star);
  drawHRDiagram();
}

function showHRStarDetails(star) {
  const panel = document.getElementById('hrInfo');
  if (!panel) return;
  const R = calcRadiusSolar(star.T, star.logL);
  const mvApprox = (4.74 - 2.5 * star.logL).toFixed(2);
  const color = tempToStarColor(star.T);
  const groupLabels = {
    main: 'แถบลำดับหลัก (Main Sequence)',
    giant: 'ดาวยักษ์ (Giant)',
    supergiant: 'ดาวยักษ์ใหญ่ (Supergiant)',
    whitedwarf: 'ดาวแคระขาว (White Dwarf)'
  };
  const quickBtns = ['sun', 'siriusA', 'betelgeuse', 'rigel', 'siriusB'].map(id => {
    const st = hrNotableStars.find(s => s.id === id);
    return `<button type="button" class="hr-quick-btn" onclick="selectHRStarById('${st.id}')">${st.name}</button>`;
  }).join('');

  panel.innerHTML = `
    <div class="hr-star-header">
      <div class="hr-star-orb" style="background:${color};box-shadow:0 0 12px ${color};"></div>
      <div>
        <h5 style="margin-bottom:0;">${star.name} (${star.en})</h5>
        <div style="font-size:0.8rem;color:var(--purple);font-weight:700;">${groupLabels[star.group]} • ${star.spec}</div>
      </div>
    </div>
    <p style="font-size:0.9rem;color:var(--text);margin-bottom:8px;">${star.desc}</p>
    <div class="hr-stat-grid">
      <div class="hr-stat-item"><span class="hr-stat-label">อุณหภูมิผิว (T)</span><span class="hr-stat-val">${star.T.toLocaleString('en-US')} K</span></div>
      <div class="hr-stat-item"><span class="hr-stat-label">กำลังส่องสว่าง</span><span class="hr-stat-val">${formatLumText(star.logL)}</span></div>
      <div class="hr-stat-item"><span class="hr-stat-label">รัศมีโดยประมาณ</span><span class="hr-stat-val">${formatRadiusText(R)}</span></div>
      <div class="hr-stat-item"><span class="hr-stat-label">โชติมาตร (M<sub>bol</sub>)</span><span class="hr-stat-val">${mvApprox}</span></div>
    </div>
    <div style="font-size:0.8rem;color:var(--text-muted);">📍 ระยะทางจากโลก: <strong>${star.dist}</strong></div>
    <div class="hr-quick-stars">${quickBtns}</div>
  `;
}

function classifyHRRegion(T, logL) {
  if (logL >= 3.6) return 'supergiant';
  if (logL <= -0.7 && T >= 5200 && calcRadiusSolar(T, logL) < 0.08) return 'whitedwarf';
  if (T <= 5600 && logL >= 0.8 && logL < 3.6) return 'giant';
  return 'main';
}

function initOrRedrawHR() {
  const canvas = document.getElementById('hrCanvas');
  if (!canvas) return;
  if (!hrListenersAttached) {
    hrListenersAttached = true;

    canvas.addEventListener('mousemove', (e) => {
      const pt = getHRLogicalPoint(e, canvas);
      if (!pt) {
        hrHoveredStar = null;
        hrHoverPoint = null;
        updateHRLiveReadout(null, null);
        drawHRDiagram();
        return;
      }
      hrHoverPoint = pt;
      hrHoveredStar = findNearestHRStar(pt.x, pt.y, 16);
      updateHRLiveReadout(pt, hrHoveredStar);
      drawHRDiagram();
    });

    canvas.addEventListener('mouseleave', () => {
      hrHoveredStar = null;
      hrHoverPoint = null;
      updateHRLiveReadout(null, null);
      drawHRDiagram();
    });

    canvas.addEventListener('click', (e) => {
      const pt = getHRLogicalPoint(e, canvas);
      if (!pt) return;
      const hit = findNearestHRStar(pt.x, pt.y, 18);
      if (hit) {
        hrSelectedStar = hit;
        showHRStarDetails(hit);
      } else {
        hrSelectedStar = null;
        const T = Math.round(xToTemp(pt.x));
        const logL = yToLogL(pt.y);
        const R = calcRadiusSolar(T, logL);
        const spec = getSpectralClassFromTemp(T);
        const group = classifyHRRegion(T, logL);
        const groupTitle = {
          main: '✨ บริเวณแถบลำดับหลัก (Main Sequence)',
          giant: '🔴 บริเวณดาวยักษ์ (Giants)',
          supergiant: '🌟 บริเวณดาวยักษ์ใหญ่ (Supergiants)',
          whitedwarf: '⚪ บริเวณดาวแคระขาว (White Dwarfs)'
        }[group];
        const panel = document.getElementById('hrInfo');
        if (panel) {
          const quickBtns = ['sun', 'siriusA', 'betelgeuse', 'rigel', 'siriusB'].map(id => {
            const st = hrNotableStars.find(s => s.id === id);
            return `<button type="button" class="hr-quick-btn" onclick="selectHRStarById('${st.id}')">${st.name}</button>`;
          }).join('');
          panel.innerHTML = `
            <h5>${groupTitle}</h5>
            <p style="font-size:0.9rem;color:var(--text);">ตำแหน่งที่คลิกบนแผนภาพสอดคล้องกับดาวสเปกตรัมชนิด <strong>${spec.type} (สี${spec.color})</strong></p>
            <div class="hr-stat-grid">
              <div class="hr-stat-item"><span class="hr-stat-label">อุณหภูมิผิว (T)</span><span class="hr-stat-val">${T.toLocaleString('en-US')} K</span></div>
              <div class="hr-stat-item"><span class="hr-stat-label">กำลังส่องสว่าง</span><span class="hr-stat-val">${formatLumText(logL)}</span></div>
              <div class="hr-stat-item"><span class="hr-stat-label">รัศมี (กฎสเตฟานฯ)</span><span class="hr-stat-val">${formatRadiusText(R)}</span></div>
              <div class="hr-stat-item"><span class="hr-stat-label">M<sub>bol</sub> โดยประมาณ</span><span class="hr-stat-val">${(4.74 - 2.5 * logL).toFixed(2)}</span></div>
            </div>
            <div class="hr-quick-stars">${quickBtns}</div>
          `;
        }
      }
      drawHRDiagram();
    });

    ['hrToggleRadius', 'hrToggleTrack', 'hrToggleLabels'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', drawHRDiagram);
    });
  }
  if (!hrSelectedStar) showHRGroupSummary(hrFilter);
  drawHRDiagram();
}

function getHRLogicalPoint(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  const x = (e.clientX - rect.left) * (HR_W / rect.width);
  const y = (e.clientY - rect.top) * (HR_H / rect.height);
  if (x < HR_PAD.left || x > HR_W - HR_PAD.right || y < HR_PAD.top || y > HR_H - HR_PAD.bottom) {
    return null;
  }
  return { x, y };
}

function findNearestHRStar(x, y, maxDist) {
  let best = null;
  let bestDist = maxDist;
  hrNotableStars.forEach(s => {
    if (hrFilter !== 'all' && s.group !== hrFilter) return;
    const sx = tempToX(s.T);
    const sy = logLToY(s.logL);
    const d = Math.hypot(sx - x, sy - y);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  });
  return best;
}

function updateHRLiveReadout(pt, star) {
  const el = document.getElementById('hrLiveReadout');
  if (!el) return;
  if (star) {
    const R = calcRadiusSolar(star.T, star.logL);
    el.innerHTML = `<span>⭐ <strong>${star.name}</strong> (${star.spec})</span><span>T: <strong>${star.T.toLocaleString('en-US')} K</strong></span><span>L: <strong>${formatLumText(star.logL)}</strong></span><span>R: <strong>${formatRadiusText(R)}</strong></span>`;
    return;
  }
  if (!pt) {
    el.innerHTML = '<span>เลื่อนเมาส์บนแผนภาพเพื่ออ่านค่า T, L, M<sub>bol</sub> และรัศมี R/R☉ แบบเรียลไทม์</span>';
    return;
  }
  const T = Math.round(xToTemp(pt.x));
  const logL = yToLogL(pt.y);
  const R = calcRadiusSolar(T, logL);
  const spec = getSpectralClassFromTemp(T);
  el.innerHTML = `<span>ชนิด: <strong>${spec.type}</strong></span><span>T: <strong>${T.toLocaleString('en-US')} K</strong></span><span>L: <strong>${formatLumText(logL)}</strong></span><span>M<sub>bol</sub>: <strong>${(4.74 - 2.5 * logL).toFixed(1)}</strong></span><span>R: <strong>${formatRadiusText(R)}</strong></span>`;
}

function drawHRDiagram() {
  const canvas = document.getElementById('hrCanvas');
  if (!canvas) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== HR_W * dpr || canvas.height !== HR_H * dpr) {
    canvas.width = HR_W * dpr;
    canvas.height = HR_H * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const plotW = HR_W - HR_PAD.left - HR_PAD.right;
  const plotH = HR_H - HR_PAD.top - HR_PAD.bottom;
  const showRadius = document.getElementById('hrToggleRadius')?.checked ?? true;
  const showTrack = document.getElementById('hrToggleTrack')?.checked ?? false;
  const showLabels = document.getElementById('hrToggleLabels')?.checked ?? true;

  // 1. Deep Cosmic Background
  const bgGrad = ctx.createLinearGradient(0, 0, HR_W, HR_H);
  bgGrad.addColorStop(0, '#070b1d');
  bgGrad.addColorStop(0.55, '#0d1433');
  bgGrad.addColorStop(1, '#141133');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, HR_W, HR_H);

  // Subtle ambient plot glow
  const plotGlow = ctx.createRadialGradient(
    tempToX(5778), logLToY(0), 20,
    tempToX(5778), logLToY(0), 340
  );
  plotGlow.addColorStop(0, 'rgba(99, 102, 241, 0.14)');
  plotGlow.addColorStop(1, 'rgba(9, 13, 31, 0)');
  ctx.fillStyle = plotGlow;
  ctx.fillRect(HR_PAD.left, HR_PAD.top, plotW, plotH);

  // 2. Top Spectral Class Band (matching Table 2.2 temperature intervals)
  const specBands = [
    { label: 'O', tMax: 45000, tMin: 30000, col: '#7ea6ff' },
    { label: 'B', tMax: 30000, tMin: 10000, col: '#a9c4ff' },
    { label: 'A', tMax: 10000, tMin: 7500, col: '#e6eeff' },
    { label: 'F', tMax: 7500, tMin: 6000, col: '#fff3c4' },
    { label: 'G', tMax: 6000, tMin: 4900, col: '#ffd64d' },
    { label: 'K', tMax: 4900, tMin: 3500, col: '#ff8a34' },
    { label: 'M', tMax: 3500, tMin: 2400, col: '#ff5229' }
  ];
  specBands.forEach(b => {
    const x1 = tempToX(b.tMax);
    const x2 = tempToX(b.tMin);
    ctx.fillStyle = b.col;
    ctx.fillRect(x1, 22, x2 - x1, 22);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x1, 22, x2 - x1, 22);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px Kanit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, (x1 + x2) / 2, 37);
  });

  // 3. Log Grid Lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  const tempTicks = [40000, 20000, 10000, 6000, 4000, 3000];
  tempTicks.forEach(T => {
    const x = tempToX(T);
    ctx.beginPath(); ctx.moveTo(x, HR_PAD.top); ctx.lineTo(x, HR_H - HR_PAD.bottom); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(T.toLocaleString('en-US'), x, HR_H - HR_PAD.bottom + 18);
  });

  const lumTicks = [
    { logL: 6, label: '10⁶' },
    { logL: 4, label: '10⁴' },
    { logL: 2, label: '10²' },
    { logL: 0, label: '1' },
    { logL: -2, label: '10⁻²' },
    { logL: -4, label: '10⁻⁴' }
  ];
  lumTicks.forEach(t => {
    const y = logLToY(t.logL);
    ctx.beginPath(); ctx.moveTo(HR_PAD.left, y); ctx.lineTo(HR_W - HR_PAD.right, y); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px Sarabun, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(t.label, HR_PAD.left - 8, y + 4);
  });

  // Right-side M_bol ticks (M_bol ≈ 4.74 - 2.5*logL)
  [-10, -5, 0, 5, 10, 15].forEach(M => {
    const logL = (4.74 - M) / 2.5;
    if (logL >= LOG_L_MIN && logL <= LOG_L_MAX) {
      const y = logLToY(logL);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px Sarabun, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(M > 0 ? `+${M}` : `${M}`, HR_W - HR_PAD.right + 8, y + 4);
    }
  });

  // Clip plot contents inside plot box
  ctx.save();
  ctx.beginPath();
  ctx.rect(HR_PAD.left, HR_PAD.top, plotW, plotH);
  ctx.clip();

  // 4. Optional Constant Radius Lines (Stefan-Boltzmann Law: L ~ R^2 T^4)
  if (showRadius) {
    const radii = [
      { R: 1000, label: '1000 R☉' },
      { R: 100, label: '100 R☉' },
      { R: 10, label: '10 R☉' },
      { R: 1, label: '1 R☉' },
      { R: 0.1, label: '0.1 R☉' },
      { R: 0.01, label: '0.01 R☉' }
    ];
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1;
    radii.forEach(item => {
      const t1 = 44000;
      const t2 = 2500;
      const l1 = 2 * Math.log10(item.R) + 4 * Math.log10(t1 / 5778);
      const l2 = 2 * Math.log10(item.R) + 4 * Math.log10(t2 / 5778);
      ctx.beginPath();
      ctx.moveTo(tempToX(t1), logLToY(l1));
      ctx.lineTo(tempToX(t2), logLToY(l2));
      ctx.stroke();

      // Label placement along visible part of line
      const labelT = item.R >= 100 ? 4500 : item.R <= 0.05 ? 16000 : 12000;
      const labelL = 2 * Math.log10(item.R) + 4 * Math.log10(labelT / 5778);
      if (labelL > LOG_L_MIN + 0.3 && labelL < LOG_L_MAX - 0.3) {
        ctx.fillStyle = 'rgba(203, 213, 225, 0.55)';
        ctx.font = '10px Sarabun, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.label, tempToX(labelT), logLToY(labelL) - 4);
      }
    });
    ctx.restore();
  }

  // 5. Region Envelopes
  function groupOpacity(g) {
    return hrFilter === 'all' || hrFilter === g ? 1 : 0.18;
  }

  // Main Sequence curved polygon
  ctx.save();
  ctx.globalAlpha = groupOpacity('main');
  const msUpper = [[41000, 6.0], [28000, 5.1], [15000, 3.1], [9500, 1.8], [6800, 0.9], [5200, 0.05], [3800, -1.2], [2700, -2.9]];
  const msLower = [[2700, -4.1], [3800, -2.2], [5200, -0.8], [6800, 0.0], [9500, 0.9], [15000, 2.1], [28000, 4.0], [41000, 4.9]];
  const msPoly = msUpper.concat(msLower);
  const msGrad = ctx.createLinearGradient(tempToX(38000), logLToY(5), tempToX(2800), logLToY(-3.5));
  msGrad.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
  msGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.16)');
  msGrad.addColorStop(1, 'rgba(239, 68, 68, 0.24)');
  ctx.beginPath();
  msPoly.forEach((p, idx) => {
    const px = tempToX(p[0]), py = logLToY(p[1]);
    if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = msGrad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(129, 140, 248, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // Supergiants envelope
  ctx.save();
  ctx.globalAlpha = groupOpacity('supergiant');
  ctx.beginPath();
  ctx.ellipse(
    (tempToX(26000) + tempToX(3200)) / 2,
    logLToY(5.05),
    (tempToX(3200) - tempToX(26000)) / 2,
    46,
    0, 0, Math.PI * 2
  );
  ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.restore();

  // Giants envelope
  ctx.save();
  ctx.globalAlpha = groupOpacity('giant');
  ctx.beginPath();
  ctx.ellipse(tempToX(4300), logLToY(2.05), 88, 56, -0.18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(248, 113, 113, 0.48)';
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.restore();

  // White Dwarfs envelope
  ctx.save();
  ctx.globalAlpha = groupOpacity('whitedwarf');
  ctx.beginPath();
  ctx.ellipse(tempToX(14000), logLToY(-2.45), 110, 56, 0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(167, 139, 250, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(196, 181, 253, 0.48)';
  ctx.setLineDash([5, 4]);
  ctx.stroke();
  ctx.restore();

  // 6. Field Scatter Stars
  hrFieldStars.forEach(s => {
    const active = hrFilter === 'all' || hrFilter === s.group;
    ctx.save();
    ctx.globalAlpha = active ? 0.72 : 0.12;
    ctx.fillStyle = tempToStarColor(s.T);
    ctx.beginPath();
    ctx.arc(tempToX(s.T), logLToY(s.logL), 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // 7. Optional 1 Solar Mass Evolutionary Track
  if (showTrack) {
    const track = [
      { T: 4100, logL: 0.9, lbl: 'ก่อนเกิด' },
      { T: 5778, logL: 0.0, lbl: 'ดวงอาทิตย์' },
      { T: 5100, logL: 0.45, lbl: '' },
      { T: 3600, logL: 2.9, lbl: 'ยักษ์แดง' },
      { T: 4800, logL: 1.7, lbl: '' },
      { T: 3400, logL: 3.35, lbl: '' },
      { T: 30000, logL: 3.3, lbl: 'เนบิวลาดาวเคราะห์' },
      { T: 22000, logL: -1.4, lbl: 'แคระขาว' }
    ];
    ctx.save();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    track.forEach((pt, idx) => {
      const tx = tempToX(pt.T), ty = logLToY(pt.logL);
      if (idx === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    // Draw arrowheads along track
    for (let i = 0; i < track.length - 1; i++) {
      const x1 = tempToX(track[i].T), y1 = logLToY(track[i].logL);
      const x2 = tempToX(track[i + 1].T), y2 = logLToY(track[i + 1].logL);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(ang);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(5, 0); ctx.lineTo(-4, -3.5); ctx.lineTo(-4, 3.5); ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 10px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    track.forEach(pt => {
      if (pt.lbl && pt.lbl !== 'ดวงอาทิตย์') {
        ctx.fillText(pt.lbl, tempToX(pt.T), logLToY(pt.logL) - 8);
      }
    });
    ctx.restore();
  }

  // Region Titles inside plot
  ctx.save();
  ctx.font = 'bold 13px Kanit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
  ctx.globalAlpha = groupOpacity('supergiant');
  ctx.fillText('ดาวยักษ์ใหญ่ (Supergiants Ia/Ib)', tempToX(9000), logLToY(5.65));

  ctx.fillStyle = 'rgba(252, 165, 165, 0.95)';
  ctx.globalAlpha = groupOpacity('giant');
  ctx.fillText('ดาวยักษ์ (Giants III)', tempToX(4100), logLToY(2.95));

  ctx.fillStyle = 'rgba(165, 180, 252, 0.95)';
  ctx.globalAlpha = groupOpacity('main');
  ctx.fillText('แถบลำดับหลัก (Main Sequence V)', tempToX(7400), logLToY(-0.9));

  ctx.fillStyle = 'rgba(216, 180, 254, 0.95)';
  ctx.globalAlpha = groupOpacity('whitedwarf');
  ctx.fillText('ดาวแคระขาว (White Dwarfs D)', tempToX(13500), logLToY(-3.55));
  ctx.restore();

  // 8. Hover Crosshair
  if (hrHoverPoint) {
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(hrHoverPoint.x, HR_PAD.top); ctx.lineTo(hrHoverPoint.x, HR_H - HR_PAD.bottom);
    ctx.moveTo(HR_PAD.left, hrHoverPoint.y); ctx.lineTo(HR_W - HR_PAD.right, hrHoverPoint.y);
    ctx.stroke();
    ctx.restore();
  }

  // 9. Notable Stars
  hrNotableStars.forEach(s => {
    const active = hrFilter === 'all' || hrFilter === s.group;
    const sx = tempToX(s.T);
    const sy = logLToY(s.logL);
    const col = tempToStarColor(s.T);
    const baseR = s.group === 'supergiant' ? 8 : s.group === 'giant' ? 6.5 : s.group === 'whitedwarf' ? 4.5 : 5.5;
    const isSel = hrSelectedStar && hrSelectedStar.id === s.id;
    const isHov = hrHoveredStar && hrHoveredStar.id === s.id;

    ctx.save();
    ctx.globalAlpha = active ? 1 : 0.16;

    // Glow halo
    const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, baseR * 2.8);
    glow.addColorStop(0, col);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, baseR * 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Star body
    ctx.fillStyle = col;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = isSel || isHov ? 2 : 1;
    ctx.beginPath();
    ctx.arc(sx, sy, baseR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isSel || isHov) {
      ctx.strokeStyle = '#fcd34d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, baseR + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (showLabels && active) {
      ctx.fillStyle = isSel ? '#fde68a' : '#f1f5f9';
      ctx.font = (isSel ? 'bold ' : '') + '11px Sarabun, sans-serif';
      const offsetRight = sx < HR_W - 150;
      ctx.textAlign = offsetRight ? 'left' : 'right';
      const lx = offsetRight ? sx + baseR + 5 : sx - baseR - 5;
      ctx.fillText(s.name, lx, sy + 4);
    }
    ctx.restore();
  });

  ctx.restore(); // end clip

  // Plot Border & Axes Labels
  ctx.strokeStyle = '#6366f1';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(HR_PAD.left, HR_PAD.top, plotW, plotH);

  ctx.fillStyle = '#e0e7ff';
  ctx.font = 'bold 13px Kanit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('อุณหภูมิผิว (เคลวิน, K)  ← ร้อนมาก | เย็นลง →', HR_PAD.left + plotW / 2, HR_H - 12);

  ctx.save();
  ctx.translate(18, HR_PAD.top + plotH / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('กำลังส่องสว่าง (L / L☉)', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(HR_W - 14, HR_PAD.top + plotH / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 12px Kanit, sans-serif';
  ctx.fillText('โชติมาตรสัมบูรณ์ (Mbol)', 0, 0);
  ctx.restore();
}

// ---- Quiz Data ----
const quizData = [
  {
    q: 'กำลังส่องสว่าง (Luminosity) ของดาวฤกษ์หมายถึงสิ่งใด?',
    opts: [
      'พลังงานของดาวที่ผู้สังเกตได้รับต่อพื้นที่',
      'พลังงานที่ดาวปลดปล่อยออกมาในเวลา 1 วินาที',
      'อุณหภูมิผิวของดาว',
      'ระยะทางของดาวจากโลก'
    ],
    ans: 1,
    exp: 'กำลังส่องสว่าง (Luminosity: L) คือพลังงานที่ดาวฤกษ์ปลดปล่อยออกมาในเวลา 1 วินาที มีหน่วยเป็นวัตต์ (W)'
  },
  {
    q: 'โชติมาตรสัมบูรณ์ (Absolute Magnitude) วัดที่ระยะทางเท่าใดจากดาว?',
    opts: ['1 พาร์เซก', '5 พาร์เซก', '10 พาร์เซก', '100 พาร์เซก'],
    ans: 2,
    exp: 'โชติมาตรสัมบูรณ์ (M) คือความสว่างที่วัดที่ระยะ 10 พาร์เซก (ประมาณ 32.6 ปีแสง) จากดาว'
  },
  {
    q: 'จากหนังสือเรียน เหตุใดเมื่อมองจากโลกจึงเห็นดวงอาทิตย์สว่างกว่าดาวไรเจล?',
    opts: ['ดวงอาทิตย์มีมวลมากกว่าไรเจล', 'ดวงอาทิตย์อยู่ใกล้โลกมากกว่า', 'ไรเจลไม่มีปฏิกิริยาเทอร์มอนิวเคลียร์', 'ไรเจลเป็นดาวแคระขาว'],
    ans: 1,
    exp: 'ความส่องสว่างที่เห็นจากโลกขึ้นอยู่กับทั้งกำลังส่องสว่างและระยะทาง ดวงอาทิตย์อยู่ใกล้โลกมากจึงดูสว่างกว่า แม้ดาวไรเจลมีกำลังส่องสว่างจริงมากกว่า'
  },
  {
    q: 'สีของดาวฤกษ์สัมพันธ์กับสมบัติใดตามหนังสือเรียน?',
    opts: [
      'ระยะห่างจากโลกเท่านั้น',
      'อุณหภูมิผิวและชนิดสเปกตรัม',
      'จำนวนดาวเคราะห์บริวาร',
      'รูปร่างของกลุ่มดาว'
    ],
    ans: 1,
    exp: 'สีของดาวฤกษ์สัมพันธ์กับอุณหภูมิผิวและชนิดสเปกตรัม ดาวที่ร้อนกว่าจะมีสีค่อนไปทางน้ำเงิน ส่วนดาวที่เย็นกว่าจะมีสีค่อนไปทางแดง'
  },
  {
    q: 'ดาวฤกษ์ประเภทสเปกตรัม O มีลักษณะอย่างไร?',
    opts: [
      'เย็นที่สุด สีแดง มีเส้น TiO แรงมาก',
      'ร้อนที่สุด สีน้ำเงิน อุณหภูมิ >30,000 K',
      'อุณหภูมิปานกลาง สีเหลือง เหมือนดวงอาทิตย์',
      'มีเส้น H Hα แรงที่สุด สีขาว'
    ],
    ans: 1,
    exp: 'ชนิดสเปกตรัม O เป็นดาวสีน้ำเงิน มีอุณหภูมิผิวมากกว่า 30,000 K ตามตาราง 2.2 ในหนังสือเรียน'
  },
  {
    q: 'ดวงอาทิตย์ของเราอยู่ในประเภทสเปกตรัมใด?',
    opts: ['F', 'G', 'K', 'A'],
    ans: 1,
    exp: 'ดวงอาทิตย์เป็นดาวสเปกตรัมชนิด G สีเหลือง มีอุณหภูมิผิวประมาณ 5,800 K'
  },
  {
    q: 'กำเนิดดาวฤกษ์เริ่มต้นจากอะไร?',
    opts: ['ซูเปอร์โนวา', 'เนบิวลา', 'ดาวนิวตรอน', 'หลุมดำ'],
    ans: 1,
    exp: 'ดาวฤกษ์เกิดจากการยุบตัวของกลุ่มสสารในเนบิวลาภายใต้แรงโน้มถ่วง'
  },
  {
    q: 'เมื่ออุณหภูมิแกนกลางดาวสูงถึงเท่าใด ปฏิกิริยาฟิวชันไฮโดรเจนจึงเริ่มต้นได้?',
    opts: ['1,000 K', '100,000 K', '15 ล้าน K', '1 พันล้าน K'],
    ans: 2,
    exp: 'หนังสือเรียนระบุว่าเมื่อแก่นของดาวมีอุณหภูมิสูงถึงประมาณ 15 ล้านเคลวิน จะเกิดปฏิกิริยาเทอร์มอนิวเคลียร์หลอมไฮโดรเจนเป็นฮีเลียม'
  },
  {
    q: 'ดาวฤกษ์ที่มีมวลตั้งแต่ 0.08 ถึงน้อยกว่า 9 เท่าของมวลดวงอาทิตย์จะจบชีวิตอย่างไร?',
    opts: [
      'ระเบิดเป็นซูเปอร์โนวา แล้วกลายเป็นหลุมดำ',
      'กลายเป็นดาวยักษ์แดง → เนบิวลาดาวเคราะห์ → ดาวแคระขาว',
      'กลายเป็นดาวยักษ์ใหญ่แดง แล้วระเบิดเป็นซูเปอร์โนวา',
      'หยุดเรืองแสงและสลายตัวหายไป'
    ],
    ans: 1,
    exp: 'ดาวในช่วงมวลนี้จะวิวัฒน์เป็นดาวยักษ์แดง จากนั้นชั้นนอกกระจายเป็นเนบิวลาดาวเคราะห์ และแก่นยุบตัวเป็นดาวแคระขาว'
  },
  {
    q: 'ดาวฤกษ์ก่อนเกิดที่มีมวลตั้งแต่ 9 เท่าของมวลดวงอาทิตย์ขึ้นไปมักจบชีวิตด้วยเหตุการณ์ใด?',
    opts: ['กลายเป็นดาวแคระน้ำตาล', 'ระเบิดเป็นซูเปอร์โนวา', 'กลายเป็นดาวเคราะห์', 'ดับลงโดยไม่สร้างธาตุหนัก'],
    ans: 1,
    exp: 'ดาวมวลมากใช้เชื้อเพลิงในอัตราสูง สังเคราะห์ธาตุหนักจนถึงเหล็ก และจบชีวิตด้วยซูเปอร์โนวา เหลือเป็นดาวนิวตรอนหรือหลุมดำ'
  }
];

let currQ = 0;
let score = 0;
let answered = [];
let userAnswers = [];

function startQuiz() {
  document.getElementById('quizStart').style.display = 'none';
  document.getElementById('quizMain').style.display = 'block';
  currQ = 0; score = 0; answered = []; userAnswers = [];
  renderQuestion();
}

function renderQuestion() {
  const q = quizData[currQ];
  const progress = ((currQ) / quizData.length) * 100;
  document.getElementById('quizProgressBar').style.width = progress + '%';
  document.getElementById('quizCounter').textContent = `ข้อที่ ${currQ + 1} / ${quizData.length}`;

  document.getElementById('quizQuestionWrap').innerHTML = `
    <div class="quiz-question-text">
      <span style="color:var(--primary);font-weight:800;">ข้อ ${currQ + 1}.</span> ${q.q}
    </div>
    <div class="quiz-options" id="quizOptions">
      ${q.opts.map((opt, i) => `
        <button class="quiz-option" onclick="selectAnswer(${i})" id="opt-${i}">
          <span class="option-letter">${['ก','ข','ค','ง'][i]}</span>
          ${opt}
        </button>
      `).join('')}
    </div>
    <div class="quiz-explanation" id="quizExplanation">
      💡 ${q.exp}
    </div>
    <button class="quiz-next-btn" id="quizNextBtn" onclick="nextQuestion()">
      ${currQ < quizData.length - 1 ? 'ข้อถัดไป →' : 'ดูผลลัพธ์ 🏆'}
    </button>
  `;
}

function selectAnswer(idx) {
  if (answered[currQ]) return;
  answered[currQ] = true;
  userAnswers[currQ] = idx;
  const q = quizData[currQ];
  const correct = q.ans;

  document.querySelectorAll('.quiz-option').forEach((btn, i) => {
    btn.disabled = true;
    if (i === correct) btn.classList.add('correct');
    else if (i === idx && idx !== correct) btn.classList.add('wrong');
  });

  if (idx === correct) score++;

  document.getElementById('quizExplanation').classList.add('show');
  document.getElementById('quizNextBtn').classList.add('show');
}

function nextQuestion() {
  currQ++;
  if (currQ >= quizData.length) {
    showResult();
  } else {
    renderQuestion();
  }
}

function showResult() {
  document.getElementById('quizMain').style.display = 'none';
  const resultEl = document.getElementById('quizResult');
  resultEl.style.display = 'flex';

  const pct = Math.round((score / quizData.length) * 100);
  let icon = '🏆', msg = '';
  if (pct >= 90) { icon = '🏆 เยี่ยยยม!'; msg = 'คุณมีความเข้าใจเรื่องดาวฤกษ์อย่างยอดเยี่ยม!'; }
  else if (pct >= 70) { icon = '👏 ดีมาก!'; msg = 'คุณเข้าใจเนื้อหาส่วนใหญ่ได้ดี ลองทบทวนส่วนที่พลาดอีกครั้ง'; }
  else if (pct >= 50) { icon = '📚 พอใช้'; msg = 'ยังมีบางส่วนที่ต้องทบทวน อ่านเนื้อหาอีกครั้งแล้วลองใหม่'; }
  else { icon = '💪 สู้ต่อไป!'; msg = 'ยังมีเนื้อหาที่ต้องเรียนรู้เพิ่มเติม ลองอ่านจากต้นอีกครั้ง'; }

  document.getElementById('resultIcon').textContent = icon.split(' ')[0];
  document.getElementById('resultTitle').textContent = icon.split(' ').slice(1).join(' ');
  document.getElementById('resultScore').textContent = `${score} / ${quizData.length} คะแนน (${pct}%)`;
  document.getElementById('resultBar').style.width = pct + '%';
  document.getElementById('resultBar').style.background = pct >= 70
    ? 'linear-gradient(90deg, #16a34a, #4ade80)'
    : pct >= 50
    ? 'linear-gradient(90deg, #d97706, #fbbf24)'
    : 'linear-gradient(90deg, #dc2626, #f87171)';
  document.getElementById('resultMessage').textContent = msg;

  // Review
  const review = quizData.map((q, i) => {
    const correct = userAnswers[i] === q.ans;
    return `<div class="review-item">
      <span class="review-icon">${correct ? '✅' : '❌'}</span>
      <div>
        <div style="font-weight:600;">ข้อ ${i + 1}: ${correct ? 'ถูก' : 'ผิด'}</div>
        <div style="color:var(--text-muted);font-size:0.85rem;">${q.q}</div>
        ${!correct ? `<div style="color:var(--green);font-size:0.85rem;margin-top:2px;">เฉลย: ${q.opts[q.ans]}</div>` : ''}
      </div>
    </div>`;
  }).join('');
  document.getElementById('resultReview').innerHTML = review;

  document.getElementById('quizProgressBar').style.width = '100%';
}

function resetQuiz() {
  document.getElementById('quizResult').style.display = 'none';
  document.getElementById('quizStart').style.display = 'flex';
  document.getElementById('quizMain').style.display = 'none';
  document.getElementById('quizProgressBar').style.width = '0%';
  document.getElementById('quizCounter').textContent = 'ข้อที่ 1 / 10';
}

// =========================================
// INTERACTIVE STELLAR EVOLUTION SIMULATOR
// =========================================
const EVO_W = 640;
const EVO_H = 420;

let evoMass = 1.0;
let evoProgress = 35; // 0..100
let evoPlaying = false;
let evoSpeed = 1;
let evoRafId = null;
let evoLastTime = 0;
let evoListenersAttached = false;
let evoLastRenderedStageId = null;

// Background stars for simulator canvas
const evoBgStars = (() => {
  const rnd = seededRand(99173);
  const arr = [];
  for (let i = 0; i < 95; i++) {
    arr.push({
      x: rnd() * EVO_W,
      y: rnd() * EVO_H,
      r: 0.6 + rnd() * 1.4,
      a: 0.25 + rnd() * 0.65,
      tw: rnd() * Math.PI * 2
    });
  }
  return arr;
})();

function sliderToMass(val) {
  const m = 0.05 * Math.pow(800, val / 100);
  if (m < 0.15) return Math.round(m * 100) / 100;
  if (m < 3.0) return Math.round(m * 10) / 10;
  return Math.round(m);
}

function massToSlider(m) {
  const clamped = Math.max(0.05, Math.min(40, m));
  return Math.round(100 * Math.log(clamped / 0.05) / Math.log(800));
}

function formatEvoLifetime(M) {
  if (M < 0.08) return 'ไม่จุดติดฟิวชัน (เย็นตัวต่อเนื่อง)';
  const yrs = 1e10 * Math.pow(M, -2.5);
  if (yrs >= 1e12) return `~${(yrs / 1e12).toFixed(1)} ล้านล้านปี`;
  if (yrs >= 1e9) return `~${(yrs / 1e9).toFixed(1)} พันล้านปี`;
  if (yrs >= 1e6) return `~${(yrs / 1e6).toFixed(1)} ล้านปี`;
  return `~${Math.round(yrs / 1e3)} พันปี`;
}

function calcMSTemp(M) {
  if (M <= 1) return Math.round(2600 + 3178 * Math.pow(M, 0.72));
  return Math.min(44000, Math.round(5778 * Math.pow(M, 0.58)));
}

function calcMSRadius(M) {
  const r = M <= 1 ? Math.pow(M, 0.8) : Math.pow(M, 0.65);
  return r >= 10 ? r.toFixed(0) : r.toFixed(2);
}

function getEvoStages(M) {
  const msTemp = calcMSTemp(M);
  const msRad = calcMSRadius(M);
  const lifeText = formatEvoLifetime(M);
  const massText = `${M} M☉`;

  if (M < 0.08) {
    return {
      regimeLabel: 'ต่ำกว่าเกณฑ์ (< 0.08 M☉) → ดาวแคระน้ำตาล',
      stages: [
        {
          id: 'nebula', start: 0, end: 32,
          name: 'เนบิวลา', en: 'Molecular Cloud',
          desc: 'กลุ่มแก๊สและฝุ่นในอวกาศเริ่มยุบตัวภายใต้แรงโน้มถ่วง แต่มวลรวมตั้งต้นน้อยกว่า 0.08 เท่าของมวลดวงอาทิตย์',
          surfTemp: '~20 → 100 K', coreTemp: '~50 → 1,000 K', radius: '~10⁵ R☉',
          lifetime: 'ช่วงก่อนเป็นดาว', hydro: 'Fg > P (กำลังยุบตัว)',
          fusion: 'ยังไม่มีปฏิกิริยาฟิวชัน (สะสมมวลจากแรงโน้มถ่วง)',
          starColor: '#a855f7', ageLabel: 't ≈ 0 – 1 แสนปี'
        },
        {
          id: 'protostar', start: 32, end: 64,
          name: 'ดาวฤกษ์ก่อนเกิด (มวลต่ำยิ่งยวด)', en: 'Substellar Protostar',
          desc: 'แก่นกลางร้อนขึ้นจากการหดตัว แต่แรงโน้มถ่วงไม่มากพอที่จะทำให้อุณหภูมิแก่นสูงถึง 15 ล้านเคลวิน',
          surfTemp: '~2,400 K', coreTemp: '~1–3 × 10⁶ K', radius: '~0.45 R☉',
          lifetime: 'ไม่กี่สิบล้านปี', hydro: 'กำลังเข้าสู่ความดันเสื่อม',
          fusion: '²₁H + ¹₁H → ³₂He + γ (หลอมดิวเทอเรียมชั่วคราวเท่านั้น)',
          starColor: '#fb7185', ageLabel: 't ≈ 1 – 10 ล้านปี'
        },
        {
          id: 'brown_dwarf', start: 64, end: 100,
          name: 'ดาวแคระน้ำตาล', en: 'Brown Dwarf (Failed Star)',
          desc: 'ไม่สามารถจุดติดปฏิกิริยาฟิวชันไฮโดรเจนได้ จึงไม่เป็นดาวฤกษ์ที่แท้จริง ค่อยๆ เย็นตัวและจางลงในย่านอินฟราเรด',
          surfTemp: '~1,500 → 500 K', coreTemp: '< 3 × 10⁶ K', radius: '~0.10 R☉ (≈ ดาวพฤหัสบดี)',
          lifetime: lifeText, hydro: 'พยุงด้วยความดันอิเล็กตรอนเสื่อม',
          fusion: 'ไม่มีฟิวชันไฮโดรเจน (⁴₁H)',
          starColor: '#9f1239', ageLabel: 'เย็นตัวตลอดอายุขัย'
        }
      ]
    };
  }

  if (M < 9) {
    const giantRad = M < 0.45 ? '~15 – 40 R☉' : `~${Math.round(80 + M * 22)} R☉`;
    return {
      regimeLabel: 'ดาวมวลน้อย-ปานกลาง (0.08 – < 9 M☉)',
      stages: [
        {
          id: 'nebula', start: 0, end: 13,
          name: 'เนบิวลา', en: 'Molecular Nebula',
          desc: 'กลุ่มแก๊สไฮโดรเจนและฮีเลียมขนาดมหึมายุบตัวภายใต้แรงโน้มถ่วงบริเวณที่หนาแน่นกว่า',
          surfTemp: '~10 – 50 K', coreTemp: '~50 – 500 K', radius: '~10⁵ R☉',
          lifetime: '~1 แสนปี', hydro: 'Fg > P (กำลังยุบตัว)',
          fusion: 'ไม่มีปฏิกิริยาฟิวชัน',
          starColor: '#818cf8', ageLabel: 't ≈ 0 – 0.1 ล้านปี'
        },
        {
          id: 'protostar', start: 13, end: 27,
          name: 'ดาวฤกษ์ก่อนเกิด', en: 'Protostar',
          desc: 'สสารหมุนรอบตัวเองเป็นแผ่นจาน ใจกลางหนาแน่นและอุณหภูมิสูงขึ้นจนถึงระดับ ~100,000 K และต่อเนื่องสู่หลักสิบล้าน K',
          surfTemp: '~3,500 K', coreTemp: '~10⁵ → 10⁷ K', radius: `~${(parseFloat(msRad) * 2.4).toFixed(1)} R☉`,
          lifetime: '~1 – 10 ล้านปี', hydro: 'Fg > P (ค่อยๆ หดตัว)',
          fusion: 'ยังไม่จุดติดฟิวชัน ¹₁H (พลังงานมาจากแรงโน้มถ่วง)',
          starColor: '#f59e0b', ageLabel: 't ≈ 0.5 – 10 ล้านปี'
        },
        {
          id: 'main_sequence', start: 27, end: 56,
          name: 'แถบลำดับหลัก', en: 'Main Sequence Star',
          desc: 'แก่นกลางร้อนถึง ~15 ล้าน K จุดติดฟิวชันหลอมไฮโดรเจนเป็นฮีเลียม ดาวมีทรงกลมเสถียรในสมดุลอุทกสถิต (P = Fg)',
          surfTemp: `~${msTemp.toLocaleString('en-US')} K`, coreTemp: '~1.5 × 10⁷ K', radius: `~${msRad} R☉`,
          lifetime: lifeText, hydro: '⚖️ สมดุลอุทกสถิต (P = Fg)',
          fusion: '4 ¹₁H + 2 ⁰₋₁e⁻ → ⁴₂He + 2νₑ + 6γ (+26.73 MeV)',
          starColor: tempToStarColor(msTemp), ageLabel: '90% ของช่วงชีวิต'
        },
        {
          id: 'giant', start: 56, end: 76,
          name: 'ดาวยักษ์แดง', en: 'Red Giant',
          desc: 'ไฮโดรเจนที่แก่นหมดลง แก่นฮีเลียมยุบตัวร้อนถึง ~10⁸ K เปลือกนอกขยายตัวมหาศาลและผิวเย็นลงจนมีสีแดง',
          surfTemp: '~3,300 K', coreTemp: '~10⁸ K', radius: giantRad,
          lifetime: '~10% ของช่วงชีวิต', hydro: '🔥 P > Fg (เปลือกนอกพองตัว)',
          fusion: '3 ⁴₂He → ¹²₆C + γ (+7.27 MeV) & ¹²₆C + ⁴₂He → ¹⁶₈O',
          starColor: '#ef4444', ageLabel: 'ช่วงบั้นปลาย'
        },
        {
          id: 'planetary_nebula', start: 76, end: 89,
          name: 'เนบิวลาดาวเคราะห์', en: 'Planetary Nebula',
          desc: 'ชั้นบรรยากาศรอบนอกหลุดกระจายออกสู่อวกาศอย่างงดงาม กลายเป็นวัตถุดิบสร้างดาวและดาวเคราะห์รุ่นถัดไป',
          surfTemp: 'เปลือกลอยออก / แก่น ~50,000 K', coreTemp: '~10⁸ K (หยุดฟิวชัน)', radius: '~10⁴ R☉ (เมฆแก๊ส)',
          lifetime: '~2 – 5 หมื่นปี', hydro: 'P ผลักเปลือกชั้นนอกหลุดจากแก่น',
          fusion: 'ฟิวชันหยุดลง เหลือแก่น C-O ร้อนจัดปล่อยรังสี UV',
          starColor: '#38bdf8', ageLabel: 'ช่วงสั้น ~30,000 ปี'
        },
        {
          id: 'white_dwarf', start: 89, end: 100,
          name: 'ดาวแคระขาว', en: 'White Dwarf',
          desc: 'แก่นคาร์บอน-ออกซิเจนยุบตัวเหลือขนาดใกล้เคียงโลก (~0.01 R☉) แน่นมาก พยุงตัวเองด้วยความดันอิเล็กตรอนเสื่อมและเย็นตัวช้าๆ',
          surfTemp: '~30,000 → 5,000 K', coreTemp: '~10⁷ K (กำลังเย็นตัว)', radius: '~0.01 R☉ (≈ ขนาดโลก)',
          lifetime: 'เย็นตัวนับแสนล้านปี', hydro: 'ความดันอิเล็กตรอนเสื่อม = Fg',
          fusion: 'ไม่มีฟิวชัน (แผ่พลังงานความร้อนที่สะสมไว้)',
          starColor: '#e0e7ff', ageLabel: 'ซากดาวระยะสุดท้าย'
        }
      ]
    };
  }

  const isBlackHole = M >= 25;
  return {
    regimeLabel: isBlackHole
      ? 'ดาวมวลมากยิ่งยวด (≥ 25 M☉) → ซูเปอร์โนวา → หลุมดำ'
      : 'ดาวมวลมาก (9 – < 25 M☉) → ซูเปอร์โนวา → ดาวนิวตรอน',
    stages: [
      {
        id: 'nebula', start: 0, end: 12,
        name: 'เนบิวลาขนาดใหญ่', en: 'Giant Molecular Cloud',
        desc: `กลุ่มสสารมวลมหาศาล (${massText}) เริ่มยุบตัวอย่างรวดเร็วภายใต้แรงโน้มถ่วง`,
        surfTemp: '~20 – 80 K', coreTemp: '~100 – 1,000 K', radius: '~10⁵ R☉',
        lifetime: '~หลายหมื่นปี', hydro: 'Fg ≫ P (ยุบตัวเร็ว)',
        fusion: 'ไม่มีปฏิกิริยาฟิวชัน',
        starColor: '#818cf8', ageLabel: 't ≈ 0 – 50,000 ปี'
      },
      {
        id: 'protostar', start: 12, end: 25,
        name: 'ดาวฤกษ์ก่อนเกิดมวลมาก', en: 'Massive Protostar',
        desc: 'แรงโน้มถ่วงมหาศาลบีบอัดแก่นให้ร้อนทะลุแสนและสิบล้านเคลวินได้อย่างรวดเร็วมาก พร้อมลำพ่นสองขั้วรุนแรง',
        surfTemp: '~6,000 → 18,000 K', coreTemp: '~10⁵ → 2 × 10⁷ K', radius: `~${(parseFloat(msRad) * 1.8).toFixed(1)} R☉`,
        lifetime: '~1 – 3 แสนปี', hydro: 'กำลังเข้าสู่สมดุลอุทกสถิต',
        fusion: 'เริ่มจุดติดฟิวชันไฮโดรเจนอย่างรวดเร็ว',
        starColor: '#93c5fd', ageLabel: 't ≈ 0.1 – 0.3 ล้านปี'
      },
      {
        id: 'main_sequence', start: 25, end: 51,
        name: 'แถบลำดับหลัก (มวลมาก)', en: 'Massive Main Sequence (O/B)',
        desc: 'เผาผลาญเชื้อเพลิงในอัตราสูงมากผ่านวัฏจักร CNO มีสีน้ำเงิน-น้ำเงินขาวและอุณหภูมิผิวสูงจัด แต่มีช่วงชีวิตสั้นมาก',
        surfTemp: `~${msTemp.toLocaleString('en-US')} K`, coreTemp: '~3 – 4 × 10⁷ K', radius: `~${msRad} R☉`,
        lifetime: lifeText, hydro: '⚖️ สมดุลอุทกสถิต (P = Fg)',
        fusion: '4 ¹₁H + 2 ⁰₋₁e⁻ → ⁴₂He + 2νₑ + 6γ (วัฏจักร CNO)',
        starColor: tempToStarColor(msTemp), ageLabel: '90% ของชีวิตอันสั้น'
      },
      {
        id: 'supergiant', start: 51, end: 75,
        name: isBlackHole ? 'ดาวยักษ์ใหญ่ (Supergiant)' : 'ดาวยักษ์ใหญ่แดง (Red Supergiant)', en: 'Supergiant (Onion Shells)',
        desc: 'แก่นร้อนระดับร้อยล้านถึงหลายพันล้าน K หลอมธาตุเป็นชั้นๆ เหมือนหัวหอม (H → He → C → Ne → O → Si) จนถึงแก่นเหล็ก (Fe)',
        surfTemp: isBlackHole ? '~4,000 – 12,000 K' : '~3,600 K', coreTemp: '~10⁸ → 3 × 10⁹ K', radius: `~${Math.round(350 + M * 18)} R☉`,
        lifetime: '~ไม่กี่แสนปี', hydro: '🔥 P สูงมากในเปลือกชั้นนอก',
        fusion: 'He → C → Ne → O → Si → ⁵⁶₂₆Fe (สิ้นสุดที่เหล็ก)',
        starColor: isBlackHole ? '#f97316' : '#dc2626', ageLabel: 'ช่วงหลอมธาตุหนัก'
      },
      {
        id: 'supernova', start: 75, end: 88,
        name: isBlackHole ? 'ซูเปอร์โนวา / ไฮเปอร์โนวา' : 'ซูเปอร์โนวา (Supernova)', en: 'Core-Collapse Supernova',
        desc: 'แก่นเหล็กไม่ปลดปล่อยพลังงานฟิวชันอีกต่อไปจึงยุบตัวอย่างฉับพลันแล้วดีดตัวระเบิด สร้างและกระจายธาตุหนักกว่าเหล็ก เช่น ทองคำ ยูเรเนียม',
        surfTemp: '> 10⁵ K (แสงจ้า)', coreTemp: '> 10¹⁰ K', radius: 'คลื่นกระแทกขยายออก',
        lifetime: 'เสี้ยววินาที – หลายเดือน', hydro: '⚠️ แก่นยุบ / เปลือกระเบิดออก',
        fusion: 'จับนิวตรอนเร็วสร้างธาตุหนักกว่า Fe (Sn, Pb, Au, U)',
        starColor: '#fde047', ageLabel: 'การระเบิดครั้งใหญ่'
      },
      isBlackHole ? {
        id: 'black_hole', start: 88, end: 100,
        name: 'หลุมดำ', en: 'Stellar Black Hole',
        desc: 'แก่นที่เหลือมีมวลสูงเกินขีดจำกัด (TOV Limit) ความดันนิวตรอนต้านทานไม่ไหว จึงยุบตัวต่อเนื่องจนเกิดขอบฟ้าเหตุการณ์ที่แสงหนีออกมาไม่ได้',
        surfTemp: 'ไม่แผ่แสงตรงๆ (จานมวล ~10⁶ K)', coreTemp: 'ภาวะเอกฐาน (Singularity)', radius: `ขอบฟ้าเหตุการณ์ ~${Math.round(M * 0.9)} กม.`,
        lifetime: 'คงอยู่ถาวร', hydro: '🌀 Fg ชนะทุกแรงต้านอย่างสมบูรณ์',
        fusion: 'ไม่มีฟิวชัน (ขอบฟ้าเหตุการณ์กักแสง)',
        starColor: '#1e1b4b', ageLabel: 'ซากดาวระยะสุดท้าย'
      } : {
        id: 'neutron_star', start: 88, end: 100,
        name: 'ดาวนิวตรอน', en: 'Neutron Star / Pulsar',
        desc: 'โปรตอนและอิเล็กตรอนถูกอัดรวมเป็นนิวตรอน เหลือทรงกลมขนาดกว้างเพียง ~20 กม. หมุนรอบตัวเองเร็วมากและพ่นลำรังสีแม่เหล็ก (พัลซาร์)',
        surfTemp: '~10⁵ – 10⁶ K', coreTemp: '~10⁸ K', radius: '~10–12 กม. (~1.5×10⁻⁵ R☉)',
        lifetime: 'คงอยู่ยาวนานมาก', hydro: 'ความดันนิวตรอนเสื่อม = Fg',
        fusion: 'ไม่มีฟิวชัน (มีสนามแม่เหล็กเข้มข้น)',
        starColor: '#38bdf8', ageLabel: 'ซากดาวระยะสุดท้าย'
      }
    ]
  };
}

function getCurrentEvoStage(simData, progress) {
  const stages = simData.stages;
  for (let i = 0; i < stages.length; i++) {
    if (progress <= stages[i].end || i === stages.length - 1) {
      const span = Math.max(1, stages[i].end - stages[i].start);
      const localT = Math.max(0, Math.min(1, (progress - stages[i].start) / span));
      return { stage: stages[i], index: i, localT };
    }
  }
  return { stage: stages[0], index: 0, localT: 0 };
}

function setEvoPreset(mass) {
  evoMass = mass;
  const slider = document.getElementById('evoMassSlider');
  if (slider) slider.value = massToSlider(mass);

  document.querySelectorAll('.evo-preset-btn').forEach(btn => {
    btn.classList.toggle('active', parseFloat(btn.dataset.mass) === mass);
  });

  evoLastRenderedStageId = null;
  updateEvoUI(true);
}

function toggleEvoPlay() {
  if (evoProgress >= 99.8) {
    evoProgress = 0;
  }
  evoPlaying = !evoPlaying;
  updatePlayBtnText();
  if (evoPlaying) startEvoLoop();
}

function resetEvoSim() {
  evoPlaying = false;
  evoProgress = 0;
  updatePlayBtnText();
  updateEvoUI(true);
  renderEvoFrame(performance.now());
}

function cycleEvoSpeed() {
  evoSpeed = evoSpeed === 1 ? 2 : 1;
  const btn = document.getElementById('evoSpeedBtn');
  if (btn) btn.textContent = `⏩ ความเร็ว ${evoSpeed}x`;
}

function jumpToEvoStage(idx) {
  const simData = getEvoStages(evoMass);
  const st = simData.stages[idx];
  if (!st) return;
  evoProgress = st.start + (st.end - st.start) * 0.35;
  evoLastRenderedStageId = null;
  updateEvoUI(true);
  renderEvoFrame(performance.now());
}

function updatePlayBtnText() {
  const btn = document.getElementById('evoPlayBtn');
  if (!btn) return;
  if (evoPlaying) {
    btn.textContent = '⏸ หยุดชั่วคราว';
  } else if (evoProgress >= 99.8) {
    btn.textContent = '↺ เล่นซ้ำ';
  } else {
    btn.textContent = '▶ เล่นจำลอง';
  }
}

function updateEvoUI(rebuildStrip) {
  const simData = getEvoStages(evoMass);
  const { stage, index } = getCurrentEvoStage(simData, evoProgress);

  const massBadge = document.getElementById('evoMassBadge');
  const regimeBadge = document.getElementById('evoRegimeBadge');
  const scrubber = document.getElementById('evoProgressSlider');
  const hudStage = document.getElementById('evoCanvasStage');
  const hudAge = document.getElementById('evoCanvasAge');

  if (massBadge) massBadge.textContent = `มวลตั้งต้น: ${evoMass} M☉`;
  if (regimeBadge) regimeBadge.textContent = simData.regimeLabel;
  if (scrubber) scrubber.value = evoProgress.toFixed(1);
  if (hudStage) hudStage.textContent = `${index + 1}/${simData.stages.length} ${stage.name}`;
  if (hudAge) hudAge.textContent = stage.ageLabel;

  const stageKey = `${evoMass}_${stage.id}_${simData.stages.length}`;
  if (evoLastRenderedStageId !== stageKey) {
    evoLastRenderedStageId = stageKey;

    const elTitle = document.getElementById('evoStageTitle');
    const elSub = document.getElementById('evoStageSub');
    const elDesc = document.getElementById('evoStageDesc');
    const elMass = document.getElementById('evoStatMass');
    const elSurf = document.getElementById('evoStatSurfTemp');
    const elCore = document.getElementById('evoStatCoreTemp');
    const elRad = document.getElementById('evoStatRadius');
    const elLife = document.getElementById('evoStatLifetime');
    const elHydro = document.getElementById('evoStatHydro');
    const elFus = document.getElementById('evoStatFusion');

    if (elTitle) elTitle.textContent = stage.name;
    if (elSub) elSub.textContent = stage.en;
    if (elDesc) elDesc.textContent = stage.desc;
    if (elMass) elMass.textContent = `${evoMass} M☉`;
    if (elSurf) elSurf.textContent = stage.surfTemp;
    if (elCore) elCore.textContent = stage.coreTemp;
    if (elRad) elRad.textContent = stage.radius;
    if (elLife) elLife.textContent = stage.lifetime;
    if (elHydro) elHydro.textContent = stage.hydro;
    if (elFus) elFus.innerHTML = stage.fusion;

    const strip = document.getElementById('evoStageStrip');
    if (strip) {
      strip.innerHTML = simData.stages.map((s, i) => {
        const cls = i === index ? 'active' : i < index ? 'completed' : '';
        const arrow = i < simData.stages.length - 1 ? '<span class="evo-stage-connector">→</span>' : '';
        return `<button type="button" class="evo-stage-pill ${cls}" onclick="jumpToEvoStage(${i})">${i + 1}. ${s.name}</button>${arrow}`;
      }).join('');
    }
  } else if (rebuildStrip) {
    const strip = document.getElementById('evoStageStrip');
    if (strip) {
      strip.querySelectorAll('.evo-stage-pill').forEach((p, i) => {
        p.classList.toggle('active', i === index);
        p.classList.toggle('completed', i < index);
      });
    }
  }
}

function initOrResumeEvoSim() {
  const canvas = document.getElementById('evoSimCanvas');
  if (!canvas) return;

  if (!evoListenersAttached) {
    evoListenersAttached = true;

    const massSlider = document.getElementById('evoMassSlider');
    if (massSlider) {
      massSlider.addEventListener('input', () => {
        evoMass = sliderToMass(parseFloat(massSlider.value));
        document.querySelectorAll('.evo-preset-btn').forEach(btn => {
          btn.classList.toggle('active', Math.abs(parseFloat(btn.dataset.mass) - evoMass) < 0.02);
        });
        evoLastRenderedStageId = null;
        updateEvoUI(true);
      });
    }

    const scrubber = document.getElementById('evoProgressSlider');
    if (scrubber) {
      scrubber.addEventListener('input', () => {
        evoProgress = parseFloat(scrubber.value);
        updatePlayBtnText();
        updateEvoUI(true);
      });
    }
  }

  updateEvoUI(true);
  startEvoLoop();
}

function pauseEvoLoopOnly() {
  if (evoRafId !== null) {
    cancelAnimationFrame(evoRafId);
    evoRafId = null;
  }
}

function startEvoLoop() {
  if (evoRafId !== null) return;
  evoLastTime = performance.now();
  function tick(now) {
    const panel = document.getElementById('panel-lifecycle');
    if (!panel || !panel.classList.contains('active')) {
      evoRafId = null;
      return;
    }
    const dt = Math.min(0.05, (now - evoLastTime) / 1000);
    evoLastTime = now;

    if (evoPlaying) {
      evoProgress = Math.min(100, evoProgress + dt * 5.2 * evoSpeed);
      if (evoProgress >= 100) {
        evoPlaying = false;
        updatePlayBtnText();
      }
      updateEvoUI(false);
    }

    renderEvoFrame(now);
    evoRafId = requestAnimationFrame(tick);
  }
  evoRafId = requestAnimationFrame(tick);
}

function drawEvoForceArrows(ctx, cx, cy, R, inwardScale, outwardScale) {
  const dirs = 8;
  for (let i = 0; i < dirs; i++) {
    const a = (i / dirs) * Math.PI * 2;
    const cos = Math.cos(a), sin = Math.sin(a);
    // Inward blue gravity arrow
    const gStart = R + 22 + 12 * inwardScale;
    const gEnd = R + 6;
    drawMiniArrow(ctx, cx + cos * gStart, cy + sin * gStart, cx + cos * gEnd, cy + sin * gEnd, '#38bdf8');
    // Outward orange pressure arrow
    const pStart = Math.max(18, R * 0.42);
    const pEnd = R * 0.42 + (24 * outwardScale);
    drawMiniArrow(ctx, cx + cos * pStart, cy + sin * pStart, cx + cos * pEnd, cy + sin * pEnd, '#fb923c');
  }
}

function drawMiniArrow(ctx, x1, y1, x2, y2, color) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.translate(x2, y2);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-7, -3.5);
  ctx.lineTo(-7, 3.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderEvoFrame(now) {
  const canvas = document.getElementById('evoSimCanvas');
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== EVO_W * dpr || canvas.height !== EVO_H * dpr) {
    canvas.width = EVO_W * dpr;
    canvas.height = EVO_H * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const t = now * 0.001;
  const cx = EVO_W / 2;
  const cy = EVO_H / 2 + 8;

  // Deep Space Background
  const bg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 380);
  bg.addColorStop(0, '#12183a');
  bg.addColorStop(1, '#050814');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, EVO_W, EVO_H);

  // Twinkling background stars
  evoBgStars.forEach(st => {
    const alpha = st.a * (0.65 + 0.35 * Math.sin(t * 2 + st.tw));
    ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  });

  const simData = getEvoStages(evoMass);
  const { stage, localT } = getCurrentEvoStage(simData, evoProgress);
  const cutaway = document.getElementById('evoCutawayToggle')?.checked ?? true;

  if (stage.id === 'nebula') {
    const shrink = 1 - localT * 0.35;
    for (let i = 0; i < 5; i++) {
      const ang = t * 0.15 + i * 1.25;
      const rx = cx + Math.cos(ang) * 28 * shrink;
      const ry = cy + Math.sin(ang) * 20 * shrink;
      const rad = (135 - i * 14) * shrink;
      const grad = ctx.createRadialGradient(rx, ry, 8, rx, ry, rad);
      grad.addColorStop(0, i % 2 === 0 ? 'rgba(168, 85, 247, 0.32)' : 'rgba(59, 130, 246, 0.28)');
      grad.addColorStop(0.55, 'rgba(236, 72, 153, 0.14)');
      grad.addColorStop(1, 'rgba(5, 8, 20, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    // Condensing gas particles
    for (let i = 0; i < 24; i++) {
      const ang = t * 0.4 + i * 0.7;
      const dist = (130 - localT * 75) * (0.35 + (i % 5) * 0.16);
      ctx.fillStyle = 'rgba(224, 231, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist * 0.72, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.id === 'protostar') {
    // Bipolar jets
    const jetGrad = ctx.createLinearGradient(cx, cy - 140, cx, cy + 140);
    jetGrad.addColorStop(0, 'rgba(96, 165, 250, 0)');
    jetGrad.addColorStop(0.42, 'rgba(147, 197, 253, 0.45)');
    jetGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    jetGrad.addColorStop(0.58, 'rgba(147, 197, 253, 0.45)');
    jetGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');
    ctx.fillStyle = jetGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy); ctx.lineTo(cx - 22, cy - 145); ctx.lineTo(cx + 22, cy - 145); ctx.lineTo(cx + 4, cy);
    ctx.lineTo(cx + 22, cy + 145); ctx.lineTo(cx - 22, cy + 145); ctx.closePath();
    ctx.fill();

    // Accretion disk
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    const diskGrad = ctx.createRadialGradient(0, 0, 26, 0, 0, 145);
    diskGrad.addColorStop(0, 'rgba(251, 146, 60, 0.85)');
    diskGrad.addColorStop(0.6, 'rgba(168, 85, 247, 0.45)');
    diskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 145, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Central Protostar
    const pR = 30 + Math.sin(t * 3) * 2;
    const pGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, pR * 2);
    pGrad.addColorStop(0, '#fff7ed');
    pGrad.addColorStop(0.45, stage.starColor);
    pGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = pGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, pR * 2, 0, Math.PI * 2);
    ctx.fill();

    if (cutaway) drawEvoForceArrows(ctx, cx, cy, pR + 18, 1.15, 0.65);
  } else if (stage.id === 'main_sequence') {
    const baseR = evoMass < 0.5 ? 48 : evoMass < 5 ? 64 : 80;
    const R = baseR + Math.sin(t * 2) * 1.5;
    const glow = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 2.1);
    glow.addColorStop(0, stage.starColor);
    glow.addColorStop(0.55, stage.starColor + '55');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = stage.starColor;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    if (cutaway) {
      // Glowing H->He core
      const coreG = ctx.createRadialGradient(cx, cy, 2, cx, cy, R * 0.42);
      coreG.addColorStop(0, '#ffffff');
      coreG.addColorStop(0.6, '#fde047');
      coreG.addColorStop(1, 'rgba(251, 146, 60, 0.15)');
      ctx.fillStyle = coreG;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e1b4b';
      ctx.font = 'bold 11px Sarabun, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('H → He', cx, cy + 4);
      drawEvoForceArrows(ctx, cx, cy, R, 1.0, 1.0);
    }
  } else if (stage.id === 'giant' || stage.id === 'supergiant') {
    const isSuper = stage.id === 'supergiant';
    const maxR = isSuper ? 142 : 118;
    const R = maxR * (0.78 + 0.22 * localT) + Math.sin(t * 1.8) * 3;
    const glow = ctx.createRadialGradient(cx, cy, R * 0.5, cx, cy, R * 1.45);
    glow.addColorStop(0, stage.starColor);
    glow.addColorStop(0.6, 'rgba(239, 68, 68, 0.35)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = stage.starColor;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    if (cutaway) {
      if (isSuper) {
        const shells = [
          { r: R * 0.56, col: '#f97316', lbl: '' },
          { r: R * 0.44, col: '#a855f7', lbl: '' },
          { r: R * 0.34, col: '#ec4899', lbl: '' },
          { r: R * 0.24, col: '#3b82f6', lbl: '' },
          { r: R * 0.15, col: '#64748b', lbl: 'Fe' }
        ];
        shells.forEach(sh => {
          ctx.fillStyle = sh.col;
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(cx, cy, sh.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        });
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px Sarabun, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('แก่น Fe', cx, cy + 4);
      } else {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.19, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e1b4b';
        ctx.font = 'bold 10px Sarabun, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('He→C,O', cx, cy + 4);
      }
      drawEvoForceArrows(ctx, cx, cy, R, 0.72, 1.3);
    }
  } else if (stage.id === 'planetary_nebula') {
    const shellR = 62 + localT * 92;
    const rings = [
      { dr: 1, col: 'rgba(56, 189, 248, 0.38)' },
      { dr: 0.82, col: 'rgba(168, 85, 247, 0.35)' },
      { dr: 0.65, col: 'rgba(244, 114, 182, 0.25)' }
    ];
    rings.forEach(rg => {
      ctx.strokeStyle = rg.col;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, shellR * rg.dr, 0, Math.PI * 2);
      ctx.stroke();
    });
    // Central hot white core
    const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.5, '#bae6fd');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
  } else if (stage.id === 'supernova') {
    const waveR = 30 + localT * 165;
    const flashAlpha = Math.max(0.15, 1 - localT * 0.75);
    const burst = ctx.createRadialGradient(cx, cy, 4, cx, cy, waveR);
    burst.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha})`);
    burst.addColorStop(0.35, `rgba(253, 224, 71, ${flashAlpha * 0.7})`);
    burst.addColorStop(0.75, 'rgba(239, 68, 68, 0.35)');
    burst.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = burst;
    ctx.beginPath(); ctx.arc(cx, cy, waveR, 0, Math.PI * 2); ctx.fill();

    // Shockwave ring + heavy element sparks
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, waveR * 0.88, 0, Math.PI * 2); ctx.stroke();

    for (let i = 0; i < 20; i++) {
      const a = i * 0.314 + t * 0.2;
      const d = waveR * (0.45 + (i % 4) * 0.14);
      ctx.fillStyle = i % 2 === 0 ? '#fcd34d' : '#f87171';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage.id === 'brown_dwarf') {
    const R = 42;
    const bdGrad = ctx.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, R);
    bdGrad.addColorStop(0, '#e11d48');
    bdGrad.addColorStop(0.7, '#881337');
    bdGrad.addColorStop(1, '#4c0519');
    ctx.fillStyle = bdGrad;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    // Faint atmospheric bands
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.25)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - 34, cy - 8); ctx.lineTo(cx + 34, cy - 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 36, cy + 10); ctx.lineTo(cx + 36, cy + 10); ctx.stroke();
  } else if (stage.id === 'white_dwarf') {
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 70);
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.3, 'rgba(191, 219, 254, 0.7)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, 70, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill();

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ขนาดใกล้เคียงโลก (~0.01 R☉)', cx, cy + 44);
  } else if (stage.id === 'neutron_star') {
    // Magnetic field loops
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx - 34, cy, 34, 52, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + 34, cy, 34, 52, 0, 0, Math.PI * 2); ctx.stroke();

    // Rotating pulsar beams
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 2.8);
    const beamG = ctx.createLinearGradient(0, -160, 0, 160);
    beamG.addColorStop(0, 'rgba(56, 189, 248, 0)');
    beamG.addColorStop(0.45, 'rgba(125, 211, 252, 0.7)');
    beamG.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
    beamG.addColorStop(0.55, 'rgba(125, 211, 252, 0.7)');
    beamG.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(-3, 0); ctx.lineTo(-18, -160); ctx.lineTo(18, -160); ctx.lineTo(3, 0);
    ctx.lineTo(18, 160); ctx.lineTo(-18, 160); ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#e0f2fe';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  } else if (stage.id === 'black_hole') {
    // Swirling relativistic accretion disk
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.14);
    const bhGrad = ctx.createRadialGradient(0, 0, 32, 0, 0, 145);
    bhGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    bhGrad.addColorStop(0.28, 'rgba(251, 146, 60, 0.9)');
    bhGrad.addColorStop(0.65, 'rgba(220, 38, 38, 0.45)');
    bhGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bhGrad;
    ctx.beginPath(); ctx.ellipse(0, 0, 145, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Photon ring + pitch black event horizon
    ctx.strokeStyle = '#fed7aa';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#fb923c';
    ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(cx, cy, 36, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#000000';
    ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
  }
}

// =========================================
// ATOMIC ABSORPTION & EMISSION SPECTROSCOPY LAB
// =========================================
const SPEC_W = 760;
const SPEC_BENCH_H = 250;
const SPEC_READ_H = 215;
const SPEC_MYST_H = 220;
const SPEC_NM_MIN = 380;
const SPEC_NM_MAX = 720;

const SPEC_ELEMENTS = {
  H: {
    symbol: 'H', name: 'ไฮโดรเจน', Z: 1, glow: '#f472b6',
    note: 'อนุกรมบัลเมอร์ (Balmer Series: n ↔ 2) เป็นเส้นดูดกลืนเด่นมากในดาวฤกษ์ชนิด A และใช้ตรวจวัดไฮโดรเจนในบรรยากาศดาวฤกษ์ทั่วเอกภพ',
    lines: [
      { nm: 410.2, w: 0.72, name: 'Hδ (n=6↔2)' },
      { nm: 434.0, w: 0.82, name: 'Hγ (n=5↔2)' },
      { nm: 486.1, w: 0.92, name: 'Hβ (n=4↔2)' },
      { nm: 656.3, w: 1.00, name: 'Hα (n=3↔2)' }
    ]
  },
  He: {
    symbol: 'He', name: 'ฮีเลียม', Z: 2, glow: '#fde047',
    note: 'ฮีเลียมถูกค้นพบครั้งแรกจากเส้นสเปกตรัมของดวงอาทิตย์ (เส้นสีเหลือง He D₃ ที่ 587.6 nm) ในปี ค.ศ. 1868 ก่อนจะค้นพบบนโลก และเด่นมากในดาวร้อนชนิด O และ B',
    lines: [
      { nm: 402.6, w: 0.75, name: 'He I 402.6' },
      { nm: 447.1, w: 0.90, name: 'He I 447.1' },
      { nm: 471.3, w: 0.65, name: 'He I 471.3' },
      { nm: 492.2, w: 0.70, name: 'He I 492.2' },
      { nm: 501.6, w: 0.80, name: 'He I 501.6' },
      { nm: 587.6, w: 1.00, name: 'He D₃ (587.6)' },
      { nm: 667.8, w: 0.85, name: 'He I 667.8' },
      { nm: 706.5, w: 0.72, name: 'He I 706.5' }
    ]
  },
  Na: {
    symbol: 'Na', name: 'โซเดียม', Z: 11, glow: '#fbbf24',
    note: 'เส้นคู่สีเหลือง Na D₂ (589.0 nm) และ Na D₁ (589.6 nm) ตรงกับเส้นมืดฟรอนโฮเฟอร์ D ในสเปกตรัมของดวงอาทิตย์และดาวอุณหภูมิปานกลางถึงเย็น',
    lines: [
      { nm: 498.3, w: 0.50, name: 'Na I 498.3' },
      { nm: 568.8, w: 0.62, name: 'Na I 568.8' },
      { nm: 589.0, w: 1.00, name: 'Na D₂ (Fraunhofer D₂)' },
      { nm: 589.6, w: 0.96, name: 'Na D₁ (Fraunhofer D₁)' },
      { nm: 615.4, w: 0.55, name: 'Na I 615.4' }
    ]
  },
  Ca: {
    symbol: 'Ca', name: 'แคลเซียม', Z: 20, glow: '#a78bfa',
    note: 'เส้นดูดกลืนของแคลเซียมแตกตัว Ca II K (393.4 nm) และ Ca II H (396.8 nm) มีความเข้มสูงมากในดาวชนิด G เช่น ดวงอาทิตย์ และดาวส้มชนิด K',
    lines: [
      { nm: 393.4, w: 1.00, name: 'Ca II K (Fraunhofer K)' },
      { nm: 396.8, w: 0.96, name: 'Ca II H (Fraunhofer H)' },
      { nm: 422.7, w: 0.85, name: 'Ca I 422.7' },
      { nm: 445.5, w: 0.62, name: 'Ca I 445.5' },
      { nm: 527.0, w: 0.68, name: 'Ca I 527.0' },
      { nm: 616.2, w: 0.72, name: 'Ca I 616.2' },
      { nm: 649.4, w: 0.60, name: 'Ca I 649.4' }
    ]
  },
  Fe: {
    symbol: 'Fe', name: 'เหล็ก', Z: 26, glow: '#60a5fa',
    note: 'อะตอมเหล็กมีระดับพลังงานของอิเล็กตรอนซับซ้อนมาก จึงสร้างเส้นดูดกลืนจำนวนมากกระจายตั้งแต่ม่วงถึงแดง ใช้ศึกษาปริมาณโลหะหนัก (Metallicity) ในดาวฤกษ์',
    lines: [
      { nm: 404.6, w: 0.78, name: 'Fe I 404.6' },
      { nm: 430.8, w: 0.88, name: 'Fe I (Fraunhofer G)' },
      { nm: 438.4, w: 0.75, name: 'Fe I 438.4' },
      { nm: 466.8, w: 0.65, name: 'Fe I 466.8' },
      { nm: 495.8, w: 0.74, name: 'Fe I 495.8' },
      { nm: 516.9, w: 0.82, name: 'Fe I 516.9' },
      { nm: 527.0, w: 0.90, name: 'Fe I (Fraunhofer E)' },
      { nm: 532.8, w: 0.76, name: 'Fe I 532.8' },
      { nm: 619.2, w: 0.64, name: 'Fe I 619.2' },
      { nm: 649.5, w: 0.68, name: 'Fe I 649.5' }
    ]
  },
  Hg: {
    symbol: 'Hg', name: 'ปรอท', Z: 80, glow: '#38bdf8',
    note: 'หลอดไอปรอทให้ความสว่างคมชัดมากในย่านม่วง (404.7 nm), น้ำเงิน (435.8 nm), เขียว (546.1 nm) และเหลืองคู่ นิยมใช้เทียบมาตรฐานความยาวคลื่นของสเปกโตรสโคปในห้องปฏิบัติการ',
    lines: [
      { nm: 404.7, w: 0.85, name: 'Hg I 404.7 (ม่วง)' },
      { nm: 435.8, w: 0.94, name: 'Hg I 435.8 (น้ำเงิน)' },
      { nm: 546.1, w: 1.00, name: 'Hg I 546.1 (เขียว)' },
      { nm: 577.0, w: 0.84, name: 'Hg I 577.0 (เหลือง)' },
      { nm: 579.1, w: 0.82, name: 'Hg I 579.1 (เหลือง)' }
    ]
  },
  Ne: {
    symbol: 'Ne', name: 'นีออน', Z: 10, glow: '#fb7185',
    note: 'แก๊สนีออนมีเส้นสเปกตรัมจำนวนหนาแน่นในย่านสีเหลือง ส้ม และแดง จึงให้แสงไฟสีส้มแดงสว่างสดใสเมื่อบรรจุในหลอดปล่อยประจุไฟฟ้า',
    lines: [
      { nm: 540.1, w: 0.72, name: 'Ne I 540.1' },
      { nm: 585.2, w: 0.92, name: 'Ne I 585.2' },
      { nm: 588.2, w: 0.78, name: 'Ne I 588.2' },
      { nm: 603.0, w: 0.76, name: 'Ne I 603.0' },
      { nm: 607.4, w: 0.84, name: 'Ne I 607.4' },
      { nm: 614.3, w: 0.90, name: 'Ne I 614.3' },
      { nm: 626.6, w: 0.88, name: 'Ne I 626.6' },
      { nm: 640.2, w: 1.00, name: 'Ne I 640.2' },
      { nm: 650.7, w: 0.82, name: 'Ne I 650.7' },
      { nm: 692.9, w: 0.70, name: 'Ne I 692.9' }
    ]
  }
};

const MYSTERY_STAR_PRESETS = [
  {
    name: 'ดาวปริศนา A (ดาวร้อนชนิด B)',
    elements: ['H', 'He'],
    hint: 'ดาวร้อนจัดสีน้ำเงินขาว มักปรากฏเส้นดูดกลืนของไฮโดรเจน (H) และฮีเลียม (He) ชัดเจน'
  },
  {
    name: 'ดาวปริศนา B (คล้ายดวงอาทิตย์ ชนิด G)',
    elements: ['H', 'Na', 'Ca'],
    hint: 'ดาวสีเหลืองอุณหภูมิปานกลาง (~5,800 K) ปรากฏเส้น Ca II H&K, Na D-doublet และเส้นไฮโดรเจน'
  },
  {
    name: 'ดาวปริศนา C (ดาวยักษ์ส้ม ชนิด K)',
    elements: ['Na', 'Ca', 'Fe'],
    hint: 'ดาวยักษ์สีส้มที่อุดมด้วยโลหะ ปรากฏเส้นดูดกลืนของเหล็ก (Fe), แคลเซียม (Ca) และโซเดียม (Na)'
  }
];

let specView = 'bench';
let specExpMode = 'absorption';
let specElement = 'H';
let specHoveredLine = null;
let specSelectedLine = null;
let specHoverNm = null;
let specRafId = null;
let specListenersAttached = false;

let mysteryPresetIdx = 0;
let mysteryActiveStar = MYSTERY_STAR_PRESETS[0];
let mysteryRefEl = 'H';

function wavelengthToRGB(nm) {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380); g = 0; b = 1;
  } else if (nm >= 440 && nm < 490) {
    r = 0; g = (nm - 440) / (490 - 440); b = 1;
  } else if (nm >= 490 && nm < 510) {
    r = 0; g = 1; b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510); g = 1; b = 0;
  } else if (nm >= 580 && nm < 645) {
    r = 1; g = -(nm - 645) / (645 - 580); b = 0;
  } else if (nm >= 645 && nm <= 720) {
    r = 1; g = 0; b = 0;
  }

  let factor = 1.0;
  if (nm >= 380 && nm < 420) {
    factor = 0.38 + 0.62 * (nm - 380) / (420 - 380);
  } else if (nm > 670 && nm <= 720) {
    factor = 0.42 + 0.58 * (720 - nm) / (720 - 670);
  }

  const gamma = 0.8;
  const R = r > 0 ? Math.round(255 * Math.pow(r * factor, gamma)) : 0;
  const G = g > 0 ? Math.round(255 * Math.pow(g * factor, gamma)) : 0;
  const B = b > 0 ? Math.round(255 * Math.pow(b * factor, gamma)) : 0;
  return { r: R, g: G, b: B, css: `rgb(${R},${G},${B})` };
}

function calcPhotonProps(nm) {
  const c = 2.99792458e8;
  const h = 6.62607015e-34;
  const eV = 1.602176634e-19;
  const f = c / (nm * 1e-9);
  const dE = h * f;
  return {
    nm,
    freq14: f / 1e14,
    energyJ19: dE / 1e-19,
    energyEV: dE / eV
  };
}

function nmToSpecX(nm, padL, plotW) {
  return padL + ((nm - SPEC_NM_MIN) / (SPEC_NM_MAX - SPEC_NM_MIN)) * plotW;
}

function specXToNm(x, padL, plotW) {
  const norm = Math.max(0, Math.min(1, (x - padL) / plotW));
  return SPEC_NM_MIN + norm * (SPEC_NM_MAX - SPEC_NM_MIN);
}

function setupHiDPICanvas(canvas, logicalW, logicalH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== logicalW * dpr || canvas.height !== logicalH * dpr) {
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function drawContinuousSpectrumBar(ctx, x0, y0, width, height) {
  const steps = Math.ceil(width);
  for (let i = 0; i < steps; i++) {
    const nm = SPEC_NM_MIN + (i / steps) * (SPEC_NM_MAX - SPEC_NM_MIN);
    ctx.fillStyle = wavelengthToRGB(nm).css;
    ctx.fillRect(x0 + i, y0, 1.5, height);
  }
}

function drawAbsorptionLines(ctx, lines, padL, plotW, y0, height) {
  lines.forEach(line => {
    const lx = nmToSpecX(line.nm, padL, plotW);
    const lw = 1.8 + (line.w || 0.8) * 2.2;
    const grad = ctx.createLinearGradient(lx - lw * 1.4, 0, lx + lw * 1.4, 0);
    grad.addColorStop(0, 'rgba(3, 5, 14, 0)');
    grad.addColorStop(0.32, `rgba(3, 5, 14, ${(0.75 + (line.w || 0.8) * 0.25).toFixed(2)})`);
    grad.addColorStop(0.5, 'rgba(2, 3, 10, 0.98)');
    grad.addColorStop(0.68, `rgba(3, 5, 14, ${(0.75 + (line.w || 0.8) * 0.25).toFixed(2)})`);
    grad.addColorStop(1, 'rgba(3, 5, 14, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(lx - lw * 1.4, y0, lw * 2.8, height);
  });
}

function drawEmissionLines(ctx, lines, padL, plotW, y0, height) {
  ctx.fillStyle = '#050814';
  ctx.fillRect(padL, y0, plotW, height);
  lines.forEach(line => {
    const lx = nmToSpecX(line.nm, padL, plotW);
    const rgb = wavelengthToRGB(line.nm);
    const lw = 1.6 + (line.w || 0.8) * 2.0;
    ctx.save();
    ctx.shadowColor = rgb.css;
    ctx.shadowBlur = 7 * (line.w || 0.8);
    ctx.fillStyle = rgb.css;
    ctx.fillRect(lx - lw * 0.5, y0, lw, height);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(lx - 0.6, y0, 1.2, height);
    ctx.restore();
  });
}

function setSpecView(view) {
  specView = view;
  document.querySelectorAll('.spec-tab-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.specView === view);
  });
  const benchEl = document.getElementById('specBenchView');
  const mystEl = document.getElementById('specMysteryView');
  if (benchEl) benchEl.style.display = view === 'bench' ? 'block' : 'none';
  if (mystEl) mystEl.style.display = view === 'mystery' ? 'block' : 'none';

  if (view === 'mystery') {
    pauseSpecLoopOnly();
    drawMysterySpectrum();
  } else {
    initOrResumeSpecLab();
  }
}

function setSpecExpMode(mode) {
  specExpMode = mode;
  document.querySelectorAll('[data-spec-mode]').forEach(b => {
    b.classList.toggle('active', b.dataset.specMode === mode);
  });
  updateSpecStatusAndInfo();
  drawSpecReadout();
}

function setSpecElement(elKey) {
  if (!SPEC_ELEMENTS[elKey]) return;
  specElement = elKey;
  specSelectedLine = null;
  specHoveredLine = null;
  document.querySelectorAll('[data-spec-el]').forEach(b => {
    b.classList.toggle('active', b.dataset.specEl === elKey);
  });
  updateSpecStatusAndInfo();
  drawSpecReadout();
  updateSpecLineInspector(SPEC_ELEMENTS[elKey].lines[0]);
}

function updateSpecStatusAndInfo() {
  const el = SPEC_ELEMENTS[specElement];
  const statusEl = document.getElementById('specBenchStatus');
  if (statusEl) {
    if (specExpMode === 'absorption') {
      statusEl.innerHTML = `⬛ <strong>โหมดสเปกตรัมการดูดกลืน:</strong> แสงขาวต่อเนื่องส่องผ่านหลอดแก๊ส <strong>${el.name} (${el.symbol})</strong> ที่เย็นกว่า → อะตอมดูดกลืนโฟตอนเฉพาะความยาวคลื่นและกระเจิงออกด้านข้าง ทำให้เกิด <strong>เส้นมืด</strong> บนแถบสีรุ้ง`;
    } else if (specExpMode === 'emission') {
      statusEl.innerHTML = `✨ <strong>โหมดสเปกตรัมการเปล่งแสง:</strong> ป้อนไฟฟ้าแรงสูงกระตุ้นแก๊ส <strong>${el.name} (${el.symbol})</strong> (ปิดหลอดแสงขาว) → อิเล็กตรอนคายโฟตอนพลังงานจำเพาะ ออกมาเป็น <strong>เส้นสว่างเฉพาะสี</strong> บนพื้นหลังมืด`;
    } else {
      statusEl.innerHTML = `🌈 <strong>โหมดสเปกตรัมต่อเนื่อง:</strong> แสงขาวจากแหล่งกำเนิดร้อนผ่านช่องแคบและปริซึมโดยไม่ผ่านหลอดแก๊สธาตุ → แยกแสงเป็นแถบสีรุ้งครบทุกความยาวคลื่น (380–720 nm)`;
    }
  }

  const infoEl = document.getElementById('specElementInfo');
  if (infoEl) {
    const lineBadges = el.lines.map(l => `<span style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:1px 7px;font-size:0.8rem;font-weight:700;color:var(--primary-dark);">${l.nm} nm</span>`).join(' ');
    infoEl.innerHTML = `
      <div><strong>ธาตุ ${el.name} (${el.symbol}, เลขอะตอม Z = ${el.Z}):</strong> ${el.note}</div>
      <div style="margin-top:6px;">📍 <strong>ความยาวคลื่นเด่นในช่วงตามองเห็น:</strong> ${lineBadges}</div>
    `;
  }
}

function updateSpecLineInspector(line) {
  const el = document.getElementById('specLineInspector');
  if (!el) return;
  if (line) {
    const p = calcPhotonProps(line.nm);
    const rgb = wavelengthToRGB(line.nm);
    el.innerHTML = `
      <span><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${rgb.css};border:1px solid #fff;vertical-align:middle;margin-right:5px;"></span><strong>${line.name}</strong></span>
      <span>λ = <strong>${line.nm.toFixed(1)} nm</strong></span>
      <span>f = <strong>${p.freq14.toFixed(2)} × 10¹⁴ Hz</strong></span>
      <span>ΔE = <strong>${p.energyEV.toFixed(2)} eV</strong> (${p.energyJ19.toFixed(2)} × 10⁻¹⁹ J)</span>
    `;
  } else if (specHoverNm !== null) {
    const p = calcPhotonProps(specHoverNm);
    const rgb = wavelengthToRGB(specHoverNm);
    el.innerHTML = `
      <span><span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${rgb.css};border:1px solid #fff;vertical-align:middle;margin-right:5px;"></span>ตำแหน่งบนสเปกตรัมต่อเนื่อง</span>
      <span>λ ≈ <strong>${specHoverNm.toFixed(1)} nm</strong></span>
      <span>f ≈ <strong>${p.freq14.toFixed(2)} × 10¹⁴ Hz</strong></span>
      <span>ΔE ≈ <strong>${p.energyEV.toFixed(2)} eV</strong></span>
    `;
  } else {
    el.innerHTML = '<span>🎯 เลื่อนเมาส์หรือคลิกบริเวณเส้นสเปกตรัมบนแถบวัดเพื่ออ่านค่า <strong>λ (nm)</strong>, <strong>ความถี่ (f)</strong> และ <strong>พลังงานโฟตอน (ΔE)</strong></span>';
  }
}

function initOrResumeSpecLab() {
  const bench = document.getElementById('specBenchCanvas');
  const readout = document.getElementById('specReadoutCanvas');
  if (!bench || !readout) return;

  if (!specListenersAttached) {
    specListenersAttached = true;
    const padL = 34;
    const plotW = SPEC_W - 68;

    readout.addEventListener('mousemove', (e) => {
      const rect = readout.getBoundingClientRect();
      if (!rect.width) return;
      const x = (e.clientX - rect.left) * (SPEC_W / rect.width);
      if (x < padL || x > padL + plotW) {
        specHoverNm = null;
        specHoveredLine = null;
      } else {
        specHoverNm = specXToNm(x, padL, plotW);
        specHoveredLine = findNearestSpecLine(x, padL, plotW, 11);
      }
      updateSpecLineInspector(specHoveredLine || specSelectedLine);
      drawSpecReadout();
    });

    readout.addEventListener('mouseleave', () => {
      specHoverNm = null;
      specHoveredLine = null;
      updateSpecLineInspector(specSelectedLine);
      drawSpecReadout();
    });

    readout.addEventListener('click', (e) => {
      const rect = readout.getBoundingClientRect();
      if (!rect.width) return;
      const x = (e.clientX - rect.left) * (SPEC_W / rect.width);
      const hit = findNearestSpecLine(x, padL, plotW, 14);
      if (hit) {
        specSelectedLine = hit;
        updateSpecLineInspector(hit);
        drawSpecReadout();
      }
    });

    const toggle = document.getElementById('specCompareToggle');
    if (toggle) toggle.addEventListener('change', drawSpecReadout);
  }

  updateSpecStatusAndInfo();
  updateSpecLineInspector(specSelectedLine || SPEC_ELEMENTS[specElement].lines[0]);
  drawSpecReadout();
  if (specView === 'bench') startSpecLoop();
  else drawMysterySpectrum();
}

function findNearestSpecLine(x, padL, plotW, maxPx) {
  if (specExpMode === 'continuous') return null;
  const lines = SPEC_ELEMENTS[specElement].lines;
  let best = null;
  let bestDist = maxPx;
  lines.forEach(line => {
    const d = Math.abs(nmToSpecX(line.nm, padL, plotW) - x);
    if (d < bestDist) {
      bestDist = d;
      best = line;
    }
  });
  return best;
}

function pauseSpecLoopOnly() {
  if (specRafId !== null) {
    cancelAnimationFrame(specRafId);
    specRafId = null;
  }
}

function startSpecLoop() {
  if (specRafId !== null) return;
  function tick(now) {
    const panel = document.getElementById('panel-spectrum');
    if (!panel || !panel.classList.contains('active') || specView !== 'bench') {
      specRafId = null;
      return;
    }
    renderSpecBench(now);
    specRafId = requestAnimationFrame(tick);
  }
  specRafId = requestAnimationFrame(tick);
}

function renderSpecBench(now) {
  const canvas = document.getElementById('specBenchCanvas');
  if (!canvas) return;
  const ctx = setupHiDPICanvas(canvas, SPEC_W, SPEC_BENCH_H);
  const t = now * 0.001;
  const el = SPEC_ELEMENTS[specElement];

  // Background
  const bg = ctx.createLinearGradient(0, 0, SPEC_W, SPEC_BENCH_H);
  bg.addColorStop(0, '#070b1a');
  bg.addColorStop(1, '#0e1430');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, SPEC_W, SPEC_BENCH_H);

  // Subtle optical rail
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(30, 176, 560, 10);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(30, 176, 560, 10);

  const bulbX = 68, cy = 114;
  const tubeX = 165, tubeW = 148, tubeH = 66;
  const slitX = 365;
  const prismX = 445;
  const screenX = 590;

  // 1. White Light Source
  const bulbOn = specExpMode !== 'emission';
  if (bulbOn) {
    const bulbGlow = ctx.createRadialGradient(bulbX, cy, 4, bulbX, cy, 44);
    bulbGlow.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
    bulbGlow.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
    bulbGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bulbGlow;
    ctx.beginPath(); ctx.arc(bulbX, cy, 44, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = bulbOn ? '#fef08a' : '#334155';
  ctx.strokeStyle = bulbOn ? '#f59e0b' : '#475569';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bulbX, cy, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(bulbX - 9, cy + 16, 18, 12);

  // Beam: Bulb -> Tube -> Slit -> Prism
  if (bulbOn) {
    const beamG = ctx.createLinearGradient(bulbX + 18, cy, prismX, cy);
    beamG.addColorStop(0, 'rgba(255, 248, 215, 0.58)');
    beamG.addColorStop(1, 'rgba(255, 248, 215, 0.34)');
    ctx.fillStyle = beamG;
    ctx.fillRect(bulbX + 18, cy - 8, slitX - (bulbX + 18), 16);
    ctx.fillRect(slitX + 4, cy - 4, prismX - 18 - slitX, 8);
  } else {
    // Emission beam from tube -> slit -> prism
    ctx.fillStyle = el.glow + '55';
    ctx.fillRect(tubeX + tubeW, cy - 7, slitX - (tubeX + tubeW), 14);
    ctx.fillRect(slitX + 4, cy - 4, prismX - 18 - slitX, 8);
  }

  // Animated traveling photons
  if (specExpMode === 'continuous') {
    for (let i = 0; i < 8; i++) {
      const px = bulbX + 24 + ((t * 115 + i * 48) % 305);
      const col = wavelengthToRGB(420 + (i % 5) * 60).css;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, cy + Math.sin(t * 7 + i) * 3, 3.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (specExpMode === 'absorption') {
    // Non-absorbed photons travel straight through
    for (let i = 0; i < 5; i++) {
      const px = bulbX + 24 + ((t * 110 + i * 64) % 305);
      const col = i % 2 === 0 ? '#4ade80' : '#60a5fa';
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, cy + (i % 2 === 0 ? -3 : 3), 3, 0, Math.PI * 2); ctx.fill();
    }
    // Resonant photons absorbed inside gas tube and re-emitted sideways
    el.lines.slice(0, 3).forEach((line, idx) => {
      const cycle = (t * 0.85 + idx * 0.33) % 1;
      const targetAtomX = tubeX + 28 + idx * 44;
      const rgb = wavelengthToRGB(line.nm).css;
      if (cycle < 0.55) {
        const px = bulbX + 20 + (cycle / 0.55) * (targetAtomX - (bulbX + 20));
        ctx.fillStyle = rgb;
        ctx.beginPath(); ctx.arc(px, cy, 3.6, 0, Math.PI * 2); ctx.fill();
      } else {
        const p2 = (cycle - 0.55) / 0.45;
        const py = cy + (idx % 2 === 0 ? -1 : 1) * p2 * 48;
        ctx.strokeStyle = rgb;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(targetAtomX, cy, 6 + p2 * 10, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = rgb;
        ctx.beginPath(); ctx.arc(targetAtomX, py, 3.2, 0, Math.PI * 2); ctx.fill();
      }
    });
  } else {
    // Emission photons born inside glowing tube
    el.lines.slice(0, 4).forEach((line, idx) => {
      const p = (t * 0.9 + idx * 0.25) % 1;
      const px = tubeX + 32 + p * (prismX - 18 - (tubeX + 32));
      ctx.fillStyle = wavelengthToRGB(line.nm).css;
      ctx.beginPath(); ctx.arc(px, cy + (idx - 1.5) * 2, 3.4, 0, Math.PI * 2); ctx.fill();
    });
  }

  // 2. Gas Tube Chamber
  if (specExpMode === 'continuous') {
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.strokeRect(tubeX, cy - tubeH / 2, tubeW, tubeH);
    ctx.restore();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ไม่ใส่หลอดแก๊สธาตุ', tubeX + tubeW / 2, cy - tubeH / 2 - 8);
  } else {
    const isEmit = specExpMode === 'emission';
    ctx.fillStyle = isEmit ? el.glow + '30' : 'rgba(148, 163, 184, 0.14)';
    ctx.strokeStyle = isEmit ? el.glow : '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(tubeX, cy - tubeH / 2, tubeW, tubeH, 12) : ctx.rect(tubeX, cy - tubeH / 2, tubeW, tubeH);
    ctx.fill(); ctx.stroke();

    // Gas atoms inside tube
    for (let i = 0; i < 6; i++) {
      const ax = tubeX + 26 + (i % 3) * 44;
      const ay = cy + (i < 3 ? -14 : 14) + Math.sin(t * 2 + i) * 2.5;
      ctx.fillStyle = isEmit ? el.glow : '#93c5fd';
      ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 12px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`แก๊ส ${el.symbol} (${isEmit ? 'ถูกกระตุ้น' : 'เย็นกว่า'})`, tubeX + tubeW / 2, cy - tubeH / 2 - 8);
  }

  // 3. Slit
  ctx.fillStyle = '#475569';
  ctx.fillRect(slitX, 58, 7, 46);
  ctx.fillRect(slitX, 124, 7, 48);

  // 4. Glass Prism
  ctx.fillStyle = 'rgba(147, 197, 253, 0.25)';
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(prismX, cy - 38);
  ctx.lineTo(prismX + 46, cy + 36);
  ctx.lineTo(prismX - 46, cy + 36);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // 5. Dispersed Rays Prism -> Screen
  const fanTop = 44, fanBot = 172;
  if (specExpMode === 'emission') {
    el.lines.forEach(line => {
      const frac = (line.nm - SPEC_NM_MIN) / (SPEC_NM_MAX - SPEC_NM_MIN);
      const sy = fanTop + frac * (fanBot - fanTop);
      ctx.strokeStyle = wavelengthToRGB(line.nm).css;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(prismX + 18, cy); ctx.lineTo(screenX, sy); ctx.stroke();
    });
  } else {
    const raySteps = 32;
    for (let i = 0; i < raySteps; i++) {
      const frac = i / (raySteps - 1);
      const nm = SPEC_NM_MIN + frac * (SPEC_NM_MAX - SPEC_NM_MIN);
      const sy = fanTop + frac * (fanBot - fanTop);
      const blocked = specExpMode === 'absorption' && el.lines.some(l => Math.abs(l.nm - nm) < 6.5);
      ctx.strokeStyle = blocked ? 'rgba(15, 23, 42, 0.85)' : wavelengthToRGB(nm).css;
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(prismX + 18, cy); ctx.lineTo(screenX, sy); ctx.stroke();
    }
  }

  // 6. Vertical Detector Spectrum Preview
  const scrW = 28;
  ctx.fillStyle = '#030612';
  ctx.fillRect(screenX, fanTop - 4, scrW, fanBot - fanTop + 8);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(screenX, fanTop - 4, scrW, fanBot - fanTop + 8);

  if (specExpMode !== 'emission') {
    for (let py = 0; py <= fanBot - fanTop; py++) {
      const nm = SPEC_NM_MIN + (py / (fanBot - fanTop)) * (SPEC_NM_MAX - SPEC_NM_MIN);
      ctx.fillStyle = wavelengthToRGB(nm).css;
      ctx.fillRect(screenX + 2, fanTop + py, scrW - 4, 1.4);
    }
    if (specExpMode === 'absorption') {
      el.lines.forEach(l => {
        const sy = fanTop + ((l.nm - SPEC_NM_MIN) / (SPEC_NM_MAX - SPEC_NM_MIN)) * (fanBot - fanTop);
        ctx.fillStyle = '#02040a';
        ctx.fillRect(screenX + 2, sy - 1.5, scrW - 4, 3);
      });
    }
  } else {
    el.lines.forEach(l => {
      const sy = fanTop + ((l.nm - SPEC_NM_MIN) / (SPEC_NM_MAX - SPEC_NM_MIN)) * (fanBot - fanTop);
      ctx.fillStyle = wavelengthToRGB(l.nm).css;
      ctx.fillRect(screenX + 2, sy - 1.5, scrW - 4, 3);
    });
  }

  // 7. Mini Bohr Atomic Energy Level Box (Right side)
  const bx = 636, by = 36, bw = 108, bh = 148;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.2;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeRect(bx, by, bw, bh);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 10px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ระดับพลังงานอะตอม', bx + bw / 2, by + 16);

  const yE1 = by + 114, yE2 = by + 76, yE3 = by + 44;
  [yE1, yE2, yE3].forEach((ly, idx) => {
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(bx + 16, ly); ctx.lineTo(bx + bw - 16, ly); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px Sarabun, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`E${idx + 1}`, bx + 4, ly + 3);
  });

  if (specExpMode !== 'continuous') {
    const isAbs = specExpMode === 'absorption';
    const jumpPhase = (t * 1.1) % 1;
    const eY = isAbs ? yE1 - jumpPhase * (yE1 - yE2) : yE2 + jumpPhase * (yE1 - yE2);
    const arrowCol = isAbs ? '#38bdf8' : '#fde047';
    // Electron dot
    ctx.fillStyle = arrowCol;
    ctx.beginPath(); ctx.arc(bx + bw / 2, eY, 4.5, 0, Math.PI * 2); ctx.fill();
    // Transition arrow
    drawMiniArrow(ctx, bx + bw / 2 + 16, isAbs ? yE1 : yE2, bx + bw / 2 + 16, isAbs ? yE2 : yE1, arrowCol);
    ctx.fillStyle = arrowCol;
    ctx.font = 'bold 10px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isAbs ? 'ดูดกลืน ΔE = hf' : 'คายโฟตอน ΔE = hf', bx + bw / 2, by + 136);
  } else {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ไม่ผ่านแก๊สธาตุ', bx + bw / 2, by + 136);
  }

  // Component labels along bottom rail
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '11px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('หลอดแสงขาว', bulbX, 206);
  ctx.fillText('หลอดแก๊สธาตุ', tubeX + tubeW / 2, 206);
  ctx.fillText('ช่องแคบ', slitX + 3, 206);
  ctx.fillText('ปริซึม', prismX, 206);
  ctx.fillText('ฉากรับภาพ', screenX + scrW / 2, 206);
  ctx.fillText('แบบจำลองโบร์', bx + bw / 2, 206);
}

function drawSpecReadout() {
  const canvas = document.getElementById('specReadoutCanvas');
  if (!canvas) return;
  const ctx = setupHiDPICanvas(canvas, SPEC_W, SPEC_READ_H);
  const el = SPEC_ELEMENTS[specElement];
  const compare = document.getElementById('specCompareToggle')?.checked ?? true;

  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, SPEC_W, SPEC_READ_H);

  const padL = 34;
  const plotW = SPEC_W - 68;

  if (compare && specExpMode !== 'continuous') {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11px Sarabun, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`สเปกตรัมการดูดกลืนของ ${el.name} (${el.symbol}) — เส้นมืด`, padL, 18);

    drawContinuousSpectrumBar(ctx, padL, 24, plotW, 56);
    drawAbsorptionLines(ctx, el.lines, padL, plotW, 24, 56);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(padL, 24, plotW, 56);

    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`สเปกตรัมการเปล่งแสงของ ${el.name} (${el.symbol}) — เส้นสว่าง (ตำแหน่ง λ ตรงกัน 100%)`, padL, 122);
    drawEmissionLines(ctx, el.lines, padL, plotW, 128, 56);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(padL, 128, plotW, 56);
  } else {
    const title = specExpMode === 'absorption'
      ? `สเปกตรัมการดูดกลืนของ ${el.name} (${el.symbol})`
      : specExpMode === 'emission'
      ? `สเปกตรัมการเปล่งแสงของ ${el.name} (${el.symbol})`
      : 'สเปกตรัมต่อเนื่อง (380 – 720 nm)';
    ctx.fillStyle = '#cbd5e1';
    ctx.font = 'bold 11px Sarabun, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(title, padL, 20);

    if (specExpMode === 'emission') {
      drawEmissionLines(ctx, el.lines, padL, plotW, 28, 120);
    } else {
      drawContinuousSpectrumBar(ctx, padL, 28, plotW, 120);
      if (specExpMode === 'absorption') drawAbsorptionLines(ctx, el.lines, padL, plotW, 28, 120);
    }
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(padL, 28, plotW, 120);
  }

  // Wavelength axis ruler
  const axisY = compare && specExpMode !== 'continuous' ? 98 : 168;
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, axisY); ctx.lineTo(padL + plotW, axisY); ctx.stroke();

  [400, 450, 500, 550, 600, 650, 700].forEach(nm => {
    const tx = nmToSpecX(nm, padL, plotW);
    ctx.beginPath(); ctx.moveTo(tx, axisY - 4); ctx.lineTo(tx, axisY + 4); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${nm}`, tx, axisY + 13);
  });

  // Active / Hovered vertical alignment guide
  const activeLine = specHoveredLine || specSelectedLine;
  if (activeLine && specExpMode !== 'continuous') {
    const lx = nmToSpecX(activeLine.nm, padL, plotW);
    ctx.save();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(lx, 20); ctx.lineTo(lx, SPEC_READ_H - 12); ctx.stroke();
    ctx.restore();
  } else if (specHoverNm !== null) {
    const hx = nmToSpecX(specHoverNm, padL, plotW);
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(hx, 20); ctx.lineTo(hx, SPEC_READ_H - 12); ctx.stroke();
    ctx.restore();
  }
}

// ---- Mystery Star Spectroscopy Lab ----
function setMysteryStar(idx) {
  if (idx === 3) {
    const pool = ['H', 'He', 'Na', 'Ca', 'Fe'];
    // Deterministic-friendly shuffle using Math.random
    const picked = [];
    const copy = pool.slice();
    const count = Math.random() > 0.45 ? 3 : 2;
    while (picked.length < count && copy.length) {
      const k = Math.floor(Math.random() * copy.length);
      picked.push(copy.splice(k, 1)[0]);
    }
    mysteryPresetIdx = 3;
    mysteryActiveStar = {
      name: 'ดาวปริศนา (สุ่มใหม่)',
      elements: picked,
      hint: `ดาวดวงนี้มีธาตุซ่อนอยู่ ${picked.length} ชนิด ลองเทียบแถบเส้นอ้างอิงทีละธาตุแล้วดูว่าเส้นสว่างตรงกับเส้นมืดหรือไม่`
    };
  } else {
    mysteryPresetIdx = idx;
    mysteryActiveStar = MYSTERY_STAR_PRESETS[idx] || MYSTERY_STAR_PRESETS[0];
  }

  document.querySelectorAll('[data-mystery-star]').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.mysteryStar, 10) === mysteryPresetIdx);
  });

  ['H', 'He', 'Na', 'Ca', 'Fe'].forEach(sym => {
    const cb = document.getElementById('mysteryCheck' + sym);
    if (cb) cb.checked = false;
  });

  const fb = document.getElementById('specMysteryFeedback');
  if (fb) { fb.className = 'mystery-feedback'; fb.innerHTML = ''; }
  drawMysterySpectrum();
}

function setMysteryRef(elKey) {
  mysteryRefEl = elKey;
  document.querySelectorAll('[data-mystery-ref]').forEach(b => {
    b.classList.toggle('active', b.dataset.mysteryRef === elKey);
  });
  drawMysterySpectrum();
}

function drawMysterySpectrum() {
  const canvas = document.getElementById('specMysteryCanvas');
  if (!canvas) return;
  const ctx = setupHiDPICanvas(canvas, SPEC_W, SPEC_MYST_H);
  const padL = 34;
  const plotW = SPEC_W - 68;

  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, SPEC_W, SPEC_MYST_H);

  // Combine absorption lines of hidden star elements
  const combinedLines = [];
  mysteryActiveStar.elements.forEach(sym => {
    if (SPEC_ELEMENTS[sym]) combinedLines.push(...SPEC_ELEMENTS[sym].lines);
  });

  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 12px Sarabun, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`สเปกตรัมการดูดกลืนของ ${mysteryActiveStar.name}`, padL, 20);

  drawContinuousSpectrumBar(ctx, padL, 28, plotW, 60);
  drawAbsorptionLines(ctx, combinedLines, padL, plotW, 28, 60);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(padL, 28, plotW, 60);

  // Reference comparison element
  const ref = SPEC_ELEMENTS[mysteryRefEl];
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 12px Sarabun, sans-serif';
  ctx.fillText(`แถบอ้างอิงสเปกตรัมการเปล่งแสงของ: ${ref.name} (${ref.symbol})`, padL, 128);
  drawEmissionLines(ctx, ref.lines, padL, plotW, 136, 60);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(padL, 136, plotW, 60);

  // Dashed alignment guides from reference lines upward to mystery star strip
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.setLineDash([3, 3]);
  ref.lines.forEach(line => {
    const lx = nmToSpecX(line.nm, padL, plotW);
    ctx.beginPath(); ctx.moveTo(lx, 28); ctx.lineTo(lx, 196); ctx.stroke();
  });
  ctx.restore();

  // Wavelength ruler between strips
  [400, 450, 500, 550, 600, 650, 700].forEach(nm => {
    const tx = nmToSpecX(nm, padL, plotW);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${nm} nm`, tx, 106);
  });
}

function checkMysteryAnswer() {
  const checked = ['H', 'He', 'Na', 'Ca', 'Fe'].filter(sym => document.getElementById('mysteryCheck' + sym)?.checked);
  const fb = document.getElementById('specMysteryFeedback');
  if (!fb) return;

  if (!checked.length) {
    fb.className = 'mystery-feedback show err';
    fb.innerHTML = '⚠️ กรุณาติ๊กเลือกธาตุอย่างน้อย 1 ชนิดที่คาดว่ามีอยู่ในดาวปริศนาก่อนตรวจคำตอบ';
    return;
  }

  const truth = new Set(mysteryActiveStar.elements);
  const matched = checked.filter(x => truth.has(x));
  const falsePos = checked.filter(x => !truth.has(x));
  const missed = mysteryActiveStar.elements.filter(x => !checked.includes(x));

  if (falsePos.length === 0 && missed.length === 0) {
    fb.className = 'mystery-feedback show ok';
    fb.innerHTML = `🎉 <strong>ถูกต้องสมบูรณ์!</strong> ดาวดวงนี้มีธาตุ <strong>${mysteryActiveStar.elements.map(s => `${SPEC_ELEMENTS[s].name} (${s})`).join(', ')}</strong><br />💡 ${mysteryActiveStar.hint}`;
  } else {
    fb.className = 'mystery-feedback show err';
    fb.innerHTML = `
      🔍 <strong>ยังไม่ครบถ้วนหรือมีธาตุที่ไม่ตรง:</strong><br />
      ${matched.length ? `✅ ธาตุที่ตรงแล้ว: <strong>${matched.join(', ')}</strong><br />` : ''}
      ${falsePos.length ? `❌ ธาตุที่ไม่มีเส้นดูดกลืนครบในดาวนี้: <strong>${falsePos.join(', ')}</strong><br />` : ''}
      ${missed.length ? `📌 ยังขาดธาตุอีก ${missed.length} ชนิด (ลองสลับปุ่ม "เทียบ" เพื่อเช็กแนวเส้นประทีละธาตุ)` : ''}
    `;
  }
}

function revealMysteryAnswer() {
  ['H', 'He', 'Na', 'Ca', 'Fe'].forEach(sym => {
    const cb = document.getElementById('mysteryCheck' + sym);
    if (cb) cb.checked = mysteryActiveStar.elements.includes(sym);
  });
  const fb = document.getElementById('specMysteryFeedback');
  if (fb) {
    fb.className = 'mystery-feedback show hint';
    fb.innerHTML = `💡 <strong>เฉลย ${mysteryActiveStar.name}:</strong> ประกอบด้วยธาตุ <strong>${mysteryActiveStar.elements.map(s => `${SPEC_ELEMENTS[s].name} (${s})`).join(', ')}</strong><br />${mysteryActiveStar.hint}`;
  }
}

// =========================================
// REDSHIFT & BLUESHIFT DOPPLER SIMULATOR
// =========================================
const DOPPLER_W = 760;
const DOPPLER_WAVE_H = 220;
const DOPPLER_SPEC_H = 190;
const SPEED_OF_LIGHT_KMS = 299792.458;

const DOPPLER_MAIN_LINE = {
  H: { nm: 486.1, label: 'Hβ' },
  Na: { nm: 589.0, label: 'Na D₂' },
  Ca: { nm: 422.7, label: 'Ca I' }
};

let dopplerBeta = 0.10; // v / c
let dopplerElement = 'H';
let dopplerRafId = null;
let dopplerLastTime = 0;
let dopplerStarX = 410;
let dopplerEmitAccum = 0;
let dopplerWaveRings = [];
let dopplerListenersAttached = false;
let dopplerPaused = false;
let dopplerAnimSpeed = 0.45;
let dopplerSimTime = 0;

function calcDopplerShift(beta) {
  const b = Math.max(-0.25, Math.min(0.25, beta));
  const z = Math.sqrt((1 + b) / (1 - b)) - 1;
  const vKms = b * SPEED_OF_LIGHT_KMS;
  return { beta: b, z, vKms };
}

function seedDopplerRings() {
  dopplerWaveRings = [];
  dopplerEmitAccum = 0;
  const cVis = 95;
  const emitInt = 0.44;
  const vVis = dopplerBeta * 160;
  const orbitMode = document.getElementById('dopplerOrbitToggle')?.checked ?? false;
  const startY = orbitMode ? 116 + 28 * Math.cos(dopplerSimTime * 0.9) : 116;

  for (let k = 1; k <= 5; k++) {
    const age = k * emitInt;
    dopplerWaveRings.push({
      x: orbitMode ? dopplerStarX : dopplerStarX - age * vVis,
      y: startY,
      r: 10 + age * cVis
    });
  }
}

function toggleDopplerPause() {
  dopplerPaused = !dopplerPaused;
  const btn = document.getElementById('dopplerPlayPauseBtn');
  if (btn) {
    btn.textContent = dopplerPaused ? '▶ เล่นต่อ' : '⏸ หยุดภาพ (วิเคราะห์)';
  }
  dopplerLastTime = performance.now();
  renderDopplerWave(dopplerLastTime, 0);
}

function stepDopplerFrame() {
  dopplerPaused = true;
  const btn = document.getElementById('dopplerPlayPauseBtn');
  if (btn) btn.textContent = '▶ เล่นต่อ';
  renderDopplerWave(performance.now(), 0.22);
}

function resetDopplerWaves() {
  dopplerStarX = 410;
  seedDopplerRings();
  dopplerLastTime = performance.now();
  renderDopplerWave(dopplerLastTime, 0);
}

function setDopplerPreset(beta) {
  const orbitCb = document.getElementById('dopplerOrbitToggle');
  if (orbitCb) orbitCb.checked = false;
  dopplerBeta = beta;
  const slider = document.getElementById('dopplerVelSlider');
  if (slider) slider.value = beta.toFixed(3);

  document.querySelectorAll('.doppler-preset-btn').forEach(btn => {
    btn.classList.toggle('active', Math.abs(parseFloat(btn.dataset.beta) - beta) < 1e-4);
  });

  dopplerStarX = 410;
  seedDopplerRings();
  updateDopplerUI();
  drawDopplerSpectrum();
  renderDopplerWave(performance.now(), 0);
}

function setDopplerElement(elKey) {
  if (!DOPPLER_MAIN_LINE[elKey]) return;
  dopplerElement = elKey;
  document.querySelectorAll('[data-doppler-el]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.dopplerEl === elKey);
  });
  updateDopplerUI();
  drawDopplerSpectrum();
}

function updateDopplerUI() {
  const { beta, z, vKms } = calcDopplerShift(dopplerBeta);
  const absBeta = Math.abs(beta);
  const main = DOPPLER_MAIN_LINE[dopplerElement] || DOPPLER_MAIN_LINE.H;
  const lambda0 = main.nm;
  const lambdaObs = lambda0 * (1 + z);
  const deltaLambda = lambdaObs - lambda0;

  let modeClass = 'is-rest';
  let badgeText = '⚪ หยุดนิ่ง (0 km/s)';
  let dirText = 'ไม่มีการเลื่อน (λobs = λ₀)';
  if (beta < -0.0002) {
    modeClass = 'is-blue';
    badgeText = absBeta < 0.005 ? `🔵 Blueshift (${Math.round(vKms).toLocaleString('en-US')} km/s)` : `🔵 Blueshift (${beta.toFixed(3)}c)`;
    dirText = 'เคลื่อนที่เข้าหาโลก (Blueshift)';
  } else if (beta > 0.0002) {
    modeClass = 'is-red';
    badgeText = absBeta < 0.005 ? `🔴 Redshift (+${Math.round(vKms).toLocaleString('en-US')} km/s)` : `🔴 Redshift (+${beta.toFixed(3)}c)`;
    dirText = 'เคลื่อนที่ออกจากโลก (Redshift)';
  }

  const badge = document.getElementById('dopplerModeBadge');
  if (badge) {
    badge.className = `doppler-badge ${modeClass}`;
    badge.textContent = badgeText;
  }

  const vSign = vKms > 0.5 ? '+' : '';
  const zSign = z > 0.00001 ? '+' : '';
  const elV = document.getElementById('dopplerStatV');
  const elZ = document.getElementById('dopplerStatZ');
  const elLine = document.getElementById('dopplerStatLine');
  const elDir = document.getElementById('dopplerStatDir');

  if (elV) elV.textContent = `${vSign}${Math.round(vKms).toLocaleString('en-US')} km/s (${vSign}${beta.toFixed(3)}c)`;
  if (elZ) elZ.textContent = `${zSign}${z.toFixed(4)}`;
  if (elLine) elLine.textContent = `${main.label}: ${lambda0.toFixed(1)} → ${lambdaObs.toFixed(1)} nm`;
  if (elDir) elDir.textContent = dirText;

  const worked = document.getElementById('dopplerWorkedCalc');
  if (worked) {
    const dSign = deltaLambda >= 0 ? '+' : '';
    const zApprox = beta;
    worked.innerHTML = `
      <div class="worked-title">📝 การคำนวณค่าเรดชิฟต์และความเร็วจากเส้น <strong>${main.label}</strong> ของธาตุ ${SPEC_ELEMENTS[dopplerElement].name} (${dopplerElement})</div>
      <ol class="worked-steps">
        <li><span class="worked-step-num">1</span> หาผลต่างความยาวคลื่น (Δλ): <code>Δλ = λ<sub>obs</sub> − λ<sub>0</sub> = ${lambdaObs.toFixed(2)} − ${lambda0.toFixed(2)} = ${dSign}${deltaLambda.toFixed(2)} nm</code></li>
        <li><span class="worked-step-num">2</span> คำนวณค่าเรดชิฟต์ (z): <code>z = Δλ / λ<sub>0</sub> = ${dSign}${deltaLambda.toFixed(2)} / ${lambda0.toFixed(2)} = ${zSign}${z.toFixed(4)}</code></li>
        <li><span class="worked-step-num">3</span> คำนวณความเร็วตามแนวสายตา: <code>v = ${vSign}${Math.round(vKms).toLocaleString('en-US')} km/s</code> (ประมาณเชิงเส้น v ≈ z·c = ${zApprox >= 0 ? '+' : ''}${Math.round(z * SPEED_OF_LIGHT_KMS).toLocaleString('en-US')} km/s)</li>
      </ol>
    `;
  }
}

function initOrResumeDopplerSim() {
  const waveCanvas = document.getElementById('dopplerWaveCanvas');
  const specCanvas = document.getElementById('dopplerSpecCanvas');
  if (!waveCanvas || !specCanvas) return;

  if (!dopplerListenersAttached) {
    dopplerListenersAttached = true;

    const slider = document.getElementById('dopplerVelSlider');
    if (slider) {
      slider.addEventListener('input', () => {
        const orbitCb = document.getElementById('dopplerOrbitToggle');
        if (orbitCb) orbitCb.checked = false;
        dopplerBeta = parseFloat(slider.value);
        document.querySelectorAll('.doppler-preset-btn').forEach(btn => {
          btn.classList.toggle('active', Math.abs(parseFloat(btn.dataset.beta) - dopplerBeta) < 1e-4);
        });
        updateDopplerUI();
        drawDopplerSpectrum();
        if (dopplerPaused) renderDopplerWave(performance.now(), 0);
      });
    }

    const speedSlider = document.getElementById('dopplerAnimSpeedSlider');
    if (speedSlider) {
      speedSlider.addEventListener('input', () => {
        dopplerAnimSpeed = parseFloat(speedSlider.value);
        const valEl = document.getElementById('dopplerAnimSpeedVal');
        if (valEl) valEl.textContent = dopplerAnimSpeed.toFixed(2) + 'x';
      });
    }

    const orbitCb = document.getElementById('dopplerOrbitToggle');
    if (orbitCb) {
      orbitCb.addEventListener('change', () => {
        dopplerStarX = 410;
        seedDopplerRings();
        if (dopplerPaused) renderDopplerWave(performance.now(), 0);
      });
    }
  }

  if (dopplerWaveRings.length === 0) seedDopplerRings();
  updateDopplerUI();
  drawDopplerSpectrum();
  startDopplerLoop();
}

function pauseDopplerLoopOnly() {
  if (dopplerRafId !== null) {
    cancelAnimationFrame(dopplerRafId);
    dopplerRafId = null;
  }
}

function startDopplerLoop() {
  if (dopplerRafId !== null) return;
  dopplerLastTime = performance.now();
  function tick(now) {
    const panel = document.getElementById('panel-spectrum');
    if (!panel || !panel.classList.contains('active')) {
      dopplerRafId = null;
      return;
    }
    renderDopplerWave(now);
    dopplerRafId = requestAnimationFrame(tick);
  }
  dopplerRafId = requestAnimationFrame(tick);
}

function renderDopplerWave(now, forcedSimDt) {
  const canvas = document.getElementById('dopplerWaveCanvas');
  if (!canvas) return;
  const ctx = setupHiDPICanvas(canvas, DOPPLER_W, DOPPLER_WAVE_H);

  let simDt = 0;
  if (typeof forcedSimDt === 'number') {
    simDt = forcedSimDt;
  } else if (!dopplerPaused) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - dopplerLastTime) / 1000));
    simDt = rawDt * dopplerAnimSpeed;
  }
  dopplerLastTime = now;
  dopplerSimTime += simDt;

  const orbitMode = document.getElementById('dopplerOrbitToggle')?.checked ?? false;
  const earthX = 76;
  const cy = 116;
  let starY = cy;

  if (orbitMode) {
    const angle = dopplerSimTime * 0.9;
    dopplerBeta = 0.14 * Math.cos(angle);
    dopplerStarX = 395 + 110 * Math.sin(angle);
    starY = cy + 28 * Math.cos(angle);
    if (simDt > 0) {
      const slider = document.getElementById('dopplerVelSlider');
      if (slider) slider.value = dopplerBeta.toFixed(3);
      updateDopplerUI();
      drawDopplerSpectrum();
    }
  } else if (simDt > 0) {
    // Visual star motion scaled so wavefront speed (95 px/s) > star speed (max 32 px/s)
    const visualSpeed = dopplerBeta * 160;
    dopplerStarX += visualSpeed * simDt;
    if (dopplerStarX > 520) {
      dopplerStarX = 275;
      seedDopplerRings();
    } else if (dopplerStarX < 235) {
      dopplerStarX = 485;
      seedDopplerRings();
    }
  }

  // Emit periodic circular light wavefronts from star position
  const cVis = 95;
  if (simDt > 0) {
    dopplerEmitAccum += simDt;
    if (dopplerEmitAccum >= 0.44) {
      dopplerEmitAccum -= 0.44;
      dopplerWaveRings.push({ x: dopplerStarX, y: starY, r: 10 });
    }
    for (let i = dopplerWaveRings.length - 1; i >= 0; i--) {
      dopplerWaveRings[i].r += cVis * simDt;
      if (dopplerWaveRings[i].r > 470) dopplerWaveRings.splice(i, 1);
    }
  }

  // Background
  const bg = ctx.createLinearGradient(0, 0, DOPPLER_W, DOPPLER_WAVE_H);
  bg.addColorStop(0, '#070b1a');
  bg.addColorStop(1, '#101633');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, DOPPLER_W, DOPPLER_WAVE_H);

  // Subtle line-of-sight axis
  ctx.save();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(earthX + 26, cy); ctx.lineTo(540, cy); ctx.stroke();
  ctx.restore();

  // Draw expanding wavefronts
  const shiftColor = dopplerBeta < -0.002 ? '#38bdf8' : dopplerBeta > 0.002 ? '#f87171' : '#e2e8f0';
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 565, DOPPLER_WAVE_H);
  ctx.clip();
  dopplerWaveRings.forEach(ring => {
    const alpha = Math.max(0.1, 0.78 * (1 - ring.r / 470));
    ctx.strokeStyle = shiftColor;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();

  // Orbit path ring if orbitMode
  if (orbitMode) {
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.ellipse(395, cy, 110, 28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Earth + Telescope Observer on the left
  const earthG = ctx.createRadialGradient(earthX - 6, cy - 6, 3, earthX, cy, 22);
  earthG.addColorStop(0, '#60a5fa');
  earthG.addColorStop(0.65, '#2563eb');
  earthG.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = earthG;
  ctx.beginPath(); ctx.arc(earthX, cy, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4ade80';
  ctx.beginPath(); ctx.arc(earthX - 5, cy - 4, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(earthX + 6, cy + 5, 5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 12px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌍 โลก (ผู้สังเกต)', earthX, cy + 38);

  // Moving Star
  const starGlow = ctx.createRadialGradient(dopplerStarX, starY, 3, dopplerStarX, starY, 30);
  starGlow.addColorStop(0, '#ffffff');
  starGlow.addColorStop(0.4, shiftColor);
  starGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = starGlow;
  ctx.beginPath(); ctx.arc(dopplerStarX, starY, 30, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#fde68a';
  ctx.beginPath(); ctx.arc(dopplerStarX, starY, 13, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 11px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('⭐ ดาวฤกษ์', dopplerStarX, starY + 28);

  // Velocity vector arrow on star
  if (Math.abs(dopplerBeta) > 0.002) {
    const dir = dopplerBeta > 0 ? 1 : -1;
    const len = 24 + Math.min(36, Math.abs(dopplerBeta) * 180);
    drawMiniArrow(ctx, dopplerStarX + dir * 16, starY - 22, dopplerStarX + dir * (16 + len), starY - 22, shiftColor);
    ctx.fillStyle = shiftColor;
    ctx.font = 'bold 11px Sarabun, sans-serif';
    ctx.fillText(dopplerBeta < 0 ? 'เข้าหา (v < 0)' : 'ออกห่าง (v > 0)', dopplerStarX + dir * (16 + len * 0.5), starY - 30);
  }

  // Paused analysis overlay & Earth-side wavelength bracket
  if (dopplerPaused) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.4;
    ctx.fillRect(14, 12, 162, 24);
    ctx.strokeRect(14, 12, 162, 24);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 11px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⏸ หยุดภาพเพื่อวิเคราะห์', 95, 28);

    // Bracket consecutive Earth-side wavefront crossings along line of sight
    const leftCrossings = dopplerWaveRings
      .map(rg => rg.x - rg.r)
      .filter(lx => lx > earthX + 26 && lx < dopplerStarX - 18)
      .sort((a, b) => a - b);
    if (leftCrossings.length >= 2) {
      const xA = leftCrossings[leftCrossings.length - 2];
      const xB = leftCrossings[leftCrossings.length - 1];
      const byBr = cy + 56;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(xA, byBr - 6); ctx.lineTo(xA, byBr); ctx.lineTo(xB, byBr); ctx.lineTo(xB, byBr - 6);
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 10px Sarabun, sans-serif';
      ctx.fillText('λobs', (xA + xB) / 2, byBr + 14);
    }
    ctx.restore();
  }

  // Right-side Waveform Comparison Inset (Rest vs Observed)
  const bx = 576, by = 18, bw = 170, bh = 184;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.2;
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeRect(bx, by, bw, bh);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 11px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('เปรียบเทียบความยาวคลื่นแสง', bx + bw / 2, by + 18);

  // Rest wave (top)
  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px Sarabun, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('คลื่นขณะหยุดนิ่ง (λ₀)', bx + 12, by + 42);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i <= 144; i++) {
    const px = bx + 13 + i;
    const py = by + 68 + Math.sin(i * 0.22 - dopplerSimTime * 3.0) * 14;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Shifted wave (bottom)
  const { z } = calcDopplerShift(dopplerBeta);
  const kObs = 0.22 / Math.max(0.75, 1 + z);
  ctx.fillStyle = shiftColor;
  ctx.fillText(z < -0.001 ? 'คลื่นบีบอัด (λobs < λ₀)' : z > 0.001 ? 'คลื่นยืดออก (λobs > λ₀)' : 'คลื่นที่วัดได้ (λobs = λ₀)', bx + 12, by + 114);
  ctx.strokeStyle = shiftColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let i = 0; i <= 144; i++) {
    const px = bx + 13 + i;
    const py = by + 142 + Math.sin(i * kObs - dopplerSimTime * 3.0) * 14;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '10px Sarabun, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`z = ${z >= 0 ? '+' : ''}${z.toFixed(4)}`, bx + bw / 2, by + 174);
}

function drawDopplerSpectrum() {
  const canvas = document.getElementById('dopplerSpecCanvas');
  if (!canvas) return;
  const ctx = setupHiDPICanvas(canvas, DOPPLER_W, DOPPLER_SPEC_H);
  const el = SPEC_ELEMENTS[dopplerElement] || SPEC_ELEMENTS.H;
  const { z } = calcDopplerShift(dopplerBeta);

  ctx.fillStyle = '#070b1a';
  ctx.fillRect(0, 0, DOPPLER_W, DOPPLER_SPEC_H);

  const padL = 34;
  const plotW = DOPPLER_W - 68;

  // 1. Rest spectrum (top)
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 11px Sarabun, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`สเปกตรัมอ้างอิงขณะหยุดนิ่ง (Rest Frame — ${el.name} ${el.symbol})`, padL, 18);

  drawContinuousSpectrumBar(ctx, padL, 24, plotW, 48);
  drawAbsorptionLines(ctx, el.lines, padL, plotW, 24, 48);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(padL, 24, plotW, 48);

  // 2. Wavelength axis & shift arrows in middle
  const axisY = 92;
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(padL, axisY); ctx.lineTo(padL + plotW, axisY); ctx.stroke();

  [400, 450, 500, 550, 600, 650, 700].forEach(nm => {
    const tx = nmToSpecX(nm, padL, plotW);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px Sarabun, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${nm}`, tx, axisY + 4);
  });

  // 3. Observed shifted spectrum (bottom)
  const shiftLabel = z < -0.0005 ? 'เลื่อนไปทางน้ำเงิน (Blueshift)' : z > 0.0005 ? 'เลื่อนไปทางแดง (Redshift)' : 'ไม่เลื่อน (หยุดนิ่ง)';
  ctx.fillStyle = z < -0.0005 ? '#7dd3fc' : z > 0.0005 ? '#fca5a5' : '#cbd5e1';
  ctx.font = 'bold 11px Sarabun, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`สเปกตรัมที่ตรวจวัดได้จากดาว (Observed — ${shiftLabel})`, padL, 118);

  drawContinuousSpectrumBar(ctx, padL, 124, plotW, 48);
  const shiftedLines = el.lines
    .map(l => ({ nm: l.nm * (1 + z), w: l.w, name: l.name }))
    .filter(l => l.nm >= SPEC_NM_MIN && l.nm <= SPEC_NM_MAX);
  drawAbsorptionLines(ctx, shiftedLines, padL, plotW, 124, 48);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(padL, 124, plotW, 48);

  // Draw shift vectors connecting rest -> observed
  const arrowCol = z < -0.0005 ? '#38bdf8' : z > 0.0005 ? '#f87171' : '#94a3b8';
  el.lines.forEach(l => {
    const x0 = nmToSpecX(l.nm, padL, plotW);
    const obsNm = l.nm * (1 + z);
    const x1 = nmToSpecX(Math.max(SPEC_NM_MIN, Math.min(SPEC_NM_MAX, obsNm)), padL, plotW);

    ctx.save();
    ctx.strokeStyle = arrowCol;
    ctx.globalAlpha = 0.72;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x0, 72);
    ctx.lineTo(x1, 124);
    ctx.stroke();
    ctx.restore();

    if (Math.abs(x1 - x0) > 8 && obsNm >= SPEC_NM_MIN && obsNm <= SPEC_NM_MAX) {
      drawMiniArrow(ctx, x0, 104, x1, 104, arrowCol);
    }
  });

  // Edge indicator if any line shifted beyond 380 or 720 nm
  if (el.lines.some(l => l.nm * (1 + z) > SPEC_NM_MAX)) {
    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 10px Sarabun, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('→ IR (>720 nm)', padL + plotW, 184);
  }
  if (el.lines.some(l => l.nm * (1 + z) < SPEC_NM_MIN)) {
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 10px Sarabun, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('← UV (<380 nm)', padL, 184);
  }
}

// Draw active canvases on page load
window.addEventListener('load', () => {
  const specPanel = document.getElementById('panel-spectrum');
  if (specPanel && specPanel.classList.contains('active')) {
    initOrResumeSpecLab();
    initOrResumeDopplerSim();
  }
  const hrPanel = document.getElementById('panel-hr');
  if (hrPanel && hrPanel.classList.contains('active')) {
    initOrRedrawHR();
  }
  const lifePanel = document.getElementById('panel-lifecycle');
  if (lifePanel && lifePanel.classList.contains('active')) {
    initOrResumeEvoSim();
  }
});
