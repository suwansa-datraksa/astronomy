// ===== MAIN NAVIGATION =====
function switchSection(target) {
  document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-selected', 'false');
  });
  const section = document.getElementById('section-' + target);
  const navBtn = document.getElementById('nav-btn-' + target);
  if (section) {
    section.classList.add('active');
    window.scrollTo({ top: document.getElementById('main-nav').offsetTop - 4, behavior: 'smooth' });
  }
  if (navBtn) {
    navBtn.classList.add('active');
    navBtn.setAttribute('aria-selected', 'true');
  }
  // Retypeset MathJax
  if (window.MathJax && MathJax.typesetPromise) {
    MathJax.typesetPromise();
  }
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchSection(btn.dataset.target));
});

document.querySelectorAll('.hazard-card').forEach(card => {
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      card.click();
    }
  });
});

/* ===== TABS ===== */
document.querySelectorAll('.tabs-nav').forEach(nav => {
  nav.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const container = btn.closest('.tabs-container');
      container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      container.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      const target = container.querySelector('#' + btn.dataset.tab);
      if (target) target.classList.add('active');
    });
  });
});

/* ===== SCROLL TOP BUTTON ===== */
const scrollTopBtn = document.getElementById('scroll-top-btn');
window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 400);
});

/* ===== QUIZ DATA ===== */
const quizData = {
  1: [
    {
      q: 'ภูเขาไฟส่วนใหญ่บนโลกพบในบริเวณใด?',
      options: [
        'ตรงกลางมหาทวีป',
        'บริเวณรอยต่อของแผ่นธรณีที่เคลื่อนเข้าหากัน และรอยต่อที่เคลื่อนแยกจากกัน',
        'บริเวณขั้วโลกเหนือและขั้วโลกใต้',
        'ใกล้กับบริเวณที่มีฝนตกชุก'
      ],
      answer: 1,
      explanation: 'ภูเขาไฟส่วนใหญ่พบบริเวณ<strong>รอยต่อของแผ่นธรณี</strong> โดยเฉพาะบริเวณที่แผ่นธรณีเคลื่อนเข้าหากัน (Convergent Boundary) ซึ่งแผ่นธรณีมุดตัวลงและหลอมเป็นแมกมา นอกจากนี้ยังพบที่รอยต่อที่แผ่นธรณีแยกออกจากกัน (Divergent Boundary) และจุดร้อน (Hot Spot) ด้วย'
    },
    {
      q: '"วงแหวนไฟ" (Ring of Fire) คืออะไร?',
      options: [
        'วงแหวนที่เกิดจากการไหลของลาวา',
        'แนวภูเขาไฟที่กระจายตัวรอบมหาสมุทรแปซิฟิก',
        'วงแหวนของดาวเคราะห์รอบดวงอาทิตย์',
        'บริเวณที่มีอุณหภูมิสูงในทะเลทราย'
      ],
      answer: 1,
      explanation: 'วงแหวนไฟ (Ring of Fire) คือแนวของภูเขาไฟที่ยังมีการปะทุอยู่บ่อยครั้ง ซึ่งกระจายตัวต่อเนื่องบริเวณ<strong>ขอบทวีปรอบมหาสมุทรแปซิฟิก</strong> มีลักษณะคล้ายวงแหวน ครอบคลุมประเทศ เช่น ญี่ปุ่น ฟิลิปปินส์ อินโดนีเซีย ชิลี และอลาสก้า'
    },
    {
      q: 'แก๊สซัลเฟอร์ไดออกไซด์ (SO₂) ที่ออกมาจากภูเขาไฟ เมื่อทำปฏิกิริยากับไอน้ำในอากาศจะเกิดอะไร?',
      options: [
        'เมฆฝนปกติ',
        'หิมะ',
        'ฝนกรด',
        'ออกซิเจน'
      ],
      answer: 2,
      explanation: 'แก๊ส SO₂ (ซัลเฟอร์ไดออกไซด์) จากภูเขาไฟเมื่อทำปฏิกิริยากับ<strong>ไอน้ำในอากาศ</strong> จะกลายเป็น<strong>ฝนกรด (Acid Rain)</strong> ซึ่งเป็นอันตรายต่อสิ่งมีชีวิต สิ่งแวดล้อม และอาคารสิ่งก่อสร้าง'
    },
    {
      q: 'มาตราเมอร์คัลลีปรับปรุงใหม่ (Modified Mercalli Scale) ใช้วัดอะไร?',
      options: [
        'ขนาดของแผ่นดินไหว (Magnitude)',
        'ความลึกของศูนย์เกิดแผ่นดินไหว',
        'ความรุนแรงของแผ่นดินไหวจากผลกระทบที่สังเกตได้',
        'ความเร็วของคลื่นไหวสะเทือน'
      ],
      answer: 2,
      explanation: 'มาตราเมอร์คัลลีปรับปรุงใหม่ใช้วัด<strong>ความรุนแรงของแผ่นดินไหว (Intensity)</strong> โดยพิจารณาจากผลกระทบที่คนรู้สึก ลักษณะที่วัตถุหรืออาคารเสียหาย ซึ่งแบ่งเป็น 12 ระดับ ส่วนมาตราริกเตอร์ใช้วัด<strong>ขนาด (Magnitude)</strong> ซึ่งเป็นคนละสิ่งกัน'
    },
    {
      q: 'คลื่นไหวสะเทือนชนิดใดที่เคลื่อนที่ได้เร็วที่สุดและถูกตรวจวัดได้เป็นอันดับแรก?',
      options: [
        'คลื่นเลิฟ (Love Wave)',
        'คลื่นเรย์ลี (Rayleigh Wave)',
        'คลื่นทุติยภูมิ (S-wave)',
        'คลื่นปฐมภูมิ (P-wave)'
      ],
      answer: 3,
      explanation: '<strong>คลื่นปฐมภูมิ (P-wave หรือ Primary Wave)</strong> เคลื่อนที่ได้เร็วที่สุด จึงถูกตรวจวัดได้เป็นอันดับแรก ตามด้วยคลื่น S-wave และคลื่นพื้นผิวตามลำดับ คลื่น P-wave เป็นคลื่นตามยาวที่เคลื่อนที่ได้ทั้งในของแข็ง ของเหลว และก๊าซ'
    },
    {
      q: 'จุดเหนือศูนย์เกิดแผ่นดินไหว (Epicenter) คืออะไร?',
      options: [
        'ศูนย์กลางของแผ่นดินไหวที่อยู่ลึกใต้ดิน',
        'ตำแหน่งบนพื้นผิวโลกที่อยู่เหนือจุดกำเนิดแผ่นดินไหวโดยตรง',
        'บริเวณที่มีรอยเลื่อนมากที่สุด',
        'พื้นที่ที่ได้รับความเสียหายมากที่สุด'
      ],
      answer: 1,
      explanation: '<strong>จุดเหนือศูนย์เกิดแผ่นดินไหว (Epicenter)</strong> คือตำแหน่งบนพื้นผิวโลกที่อยู่เหนือศูนย์เกิดแผ่นดินไหว (Focus/Hypocenter) โดยตรง บริเวณนี้ได้รับผลกระทบจากแผ่นดินไหวมากที่สุด และความรุนแรงจะลดลงเมื่อออกห่างจากจุดนี้'
    },
    {
      q: 'รอยเลื่อนมีพลังในประเทศไทยส่วนใหญ่กระจายอยู่ที่ภาคใด?',
      options: [
        'ภาคกลาง',
        'ภาคตะวันออกเฉียงเหนือ',
        'ภาคเหนือ ภาคตะวันตก และภาคใต้',
        'ภาคตะวันออก'
      ],
      answer: 2,
      explanation: 'รอยเลื่อนมีพลังในประเทศไทยกระจายอยู่ใน<strong>ภาคเหนือ ภาคตะวันตก และภาคใต้</strong> เช่น รอยเลื่อนแม่จัน รอยเลื่อนแม่ทา (ภาคเหนือ) รอยเลื่อนเจดีย์สามองค์ รอยเลื่อนศรีสวัสดิ์ (ภาคตะวันตก) รอยเลื่อนระนอง รอยเลื่อนคลองมะรุ่ย (ภาคใต้)'
    },
    {
      q: 'สึนามิที่เกิดขึ้นในมหาสมุทรลึก มีลักษณะอย่างไร?',
      options: [
        'คลื่นสูงมาก สังเกตเห็นได้ชัดเจน และเคลื่อนที่ช้า',
        'คลื่นต่ำ สังเกตยาก ความยาวคลื่นสูงถึง 200 km และเคลื่อนที่เร็วถึง 950 km/h',
        'คลื่นสูงมาก ความยาวคลื่นสั้น และเคลื่อนที่เร็วมาก',
        'คลื่นระลอกเล็ก ๆ หลายระลอก เคลื่อนที่ช้า'
      ],
      answer: 1,
      explanation: 'สึนามิในทะเลลึกมีลักษณะ<strong>ความสูงคลื่นต่ำมาก สังเกตเห็นได้ยาก</strong> แต่มีความยาวคลื่นสูงถึง 200 km และเคลื่อนที่ด้วยความเร็วสูงถึง 950 km/h เมื่อเคลื่อนเข้าสู่น้ำตื้นบริเวณชายฝั่ง ความสูงคลื่นจะเพิ่มขึ้นอย่างรวดเร็วอาจถึง 30 เมตรหรือมากกว่า'
    },
    {
      q: 'ขณะเกิดแผ่นดินไหวและอยู่ในอาคารสูง ควรปฏิบัติอย่างไร?',
      options: [
        'รีบวิ่งขึ้นชั้นบนสุดของอาคาร',
        'รีบกระโดดออกทางหน้าต่าง',
        'หมอบใต้โต๊ะหรืออยู่ส่วนที่มีโครงสร้างแข็งแรง ห้ามใช้ลิฟท์',
        'รีบโทรศัพท์แจ้งญาติก่อนทุกอย่าง'
      ],
      answer: 2,
      explanation: 'เมื่ออยู่ในอาคารสูงขณะเกิดแผ่นดินไหว ให้<strong>หมอบใต้โต๊ะหรืออยู่ในส่วนที่มีโครงสร้างแข็งแรง</strong> อยู่ห่างจากประตู หน้าต่าง กระจก และระเบียง หลังแผ่นดินไหวหยุดให้รีบออกจากอาคาร โดย<strong>ห้ามใช้ลิฟท์โดยเด็ดขาด</strong> เพราะอาจมีแผ่นดินไหวตามมา'
    },
    {
      q: 'สัญญาณอะไรที่บ่งบอกว่าอาจเกิดสึนามิในอีกไม่นาน?',
      options: [
        'อากาศร้อนจัดผิดปกติ',
        'น้ำทะเลมีสีเปลี่ยนเป็นสีแดง',
        'ระดับน้ำทะเลลดลงอย่างผิดปกติ ถอยห่างจากชายฝั่ง',
        'ฝนตกหนักมากผิดปกติ'
      ],
      answer: 2,
      explanation: 'สัญญาณเตือนสึนามิที่สำคัญที่สุดคือ<strong>ระดับน้ำทะเลลดลงอย่างผิดปกติ</strong> น้ำทะเลถอยห่างออกจากชายฝั่งอย่างรวดเร็ว นั่นหมายความว่ายอดคลื่นสึนามิกำลังมาถึงหลังจากส่วนท้องคลื่นผ่านไป ควรรีบหนีขึ้นที่สูงทันทีเมื่อพบสัญญาณนี้'
    }
  ],
  2: [
    {
      q: 'ภูเขาไฟบนหมู่เกาะฮาวายเกิดจากกระบวนการใด?',
      options: [
        'การมุดตัวของแผ่นธรณี',
        'การแยกตัวของแผ่นธรณี',
        'จุดร้อน (Hot Spot) ที่อยู่ภายในแผ่นธรณี',
        'การชนกันของแผ่นธรณีสองแผ่น'
      ],
      answer: 2,
      explanation: 'ภูเขาไฟบนหมู่เกาะฮาวายเกิดจาก<strong>จุดร้อน (Hot Spot)</strong> ซึ่งเป็นบริเวณที่แมกมาจากชั้นแมนเทิลปะทุขึ้นมาภายในแผ่นธรณี ไม่ใช่บริเวณรอยต่อแผ่นธรณี ดังนั้นจึงพบได้แม้อยู่ห่างจากรอยต่อแผ่นธรณี'
    },
    {
      q: 'มาตราริกเตอร์เหมาะสมสำหรับการวัดแผ่นดินไหวที่มีระยะห่างจากสถานีวัดเท่าใด?',
      options: [
        'ไม่เกิน 100 km',
        'ไม่เกิน 650 km',
        'ไม่เกิน 3,000 km',
        'สามารถวัดได้ทุกระยะทาง'
      ],
      answer: 1,
      explanation: 'มาตราริกเตอร์ ($M_L$ หรือ Local Magnitude) มีความเหมาะสมเมื่อใช้ตรวจวัดขนาดของแผ่นดินไหวที่มีระยะห่างจากสถานีตรวจวัด<strong>ไม่เกิน 650 km</strong> สำหรับแผ่นดินไหวที่เกิดห่างไกลออกไปนิยมใช้<strong>ขนาดโมเมนต์แผ่นดินไหว ($M_w$)</strong> แทน'
    },
    {
      q: 'สึนามิเมื่อวันที่ 26 ธันวาคม พ.ศ. 2547 เกิดขึ้นในมหาสมุทรใด?',
      options: [
        'มหาสมุทรแปซิฟิก',
        'มหาสมุทรแอตแลนติก',
        'มหาสมุทรอินเดีย',
        'มหาสมุทรอาร์กติก'
      ],
      answer: 2,
      explanation: 'สึนามิเมื่อวันที่ 26 ธันวาคม พ.ศ. 2547 เกิดขึ้นใน<strong>มหาสมุทรอินเดีย</strong> สร้างความเสียหายอย่างมากให้กับประเทศที่อยู่รอบมหาสมุทร รวมถึงชายฝั่งทะเลอันดามันของประเทศไทย'
    },
    {
      q: 'คลื่นไหวสะเทือนชนิดใดก่อให้เกิดความเสียหายมากที่สุดบนพื้นผิวโลก?',
      options: [
        'คลื่นปฐมภูมิ (P-wave)',
        'คลื่นทุติยภูมิ (S-wave)',
        'คลื่นพื้นผิว (Surface Waves)',
        'คลื่นทั้งสามชนิดก่อให้เกิดความเสียหายเท่ากัน'
      ],
      answer: 2,
      explanation: '<strong>คลื่นพื้นผิว (Surface Waves)</strong> แม้จะเคลื่อนที่ช้าที่สุด แต่ก่อให้เกิดความเสียหายมากที่สุดบนพื้นผิวโลก ได้แก่ คลื่นเลิฟ (Love Wave) ที่ทำให้พื้นสั่นในแนวนอน และคลื่นเรย์ลี (Rayleigh Wave) ที่ทำให้เกิดการเคลื่อนที่แบบวงกลม'
    },
    {
      q: 'ข้อใดคือประโยชน์ของภูเขาไฟระเบิด?',
      options: [
        'ทำให้อุณหภูมิโลกเพิ่มขึ้น',
        'ทำให้ดินมีความอุดมสมบูรณ์ และนำแร่อัญมณีขึ้นมา',
        'ทำให้ฝนตกมากขึ้น',
        'ช่วยกำจัดแก๊สเรือนกระจก'
      ],
      answer: 1,
      explanation: 'ภูเขาไฟระเบิดมีประโยชน์หลายด้าน เช่น แมกมาแข็งตัวกลายเป็นหินอัคนีที่เป็นทรัพยากรธรณี เมื่อหินผุพังจะเป็น<strong>ดินที่อุดมสมบูรณ์</strong> นอกจากนี้แมกมายังนำ<strong>แร่อัญมณี</strong> เช่น คอรันดัม การ์เนต สปิเนล ขึ้นมาด้วย'
    },
    {
      q: 'รอยเลื่อนใดต่อไปนี้ไม่ใช่รอยเลื่อนมีพลังในประเทศไทย?',
      options: [
        'รอยเลื่อนแม่จัน',
        'รอยเลื่อนระนอง',
        'รอยเลื่อนซานแอนเดรียส',
        'รอยเลื่อนศรีสวัสดิ์'
      ],
      answer: 2,
      explanation: '<strong>รอยเลื่อนซานแอนเดรียส (San Andreas Fault)</strong> เป็นรอยเลื่อนมีพลังที่สำคัญในรัฐแคลิฟอร์เนีย สหรัฐอเมริกา ไม่ใช่ในประเทศไทย รอยเลื่อนมีพลังในไทยได้แก่ รอยเลื่อนแม่จัน แม่ทา เจดีย์สามองค์ ศรีสวัสดิ์ ระนอง และคลองมะรุ่ย'
    },
    {
      q: 'กระบวนการเตือนภัยสึนามิมีกี่ขั้นตอนหลัก?',
      options: [
        '2 ขั้นตอน',
        '3 ขั้นตอน',
        '4 ขั้นตอน',
        '5 ขั้นตอน'
      ],
      answer: 1,
      explanation: 'กระบวนการเตือนภัยสึนามิมี<strong>3 ขั้นตอนหลัก</strong> ได้แก่ (1) การตรวจวัดข้อมูลต่าง ๆ ด้วยเครื่องมือในมหาสมุทรและส่งผ่านดาวเทียม (2) การประมวลผลโดยใช้แบบจำลองพยากรณ์ความสูงคลื่นและเวลาที่จะถึงชายฝั่ง และ (3) การประกาศเตือนภัยไปยังประชาชน'
    },
    {
      q: 'ความเร็วของสึนามิในทะเลลึกขึ้นอยู่กับตัวแปรใดเป็นหลัก?',
      options: [
        'ขนาดของแผ่นดินไหว',
        'อุณหภูมิของน้ำทะเล',
        'ความลึกของน้ำทะเล',
        'ทิศทางของลม'
      ],
      answer: 2,
      explanation: 'ความเร็วของสึนามิในทะเลลึกขึ้นอยู่กับ<strong>ความลึกของน้ำทะเล ($d$)</strong> ตามสมการ $v = \\sqrt{g \\cdot d}$ โดย $v$ คือความเร็วคลื่น $g$ คือความเร่งจากแรงโน้มถ่วง และ $d$ คือความลึก ดังนั้นยิ่งน้ำลึก คลื่นยิ่งเคลื่อนที่เร็ว'
    },
    {
      q: '"คาบอุบัติซ้ำ" (Return Period) ของสึนามิหาได้จากวิธีใด?',
      options: [
        'การสังเกตน้ำทะเลในปัจจุบัน',
        'การคำนวณจากขนาดของแผ่นดินไหวในปัจจุบัน',
        'การศึกษาชั้นตะกอนจากเหตุการณ์สึนามิในอดีตและหาอายุชั้นตะกอน',
        'การสัมภาษณ์ผู้เชี่ยวชาญ'
      ],
      answer: 2,
      explanation: 'คาบอุบัติซ้ำของสึนามิได้จาก<strong>การศึกษาชั้นตะกอนจากเหตุการณ์สึนามิในพื้นที่ที่สนใจ</strong> เพื่อหาอายุของชั้นตะกอนสึนามิแต่ละชั้น และนำมาคำนวณเพื่อวิเคราะห์ความเสี่ยงในการเกิดสึนามิครั้งต่อไป'
    },
    {
      q: 'หากอยู่บนเรือประมงใกล้ชายฝั่งและได้รับสัญญาณเตือนสึนามิ ควรทำอย่างไร?',
      options: [
        'จอดเรือที่ท่าเรือและวิ่งขึ้นบก',
        'แล่นเรือออกไปยังน้ำลึกกลางทะเล',
        'ดำน้ำลึกลงไปใต้ทะเล',
        'จอดเรือและขึ้นเกาะที่ใกล้ที่สุด'
      ],
      answer: 1,
      explanation: 'หากอยู่บนเรือและได้รับแจ้งเตือนสึนามิ ให้<strong>แล่นเรือออกไปบริเวณน้ำลึกกลางทะเล</strong> เนื่องจากคลื่นสึนามิในน้ำลึกมีความสูงน้อยมาก แต่ใกล้ชายฝั่งคลื่นจะสูงมากและอันตราย ห้ามจอดเรือที่ท่าเรือหรือชายฝั่ง'
    }
  ]
};

/* ===== QUIZ STATE ===== */
const quizState = {
  1: { current: 0, answers: {}, score: 0, finished: false },
  2: { current: 0, answers: {}, score: 0, finished: false }
};

function renderQuizQuestion(setId) {
  const state = quizState[setId];
  const questions = quizData[setId];
  const qIndex = state.current;
  const q = questions[qIndex];

  // Progress bar
  const pct = ((qIndex + 1) / questions.length * 100).toFixed(0);
  document.getElementById('quiz-progress-' + setId).style.width = pct + '%';

  // Status
  document.getElementById('quiz-q-num-' + setId).textContent = 'ข้อที่ ' + (qIndex + 1);
  document.getElementById('quiz-q-total-' + setId).textContent = 'จาก ' + questions.length + ' ข้อ';
  document.getElementById('quiz-score-' + setId).textContent = state.score;

  const card = document.getElementById('quiz-card-' + setId);
  const answered = state.answers[qIndex] !== undefined;

  const optionLabels = ['ก', 'ข', 'ค', 'ง'];
  const optionsHtml = q.options.map((opt, i) => {
    let classes = 'quiz-option';
    let disabled = '';
    if (answered) {
      disabled = ' disabled';
      if (i === q.answer) classes += ' correct';
      else if (i === state.answers[qIndex]) classes += ' incorrect';
    }
    return `<button class="${classes}" onclick="selectAnswer(${setId}, ${i})"${disabled} id="quiz-opt-${setId}-${qIndex}-${i}">
      <span class="quiz-option-label">${optionLabels[i]}</span>
      <span>${opt}</span>
    </button>`;
  }).join('');

  const expClass = answered
    ? (state.answers[qIndex] === q.answer ? 'correct-exp' : 'incorrect-exp')
    : '';
  const expIcon = state.answers[qIndex] === q.answer ? '✅' : '❌';
  const expHtml = answered
    ? `<div class="quiz-explanation ${expClass} show">
        <strong><span class="exp-icon">${expIcon}</span>${state.answers[qIndex] === q.answer ? 'ถูกต้อง!' : 'ไม่ถูกต้อง'}</strong>
        <p style="margin-top:0.4rem;">${q.explanation}</p>
      </div>`
    : '';

  card.innerHTML = `
    <div class="quiz-question-text">
      <strong>ข้อ ${qIndex + 1}.</strong> ${q.question || q.q}
    </div>
    <div class="quiz-options">${optionsHtml}</div>
    ${expHtml}
  `;

  // Typeset MathJax for explanation
  if (window.MathJax && MathJax.typesetPromise) {
    MathJax.typesetPromise([card]);
  }

  // Nav buttons
  const prevBtn = document.getElementById('quiz-prev-' + setId);
  const nextBtn = document.getElementById('quiz-next-' + setId);

  prevBtn.disabled = qIndex === 0;

  if (qIndex === questions.length - 1) {
    nextBtn.textContent = answered ? 'ดูผลคะแนน 🎉' : 'ถัดไป →';
    nextBtn.disabled = !answered;
  } else {
    nextBtn.textContent = 'ถัดไป →';
    nextBtn.disabled = !answered;
  }
}

function selectAnswer(setId, answerIndex) {
  const state = quizState[setId];
  if (state.answers[state.current] !== undefined) return; // already answered

  const q = quizData[setId][state.current];
  state.answers[state.current] = answerIndex;

  if (answerIndex === q.answer) {
    state.score++;
    document.getElementById('quiz-score-' + setId).textContent = state.score;
  }

  renderQuizQuestion(setId);
}

function nextQuestion(setId) {
  const state = quizState[setId];
  const questions = quizData[setId];

  if (state.current < questions.length - 1) {
    state.current++;
    renderQuizQuestion(setId);
    document.getElementById('quiz-prev-' + setId).disabled = false;
  } else {
    // Show result
    showQuizResult(setId);
  }
}

function prevQuestion(setId) {
  const state = quizState[setId];
  if (state.current > 0) {
    state.current--;
    renderQuizQuestion(setId);
    document.getElementById('quiz-next-' + setId).disabled = false;
  }
}

function showQuizResult(setId) {
  const state = quizState[setId];
  const questions = quizData[setId];
  const pct = Math.round(state.score / questions.length * 100);

  let grade = '';
  let color = '';
  if (pct === 100) { grade = 'ยอดเยี่ยม! 🏆 คุณทำได้คะแนนเต็ม!'; color = '#27ae60'; }
  else if (pct >= 80) { grade = 'ดีมาก! 🌟 คุณเข้าใจเนื้อหาเป็นอย่างดี'; color = '#2ecc71'; }
  else if (pct >= 60) { grade = 'ดี 👍 ลองทบทวนส่วนที่ตอบผิดอีกครั้ง'; color = '#f39c12'; }
  else { grade = 'ควรทบทวนเนื้อหา 📚 ลองอ่านอีกครั้ง'; color = '#e74c3c'; }

  const resultEl = document.getElementById('quiz-result-' + setId);
  resultEl.style.display = 'block';
  resultEl.innerHTML = `
    <h3>🎉 ผลการทำแบบทดสอบ ชุดที่ ${setId}</h3>
    <div class="final-score" style="color:${color}">${state.score}/${questions.length}</div>
    <div class="score-grade" style="color:${color}">${pct}% — ${grade}</div>
    <button class="restart-btn" onclick="restartQuiz(${setId})">🔄 ทำแบบทดสอบใหม่</button>
  `;

  document.getElementById('quiz-card-' + setId).style.opacity = '0.5';
  document.getElementById('quiz-next-' + setId).disabled = true;

  state.finished = true;
}

function restartQuiz(setId) {
  quizState[setId] = { current: 0, answers: {}, score: 0, finished: false };
  document.getElementById('quiz-result-' + setId).style.display = 'none';
  document.getElementById('quiz-card-' + setId).style.opacity = '1';
  document.getElementById('quiz-score-' + setId).textContent = '0';
  renderQuizQuestion(setId);
}

/* ===== QUIZ SET SWITCHER ===== */
document.querySelectorAll('.quiz-set-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.quiz-set-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const setId = btn.dataset.set;
    document.querySelectorAll('.quiz-container').forEach(c => c.style.display = 'none');
    document.getElementById('quiz-set-' + setId).style.display = 'block';
    renderQuizQuestion(parseInt(setId));
  });
});

/* ===== INIT ===== */
renderQuizQuestion(1);
renderQuizQuestion(2);
