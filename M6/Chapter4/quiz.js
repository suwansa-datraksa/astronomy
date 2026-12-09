// ===== QUIZ DATA =====
const QUIZ_SETS = {
  1: [
    {
      q: "เทคโนโลยีอวกาศ (Space Technology) คืออะไร?",
      choices: [
        "เทคโนโลยีที่ใช้สำรวจมหาสมุทรลึกและระบบนิเวศทางทะเล",
        "เทคโนโลยีที่พัฒนาขึ้นเพื่อสำรวจอวกาศหรือศึกษาโลกจากอวกาศ",
        "เทคโนโลยีด้านการสื่อสารโทรคมนาคมเฉพาะบนโลก",
        "เทคโนโลยีที่ใช้ในการก่อสร้างอาคารสูงและโครงสร้างขนาดใหญ่"
      ],
      ans: 1,
      explain: "เทคโนโลยีอวกาศ (Space Technology) คือ เทคโนโลยีที่พัฒนาขึ้นเพื่อใช้ในการสำรวจอวกาศ หรือใช้ศึกษาโลกของเราจากอวกาศ โดยอาศัยความรู้พื้นฐานด้านฟิสิกส์ เคมี วิศวกรรมศาสตร์ และคณิตศาสตร์"
    },
    {
      q: "กล้องโทรทรรศน์ประเภทใดที่เหมาะสมที่สุดสำหรับการศึกษาดาวฤกษ์ที่กำลังก่อตัวใหม่ซึ่งถูกบังด้วยฝุ่นแก๊สหนาทึบ?",
      choices: [
        "กล้องโทรทรรศน์ช่วงคลื่นแสง (Visible Light)",
        "กล้องโทรทรรศน์วิทยุ (Radio)",
        "กล้องโทรทรรศน์อินฟราเรด (Infrared)",
        "กล้องโทรทรรศน์รังสีเอกซ์ (X-ray)"
      ],
      ans: 2,
      explain: "กล้องโทรทรรศน์อินฟราเรดสามารถตรวจจับวัตถุที่มีอุณหภูมิต่ำ และมีความสามารถในการทะลุผ่านฝุ่นแก๊สหนาทึบที่คลื่นแสงผ่านไม่ได้ ตัวอย่างเช่น กล้องอวกาศสปิตเซอร์และกล้อง JWST"
    },
    {
      q: "ดาวเทียมในวงโคจรค้างฟ้า (GEO) อยู่ที่ความสูงประมาณเท่าไร?",
      choices: [
        "160 – 2,000 กิโลเมตร",
        "2,000 – 10,000 กิโลเมตร",
        "35,780 กิโลเมตร",
        "100,000 กิโลเมตร"
      ],
      ans: 2,
      explain: "วงโคจรค้างฟ้า (GEO - Geostationary Orbit) อยู่ที่ความสูงประมาณ 35,780 กิโลเมตร ดาวเทียมในวงโคจรนี้จะหมุนไปพร้อมกับโลก ทำให้ดูเหมือนลอยนิ่งอยู่บนตำแหน่งเดิมตลอดเวลา เหมาะสำหรับการสื่อสารและพยากรณ์อากาศ"
    },
    {
      q: "ความเร็วหลุดพ้น (Escape Velocity) จากโลกมีค่าประมาณเท่าใด?",
      choices: [
        "7.9 กม./วินาที",
        "11.2 กม./วินาที",
        "15.5 กม./วินาที",
        "29.8 กม./วินาที"
      ],
      ans: 1,
      explain: "ความเร็วหลุดพ้น (Escape Velocity) จากโลกมีค่าประมาณ 11.2 กิโลเมตร/วินาที (ประมาณ 40,320 กม./ชม.) นี่คือความเร็วขั้นต่ำที่วัตถุต้องการเพื่อหนีออกจากแรงโน้มถ่วงของโลกได้"
    },
    {
      q: "กล้องโทรทรรศน์วิทยุขนาดใหญ่ที่สุดในโลก (FAST) ใช้ตรวจจับสิ่งใดเป็นหลัก?",
      choices: [
        "แสงที่มองเห็นได้จากดาวเคราะห์ในระบบสุริยะ",
        "รังสีเอกซ์จากหลุมดำมวลยวดยิ่ง",
        "คลื่นวิทยุจากวัตถุไกล เช่น ซูเปอร์โนวา และสัญญาณจากอวกาศ",
        "รังสีอัลตราไวโอเลตจากดาวฤกษ์อุณหภูมิสูง"
      ],
      ans: 2,
      explain: "กล้องโทรทรรศน์วิทยุ FAST (Five-hundred-meter Aperture Spherical Telescope) ใช้ตรวจจับคลื่นวิทยุและไมโครเวฟจากวัตถุที่อยู่ไกล เช่น ซูเปอร์โนวา หลุมดำ และไมโครเวฟพื้นหลังจักรวาล (CMB)"
    },
    {
      q: "เทคโนโลยีแอโรเจล (Aerogel) ที่พัฒนาจากงานอวกาศ ปัจจุบันนำมาใช้ในด้านใด?",
      choices: [
        "ทำชุดดำน้ำลึกและชุดป้องกันความดัน",
        "ทำชุดนักดับเพลิงและชุดแข่งรถเนื่องจากทนความร้อนสูง",
        "ผลิตอาหารแห้งเพื่อการอนุรักษ์",
        "ผลิตเลนส์กล้องโทรทรรศน์ขนาดใหญ่"
      ],
      ans: 1,
      explain: "แอโรเจล (Aerogel) เป็นวัสดุโปร่งแสงที่มีรูพรุน มีความสามารถทนความร้อนสูงมาก จึงนำมาใช้ทำชุดนักดับเพลิงและชุดแข่งรถ รวมถึงวัสดุฉนวนกันความร้อนในอาคาร"
    },
    {
      q: "สถานีอวกาศนานาชาติ (ISS) มีประโยชน์หลักในด้านใด?",
      choices: [
        "เป็นฐานปล่อยจรวดไปยังดาวเคราะห์ดวงอื่น",
        "เป็นห้องปฏิบัติการวิจัยวิทยาศาสตร์ในสภาพไร้น้ำหนัก",
        "เป็นสถานีรับส่งสัญญาณโทรคมนาคมระดับโลก",
        "เป็นแหล่งเก็บสำรองเชื้อเพลิงสำหรับยานอวกาศ"
      ],
      ans: 1,
      explain: "สถานีอวกาศนานาชาติ (ISS) ทำหน้าที่เป็นห้องปฏิบัติการวิทยาศาสตร์ในสภาพไร้น้ำหนัก ใช้ศึกษาวิจัยด้านการแพทย์ (เช่น การโตของผลึกโปรตีนเพื่อพัฒนายา) วิศวกรรม และผลกระทบของการอยู่ในอวกาศต่อร่างกายมนุษย์"
    },
    {
      q: "เครื่องวัดอุณหภูมิทางหู (Ear Thermometer) พัฒนามาจากเทคโนโลยีอวกาศประเภทใด?",
      choices: [
        "เทคโนโลยีเรดาร์ติดตามยานอวกาศ",
        "เทคโนโลยีอินฟราเรดที่ใช้วัดอุณหภูมิดาวฤกษ์",
        "เทคโนโลยีเลเซอร์สื่อสารระหว่างยานกับโลก",
        "เทคโนโลยีกล้องดิจิทัลบันทึกภาพดวงจันทร์"
      ],
      ans: 1,
      explain: "เครื่องวัดอุณหภูมิทางหูใช้เทคโนโลยีอินฟราเรดเดียวกับที่นักดาราศาสตร์ใช้วัดอุณหภูมิของดาวฤกษ์ในอวกาศ โดยตรวจจับรังสีอินฟราเรดที่แผ่ออกมาจากเยื่อแก้วหู"
    },
    {
      q: "ดาวเทียม GPS ทำงานอยู่ในวงโคจรระดับใด?",
      choices: [
        "วงโคจรใกล้โลก (LEO)",
        "วงโคจรระดับกลาง (MEO)",
        "วงโคจรค้างฟ้า (GEO)",
        "วงโคจรขั้วโลก (Polar Orbit)"
      ],
      ans: 1,
      explain: "ดาวเทียม GPS ทำงานอยู่ในวงโคจรระดับกลาง (MEO) ที่ความสูง 2,000–35,780 กม. โดยต้องมีดาวเทียมอย่างน้อย 24 ดวงทำงานร่วมกันใน 6 ระนาบวงโคจร เพื่อให้สามารถหาตำแหน่งได้ทั่วโลกตลอดเวลา"
    },
    {
      q: "โฟมนิ่ม (Temper Foam / Memory Foam) ที่พัฒนาจากเบาะรองนั่งนักบินอวกาศ ปัจจุบันนิยมใช้ในด้านใด?",
      choices: [
        "ทำชุดกันกระสุนและชุดเกราะป้องกัน",
        "ทำวัสดุผนังห้องเย็นและฉนวนกันความร้อน",
        "ทำที่นอนและหมอนสุขภาพ ป้องกันแผลกดทับ",
        "ทำพื้นรองเท้าสำหรับนักกีฬา"
      ],
      ans: 2,
      explain: "โฟมนิ่ม (Temper Foam) พัฒนาขึ้นเพื่อลดแรงกระแทกให้นักบินอวกาศขณะปล่อยและลงจอด ปัจจุบันนำมาใช้ทำที่นอนและหมอนสุขภาพสำหรับผู้ป่วยอัมพาตเพื่อป้องกันแผลกดทับ"
    }
  ],
  2: [
    {
      q: "กล้องโทรทรรศน์อวกาศเจมส์ เว็บบ์ (JWST) ทำงานในช่วงความยาวคลื่นใดเป็นหลัก?",
      choices: [
        "ช่วงคลื่นแสงที่มองเห็นได้ (Visible Light)",
        "ช่วงคลื่นวิทยุ (Radio)",
        "ช่วงคลื่นอินฟราเรด (Infrared)",
        "ช่วงคลื่นรังสีเอกซ์ (X-ray)"
      ],
      ans: 2,
      explain: "JWST ทำงานในช่วงคลื่นอินฟราเรดเป็นหลัก ทำให้สามารถมองทะลุกลุ่มฝุ่นและตรวจจับแสงจากกาแล็กซีที่เกิดขึ้นเร็วมากหลังบิกแบง (เนื่องจากการขยายตัวของจักรวาลทำให้แสงถูก redshift เป็นอินฟราเรด)"
    },
    {
      q: "โครงการ Artemis ของ NASA มีเป้าหมายหลักคืออะไร?",
      choices: [
        "ส่งยานสำรวจไปยังดาวพฤหัสบดีเพื่อศึกษาพาย",
        "พามนุษย์กลับไปเหยียบดวงจันทร์และสร้างฐานที่มั่นถาวรเพื่อเดินทางต่อไปดาวอังคาร",
        "ส่งนักบินอวกาศไปยังสถานีอวกาศนานาชาติเป็นประจำ",
        "ศึกษาบรรยากาศดาวศุกร์ด้วยยานอวกาศหุ่นยนต์"
      ],
      ans: 1,
      explain: "โครงการ Artemis มีเป้าหมายพามนุษย์กลับไปเหยียบดวงจันทร์อีกครั้ง และสร้างฐานที่มั่นถาวรบนดวงจันทร์ เพื่อใช้เป็นจุดส่งต่อในการเดินทางไปสำรวจดาวอังคารในอนาคต Artemis II ประสบความสำเร็จในปี 2026"
    },
    {
      q: "ยาน Perseverance ของ NASA ลงจอดบนดาวอังคารที่บริเวณใด?",
      choices: [
        "Valles Marineris",
        "Olympus Mons",
        "Jezero Crater",
        "Hellas Planitia"
      ],
      ans: 2,
      explain: "ยาน Perseverance ลงจอดใน Jezero Crater (หลุมอุกกาบาตเจเซโร) ซึ่งคาดว่าเคยเป็นทะเลสาบและสามเหลี่ยมปากแม่น้ำในอดีต จึงมีโอกาสสูงที่จะพบร่องรอยสิ่งมีชีวิตโบราณ"
    },
    {
      q: "เครือข่ายดาวเทียม Starlink ของ SpaceX ทำงานในวงโคจรระดับใด และมีจุดประสงค์หลักอะไร?",
      choices: [
        "GEO เพื่อให้บริการโทรทัศน์ดาวเทียม",
        "LEO เพื่อให้บริการอินเทอร์เน็ตความเร็วสูงทั่วโลก",
        "MEO เพื่อให้บริการ GPS แม่นยำสูง",
        "Polar Orbit เพื่อสังเกตการณ์สภาพอากาศ"
      ],
      ans: 1,
      explain: "Starlink ใช้ดาวเทียมจำนวนมากในวงโคจรใกล้โลก (LEO) ที่ความสูงประมาณ 550 กม. เพื่อให้บริการอินเทอร์เน็ตความเร็วสูงและมีความหน่วงต่ำ ครอบคลุมพื้นที่ห่างไกลทั่วโลก"
    },
    {
      q: "กล้องโทรทรรศน์รังสีเอกซ์ (X-ray Telescope) ใช้ศึกษาวัตถุท้องฟ้าประเภทใดเป็นหลัก?",
      choices: [
        "ดาวเคราะห์หินขนาดเล็กในระบบสุริยะ",
        "ดาวนิวตรอนและหลุมดำในใจกลางกาแล็กซี",
        "เนบิวลาอุณหภูมิต่ำและเมฆระหว่างดาว",
        "ดาวเคราะห์นอกระบบสุริยะที่มีบรรยากาศ"
      ],
      ans: 1,
      explain: "กล้องโทรทรรศน์รังสีเอกซ์ เช่น กล้องจันทรา (Chandra) ใช้ศึกษาวัตถุที่มีอุณหภูมิสูงมากหรือมีสนามโน้มถ่วงรุนแรง เช่น ดาวนิวตรอน หลุมดำมวลยวดยิ่งในใจกลางกาแล็กซี และกาแล็กซีที่ชนกัน"
    },
    {
      q: "CMOS Image Sensor ในกล้องสมาร์ทโฟนมีต้นกำเนิดจากเทคโนโลยีอวกาศใด?",
      choices: [
        "ระบบเรดาร์ติดตามยานอวกาศของ NASA",
        "ระบบดิจิทัลบันทึกภาพดวงจันทร์ของ NASA",
        "ระบบสื่อสารด้วยเลเซอร์ระหว่างยานกับโลก",
        "ระบบเซ็นเซอร์วัดรังสีในสถานีอวกาศ"
      ],
      ans: 1,
      explain: "เซ็นเซอร์ภาพ CMOS (Complementary Metal-Oxide-Semiconductor) ที่ใช้ในกล้องดิจิทัลและสมาร์ทโฟน พัฒนามาจากงานวิจัยของ JPL/NASA เพื่อสร้างระบบถ่ายภาพขนาดเล็กสำหรับภารกิจสำรวจดวงจันทร์"
    },
    {
      q: "การทำแห้งเยือกแข็งแบบสุญญากาศ (Freeze Drying) ที่พัฒนาเพื่อโปรแกรมอวกาศมีข้อดีหลักอะไร?",
      choices: [
        "ทำให้อาหารสุกเร็วขึ้นและลดเวลาในการปรุง",
        "ทำให้อาหารน้ำหนักเบา อายุยาวนาน และคงคุณค่าสารอาหารไว้ครบถ้วน",
        "เพิ่มรสชาติและสีสันของอาหารให้ดีขึ้น",
        "ลดต้นทุนการผลิตอาหารสำเร็จรูปลงได้ครึ่งหนึ่ง"
      ],
      ans: 1,
      explain: "การทำแห้งเยือกแข็งแบบสุญญากาศ (Freeze Drying) ช่วยให้อาหารมีน้ำหนักเบา (สะดวกสำหรับการขนส่งในอวกาศ) มีอายุยาวนานหลายปี และยังคงรักษาคุณค่าสารอาหาร วิตามิน และรสชาติไว้ได้เกือบสมบูรณ์"
    },
    {
      q: "กล้องโทรทรรศน์ฮับเบิล (Hubble Space Telescope) ส่วนใหญ่ทำงานในช่วงคลื่นใด?",
      choices: [
        "คลื่นวิทยุและไมโครเวฟ",
        "แสงที่มองเห็นได้และอัลตราไวโอเลต",
        "อินฟราเรดความยาวคลื่นยาวมาก",
        "รังสีเอกซ์และแกมมา"
      ],
      ans: 1,
      explain: "กล้องฮับเบิลทำงานในช่วงคลื่นแสงที่มองเห็นได้ (Visible) และอัลตราไวโอเลต (UV) เป็นหลัก ทำให้สามารถศึกษาสสารระหว่างดาว เนบิวลา และวัตถุที่มีอุณหภูมิสูงได้อย่างละเอียด"
    },
    {
      q: "เครื่องปั๊มหัวใจเทียม (Artificial Heart Pump) ที่พัฒนาจากเทคโนโลยีอวกาศ อาศัยหลักการใด?",
      choices: [
        "หลักการบีบตัวของกล้ามเนื้อเทียมจากวัสดุ SMA",
        "หลักการไหลของเชื้อเพลิงเหลวในระบบจรวด",
        "หลักการแม่เหล็กไฟฟ้าจากระบบนำทางยานอวกาศ",
        "หลักการความดันอากาศจากระบบดำรงชีพบนสถานีอวกาศ"
      ],
      ans: 1,
      explain: "เครื่องปั๊มหัวใจเทียมพัฒนาโดยนำความรู้ด้านพลศาสตร์ของไหล (Fluid Dynamics) ที่ใช้ในการออกแบบระบบไหลเวียนเชื้อเพลิงเหลวในเครื่องยนต์จรวดมาประยุกต์ใช้ในการออกแบบปั๊มที่สูบฉีดโลหิต"
    },
    {
      q: "JWST ค้นพบสิ่งใดที่สร้างคำถามใหม่ให้กับแบบจำลองจักรวาลวิทยา?",
      choices: [
        "ดาวเคราะห์หินที่มีน้ำโดยตรงในระบบสุริยะ",
        "กาแล็กซีขนาดใหญ่ที่มีโครงสร้างซับซ้อน ก่อตัวขึ้นเพียง 290-400 ล้านปีหลังบิกแบง",
        "หลุมดำที่เล็กกว่าโลกใน Milky Way",
        "ดาวฤกษ์อายุมากกว่าอายุจักรวาลที่รู้จัก"
      ],
      ans: 1,
      explain: "JWST ยืนยันการมีอยู่ของกาแล็กซีขนาดใหญ่ที่มีโครงสร้างซับซ้อน ก่อตัวขึ้นเพียง 290-400 ล้านปีหลังบิกแบง ซึ่งเร็วกว่าที่แบบจำลองจักรวาลวิทยาปัจจุบันทำนายไว้มาก ทำให้นักวิทยาศาสตร์ต้องทบทวนทฤษฎีการก่อตัวของกาแล็กซี"
    }
  ]
};

// ===== QUIZ STATE =====
let currentSet = 1, currentQ = 0, score = 0, answered = false;

function initQuiz(set) {
  currentSet = set;
  currentQ = 0;
  score = 0;
  answered = false;
  document.querySelectorAll('.quiz-set-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.set) === set));
  document.getElementById('quiz-score-box').style.display = 'none';
  document.getElementById('quiz-content').style.display = 'block';
  renderQuestion();
}

function renderQuestion() {
  const qs = QUIZ_SETS[currentSet];
  const q = qs[currentQ];
  answered = false;
  const total = qs.length;
  const pct = Math.round((currentQ / total) * 100);

  document.getElementById('quiz-progress-text').textContent = `ข้อที่ ${currentQ + 1} จาก ${total}`;
  document.getElementById('quiz-bar').style.width = pct + '%';
  document.getElementById('quiz-q-num').textContent = `ชุดที่ ${currentSet} • ข้อ ${currentQ + 1}`;
  document.getElementById('quiz-question').innerHTML = q.q;

  const choicesEl = document.getElementById('quiz-choices');
  const letters = ['ก', 'ข', 'ค', 'ง'];
  choicesEl.innerHTML = q.choices.map((c, i) =>
    `<button class="quiz-choice" onclick="selectAnswer(${i})" id="choice-${i}">
      <span class="choice-letter">${letters[i]}</span> ${c}
    </button>`
  ).join('');

  const fb = document.getElementById('quiz-feedback');
  fb.className = 'quiz-feedback';
  fb.innerHTML = '';

  document.getElementById('btn-next').disabled = true;
}

function selectAnswer(idx) {
  if (answered) return;
  answered = true;
  const q = QUIZ_SETS[currentSet][currentQ];
  const correct = q.ans;

  document.querySelectorAll('.quiz-choice').forEach((el, i) => {
    el.disabled = true;
    if (i === correct) el.classList.add('correct');
    else if (i === idx) el.classList.add('wrong');
    el.querySelector('.choice-letter').textContent = ['ก','ข','ค','ง'][i];
  });

  const fb = document.getElementById('quiz-feedback');
  if (idx === correct) {
    score++;
    fb.className = 'quiz-feedback correct show';
    fb.innerHTML = `<strong>✅ ถูกต้อง!</strong> ${q.explain}`;
  } else {
    fb.className = 'quiz-feedback wrong show';
    fb.innerHTML = `<strong>❌ ไม่ถูกต้อง</strong> คำตอบที่ถูกคือ <strong>${['ก','ข','ค','ง'][correct]}. ${q.choices[correct]}</strong><br>${q.explain}`;
  }
  document.getElementById('btn-next').disabled = false;
  // Update score label
  const lbl = document.getElementById('quiz-score-label');
  if (lbl) lbl.textContent = 'คะแนน: ' + score + '/' + (currentQ + 1);
}

function nextQuestion() {
  const qs = QUIZ_SETS[currentSet];
  currentQ++;
  if (currentQ >= qs.length) showScore();
  else renderQuestion();
}

function showScore() {
  document.getElementById('quiz-content').style.display = 'none';
  const box = document.getElementById('quiz-score-box');
  box.style.display = 'block';
  const pct = Math.round((score / QUIZ_SETS[currentSet].length) * 100);
  let grade, emoji;
  if (pct >= 80) { grade = 'ยอดเยี่ยม! คุณเข้าใจเนื้อหาได้ดีมาก 🌟'; emoji = '🏆'; }
  else if (pct >= 60) { grade = 'ดีมาก! ลองทบทวนเนื้อหาอีกครั้งนะ 📚'; emoji = '⭐'; }
  else { grade = 'ต้องศึกษาเพิ่มเติม! กลับไปอ่านเนื้อหาอีกครั้ง 📖'; emoji = '💪'; }
  box.innerHTML = `
    <div style="font-size:3rem;margin-bottom:0.5rem;">${emoji}</div>
    <div class="score-label">คะแนนของคุณ</div>
    <div style="font-size:2.5rem;font-weight:700;color:var(--primary);margin:0.5rem 0;">${score} / ${QUIZ_SETS[currentSet].length}</div>
    <div style="font-size:1.1rem;color:var(--text-mid);margin-bottom:0.5rem;">${pct}%</div>
    <div class="score-sub">${grade}</div>
    <div style="display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;">
      <button class="btn-quiz btn-quiz-primary" onclick="initQuiz(${currentSet})">🔄 ทำใหม่ชุดนี้</button>
      <button class="btn-quiz btn-quiz-outline" onclick="initQuiz(${currentSet === 1 ? 2 : 1})">📝 ไปชุดที่ ${currentSet === 1 ? 2 : 1}</button>
    </div>`;
}

// ===== TABS =====
function switchTab(sectionId, tabId) {
  const section = document.getElementById(sectionId);
  // ซ่อน tab panel ทุกตัว
  section.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  // แสดง tab panel ที่เลือก
  document.getElementById(tabId).classList.add('active');
  // อัปเดตปุ่ม: tab-btn อยู่ใน tab-bar ซึ่งเป็น sibling ของ section ไม่ใช่ child
  // ค้นหาจาก parent ของ section แทน
  const parent = section.parentElement;
  parent.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  parent.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
}

// ===== ACCORDION =====
function toggleAccordion(el) {
  const body = el.nextElementSibling;
  const isOpen = el.classList.contains('open');
  el.classList.toggle('open', !isOpen);
  body.classList.toggle('open', !isOpen);
}

// ===== FLIP CARDS =====
function toggleFlip(card) { card.classList.toggle('flipped'); }

// ===== NEWS EXPAND =====
function toggleNews(id) {
  const el = document.getElementById(id);
  el.classList.toggle('open');
  const btn = el.previousElementSibling;
  btn.textContent = el.classList.contains('open') ? '▲ ย่อ' : '▼ อ่านเพิ่มเติม';
}

// ===== MOBILE NAV =====
function toggleNav() {
  document.getElementById('main-nav').classList.toggle('open');
}

// ===== BACK TO TOP =====
window.addEventListener('scroll', () => {
  const btt = document.getElementById('btt');
  btt.classList.toggle('show', window.scrollY > 400);
});

// ===== SMOOTH SCROLL FOR NAV =====
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 70;
        window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
        document.getElementById('main-nav').classList.remove('open');
      }
    });
  });
  initQuiz(1);
  if (window.MathJax && MathJax.typesetPromise) {
    MathJax.typesetPromise();
  }
});
