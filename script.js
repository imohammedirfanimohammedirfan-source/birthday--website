let solved = false;

// Birthday starts at midnight in India on 28 July 2026.
const birthdayTime = new Date('2026-07-28T00:00:00+05:30').getTime();
const countdownDays = document.getElementById('countdownDays');
const countdownHours = document.getElementById('countdownHours');
const countdownMinutes = document.getElementById('countdownMinutes');
const countdownSeconds = document.getElementById('countdownSeconds');
const countdownMessage = document.getElementById('countdownMessage');
const startBirthdayButton = document.getElementById('startBirthday');
const birthdayGate = document.getElementById('birthdayGate');

function updateBirthdayCountdown(){
  const remaining = birthdayTime - Date.now();
  if(remaining <= 0){
    clearInterval(birthdayCountdown);
    countdownDays.textContent = '0';
    countdownHours.textContent = '00';
    countdownMinutes.textContent = '00';
    countdownSeconds.textContent = '00';
    countdownMessage.textContent = "It's Amreen's birthday!";
    startBirthdayButton.hidden = false;
    return;
  }

  document.body.classList.add('before-birthday');
  const seconds = Math.floor(remaining / 1000);
  countdownDays.textContent = Math.floor(seconds / 86400);
  countdownHours.textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, '0');
  countdownMinutes.textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
  countdownSeconds.textContent = String(seconds % 60).padStart(2, '0');
}
const birthdayCountdown = setInterval(updateBirthdayCountdown, 1000);
updateBirthdayCountdown();

startBirthdayButton.addEventListener('click', ()=>{
  birthdayGate.hidden = true;
  document.body.classList.remove('before-birthday');
  launchBirthdayEmojis();
  burstConfetti();
});

function goTo(id){
  const targetTab = document.querySelector('.tab[data-page="'+id+'"]');
  if(targetTab && targetTab.classList.contains('locked')) return;
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if(targetTab) targetTab.classList.add('active');
}
document.querySelectorAll('.tab').forEach(tab=>{
  tab.addEventListener('click', ()=> goTo(tab.dataset.page));
});

/* ===== 4 honest questions =====
   REPLACE THIS: edit the wording of any question below if you like. */
const puzzles = [
  "Tell something about mee and how much u like me 😁?",
  "What makes you trust me this much?",
  "What do you think about our bond?",
  "Give me the funniest nickname you can think of for me."
];

/* ===== where her answers go =====
   Using localStorage to save answers on the device locally.
   This is more reliable than external services. */
const STORAGE_KEY = "amreen_birthday_answers";
function getStoredAnswers(){
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}
function saveAnswers(list){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function wrapCanvasText(context, text, maxWidth){
  const words = String(text || "").split(/\s+/);
  const lines = [];
  let line = "";

  words.forEach(word => {
    const next = line ? line + " " + word : word;
    if(line && context.measureText(next).width > maxWidth){
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  });
  if(line) lines.push(line);
  return lines.length ? lines : [""];
}

async function createAnswersImage(entry){
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const width = 1200;
  const padding = 72;
  const contentWidth = width - padding * 2;
  const rows = puzzles.map((question, index) => ({
    question,
    answer: entry["q" + (index + 1)]
  }));

  context.font = "700 30px Arial, sans-serif";
  rows.forEach(row => row.questionLines = wrapCanvasText(context, row.question, contentWidth));
  context.font = "400 31px Arial, sans-serif";
  rows.forEach(row => row.answerLines = wrapCanvasText(context, row.answer, contentWidth));

  const height = 210 + rows.reduce((total, row) => total + row.questionLines.length * 40 + row.answerLines.length * 43 + 68, 0);
  canvas.width = width;
  canvas.height = height;

  context.fillStyle = "#fffaf3";
  context.fillRect(0, 0, width, height);
  context.fillStyle = "#f2726b";
  context.fillRect(0, 0, width, 18);
  context.fillStyle = "#3b2a34";
  context.font = "700 52px Arial, sans-serif";
  context.fillText("Amreen's birthday answers", padding, 92);
  context.font = "400 25px Arial, sans-serif";
  context.fillStyle = "#725d65";
  context.fillText(entry.time, padding, 138);

  let y = 205;
  rows.forEach((row, index) => {
    context.fillStyle = "#4fa8a0";
    context.fillRect(padding, y - 26, 12, row.questionLines.length * 40 + row.answerLines.length * 43 + 42);
    context.font = "700 30px Arial, sans-serif";
    context.fillStyle = "#3b2a34";
    row.questionLines.forEach((line, lineIndex) => {
      context.fillText((lineIndex === 0 ? "Q" + (index + 1) + ": " : "   ") + line, padding + 32, y);
      y += 40;
    });
    context.font = "400 31px Arial, sans-serif";
    context.fillStyle = "#3b2a34";
    row.answerLines.forEach(line => {
      context.fillText(line, padding + 32, y + 10);
      y += 43;
    });
    y += 58;
  });

  return new Promise(resolve => canvas.toBlob(resolve, "image/png"));
}

function createAnswersPdf(entry){
  const pdfText = value => String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, "?");
  const wrap = value => {
    const words = String(value || "").replace(/\s+/g, " ").trim().split(" ");
    const lines = [];
    let line = "";
    words.forEach(word => {
      if(line && (line + " " + word).length > 76){ lines.push(line); line = word; }
      else line = (line + " " + word).trim();
    });
    if(line) lines.push(line);
    return lines.length ? lines : ["(No answer)"];
  };
  const lines = ["Amreen's Birthday Answers", "Submitted: " + entry.time, ""];
  puzzles.forEach((question, index) => {
    lines.push("Q" + (index + 1) + ": " + question);
    wrap(entry["q" + (index + 1)]).forEach(answer => lines.push("A: " + answer));
    lines.push("");
  });
  let y = 790;
  const stream = ["BT", "/F1 16 Tf", "1 0 0 1 48 " + y + " Tm", "(" + pdfText(lines[0]) + ") Tj"];
  y -= 30;
  lines.slice(1, 42).forEach(line => {
    stream.push("/F1 10 Tf", "1 0 0 1 48 " + y + " Tm", "(" + pdfText(line) + ") Tj");
    y -= 17;
  });
  stream.push("ET");
  const content = stream.join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream"
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(pdf.length);
    pdf += (index + 1) + " 0 obj\n" + object + "\nendobj\n";
  });
  const xref = pdf.length;
  pdf += "xref\n0 " + (objects.length + 1) + "\n0000000000 65535 f \n";
  offsets.slice(1).forEach(offset => { pdf += String(offset).padStart(10, "0") + " 00000 n \n"; });
  pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
  return new Blob([pdf], { type: "application/pdf" });
}

function sendAnswersPdfViaHiddenForm(pdfBlob){
  return new Promise((resolve, reject) => {
    const frameName = "answerEmailFrame" + Date.now();
    const frame = document.createElement("iframe");
    frame.name = frameName;
    frame.hidden = true;

    const form = document.createElement("form");
    form.method = "POST";
    form.action = "https://formsubmit.co/irfanpoison15@gmail.com";
    form.enctype = "multipart/form-data";
    form.target = frameName;
    form.hidden = true;

    const addField = (name, value) => {
      const input = document.createElement("input");
      input.name = name;
      input.value = value;
      form.appendChild(input);
    };
    addField("_subject", "Amreen completed the birthday puzzle 💛");
    addField("_template", "basic");
    addField("message", "Her answers are attached as a PDF.");

    const attachment = document.createElement("input");
    attachment.type = "file";
    attachment.name = "attachment";
    const files = new DataTransfer();
    files.items.add(new File([pdfBlob], "amreen-birthday-answers.pdf", { type: "application/pdf" }));
    attachment.files = files.files;
    form.appendChild(attachment);

    const cleanup = () => {
      frame.remove();
      form.remove();
    };
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error("Email request timed out"));
    }, 15000);
    let submitted = false;
    frame.addEventListener("load", () => {
      if(!submitted){
        submitted = true;
        form.submit();
        return;
      }
      clearTimeout(timeout);
      cleanup();
      resolve();
    });

    document.body.append(frame, form);
  });
}

/* REPLACE THIS: pick your own secret passcode for viewing her answers later */
const ANSWERS_PASSCODE = "Friends4ever";

let current = 0;
const answers = [];
const quizQEl = document.getElementById('quizQ');
const answerInputEl = document.getElementById('answerInput');
const quizFeedbackEl = document.getElementById('quizFeedback');
const quizCountEl = document.getElementById('quizCount');
const nextBtnEl = document.getElementById('nextBtn');
const sendingNoteEl = document.getElementById('sendingNote');
const dots = document.querySelectorAll('#progressDots span');

function renderPuzzle(){
  quizQEl.textContent = "Q" + (current+1) + ": " + puzzles[current];
  quizCountEl.textContent = "Question " + (current+1) + " of " + puzzles.length;
  quizFeedbackEl.textContent = "";
  sendingNoteEl.textContent = "";
  answerInputEl.value = "";
  answerInputEl.disabled = false;
  nextBtnEl.disabled = false;
  nextBtnEl.textContent = current === puzzles.length - 1 ? "Send & unlock →" : "Next →";
  dots.forEach((d,i)=>{
    d.classList.remove('current');
    if(i < current) d.classList.add('done'); else d.classList.remove('done');
    if(i === current) d.classList.add('current');
  });
  // On phones, do not open the keyboard until the person chooses to answer.
}

nextBtnEl.addEventListener('click', ()=>{
  const val = answerInputEl.value.trim();
  if(!val){
    quizFeedbackEl.textContent = "don't leave me hanging, type something 💛";
    return;
  }
  answers.push({ question: puzzles[current], answer: val });
  dots[current].classList.add('done');

  if(current === puzzles.length - 1){
    submitAnswers();
  } else {
    current++;
    renderPuzzle();
  }
});

answerInputEl.addEventListener('keydown', (event)=>{
  if((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !nextBtnEl.disabled){
    nextBtnEl.click();
  }
});

async function submitAnswers(){
  answerInputEl.disabled = true;
  nextBtnEl.disabled = true;
  sendingNoteEl.textContent = "sending your answers...";

  const entry = {
    time: new Date().toLocaleString(),
    q1: answers[0] ? answers[0].answer : "",
    q2: answers[1] ? answers[1].answer : "",
    q3: answers[2] ? answers[2].answer : "",
    q4: answers[3] ? answers[3].answer : ""
  };

  // Keep a private copy on this device too.
  const list = getStoredAnswers();
  list.push(entry);
  saveAnswers(list);

  try {
    const answersPdf = createAnswersPdf(entry);
    if(!answersPdf) throw new Error("Could not create answers PDF");
    await sendAnswersPdf(answersPdf, entry);
    sendingNoteEl.textContent = "answers sent to Irfan 💛";
  } catch(error) {
    sendingNoteEl.textContent = "answers saved here, but the email could not be sent.";
  } finally {
    unlockBook();
  }
}

function unlockBook(){
  document.querySelectorAll('.tab.locked').forEach(t=> t.classList.remove('locked'));
  document.getElementById('unlockedMsg').classList.add('show');
  burstConfetti();
}

/* ===== secret answers viewer (only for you) ===== */
function openAnswers(){
  const code = prompt("passcode?");
  if(code === null) return;
  if(code !== ANSWERS_PASSCODE){
    alert("nope, that's not it.");
    return;
  }
  goTo('answers');
  loadAnswers();
}

function loadAnswers(){
  const listEl = document.getElementById('answersList');
  listEl.textContent = "loading...";
  
  setTimeout(()=>{
    const list = getStoredAnswers();
    listEl.innerHTML = "";
    if(list.length === 0){
      const p = document.createElement('p');
      p.textContent = "no answers saved yet.";
      listEl.appendChild(p);
      return;
    }
    list.slice().reverse().forEach(entry=>{
      const card = document.createElement('div');
      card.className = 'answer-entry';

      const time = document.createElement('p');
      time.className = 'answer-time';
      time.textContent = entry.time || "";
      card.appendChild(time);

      const rows = [
        ["Tell something about me and how much do u like meee 😁?", entry.q1],
        ["What makes you trust me this much?", entry.q2],
        ["What do you think about our bond?", entry.q3],
        ["Funniest nicknames for me:", entry.q4]
      ];
      rows.forEach(([label, val])=>{
        const row = document.createElement('p');
        const strong = document.createElement('strong');
        strong.textContent = label + " ";
        row.appendChild(strong);
        row.appendChild(document.createTextNode(val || ""));
        card.appendChild(row);
      });

      listEl.appendChild(card);
    });
  }, 100);
}

renderPuzzle();

function blowCandle(){
  const button = document.querySelector('.cake-btn');
  if(button.classList.contains('blown')) return;
  button.classList.add('blown');
  button.setAttribute('aria-label', 'Birthday candle blown out');
  document.getElementById('flame').style.display = 'none';
  document.getElementById('flameInner').style.display = 'none';
  document.getElementById('smoke').classList.add('show');
  setTimeout(()=>{
    document.getElementById('wishText').classList.add('show');
    burstConfetti();
  }, 320);
}

// lightweight confetti, no external libraries
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
resize(); window.addEventListener('resize', resize);
const colors = ['#F2726B','#D4A24C','#4FA8A0','#E88AA0','#3B2A34'];
let particles = [];
function burstConfetti(){
  for(let i=0;i<140;i++){
    particles.push({
      x: innerWidth/2, y: innerHeight/2,
      vx: (Math.random()-0.5)*14,
      vy: (Math.random()-1.3)*14,
      size: 4+Math.random()*5,
      color: colors[Math.floor(Math.random()*colors.length)],
      rot: Math.random()*360,
      vr: (Math.random()-0.5)*20,
      life: 100
    });
  }
  if(!animating){ animating = true; requestAnimationFrame(animate); }
}
let animating = false;
function animate(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles.forEach(p=>{
    p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
    ctx.save();
    ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size/2,-p.size/2,p.size,p.size*0.6);
    ctx.restore();
  });
  particles = particles.filter(p=>p.life>0 && p.y < innerHeight+40);
  if(particles.length){ requestAnimationFrame(animate); } else { animating = false; }
}
async function sendAnswersPdf(pdfBlob, entry){
  const formData = new FormData();
  formData.append("_subject", "New birthday answers from Amreen");
  formData.append("_template", "table");
  formData.append("Submitted", entry.time);
  puzzles.forEach((question, index) => {
    formData.append("Question " + (index + 1) + ": " + question, entry["q" + (index + 1)]);
  });
  formData.append("attachment", pdfBlob, "amreen-birthday-answers.pdf");

  const response = await fetch("https://formsubmit.co/ajax/irfanpoison15@gmail.com", {
    method: "POST",
    headers: { "Accept": "application/json" },
    body: formData
  });
  const result = await response.json().catch(() => ({}));
  if(!response.ok || result.success === false){
    throw new Error(result.message || "The email service rejected the PDF upload.");
  }
}
function launchBirthdayEmojis(){
  const emojis = ['🎉', '🎂', '🎈', '🥳', '✨', '🎁'];
  for(let i=0; i<48; i++){
    const emoji = document.createElement('span');
    emoji.className = 'birthday-pop';
    emoji.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    emoji.style.left = (8 + Math.random() * 84) + 'vw';
    emoji.style.setProperty('--drift', ((Math.random() - .5) * 26) + 'vw');
    emoji.style.animationDelay = (Math.random() * .35) + 's';
    document.body.appendChild(emoji);
    emoji.addEventListener('animationend', ()=> emoji.remove());
  }
}
