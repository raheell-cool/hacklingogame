// ========== QUESTIONS ==========
const questions = [
  // LEVEL 1
  { type: 'text', question: 'Translate: "Komputer"', answer: 'computer' },
  { type: 'text', question: 'Translate: "Jaringan"', answer: 'network' },
  { type: 'text', question: 'Translate: "Keyboard"', answer: 'keyboard' },
  { type: 'text', question: 'Translate: "Mouse"', answer: 'mouse' },
  { type: 'text', question: 'Translate: "Layar"', answer: 'screen' },
  // LEVEL 2
  { type: 'text', question: 'Translate: "Perangkat Lunak"', answer: 'software' },
  { type: 'text', question: 'Translate: "Basis Data"', answer: 'database' },
  { type: 'text', question: 'Translate: "Pengguna"', answer: 'user' },
  { type: 'text', question: 'Translate: "Sandi"', answer: 'password' },
  { type: 'text', question: 'Translate: "Peramban"', answer: 'browser' },
  // LEVEL 3
  { type: 'mc', question: 'Fix: "He go to school"', answer: 'He goes to school', choices: ['He go to school', 'He goes to school', 'He going to school', 'He gone to school'] },
  { type: 'mc', question: 'Fix: "She eat rice"', answer: 'She eats rice', choices: ['She eat rice', 'She eaten rice', 'She eats rice', 'She eating rice'] },
  { type: 'mc', question: 'Fix: "They was happy"', answer: 'They were happy', choices: ['They was happy', 'They are happy', 'They were happy', 'They is happy'] },
  { type: 'mc', question: 'Fix: "I am study now"', answer: 'I am studying now', choices: ['I am study now', 'I am studied now', 'I am studies now', 'I am studying now'] },
  { type: 'mc', question: 'Fix: "He have a laptop"', answer: 'He has a laptop', choices: ['He have a laptop', 'He having a laptop', 'He has a laptop', 'He had a laptop'] },
  // LEVEL 4
  { type: 'mc', question: 'What is the meaning of "Encryption"?', answer: 'Data protection', choices: ['Data deletion', 'Data protection', 'Data transfer', 'Data backup'] },
  { type: 'mc', question: 'Complete: CYB_RSEC_RITY', answer: 'Cybersecurity', choices: ['Cyberservice', 'Cybersecurity', 'Cybersociety', 'Cybersensory'] },
  { type: 'text', question: 'Translate: "Kecerdasan Buatan"', answer: 'artificial intelligence' },
  { type: 'mc', question: 'Fix: "The system have crashed"', answer: 'The system has crashed', choices: ['The system have crashed', 'The system had crashed', 'The system has crashed', 'The system is crashed'] },
  { type: 'mc', question: 'What device is used to connect networks?', answer: 'Router', choices: ['Monitor', 'Keyboard', 'Router', 'Speaker'] },
  // LEVEL 5
  { type: 'text', question: 'Translate: "Pengembangan Perangkat Lunak"', answer: 'software development' },
  { type: 'mc', question: 'Fix: "She do not understand coding"', answer: 'She does not understand coding', choices: ['She do not understand coding', 'She does not understand coding', 'She did not understands coding', 'She doing not understand coding'] },
  { type: 'mc', question: 'What does CPU stand for?', answer: 'Central Processing Unit', choices: ['Core Power Unit', 'Central Processing Unit', 'Computer Program Utility', 'Control Panel Unit'] },
  { type: 'mc', question: 'Complete: ALGOR_THM', answer: 'Algorithm', choices: ['Algorythm', 'Algoritem', 'Algorithm', 'Algorhythm'] },
  { type: 'mc', question: 'What is the meaning of "Debugging"?', answer: 'Fixing errors', choices: ['Writing code', 'Fixing errors', 'Running tests', 'Deleting files'] },
];

// ========== STATE ==========
let currentQuestion = 0;
let currentLevel = 1;
let totalScore = 0;
let levelScore = 0;
let correctCount = 0;
let wrongCount = 0;
let timer;
let timeLeft = 10;
let selectedAvatar = '';
let lives = 3;
let username = '';
let isMuted = false;

// ========== SOUND ==========
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

function playSound(type) {
  if (isMuted) return;
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(); osc.stop(ctx.currentTime + 0.4);
    } else if (type === 'wrong') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.setValueAtTime(150, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start(); osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'gameover') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 0.8);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);
      osc.start(); osc.stop(ctx.currentTime + 0.9);
    } else if (type === 'levelup') {
      osc.type = 'square';
      [523, 659, 784, 1047].forEach((f, i) => osc.frequency.setValueAtTime(f, ctx.currentTime + i * 0.1));
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(); osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'tick') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.start(); osc.stop(ctx.currentTime + 0.05);
    } else if (type === 'countdown') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
      osc.start(); osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'go') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start(); osc.stop(ctx.currentTime + 0.2);
    }
  } catch(e) {}
}

// ========== VOLUME TOGGLE ==========
function toggleMute() {
  isMuted = !isMuted;
  document.getElementById('volumeIcon').textContent = isMuted ? '🔇' : '🔊';
}

// ========== DARK MODE ==========
function toggleDarkMode() {
  const body = document.body;
  const label = document.getElementById('toggleLabel');
  body.classList.toggle('dark');
  if (body.classList.contains('dark')) {
    label.textContent = '☾ DARK';
    localStorage.setItem('hacklingo-theme', 'dark');
  } else {
    label.textContent = '☀ LIGHT';
    localStorage.setItem('hacklingo-theme', 'light');
  }
}

(function loadTheme() {
  const saved = localStorage.getItem('hacklingo-theme');
  if (saved === 'dark') {
    document.body.classList.add('dark');
    document.addEventListener('DOMContentLoaded', () => {
      const lbl = document.getElementById('toggleLabel');
      if (lbl) lbl.textContent = '☾ DARK';
    });
  }
})();

// ========== DOM ==========
const questionElement = document.getElementById('question');
const scoreElement    = document.getElementById('score');
const output          = document.getElementById('output');
const progressBar     = document.getElementById('progressBar');
const levelText       = document.getElementById('levelText');
const timerText       = document.getElementById('timer');

// ========== AVATAR ==========
function selectAvatar(agent) {
  selectedAvatar = agent;
  alert(`${agent} selected!`);
}

// ========== START GAME ==========
function startGame() {
  if (selectedAvatar === '') { alert('Choose your agent first!'); return; }

  document.getElementById('homeScreen').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'block';

  lives = 3;
  updateLives();

  username = prompt('ENTER USERNAME') || 'AGENT';
  document.getElementById('usernameDisplay').textContent = username.toUpperCase();
  document.getElementById('avatarDisplay').textContent = selectedAvatar;

  output.innerHTML += `<p>> WELCOME, ${username.toUpperCase()}</p>`;
  output.innerHTML += `<p>> AGENT: ${selectedAvatar}</p>`;
  output.scrollTop = output.scrollHeight;

  document.getElementById('answer').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') checkAnswer();
  });

  startCountdown(() => {
    loadQuestion();
    startTimer();
  });
}

// ========== COUNTDOWN ==========
function startCountdown(callback) {
  const overlay = document.getElementById('countdownOverlay');
  const numEl   = document.getElementById('countdownNumber');
  let count = 3;

  overlay.classList.add('active');
  numEl.textContent = count;
  playSound('countdown');

  const cd = setInterval(() => {
    count--;
    if (count > 0) {
      numEl.textContent = count;
      numEl.classList.remove('pop');
      void numEl.offsetWidth; // reflow to restart animation
      numEl.classList.add('pop');
      playSound('countdown');
    } else {
      numEl.textContent = 'GO!';
      numEl.classList.remove('pop');
      void numEl.offsetWidth;
      numEl.classList.add('pop');
      playSound('go');
      clearInterval(cd);
      setTimeout(() => {
        overlay.classList.remove('active');
        callback();
      }, 700);
    }
  }, 900);

  numEl.classList.add('pop');
}

// ========== LOAD QUESTION ==========
function loadQuestion() {
  const q = questions[currentQuestion];
  questionElement.textContent = q.question;

  if (q.type === 'mc') {
    document.getElementById('textInputArea').style.display = 'none';
    document.getElementById('choicesArea').style.display = 'block';
    renderChoices(q);
  } else {
    document.getElementById('textInputArea').style.display = 'block';
    document.getElementById('choicesArea').style.display = 'none';
    document.getElementById('answer').value = '';
    document.getElementById('answer').focus();
  }
}

function renderChoices(q) {
  const grid = document.getElementById('choicesGrid');
  grid.innerHTML = '';
  [...q.choices].sort(() => Math.random() - 0.5).forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = choice;
    btn.onclick = () => checkMCAnswer(choice, q.answer, btn);
    grid.appendChild(btn);
  });
}

// ========== TIMER ==========
function startTimer() {
  clearInterval(timer);
  timeLeft = currentLevel <= 2 ? 10 : 15;
  if (selectedAvatar === 'Agent Alpha 👨‍💻') timeLeft += 2;

  timer = setInterval(() => {
    timerText.textContent = `Time Left: ${timeLeft}s`;
    if (timeLeft <= 3) { timerText.style.color = '#ff0040'; playSound('tick'); }
    else timerText.style.color = '';
    timeLeft--;

    if (timeLeft < 0) {
      clearInterval(timer);
      wrongCount++;
      output.innerHTML += `<p>> TIME OUT ❌</p>`;
      output.scrollTop = output.scrollHeight;
      playSound('wrong');
      const over = loseLife();
      if (over) return;
      currentQuestion++;
      updateProgress();
      nextStep();
    }
  }, 1000);
}

// ========== PROGRESS ==========
function updateProgress() {
  progressBar.style.width = `${(currentQuestion / questions.length) * 100}%`;
  levelText.textContent = `LEVEL ${currentLevel}`;
}

// ========== LIVES ==========
function updateLives() {
  document.getElementById('livesDisplay').textContent =
    '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
}

function loseLife() {
  lives--;
  updateLives();
  if (lives <= 0) { triggerGameOver(); return true; }
  const card = document.querySelector('.terminal');
  card.classList.add('shake');
  setTimeout(() => card.classList.remove('shake'), 500);
  return false;
}

function triggerGameOver() {
  clearInterval(timer);
  playSound('gameover');
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('gameOverScreen').style.display = 'block';
  document.getElementById('gameOverScore').textContent = `Total Score: ${totalScore}`;
  document.getElementById('gameOverLevel').textContent = `Reached Level: ${currentLevel}`;
}

// ========== BADGE ==========
function getBadge(correct, total) {
  if (correct === total) return { icon: '🏆', label: 'PERFECT HACK!', desc: 'All answers correct!' };
  if (correct >= total * 0.8) return { icon: '🥇', label: 'ELITE AGENT', desc: '80%+ correct!' };
  if (correct >= total * 0.6) return { icon: '🥈', label: 'FIELD AGENT', desc: '60%+ correct!' };
  return { icon: '🥉', label: 'TRAINEE', desc: 'Keep practicing!' };
}

function showBadge(correct, total) {
  const badge = getBadge(correct, total);
  const el = document.getElementById('badgeDisplay');
  el.innerHTML = `
    <div class="badge">
      <span class="badge-icon">${badge.icon}</span>
      <span class="badge-label">${badge.label}</span>
      <span class="badge-desc">${badge.desc}</span>
    </div>`;
}

// ========== CHECK ANSWER (text) ==========
function checkAnswer() {
  const answerInput   = document.getElementById('answer');
  const userAnswer    = answerInput.value.toLowerCase().trim();
  const correctAnswer = questions[currentQuestion].answer.toLowerCase();

  const successMsgs = ['ACCESS GRANTED ✅','SYSTEM UNLOCKED 🔓','DATA VERIFIED 📁','FIREWALL BYPASSED 🔥'];
  const failMsgs    = ['ACCESS DENIED ❌','SECURITY ALERT 🚨','INVALID COMMAND ⚠️','CONNECTION FAILED 🔌'];

  if (userAnswer === correctAnswer) {
    correctCount++;
    playSound('correct');
    output.innerHTML += `<p>> ${successMsgs[Math.floor(Math.random() * successMsgs.length)]}</p>`;
    const pts = selectedAvatar === 'Agent Zero 👩‍💻' ? 15 : 10;
    totalScore += pts; levelScore += pts;
  } else {
    wrongCount++;
    playSound('wrong');
    output.innerHTML += `<p>> ${failMsgs[Math.floor(Math.random() * failMsgs.length)]}</p>`;
    output.innerHTML += `<p>> Correct: ${questions[currentQuestion].answer}</p>`;
    const over = loseLife();
    if (over) { output.scrollTop = output.scrollHeight; answerInput.value = ''; return; }
  }

  output.scrollTop = output.scrollHeight;
  scoreElement.textContent = `Score: ${totalScore}`;
  answerInput.value = '';
  currentQuestion++;
  updateProgress();
  clearInterval(timer);
  nextStep();
}

// ========== CHECK ANSWER (MC) ==========
function checkMCAnswer(selected, correct, btn) {
  document.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);

  const successMsgs = ['ACCESS GRANTED ✅','SYSTEM UNLOCKED 🔓','DATA VERIFIED 📁','FIREWALL BYPASSED 🔥'];
  const failMsgs    = ['ACCESS DENIED ❌','SECURITY ALERT 🚨','INVALID COMMAND ⚠️','CONNECTION FAILED 🔌'];

  if (selected === correct) {
    btn.classList.add('correct');
    correctCount++;
    playSound('correct');
    output.innerHTML += `<p>> ${successMsgs[Math.floor(Math.random() * successMsgs.length)]}</p>`;
    const pts = selectedAvatar === 'Agent Zero 👩‍💻' ? 15 : 10;
    totalScore += pts; levelScore += pts;
  } else {
    btn.classList.add('wrong');
    document.querySelectorAll('.choice-btn').forEach(b => { if (b.textContent === correct) b.classList.add('correct'); });
    wrongCount++;
    playSound('wrong');
    output.innerHTML += `<p>> ${failMsgs[Math.floor(Math.random() * failMsgs.length)]}</p>`;
    output.innerHTML += `<p>> Correct: ${correct}</p>`;
    const over = loseLife();
    if (over) { output.scrollTop = output.scrollHeight; return; }
  }

  output.scrollTop = output.scrollHeight;
  scoreElement.textContent = `Score: ${totalScore}`;
  currentQuestion++;
  updateProgress();
  clearInterval(timer);
  setTimeout(() => nextStep(), 600);
}

// ========== NEXT STEP ==========
function nextStep() {
  if (currentQuestion % 5 === 0 && currentQuestion < questions.length) {
    playSound('levelup');
    showLevelComplete();
  } else if (currentQuestion < questions.length) {
    loadQuestion();
    startTimer();
  } else {
    finishGame();
  }
}

// ========== LEVEL COMPLETE ==========
function showLevelComplete() {
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('levelComplete').style.display = 'block';
  document.getElementById('completeText').textContent = `LEVEL ${currentLevel} COMPLETE ✅`;
  document.getElementById('levelScore').textContent    = `Level Score: ${levelScore}`;
  document.getElementById('totalScore').textContent    = `Total Score: ${totalScore}`;
  document.getElementById('correctAnswers').textContent = `Correct: ${correctCount}/5`;
  document.getElementById('wrongAnswers').textContent   = `Wrong: ${wrongCount}`;
  document.getElementById('levelReached').textContent   = `Level: ${currentLevel}`;
  showBadge(correctCount, 5);
  levelScore = 0; correctCount = 0; wrongCount = 0;
  currentLevel++;
}

// ========== NEXT LEVEL ==========
function nextLevel() {
  document.getElementById('levelComplete').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'block';
  const msgs = {
    2: ['> LEVEL 2 INITIALIZED 🚀','> NEW MISSION DETECTED 📡'],
    3: ['> LEVEL 3 INITIALIZED 🚀','> GRAMMAR SYSTEM ACTIVATED 📘'],
    4: ['> LEVEL 4 INITIALIZED 🚀','> ADVANCED CYBER ENGLISH DETECTED 💻'],
    5: ['> FINAL MISSION ACTIVATED ⚠️','> MAXIMUM SECURITY ENABLED 🔥'],
  };
  if (msgs[currentLevel]) msgs[currentLevel].forEach(m => output.innerHTML += `<p>${m}</p>`);
  output.scrollTop = output.scrollHeight;
  levelText.textContent = `LEVEL ${currentLevel}`;
  startCountdown(() => { loadQuestion(); startTimer(); });
}

// ========== RETRY ==========
function retryLevel() {
  currentQuestion = (currentLevel - 1) * 5;
  lives = 3; updateLives();
  document.getElementById('levelComplete').style.display = 'none';
  document.getElementById('gameScreen').style.display = 'block';
  startCountdown(() => { loadQuestion(); startTimer(); });
}

// ========== GO HOME ==========
function goHome() { location.reload(); }

// ========== FINISH GAME ==========
function finishGame() {
  clearInterval(timer);
  playSound('levelup');
  document.getElementById('gameScreen').style.display = 'none';
  document.getElementById('levelComplete').style.display = 'block';
  document.getElementById('completeText').textContent    = 'MISSION COMPLETE 🎉';
  document.getElementById('levelScore').textContent      = `Level Score: ${levelScore}`;
  document.getElementById('totalScore').textContent      = `Total Score: ${totalScore}`;
  document.getElementById('correctAnswers').textContent  = `Correct: ${correctCount}/5`;
  document.getElementById('wrongAnswers').textContent    = `Wrong: ${wrongCount}`;
  document.getElementById('levelReached').textContent    = `Level Reached: 5`;
  showBadge(correctCount, 5);
  document.getElementById('nextButton').style.display  = 'none';
  document.getElementById('homeButton').style.display  = 'inline-block';
}