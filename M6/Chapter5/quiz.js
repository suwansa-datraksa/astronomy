// Quiz data - 2 sets of 10 questions each
const quizData = {
  set1: [
    {
      question: "นักวิทยาศาสตร์ท่านใดที่มีบทบาทสำคัญในการศึกษาโครงสร้างโลกโดยการศึกษาความโน้มถ่วงของโลก?",
      options: [
        "แอนดริจา โมโฮโรวิซิก (Andrija Mohorovicic)",
        "เซอร์ไอแซค นิวตัน (Sir Isaac Newton)",
        "แอลเบิร์ต ไอน์สไตน์ (Albert Einstein)",
        "กาลิเลโอ กาลิเลอี (Galileo Galilei)"
      ],
      correct: 1,
      explanation: "เซอร์ไอแซค นิวตัน มีบทบาทสำคัญในการศึกษาโครงสร้างโลก โดยนักวิทยาศาสตร์ในเวลาต่อมาใช้กฎแรงโน้มถ่วงสากลของนิวตันคำนวณหาความหนาแน่นเฉลี่ยของโลก และพบว่ามีค่าเป็น 2 เท่าของความหนาแน่นของหินบนผิวโลก"
    },
    {
      question: "คลื่นไหวสะเทือนชนิดใดที่สามารถเคลื่อนที่ผ่านตัวกลางได้ทุกสถานะ (ของแข็ง ของเหลว และก๊าซ)?",
      options: [
        "คลื่นทุติยภูมิ (S-wave) เท่านั้น",
        "คลื่นพื้นผิว (Surface wave) เท่านั้น",
        "คลื่นปฐมภูมิ (P-wave) เท่านั้น",
        "ทั้งคลื่นปฐมภูมิและคลื่นทุติยภูมิ"
      ],
      correct: 2,
      explanation: "คลื่นปฐมภูมิ (P-wave หรือ Primary wave) เป็นคลื่นตามยาว สามารถเคลื่อนที่ผ่านตัวกลางได้ทุกสถานะ ทั้งของแข็ง ของเหลว และก๊าซ ส่วนคลื่นทุติยภูมิ (S-wave) เคลื่อนที่ผ่านได้เฉพาะตัวกลางที่มีสถานะเป็นของแข็งเท่านั้น"
    },
    {
      question: "การแบ่งโครงสร้างโลกตามองค์ประกอบทางเคมีแบ่งออกเป็นกี่ชั้น?",
      options: [
        "2 ชั้น",
        "3 ชั้น",
        "4 ชั้น",
        "5 ชั้น"
      ],
      correct: 1,
      explanation: "การแบ่งโครงสร้างโลกตามองค์ประกอบทางเคมีแบ่งออกเป็น 3 ชั้น ได้แก่ เปลือกโลก (Crust) เนื้อโลก (Mantle) และแก่นโลก (Core)"
    },
    {
      question: "เปลือกโลกมหาสมุทร (Oceanic crust) มีองค์ประกอบหลักเป็นสารประกอบของธาตุใด?",
      options: [
        "ซิลิกอนและอะลูมิเนียม",
        "ซิลิกอนและแมกนีเซียม",
        "เหล็กและนิกเกิล",
        "แมกนีเซียมและแคลเซียม"
      ],
      correct: 1,
      explanation: "เปลือกโลกมหาสมุทร (Oceanic crust) ส่วนใหญ่ประกอบด้วยหินบะซอลต์ ซึ่งมีองค์ประกอบหลักเป็นสารประกอบของซิลิกอนและแมกนีเซียม ส่วนเปลือกโลกทวีปมีองค์ประกอบหลักเป็นสารประกอบของซิลิกอนและอะลูมิเนียม"
    },
    {
      question: "แก่นโลก (Core) มีองค์ประกอบหลักทางเคมีเป็นธาตุใด?",
      options: [
        "ซิลิกอน ออกซิเจน",
        "อะลูมิเนียม แมกนีเซียม",
        "เหล็ก นิกเกิล",
        "แคลเซียม กำมะถัน"
      ],
      correct: 2,
      explanation: "แก่นโลก (Core) มีองค์ประกอบหลักเป็นธาตุเหล็ก (Fe) เป็นส่วนใหญ่ และมีธาตุอื่น ๆ ได้แก่ นิกเกิล ออกซิเจน ซิลิกอน และซัลเฟอร์ โดยข้อมูลจากอุกกาบาตเหล็กช่วยสนับสนุนข้อสรุปนี้"
    },
    {
      question: "ชั้นใดของโครงสร้างโลกตามสมบัติเชิงกลที่มีสถานะเป็นของเหลว?",
      options: [
        "ธรณีภาค (Lithosphere)",
        "ฐานธรณีภาค (Asthenosphere)",
        "มัชฌิมภาค (Mesosphere)",
        "แก่นโลกชั้นนอก (Outer Core)"
      ],
      correct: 3,
      explanation: "แก่นโลกชั้นนอก (Outer Core) เป็นชั้นที่ประกอบด้วยสสารที่มีสถานะเป็นของเหลว ซึ่งหลักฐานสำคัญคือคลื่นทุติยภูมิ (S-wave) ไม่สามารถเคลื่อนที่ผ่านชั้นนี้ได้ เนื่องจาก S-wave เคลื่อนที่ผ่านได้เฉพาะของแข็งเท่านั้น"
    },
    {
      question: "เขตอับคลื่น (Shadow Zone) เกิดจากสาเหตุใด?",
      options: [
        "ดวงอาทิตย์บดบังสัญญาณคลื่นไหวสะเทือน",
        "การสะท้อนและ/หรือหักเหของคลื่นไหวสะเทือนเมื่อผ่านชั้นต่าง ๆ ของโลก",
        "เครื่องตรวจวัดคลื่นไหวสะเทือนทำงานผิดพลาด",
        "คลื่นไหวสะเทือนไม่มีพลังงานเพียงพอที่จะเดินทางถึง"
      ],
      correct: 1,
      explanation: "เขตอับคลื่น (Shadow Zone) เกิดจากการสะท้อนและ/หรือการหักเหของคลื่นไหวสะเทือนเมื่อเคลื่อนที่ผ่านชั้นโครงสร้างโลกที่มีสมบัติแตกต่างกัน ทำให้บางบริเวณบนผิวโลกไม่สามารถรับคลื่นได้โดยตรง"
    },
    {
      question: "หินแปลกปลอม (Xenolith) ให้ข้อมูลสำคัญเกี่ยวกับองค์ประกอบของชั้นใดของโลก?",
      options: [
        "เปลือกโลก (Crust)",
        "เนื้อโลก (Mantle)",
        "แก่นโลกชั้นนอก (Outer Core)",
        "แก่นโลกชั้นใน (Inner Core)"
      ],
      correct: 1,
      explanation: "หินแปลกปลอม (Xenolith) คือเศษหินแข็งที่มีต้นกำเนิดอยู่ในระดับลึกใต้เปลือกโลก ซึ่งถูกลาวาพาขึ้นมาบนผิวโลก ช่วยให้นักวิทยาศาสตร์ทราบองค์ประกอบของเนื้อโลก (Mantle) ซึ่งมีซิลิกอน แมกนีเซียม และเหล็กเป็นส่วนประกอบหลัก"
    },
    {
      question: "ธรณีภาค (Lithosphere) มีความหนาแน่นเฉลี่ยเท่าไร?",
      options: [
        "2.2 กรัมต่อลูกบาศก์เซนติเมตร",
        "2.9 กรัมต่อลูกบาศก์เซนติเมตร",
        "3.3 กรัมต่อลูกบาศก์เซนติเมตร",
        "5.0 กรัมต่อลูกบาศก์เซนติเมตร"
      ],
      correct: 1,
      explanation: "ธรณีภาค (Lithosphere) มีความหนาแน่นเฉลี่ย 2.9 กรัมต่อลูกบาศก์เซนติเมตร มีสถานะเป็นของแข็งที่มีสภาพแข็งเกร็ง (rigidity) ทำให้คลื่นปฐมภูมิและคลื่นทุติยภูมิเคลื่อนที่ผ่านด้วยความเร็วที่เพิ่มขึ้นอย่างรวดเร็ว"
    },
    {
      question: "การแบ่งโครงสร้างโลกตามสมบัติเชิงกลแบ่งออกเป็นกี่ชั้น?",
      options: [
        "3 ชั้น",
        "4 ชั้น",
        "5 ชั้น",
        "6 ชั้น"
      ],
      correct: 2,
      explanation: "การแบ่งโครงสร้างโลกตามสมบัติเชิงกลแบ่งออกเป็น 5 ชั้น จากผิวโลกสู่ใจกลางโลก ได้แก่ ธรณีภาค (Lithosphere) ฐานธรณีภาค (Asthenosphere) มัชฌิมภาค (Mesosphere) แก่นโลกชั้นนอก (Outer Core) และแก่นโลกชั้นใน (Inner Core)"
    }
  ],
  set2: [
    {
      question: "เนื้อโลก (Mantle) มีขอบเขตอยู่ที่ระดับความลึกเท่าไร?",
      options: [
        "0 - 70 กิโลเมตร",
        "70 - 2,900 กิโลเมตร",
        "2,900 - 5,150 กิโลเมตร",
        "5,150 - 6,370 กิโลเมตร"
      ],
      correct: 1,
      explanation: "เนื้อโลก (Mantle) มีขอบเขตตั้งแต่ใต้เปลือกโลกจนถึงที่ระดับความลึกประมาณ 2,900 กิโลเมตร ซึ่งเป็นรอยต่อระหว่างเนื้อโลกและแก่นโลก"
    },
    {
      question: "เขตความเร็วต่ำ (Low Velocity Zone) อยู่ในชั้นโครงสร้างโลกใดตามสมบัติเชิงกล?",
      options: [
        "ธรณีภาค (Lithosphere)",
        "ฐานธรณีภาค (Asthenosphere)",
        "มัชฌิมภาค (Mesosphere)",
        "แก่นโลกชั้นนอก (Outer Core)"
      ],
      correct: 1,
      explanation: "เขตความเร็วต่ำ (Low Velocity Zone) อยู่ในฐานธรณีภาค (Asthenosphere) ซึ่งเป็นบริเวณที่มีความดันสูงไม่พอที่จะทำให้แร่คงสภาพเป็นของแข็ง สสารบางส่วนในเขตนี้จึงหลอมตัวได้ และเป็นแหล่งกำเนิดของแมกมา"
    },
    {
      question: "แก่นโลกชั้นใน (Inner Core) มีความหนาแน่นเฉลี่ยเท่าไร?",
      options: [
        "5.0 กรัม/ลบ.ซม.",
        "8.5 กรัม/ลบ.ซม.",
        "11.0 กรัม/ลบ.ซม.",
        "13.0 กรัม/ลบ.ซม."
      ],
      correct: 3,
      explanation: "แก่นโลกชั้นใน (Inner Core) มีความหนาแน่นเฉลี่ยสูงที่สุดในบรรดาชั้นโครงสร้างโลกทั้งหมด คือ 13.0 กรัมต่อลูกบาศก์เซนติเมตร และมีสถานะเป็นของแข็ง"
    },
    {
      question: "เปลือกโลกทวีป (Continental Crust) มีความหนาเท่าไร?",
      options: [
        "5 - 10 กิโลเมตร",
        "10 - 20 กิโลเมตร",
        "30 - 70 กิโลเมตร",
        "100 - 200 กิโลเมตร"
      ],
      correct: 2,
      explanation: "เปลือกโลกทวีป (Continental Crust) มีความหนามากกว่าเปลือกโลกมหาสมุทร โดยมีความหนาประมาณ 30 - 70 กิโลเมตร ในขณะที่เปลือกโลกมหาสมุทรมีความหนาประมาณ 5 - 10 กิโลเมตร"
    },
    {
      question: "ฐานธรณีภาค (Asthenosphere) มีสมบัติเชิงกลอย่างไร?",
      options: [
        "ของแข็งแข็งเกร็ง (rigid solid)",
        "ของแข็งที่มีสภาพพลาสติก (plastic solid)",
        "ของเหลว (liquid)",
        "ก๊าซ (gas)"
      ],
      correct: 1,
      explanation: "ฐานธรณีภาค (Asthenosphere) มีสถานะเป็นของแข็งที่มีสภาพพลาสติก (plasticity) ซึ่งแตกต่างจากธรณีภาคที่มีสภาพแข็งเกร็ง (rigidity) ทำให้แผ่นธรณีภาคสามารถเคลื่อนที่บนชั้นนี้ได้"
    },
    {
      question: "อุกกาบาตชนิดใดที่ช่วยสนับสนุนองค์ประกอบทางเคมีของแก่นโลก?",
      options: [
        "อุกกาบาตหิน (Stony meteorite)",
        "อุกกาบาตเหล็ก (Iron meteorite)",
        "อุกกาบาตคอนไดรต์ (Chondrite)",
        "อุกกาบาตคาร์บอน (Carbonaceous chondrite)"
      ],
      correct: 1,
      explanation: "อุกกาบาตเหล็ก (Iron meteorite) มีองค์ประกอบหลักทางเคมีเป็นเหล็กและนิกเกิล เมื่อนำค่าความหนาแน่นของอุกกาบาตเหล็กมาคำนวณเปรียบเทียบกับค่าความหนาแน่นของโลก พบว่ามีค่าใกล้เคียงกัน จึงสนับสนุนว่าแก่นโลกมีองค์ประกอบเป็นเหล็กและนิกเกิลเป็นส่วนใหญ่"
    },
    {
      question: "คลื่นปฐมภูมิ (P-wave) มีลักษณะการเคลื่อนที่อย่างไร?",
      options: [
        "คลื่นตามขวาง อนุภาคสั่นตั้งฉากกับทิศทางคลื่น",
        "คลื่นตามยาว อนุภาคถูกอัดและขยายในทิศทางเดียวกับคลื่น",
        "คลื่นวงกลม เคลื่อนที่เป็นวงรอบ",
        "คลื่นผิวน้ำ เคลื่อนที่เฉพาะบนผิวโลก"
      ],
      correct: 1,
      explanation: "คลื่นปฐมภูมิ (P-wave) เป็นคลื่นตามยาว เมื่อเคลื่อนที่ผ่านตัวกลางทำให้อนุภาคของตัวกลางเกิดการอัดและขยายในทิศทางเดียวกับการเคลื่อนที่ของคลื่น คล้ายกับการอัดขยายของขดลวดสปริงตามแนวยาว"
    },
    {
      question: "มัชฌิมภาค (Mesosphere) สอดคล้องกับส่วนใดของโครงสร้างโลกตามองค์ประกอบทางเคมี?",
      options: [
        "เปลือกโลก (Crust)",
        "เนื้อโลกตอนบน (Upper Mantle)",
        "เนื้อโลกตอนล่าง (Lower Mantle)",
        "แก่นโลก (Core)"
      ],
      correct: 2,
      explanation: "มัชฌิมภาค (Mesosphere) เป็นชั้นที่อยู่ใต้ฐานธรณีภาค เป็นส่วนของเนื้อโลกตอนล่าง (Lower Mantle) มีความหนาแน่นเฉลี่ย 5.0 กรัมต่อลูกบาศก์เซนติเมตร มีสถานะเป็นของแข็ง"
    },
    {
      question: "หลักฐานใดที่บ่งชี้ว่าแก่นโลกชั้นนอก (Outer Core) มีสถานะเป็นของเหลว?",
      options: [
        "การเจาะสำรวจพบหินหลอมเหลว",
        "คลื่นทุติยภูมิไม่สามารถเคลื่อนที่ผ่านชั้นนี้ได้",
        "อุณหภูมิที่สูงมากวัดได้จากเครื่องมือ",
        "ลาวาที่ปะทุขึ้นมามีองค์ประกอบเหล็ก"
      ],
      correct: 1,
      explanation: "หลักฐานสำคัญที่บ่งชี้ว่าแก่นโลกชั้นนอกมีสถานะเป็นของเหลว คือ คลื่นทุติยภูมิ (S-wave) ไม่สามารถเคลื่อนที่ผ่านชั้นนี้ได้ เนื่องจาก S-wave เป็นคลื่นตามขวางที่เคลื่อนที่ได้เฉพาะในตัวกลางที่มีสถานะเป็นของแข็งเท่านั้น"
    },
    {
      question: "เขตเปลี่ยนแปลง (Transition Zone) ในฐานธรณีภาคมีลักษณะอย่างไร?",
      options: [
        "คลื่นไหวสะเทือนมีความเร็วลดลงอย่างฉับพลัน",
        "คลื่นไหวสะเทือนไม่สามารถผ่านได้",
        "คลื่นไหวสะเทือนมีความเร็วเพิ่มขึ้นในอัตราที่ไม่สม่ำเสมอ",
        "คลื่นไหวสะเทือนมีความเร็วคงที่"
      ],
      correct: 2,
      explanation: "เขตเปลี่ยนแปลง (Transition Zone) เป็นเขตที่คลื่นไหวสะเทือนมีความเร็วเพิ่มขึ้นในอัตราที่ไม่สม่ำเสมอ เนื่องจากบริเวณนี้มีการเปลี่ยนแปลงโครงสร้างของแร่ ซึ่งอยู่ที่ระดับความลึกประมาณ 400-660 กิโลเมตร"
    }
  ]
};

// Quiz state
const quizState = {
  currentSet: 1,
  currentQuestion: 0,
  score: 0,
  answered: false,
  complete: false
};

// Initialize Quiz
function initQuiz(setNumber) {
  quizState.currentSet = setNumber;
  quizState.currentQuestion = 0;
  quizState.score = 0;
  quizState.answered = false;
  quizState.complete = false;

  document.querySelectorAll('.quiz-selector-btn').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.set) === setNumber);
  });

  document.getElementById('quiz-result').style.display = 'none';
  document.getElementById('quiz-question-container').style.display = 'block';
  renderQuestion();
}

function renderQuestion() {
  const set = quizState.currentSet === 1 ? quizData.set1 : quizData.set2;
  const q = set[quizState.currentQuestion];
  const total = set.length;
  const current = quizState.currentQuestion + 1;

  // Progress
  const progress = (current / total) * 100;
  document.getElementById('quiz-progress').style.width = progress + '%';
  document.getElementById('quiz-counter').textContent = `ข้อที่ ${current} จาก ${total} ข้อ`;
  document.getElementById('quiz-score').textContent = `คะแนน: ${quizState.score}/${total}`;

  // Question
  document.getElementById('quiz-question-text').textContent = q.question;

  // Options
  const optionsEl = document.getElementById('quiz-options');
  optionsEl.innerHTML = '';
  const labels = ['ก', 'ข', 'ค', 'ง'];
  q.options.forEach((opt, i) => {
    const div = document.createElement('div');
    div.className = 'quiz-option';
    div.dataset.index = i;
    div.innerHTML = `
      <span class="option-label">${labels[i]}</span>
      <span class="quiz-option-text">${opt}</span>
    `;
    div.addEventListener('click', () => selectOption(i));
    optionsEl.appendChild(div);
  });

  // Hide feedback
  const feedback = document.getElementById('quiz-feedback');
  feedback.className = 'quiz-feedback';
  feedback.style.display = 'none';

  // Buttons
  document.getElementById('btn-check').style.display = 'inline-flex';
  document.getElementById('btn-next').style.display = 'none';
  document.getElementById('btn-check').disabled = true;

  quizState.answered = false;
  quizState.selectedOption = null;
}

function selectOption(index) {
  if (quizState.answered) return;
  quizState.selectedOption = index;

  document.querySelectorAll('.quiz-option').forEach((el, i) => {
    el.classList.toggle('selected', i === index);
  });

  document.getElementById('btn-check').disabled = false;
}

function checkAnswer() {
  if (quizState.selectedOption === null || quizState.answered) return;
  quizState.answered = true;

  const set = quizState.currentSet === 1 ? quizData.set1 : quizData.set2;
  const q = set[quizState.currentQuestion];
  const correct = q.correct;
  const selected = quizState.selectedOption;
  const labels = ['ก', 'ข', 'ค', 'ง'];

  // Mark options
  document.querySelectorAll('.quiz-option').forEach((el, i) => {
    el.classList.add('disabled');
    if (i === correct) el.classList.add('correct');
    else if (i === selected && i !== correct) el.classList.add('incorrect');
  });

  // Show feedback
  const feedback = document.getElementById('quiz-feedback');
  feedback.style.display = 'flex';
  if (selected === correct) {
    quizState.score++;
    feedback.className = 'quiz-feedback show correct';
    feedback.innerHTML = `
      <span class="quiz-feedback-icon">✅</span>
      <div>
        <strong>ถูกต้อง!</strong>
        <p>${q.explanation}</p>
      </div>
    `;
  } else {
    feedback.className = 'quiz-feedback show incorrect';
    feedback.innerHTML = `
      <span class="quiz-feedback-icon">❌</span>
      <div>
        <strong>ไม่ถูกต้อง เฉลย: ตัวเลือก ${labels[correct]}</strong>
        <p>${q.explanation}</p>
      </div>
    `;
  }

  document.getElementById('quiz-score').textContent = `คะแนน: ${quizState.score}/${set.length}`;
  document.getElementById('btn-check').style.display = 'none';
  document.getElementById('btn-next').style.display = 'inline-flex';

  const isLast = quizState.currentQuestion === set.length - 1;
  const nextBtn = document.getElementById('btn-next');
  nextBtn.textContent = isLast ? '🏁 ดูผลคะแนน' : '➡️ ข้อถัดไป';
}

function nextQuestion() {
  const set = quizState.currentSet === 1 ? quizData.set1 : quizData.set2;
  if (quizState.currentQuestion < set.length - 1) {
    quizState.currentQuestion++;
    renderQuestion();
  } else {
    showResult();
  }
}

function showResult() {
  const set = quizState.currentSet === 1 ? quizData.set1 : quizData.set2;
  const total = set.length;
  const score = quizState.score;
  const percent = Math.round((score / total) * 100);

  document.getElementById('quiz-question-container').style.display = 'none';
  document.getElementById('quiz-result').style.display = 'block';

  let stars = '';
  let msg = '';
  if (percent >= 90) {
    stars = '⭐⭐⭐⭐⭐';
    msg = 'ยอดเยี่ยมมาก! คุณเข้าใจเรื่องโครงสร้างโลกอย่างลึกซึ้ง!';
  } else if (percent >= 70) {
    stars = '⭐⭐⭐⭐';
    msg = 'เก่งมาก! มีความเข้าใจในระดับดี ทบทวนเพิ่มเติมนิดหน่อยก็สมบูรณ์แบบ';
  } else if (percent >= 50) {
    stars = '⭐⭐⭐';
    msg = 'พอใช้ได้! ลองทบทวนเนื้อหาอีกครั้งเพื่อเพิ่มความเข้าใจ';
  } else {
    stars = '⭐⭐';
    msg = 'ยังต้องพัฒนา ลองอ่านเนื้อหาใหม่อีกครั้งแล้วทำแบบทดสอบอีกครั้ง';
  }

  document.getElementById('result-score').textContent = `${score}/${total}`;
  document.getElementById('result-percent').textContent = `คะแนน ${percent}%`;
  document.getElementById('result-stars').textContent = stars;
  document.getElementById('result-msg').textContent = msg;
}

// Navigation
function initNavigation() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = hamburger.querySelectorAll('span');
    if (navLinks.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.opacity = '';
      spans[2].style.transform = '';
    }
  });

  // Close nav on link click (mobile)
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
    });
  });

  // Active nav on scroll
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop - 100;
      if (window.scrollY >= sectionTop) {
        current = section.getAttribute('id');
      }
    });

    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href') === '#' + current) {
        item.classList.add('active');
      }
    });
  });
}

// Scroll to top button
function initScrollTop() {
  const btn = document.getElementById('scroll-top');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Fade-in animations
function initAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-in').forEach(el => {
    observer.observe(el);
  });
}

// Topic tabs
function initTabs() {
  document.querySelectorAll('.topic-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.target;
      const parent = tab.closest('.topic-section');

      parent.querySelectorAll('.topic-tab').forEach(t => t.classList.remove('active'));
      parent.querySelectorAll('.content-panel').forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });
}

// Init all
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initScrollTop();
  initAnimations();
  initTabs();

  // Quiz selector buttons
  document.querySelectorAll('.quiz-selector-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      initQuiz(parseInt(btn.dataset.set));
    });
  });

  document.getElementById('btn-check').addEventListener('click', checkAnswer);
  document.getElementById('btn-next').addEventListener('click', nextQuestion);
  document.getElementById('btn-retry').addEventListener('click', () => initQuiz(quizState.currentSet));

  // Start quiz set 1 by default
  initQuiz(1);
});
