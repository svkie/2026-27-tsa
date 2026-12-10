let lineNumber = 0;
let timer = null;
let typing = false;

// Types the words one letter at a time
function typeLine(text) {
  const box = document.getElementById('akira-text');
  const letters = Array.from(text);
  clearInterval(timer);   // stop any old typing first!
  box.textContent = '';
  typing = true;
  let i = 0;
  timer = setInterval(function () {
    box.textContent += letters[i];
    i++;
    if (i >= letters.length) {
      clearInterval(timer);
      typing = false;
    }
  }, 40);
}

// Runs when you click Next
function nextLine() {
  // If AkIra is still typing, show the whole line right away
  if (typing) {
    clearInterval(timer);
    document.getElementById('akira-text').textContent = lines[lineNumber];
    typing = false;
    return;
  }

  lineNumber++;
  typeLine(lines[lineNumber]);

  // Hide the button after the last line
  if (lineNumber === lines.length - 1) {
    document.getElementById('next-btn').hidden = true;
  }
}

// Start talking, but only on pages that have AkIra's text box
if (document.getElementById('akira-text')) {
  typeLine(lines[0]);
}

// Runs when someone clicks a quiz answer
function checkAnswer(button, isRight, why) {
  const quiz = button.parentElement;
  const buttons = quiz.querySelectorAll('button');
  const feedback = quiz.querySelector('.feedback');

  // Clear the red from the last try
  buttons.forEach(function (b) {
    b.classList.remove('wrong');
  });

  if (isRight) {
    button.classList.add('right');
    feedback.textContent = 'Correct! ' + (why || 'Nice job!');

    // Lock the quiz after a correct answer
    buttons.forEach(function (b) {
      b.disabled = true;
    });
  } else {
    button.classList.add('wrong');
    feedback.textContent =
      'Not quite. Read the lesson again and try another answer.';
  }
}

/* ===== SAVE, XP, BADGES, THEMES, NAV ===== */
const KEY = 'akiraSave';
const PAGES = [
  ['index.html','Home'],
  ['learn.html','Unit 1: Basics'],
  ['learn2.html','Unit 2: Skills'],
  ['learn3.html','Unit 3: Ethics'],
  ['practice.html','Practice Chat'],
  ['resources.html','Sources'],
  ['progress.html','My Progress']
];
  const UNITS = [
  {n:'Unit 1: AI Basics', p:'learn.html', t:6},
  {n:'Unit 2: AI Skills', p:'learn2.html', t:3},
  {n:'Unit 3: Ethics & Tools', p:'learn3.html', t:5}
];
const done = d => Object.keys(d.done).length;
const BADGES = [
  ['👣','First Step','Finish 1 check', d => done(d) >= 1],
  ['🧠','AI Explorer','Finish 3 checks', d => done(d) >= 3],
  ['✍️','Prompt Pro','Pass Fix the Prompt', d => !!d.done['learn2.html-prompt']],
  ['⚖️','Balanced','Try the AI Use Scale', d => !!d.done['x-scale']],
  ['🛡️','Safe & Smart','Finish Unit 3', d => Object.keys(d.done).filter(k => k.startsWith('learn3.html')).length >= 3],
  ['💬','Chatterbox','Use Practice Chat', d => !!d.done['practice.html-chat']],
  ['🏆','Century','Earn 100 XP', d => d.xp >= 100]
];
function load() {
  let d = {};
  try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  d.done = d.done || {}; d.xp = d.xp || 0;
  return d;
}
function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
function earned(d) { return BADGES.filter(b => b[3](d)).map(b => b[1]); }

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

// Give XP once per activity
function earn(id, xp) {
  const d = load();
  if (d.done[id]) return;
  const before = earned(d);
  d.done[id] = 1; d.xp += xp;
  save(d);
  const n = document.getElementById('xp-n'); if (n) n.textContent = d.xp;
  toast('+' + xp + ' XP');
  earned(d).filter(b => !before.includes(b)).forEach((b, i) =>
    setTimeout(() => toast('🎖️ New badge: ' + b), 1200 * (i + 1)));
}

// Wrap checkAnswer so right answers earn XP (10 on first try, 5 after a miss)
const _check = checkAnswer;
checkAnswer = function (btn, ok, why) {
  const quiz = btn.parentElement;
  _check(btn, ok, why);
  if (!ok) { quiz.dataset.miss = 1; return; }
  const i = Array.from(document.querySelectorAll('.quiz')).indexOf(quiz);
  const file = location.pathname.split('/').pop() || 'index.html';
  earn(file + '-q' + i, quiz.dataset.miss ? 5 : 10);
};

function setTheme(t) {
  document.documentElement.dataset.theme = t;
  const d = load(); d.theme = t; save(d);
}

(function setup() {
  const d = load();
  document.documentElement.dataset.theme = d.theme || '';
  const file = location.pathname.split('/').pop() || 'index.html';
  if (file.startsWith('learn')) { d.last = file; save(d); }

  // Same nav on every page
  const nav = document.querySelector('nav');
  if (nav) {
    nav.innerHTML = '<div class="nav-logo"><span>A</span>k<span>I</span>ra</div>' +
      PAGES.map(p => '<a href="' + p[0] + '"' + (p[0] === file ? ' class="current"' : '') + '>' + p[1] + '</a>').join('') +
      '<div class="xp-chip">⭐<b id="xp-n">' + d.xp + '</b> XP</div>';
  }

  // Welcome screen on the first visit
  if (!d.welcomed) {
    const w = document.createElement('div');
    w.className = 'welcome';
    w.innerHTML = '<div class="welcome-card" role="dialog" aria-label="Welcome">' +
      '<h2>Welcome to AkIra AI Academy!</h2><p>Let\'s set things up. You can change this later.</p>' +
      '<label>Your name<input id="w-name" placeholder="Type a name"></label>' +
      '<p><strong>What will you use AI for?</strong></p><div class="pick" id="w-use">' +
      '<button>School</button><button>Work</button><button>Home</button></div>' +
      '<p><strong>Pick a look</strong></p><div class="pick" id="w-theme">' +
      '<button data-t="">Teal (default)</button><button data-t="bright">Bright</button>' +
      '<button data-t="neutral">Neutral</button><button data-t="cool">Techy cool</button></div>' +
      '<button class="go" id="w-go">Start learning</button></div>';
    document.body.appendChild(w);
    let use = 'School';
    w.querySelectorAll('#w-use button').forEach(b => b.onclick = () => {
      w.querySelectorAll('#w-use button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); use = b.textContent;
    });
    w.querySelectorAll('#w-theme button').forEach(b => b.onclick = () => {
      w.querySelectorAll('#w-theme button').forEach(x => x.classList.remove('on'));
      b.classList.add('on'); setTheme(b.dataset.t);
    });
    document.getElementById('w-go').onclick = () => {
      const e = load();
      e.name = document.getElementById('w-name').value.trim() || 'Student';
      e.use = use; e.welcomed = true; save(e); w.remove();
    };
  }
})();

/* ===== PRACTICE CHAT CHALLENGES (only runs on practice.html) ===== */
const TASKS = [
  "History essay on the Civil War, and you don't know how to start.",
  "Stuck on a quadratic equation. Ask it to explain, not just solve.",
  "You wrote a paragraph for English class and want feedback on it.",
  "Biology test on cells on Friday, and you want to study.",
  "Science fair project on climate change, and you need sources to check.",
  "Your Python code has an error and you don't understand it."
];
let current = null;
if (document.getElementById('tasks')) {
  TASKS.forEach((t, i) => {
    const b = document.createElement('button');
    b.textContent = 'Challenge ' + (i + 1);
    b.onclick = () => {
      current = i;
      document.getElementById('task-box').textContent = 'Your challenge: ' + t;
      document.querySelectorAll('#tasks button').forEach(x => x.classList.remove('on'));
      b.classList.add('on');
    };
    document.getElementById('tasks').appendChild(b);
  });
}