const lines = {
  "stressed": {
    "en": [
      "Do the next small thing, not all the things.",
      "You can slow down without going backward.",
      "Let the rest of the day be smaller."
    ],
    "th": [
      "ทำแค่เรื่องถัดไป ไม่ต้องทำทุกเรื่องพร้อมกัน",
      "ค่อยลงไม่เท่ากับถอยหลัง",
      "วันนี้แบกให้น้อยลงอีกนิดก็ได้"
    ]
  },
  "lost": {
    "en": [
      "You can choose a direction without choosing a destination.",
      "Take one step. Let the view change.",
      "Not knowing is a place to start, too."
    ],
    "th": [
      "ยังไม่ต้องรู้ปลายทาง แค่เลือกว่าจะก้าวไปทางไหน",
      "ลองเดินอีกก้าว แล้วค่อยมองทางอีกที",
      "การที่ยังไม่รู้ ก็เป็นจุดเริ่มต้นได้"
    ]
  },
  "dream": {
    "en": [
      "Give that idea a place on today's calendar.",
      "Build the first inch of the thing you keep imagining.",
      "A rough beginning is still a beginning."
    ],
    "th": [
      "ลองแบ่งเวลาในวันนี้ให้ความฝันสักนิด",
      "ลงมือทำส่วนเล็กที่สุดของสิ่งที่คิดถึงบ่อยที่สุด",
      "เริ่มแบบไม่สวยก็ยังนับว่าเริ่ม"
    ]
  },
  "sad": {
    "en": [
      "Let today be tender, not productive.",
      "You don't have to make a lesson out of everything.",
      "Leave a little room for tomorrow."
    ],
    "th": [
      "วันนี้ใจดีกับตัวเองก็พอ ไม่ต้องทำให้ได้ทุกอย่าง",
      "ไม่จำเป็นต้องหาบทเรียนจากทุกเรื่อง",
      "เหลือที่ว่างไว้ให้วันพรุ่งนี้บ้าง"
    ]
  },
  "courage": {
    "en": [
      "Do the smallest version of the scary thing.",
      "Courage can sound like a quiet yes.",
      "Put your foot on the first stair."
    ],
    "th": [
      "ลองทำสิ่งที่กลัวในแบบที่เล็กที่สุดก่อน",
      "บางทีความกล้าก็เป็นแค่คำว่า ‘ลองดู’ เบา ๆ",
      "เหยียบบันไดขั้นแรกก่อนก็พอ"
    ]
  },
  "open": {
    "en": [
      "Give one good question more time than ten quick answers.",
      "You can change your mind and still mean what you said.",
      "Start with the part you can actually touch.",
      "Keep the useful part. Leave the rest."
    ],
    "th": [
      "ให้เวลากับคำถามดี ๆ หนึ่งข้อ ดีกว่ารีบตอบสิบข้อ",
      "เปลี่ยนใจได้ โดยไม่ต้องปฏิเสธความรู้สึกเดิม",
      "เริ่มจากส่วนที่ลงมือทำได้จริง",
      "เก็บเฉพาะส่วนที่มีประโยชน์ ที่เหลือวางไว้ก่อน"
    ]
  }
};

const moods = [
  ['stressed', /\b(stress\w*|tired|pressure|overwhelm\w*|burnout|exhausted)\b|เครียด|เหนื่อย|กดดัน|หมดไฟ/iu],
  ['lost', /\b(lost|confused|uncertain|stuck|direction)\b|สับสน|หลงทาง|ไม่แน่ใจ|ไปต่อไม่ถูก/iu],
  ['dream', /\b(dream\w*|goal\w*|imagin\w*|ambiti\w*|future)\b|ฝัน|เป้าหมาย|จินตนาการ|อนาคต/iu],
  ['sad', /\b(sad\w*|grief|lonely|breakup|miss|heartbroken)\b|เศร้า|เสียใจ|อกหัก|คิดถึง|เหงา/iu],
  ['courage', /\b(fear\w*|afraid|brave|courage|nervous|scared)\b|กลัว|ความกล้า|ประหม่า/iu],
];
const copy = {
  en: {title: "A line for right now.", placeholder: "What's on your mind?", initial: "Write about stress, a dream, or a change. Get a short line to sit with.", empty: "Type a feeling or topic first.", generate:"Find a spark", theme:"Toggle dark mode", hint:"A small collection of original lines. Your words stay on this device."},
  th: {title: "ประโยคสำหรับตอนนี้", placeholder:"ตอนนี้กำลังคิดอะไรอยู่?",initial:"ลองพิมพ์ความกังวล ความฝัน หรือเรื่องที่กำลังเปลี่ยนไป แล้วอ่านประโยคสั้น ๆ ที่ช่วยให้ได้มุมมองใหม่",empty:"พิมพ์ความรู้สึกหรือหัวข้อก่อนนะ",generate:"หาแรงบันดาลใจ",theme:"สลับโหมดสีเข้ม",hint:"ประโยคต้นฉบับคัดสรร ข้อความที่พิมพ์ไม่ออกจากอุปกรณ์นี้"},
};
const byId = (id) => document.getElementById(id);
const input = byId('topicInput'), box = byId('quoteDisplay'), generate = byId('generateBtn'), error = byId('errorDisplay'), theme = byId('themeToggleBtn');
const en = byId('langBtnEn'), th = byId('langBtnTh'), hint = byId('modeHint');
const getSaved = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const save = (key, value) => { try { localStorage.setItem(key,value); } catch { /* private mode restrictions */ } };
let language, dark, last = {};

function renderLanguage(next) {
  language = next;
  document.documentElement.lang = language;
  byId('versionSwitch')?.setAttribute('aria-label', language === 'th' ? 'เวอร์ชัน' : 'Versions');
  save('sparks-language', language);
  for (const [code, button] of [['en',en],['th',th]]) {
    button.classList.toggle('active',language===code);
    button.setAttribute('aria-pressed',String(language===code));
  }
  const c = copy[language];
  byId('pageTitle').textContent = c.title;
  input.placeholder = c.placeholder;
  input.setAttribute('aria-label',c.placeholder);
  generate.setAttribute('aria-label',c.generate);
  theme.setAttribute('aria-label',c.theme);
  hint.textContent = c.hint;
  error.hidden = true;
  box.classList.remove('has-content');
  const lead = document.createElement('span');
  lead.className = 'initial-message';
  lead.textContent = c.initial;
  box.replaceChildren(lead);
  box.classList.add('visible');
}
function setTheme(next) {
  dark = next;
  document.body.classList.toggle('dark-mode',dark);
  theme.setAttribute('aria-pressed',String(dark));
}
function findSpark() {
  const topic = input.value.trim();
  error.hidden = !!topic;
  if (!topic) { error.textContent = copy[language].empty; input.focus(); return; }
  const mood = moods.find(([,pattern]) => pattern.test(topic.normalize('NFKC')))?.[0] || 'open';
  const key = mood + ':' + language;
  const options = lines[mood][language];
  const possible = options.filter((_,idx) => idx !== last[key]);
  const next = possible[Math.floor(Math.random()*possible.length)];
  last[key] = options.indexOf(next);
  box.textContent = '“' + next + '”';
  box.classList.add('visible','has-content');
}
generate.addEventListener('click',findSpark);
input.addEventListener('keydown',(e) => { if (e.key==='Enter' && !e.isComposing) { e.preventDefault(); findSpark(); } });
en.addEventListener('click',() => renderLanguage('en'));
th.addEventListener('click',() => renderLanguage('th'));
theme.addEventListener('click',() => { setTheme(!dark); save('theme',dark?'dark':'light'); });
setTheme((getSaved('theme') || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark');
renderLanguage(getSaved('sparks-language')==='th'?'th':'en');
