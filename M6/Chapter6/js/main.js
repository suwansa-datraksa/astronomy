/* ========================================
   QUIZ DATA & JAVASCRIPT
   วิทยาศาสตร์โลกและอวกาศ - การแปรสัณฐานของแผ่นธรณี
   ======================================== */

// ---- แบบทดสอบชุดที่ 1 ----
const quiz1 = [
  {
    q: "นักวิทยาศาสตร์ท่านใดที่เสนอทฤษฎีทวีปเลื่อน (Continental Drift) เป็นครั้งแรก?",
    opts: ["แฮรี่ แฮมมอนด์ เฮส", "อัลเฟรด เวเกเนอร์", "แมรี ทาร์ป", "ชาร์ลส์ ดาร์วิน"],
    ans: 1,
    explain: "อัลเฟรด เวเกเนอร์ (Alfred Wegener) นักวิทยาศาสตร์ชาวเยอรมัน เป็นผู้เสนอทฤษฎีทวีปเลื่อนใน พ.ศ. 2455 โดยเริ่มจากการสังเกตว่ารูปร่างขอบทวีปสามารถต่อกันได้ และได้รวบรวมหลักฐานซากดึกดำบรรพ์ กลุ่มหิน และร่องรอยธารน้ำแข็งบรรพกาลมาสนับสนุน"
  },
  {
    q: "ซากดึกดำบรรพ์ชนิดใดที่เป็นสัตว์เลื้อยคลานอาศัยอยู่ในน้ำจืด ซึ่งพบในทั้งทวีปอเมริกาใต้และแอฟริกา?",
    opts: ["กลอสโซพเทรีส (Glossopteris)", "ไซโนเนทัส (Cynognathus)", "มีโซซอรัส (Mesosaurus)", "ลีสโทรซอรัส (Lystrosaurus)"],
    ans: 2,
    explain: "มีโซซอรัส (Mesosaurus) เป็นสัตว์เลื้อยคลานที่อาศัยในน้ำจืด ไม่สามารถว่ายน้ำข้ามมหาสมุทรขนาดใหญ่ได้ การพบซากในทั้งสองทวีปที่มีมหาสมุทรแอตแลนติกคั่นอยู่จึงเป็นหลักฐานสำคัญว่าทวีปทั้งสองเคยเชื่อมต่อกัน"
  },
  {
    q: "แนวเทือกเขาแอปพาเลเซียน (Appalachian) ในอเมริกาเหนือ มีความคล้ายคลึงกับแนวเทือกเขาใดในยุโรป?",
    opts: ["เทือกเขาแอลป์ (Alps)", "เทือกเขาคาเลโดเนียน (Caledonian)", "เทือกเขาแอนดีส (Andes)", "เทือกเขาหิมาลัย (Himalayas)"],
    ans: 1,
    explain: "แนวเทือกเขาคาเลโดเนียน (Caledonian) ในนอร์เวย์ กรีนแลนด์ ไอร์แลนด์ และอังกฤษ มีกลุ่มหินที่คล้ายคลึงกันกับแนวเทือกเขาแอปพาเลเซียน และมีอายุเดียวกันประมาณ 200 ล้านปี เมื่อนำขอบทวีปมาต่อกันพบว่าวางตัวเป็นแนวเทือกเขาเดียวกัน"
  },
  {
    q: "หลักฐานจากการเคลื่อนที่ของธารน้ำแข็งบรรพกาล พบในบริเวณใดและมีอายุเท่าใด?",
    opts: ["ทวีปออสเตรเลีย แอฟริกา อเมริกาใต้ และอินเดีย อายุประมาณ 280 ล้านปี", "ทวีปเอเชียและยุโรป อายุประมาณ 100 ล้านปี", "ทวีปแอนตาร์กติกาเท่านั้น อายุประมาณ 500 ล้านปี", "บริเวณอาร์กติก อายุประมาณ 1,000 ล้านปี"],
    ans: 0,
    explain: "พบร่องรอยการเคลื่อนที่ของธารน้ำแข็งบรรพกาลในทวีปออสเตรเลีย แอฟริกา อเมริกาใต้ และประเทศอินเดีย มีอายุประมาณ 280 ล้านปี ทั้งที่ปัจจุบันบริเวณเหล่านี้อยู่ในเขตร้อน เมื่อนำทวีปมาต่อกันพบว่าธารน้ำแข็งกระจายออกจากศูนย์กลางที่แอฟริกา"
  },
  {
    q: "ทฤษฎีทวีปเลื่อนไม่ได้รับการยอมรับในสมัยแรกเพราะเหตุใด?",
    opts: ["เวเกเนอร์ไม่ใช่นักธรณีวิทยา", "ไม่มีหลักฐานซากดึกดำบรรพ์สนับสนุน", "ยังไม่สามารถอธิบายกระบวนการที่ทำให้ทวีปเคลื่อนที่ได้", "ทวีปต่าง ๆ ไม่สามารถต่อกันได้"],
    ans: 2,
    explain: "แม้ว่าจะมีหลักฐานต่าง ๆ สนับสนุน แต่ทฤษฎีทวีปเลื่อนยังไม่สามารถอธิบายกลไกหรือกระบวนการที่ทำให้ทวีปขนาดใหญ่เคลื่อนที่แยกออกจากกันได้ นักวิทยาศาสตร์ในสมัยนั้นจึงยังไม่ยอมรับ"
  },
  {
    q: "แฮรี่ แฮมมอนด์ เฮส เสนอทฤษฎีใดที่ช่วยอธิบายกลไกการเคลื่อนที่ของทวีป?",
    opts: ["ทฤษฎีทวีปเลื่อน", "ทฤษฎีการแผ่ขยายพื้นสมุทร", "ทฤษฎีการแปรสัณฐานของแผ่นธรณี", "ทฤษฎีวงจรการพาความร้อน"],
    ans: 1,
    explain: "แฮรี่ แฮมมอนด์ เฮส เสนอทฤษฎีการแผ่ขยายพื้นสมุทร (Sea-floor spreading) โดยพบว่าแมกมาแทรกดันตัวขึ้นมาบริเวณสันเขากลางสมุทร แข็งตัวเป็นพื้นมหาสมุทรใหม่ ทำให้พื้นมหาสมุทรขยายตัวออกและพาทวีปเคลื่อนที่"
  },
  {
    q: "ภาวะแม่เหล็กบรรพกาล (Paleomagnetism) บนหินบะซอลต์ในพื้นมหาสมุทรเป็นหลักฐานของอะไร?",
    opts: ["อายุของโลก", "การขยายตัวของพื้นมหาสมุทรจากรอยแยกสันเขากลางสมุทร", "การกลับขั้วแม่เหล็กโลกเพียงอย่างเดียว", "การเคลื่อนที่ของดวงอาทิตย์"],
    ans: 1,
    explain: "หินบะซอลต์ที่มีอายุเดียวกันทั้งสองข้างของรอยแยกแสดงทิศทางแม่เหล็กเหมือนกัน (สมมาตรตามแนวสันเขากลางสมุทร) แสดงว่าหินเกิดพร้อมกันแล้วถูกแยกออกจากกัน เป็นหลักฐานยืนยันการแผ่ขยายพื้นสมุทร"
  },
  {
    q: "กระบวนการใดที่เป็นกลไกหลักในการขับเคลื่อนแผ่นธรณีให้เคลื่อนที่?",
    opts: ["แรงโน้มถ่วงของดวงจันทร์", "วงจรการพาความร้อน (Convection Cell) ภายในโลก", "การหมุนของโลก", "การระเบิดของภูเขาไฟ"],
    ans: 1,
    explain: "วงจรการพาความร้อน (Convection Cell) ในเนื้อโลกเป็นกลไกสำคัญ ความร้อนจากแก่นโลกทำให้เนื้อโลกตอนล่างร้อนและลอยตัวขึ้น เมื่อเย็นลงก็จมกลับลง เกิดการหมุนวนอย่างต่อเนื่องซึ่งพาแผ่นธรณีที่อยู่ด้านบนให้เคลื่อนที่"
  },
  {
    q: "หินบะซอลต์บนพื้นมหาสมุทรบริเวณใดที่มีอายุมากที่สุด?",
    opts: ["บริเวณใกล้รอยแยกสันเขากลางสมุทร", "บริเวณกึ่งกลางระหว่างสันเขาและทวีป", "บริเวณที่อยู่ห่างจากรอยแยกมากที่สุด", "อายุเท่ากันทั่วพื้นมหาสมุทร"],
    ans: 2,
    explain: "หินบะซอลต์ที่อยู่ไกลจากรอยแยกบริเวณสันเขากลางสมุทรมีอายุมากกว่าหินใกล้รอยแยก เพราะหินใกล้รอยแยกเพิ่งเกิดใหม่ ขณะที่หินที่อยู่ไกลออกไปเกิดก่อนและถูกพัดพาออกไปพร้อมกับการขยายตัวของพื้นมหาสมุทร"
  },
  {
    q: "ในอดีตทวีปทั้งหมดบนโลกเคยรวมกันเป็นแผ่นดินเดียวที่เรียกว่าอะไร?",
    opts: ["กอนด์วานา (Gondwana)", "ลอเรเซีย (Laurasia)", "พันเจีย (Pangaea)", "เทธีส (Tethys)"],
    ans: 2,
    explain: "เวเกเนอร์สรุปว่าในอดีตทวีปทั้งหมดรวมกันเป็นแผ่นดินขนาดใหญ่เพียงผืนเดียวเรียกว่า พันเจีย (Pangaea) ก่อนที่จะแตกออกและเคลื่อนที่แยกกันเป็นทวีปต่าง ๆ ดังที่เห็นในปัจจุบัน"
  }
];

// ---- แบบทดสอบชุดที่ 2 ----
const quiz2 = [
  {
    q: "แนวรอยต่อของแผ่นธรณีมีกี่รูปแบบ?",
    opts: ["2 รูปแบบ", "3 รูปแบบ", "4 รูปแบบ", "5 รูปแบบ"],
    ans: 1,
    explain: "แนวรอยต่อของแผ่นธรณีมี 3 รูปแบบ ได้แก่ (1) แนวแผ่นธรณีแยกตัว (Divergent) (2) แนวแผ่นธรณีเคลื่อนหากัน (Convergent) และ (3) แนวแผ่นธรณีเคลื่อนผ่านกันในแนวราบ (Transform)"
  },
  {
    q: "สันเขากลางสมุทร (Mid-Ocean Ridge) และหุบเขาทรุด (Rift Valley) เกิดจากแนวรอยต่อแผ่นธรณีรูปแบบใด?",
    opts: ["แนวแผ่นธรณีเคลื่อนหากัน (Convergent)", "แนวแผ่นธรณีแยกตัว (Divergent)", "แนวแผ่นธรณีเคลื่อนผ่านกันในแนวราบ (Transform)", "ทุกรูปแบบ"],
    ans: 1,
    explain: "สันเขากลางสมุทรและหุบเขาทรุดเกิดจากแนวแผ่นธรณีแยกตัว (Divergent) โดยแมกมาแทรกดันขึ้นมาทำให้แผ่นธรณีโก่งตัว ส่วนบนยืดออกและบางลง เกิดรอยแตกและทรุดตัวลงเป็นหุบเขาทรุด ตัวอย่างเช่น ทะเลแดง และสันเขากลางมหาสมุทรแอตแลนติก"
  },
  {
    q: "เทือกเขาหิมาลัย (Himalayas) เกิดจากการเคลื่อนที่ของแผ่นธรณีใด?",
    opts: ["แผ่นธรณีมหาสมุทรชนกับแผ่นธรณีทวีป", "แผ่นธรณีทวีปอินเดีย-ออสเตรเลียชนกับแผ่นธรณียูเรเซีย", "แผ่นธรณีสองแผ่นเคลื่อนผ่านกัน", "แผ่นธรณีแยกออกจากกัน"],
    ans: 1,
    explain: "เทือกเขาหิมาลัยเกิดจากการชนกันของแผ่นธรณีทวีป 2 แผ่น คือ แผ่นอินเดีย-ออสเตรเลีย และแผ่นยูเรเซีย เมื่อแผ่นทวีปชนกัน ไม่มีการมุดตัว แต่เปลือกโลกจะโก่งตัวขึ้นเกิดเป็นเทือกเขาสูงที่สุดในโลก"
  },
  {
    q: "หมู่เกาะภูเขาไฟรูปโค้ง (Island Arc) เช่น หมู่เกาะญี่ปุ่น เกิดจากการเคลื่อนที่รูปแบบใด?",
    opts: ["แผ่นธรณีทวีปชนกับแผ่นธรณีทวีป", "แผ่นธรณีมหาสมุทรมุดตัวใต้แผ่นธรณีมหาสมุทร", "แผ่นธรณีเคลื่อนผ่านกัน", "แผ่นธรณีแยกออกจากกัน"],
    ans: 1,
    explain: "หมู่เกาะภูเขาไฟรูปโค้ง เช่น ญี่ปุ่น อินโดนีเซีย มาเรียนา เกิดจากแผ่นธรณีมหาสมุทรที่มีความหนาแน่นมากกว่ามุดตัวลงใต้แผ่นธรณีมหาสมุทรอีกแผ่น เกิดการหลอมเหลวและแมกมาพุ่งขึ้นมาเป็นหมู่เกาะภูเขาไฟ"
  },
  {
    q: "รอยเลื่อนซานแอนเดรียส (San Andreas Fault) ในสหรัฐอเมริกาเกิดจากรูปแบบรอยต่อใด?",
    opts: ["แนวแผ่นธรณีแยกตัว", "แนวแผ่นธรณีเคลื่อนหากัน", "แนวแผ่นธรณีเคลื่อนผ่านกันในแนวราบ (Transform)", "ไม่มีข้อถูก"],
    ans: 2,
    explain: "รอยเลื่อนซานแอนเดรียส เกิดจากแนวแผ่นธรณีเคลื่อนผ่านกันในแนวราบ (Transform Boundary) โดยแผ่นธรณีแปซิฟิกและแผ่นธรณีอเมริกาเหนือเคลื่อนที่ผ่านกันในแนวราบ ทำให้เกิดรอยเลื่อนขนาดใหญ่"
  },
  {
    q: "แผ่นธรณีแต่ละแผ่นมีความหนาโดยประมาณเท่าใด?",
    opts: ["10 กิโลเมตร", "50 กิโลเมตร", "100 กิโลเมตร", "500 กิโลเมตร"],
    ans: 2,
    explain: "แผ่นธรณีมีความหนาประมาณ 100 กิโลเมตร แผ่นธรณีแต่ละแผ่นอาจรองรับทั้งพื้นมหาสมุทรและพื้นทวีป และเคลื่อนที่ได้เนื่องจากวงจรการพาความร้อนในเนื้อโลก"
  },
  {
    q: "ร่องลึกก้นสมุทรมาเรียนา (Mariana Trench) เกิดจากการเคลื่อนที่ของแผ่นธรณีรูปแบบใด?",
    opts: ["แนวแผ่นธรณีแยกตัว", "แนวแผ่นธรณีเคลื่อนหากัน (Convergent) เขตมุดตัว", "แนวแผ่นธรณีเคลื่อนผ่านกัน", "วงจรการพาความร้อน"],
    ans: 1,
    explain: "ร่องลึกก้นสมุทรเกิดในเขตมุดตัว (Subduction Zone) บริเวณแนวแผ่นธรณีเคลื่อนหากัน เมื่อแผ่นธรณีมหาสมุทรมุดตัวลง บริเวณดังกล่าวจะเกิดเป็นร่องลึกก้นสมุทร ร่องลึกก้นสมุทรมาเรียนาเป็นจุดที่ลึกที่สุดในโลก"
  },
  {
    q: "ชั้นหินคดโค้ง (Fold) เกิดขึ้นเนื่องจากอะไร?",
    opts: ["การระเบิดของภูเขาไฟ", "แรงที่เกิดจากการเคลื่อนที่ของแผ่นธรณีทำให้ชั้นหินเปลี่ยนรูปร่าง", "การกัดเซาะของน้ำ", "การทรุดตัวของแผ่นธรณี"],
    ans: 1,
    explain: "ชั้นหินคดโค้ง (Fold) เกิดจากแรงอัดที่เกิดจากการเคลื่อนที่ของแผ่นธรณี ทำให้ชั้นหินเปลี่ยนรูปร่าง ปริมาตร หรือโครงสร้างจากเดิม โดยเฉพาะในบริเวณแนวรอยต่อแผ่นธรณีเคลื่อนหากัน เช่น บริเวณการก่อตัวของเทือกเขาสูง"
  },
  {
    q: "แผ่นธรณีแผ่นใดที่ไม่ใช่แผ่นธรณีสำคัญของโลก?",
    opts: ["แผ่นยูเรเซีย (Eurasian Plate)", "แผ่นแปซิฟิก (Pacific Plate)", "แผ่นไทย (Thai Plate)", "แผ่นแอฟริกา (African Plate)"],
    ans: 2,
    explain: "แผ่นธรณีสำคัญของโลก ได้แก่ แผ่นยูเรเซีย แผ่นแปซิฟิก แผ่นอินเดีย-ออสเตรเลีย แผ่นอเมริกาเหนือ แผ่นอเมริกาใต้ แผ่นแอฟริกา และแผ่นแอนตาร์กติกา ไม่มี 'แผ่นไทย' ประเทศไทยตั้งอยู่บนแผ่นยูเรเซีย"
  },
  {
    q: "การที่พื้นมหาสมุทรขยายตัวออกไปเรื่อย ๆ แต่โลกไม่ได้ใหญ่ขึ้น เป็นเพราะเหตุใด?",
    opts: ["พื้นมหาสมุทรไม่ได้ขยายตัวจริง", "มีการมุดตัวของแผ่นธรณีในเขต Subduction Zone ชดเชยกัน", "ทวีปจมลงแทน", "ไม่มีคำอธิบายทางวิทยาศาสตร์"],
    ans: 1,
    explain: "แม้พื้นมหาสมุทรจะขยายตัวออกจากสันเขากลางสมุทร แต่ในเวลาเดียวกันแผ่นธรณีมหาสมุทรก็มุดตัวลงในเขตมุดตัว (Subduction Zone) และหลอมเหลวกลับสู่ชั้นเนื้อโลก กระบวนการสร้างและทำลายจึงสมดุลกัน ทำให้โลกมีขนาดคงที่"
  }
];

// ---- Quiz State ----
let currentQuiz = quiz1;
let currentSet = 1;
let currentQ = 0;
let score = 0;
let answered = false;

function initQuiz(setNum) {
  currentSet = setNum;
  currentQuiz = setNum === 1 ? quiz1 : quiz2;
  currentQ = 0;
  score = 0;
  answered = false;

  document.querySelectorAll('.quiz-select-btn').forEach((btn, i) => {
    btn.classList.toggle('active', i + 1 === setNum);
  });

  document.getElementById('quizMain').style.display = 'block';
  document.getElementById('quizScore').classList.remove('show');

  renderQuestion();
}

function renderQuestion() {
  const q = currentQuiz[currentQ];
  const total = currentQuiz.length;

  // Update progress
  const pct = ((currentQ) / total) * 100;
  document.getElementById('quizProgressBar').style.width = pct + '%';
  document.getElementById('quizCounter').textContent = `ข้อ ${currentQ + 1} / ${total}`;
  document.getElementById('quizQNum').textContent = `ข้อที่ ${currentQ + 1}`;
  document.getElementById('quizQuestion').innerHTML = q.q;

  // Render options
  const optsEl = document.getElementById('quizOptions');
  optsEl.innerHTML = '';
  const letters = ['ก', 'ข', 'ค', 'ง'];
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.id = `opt-${i}`;
    btn.innerHTML = `<span class="quiz-option-letter">${letters[i]}</span>${opt}`;
    btn.onclick = () => selectOption(i);
    optsEl.appendChild(btn);
  });

  // Reset feedback
  document.getElementById('quizFeedback').className = 'quiz-feedback';
  document.getElementById('quizFeedback').innerHTML = '';
  document.getElementById('checkBtn').disabled = true;
  document.getElementById('nextBtn').style.display = 'none';

  answered = false;
  currentSelected = null;
}

let currentSelected = null;

function selectOption(idx) {
  if (answered) return;
  currentSelected = idx;
  document.querySelectorAll('.quiz-option').forEach((btn, i) => {
    btn.classList.toggle('selected', i === idx);
  });
  document.getElementById('checkBtn').disabled = false;
}

function checkAnswer() {
  if (answered || currentSelected === null) return;
  answered = true;

  const q = currentQuiz[currentQ];
  const correct = q.ans;
  const fb = document.getElementById('quizFeedback');

  document.querySelectorAll('.quiz-option').forEach((btn, i) => {
    btn.disabled = true;
    if (i === correct) btn.classList.add('correct');
    if (i === currentSelected && i !== correct) btn.classList.add('wrong');
  });

  if (currentSelected === correct) {
    score++;
    fb.className = 'quiz-feedback correct-fb';
    fb.innerHTML = `<strong>✅ ถูกต้อง!</strong><br>${q.explain}`;
  } else {
    fb.className = 'quiz-feedback wrong-fb';
    fb.innerHTML = `<strong>❌ ไม่ถูกต้อง</strong><br>${q.explain}`;
  }

  document.getElementById('checkBtn').disabled = true;

  if (currentQ < currentQuiz.length - 1) {
    document.getElementById('nextBtn').style.display = 'inline-flex';
  } else {
    setTimeout(showScore, 1200);
  }
}

function nextQuestion() {
  currentQ++;
  answered = false;
  currentSelected = null;
  renderQuestion();
}

function showScore() {
  document.getElementById('quizMain').style.display = 'none';
  const sc = document.getElementById('quizScore');
  sc.classList.add('show');
  const total = currentQuiz.length;
  const pct = Math.round((score / total) * 100);

  document.getElementById('scoreNum').textContent = `${score}/${total}`;
  document.getElementById('scorePct').textContent = `${pct}%`;

  let msg = '';
  if (pct >= 80) msg = '🎉 ยอดเยี่ยม! คุณมีความเข้าใจเนื้อหาเป็นอย่างดี';
  else if (pct >= 60) msg = '👍 ดีมาก! ลองทบทวนบทเรียนอีกครั้งเพื่อให้เข้าใจมากขึ้น';
  else msg = '📚 ควรศึกษาเนื้อหาเพิ่มเติม แล้วลองทำแบบทดสอบใหม่อีกครั้ง';

  document.getElementById('scoreMsg').textContent = msg;
  document.getElementById('quizProgressBar').style.width = '100%';
  document.getElementById('quizCounter').textContent = `เสร็จสิ้น`;
}

function restartQuiz() {
  initQuiz(currentSet);
}

// ---- Evidence Tabs ----
function showTab(tabId) {
  document.querySelectorAll('.ev-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.ev-panel').forEach(p => p.classList.remove('active'));
  document.querySelector(`.ev-tab[data-tab="${tabId}"]`).classList.add('active');
  document.getElementById(tabId).classList.add('active');
}

// ---- Scroll Animations ----
function initScrollAnim() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// ---- Navbar Active State ----
function initNavScroll() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) {
        current = sec.id;
      }
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });

    // Back to top
    const btn = document.getElementById('backToTop');
    btn.classList.toggle('show', window.scrollY > 400);
  });
}

// ---- Hamburger Menu ----
function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('navMenu');
  hamburger.addEventListener('click', () => {
    menu.classList.toggle('open');
  });
  // Close on link click
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => menu.classList.remove('open'));
  });
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnim();
  initNavScroll();
  initHamburger();
  initQuiz(1);

  // Back to top
  document.getElementById('backToTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Quiz event listeners
  document.getElementById('checkBtn').addEventListener('click', checkAnswer);
  document.getElementById('nextBtn').addEventListener('click', nextQuestion);
  document.getElementById('restartBtn').addEventListener('click', restartQuiz);

  // Quiz set buttons
  document.querySelectorAll('.quiz-select-btn').forEach((btn, i) => {
    btn.addEventListener('click', () => initQuiz(i + 1));
  });
});
