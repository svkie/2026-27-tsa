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
function checkAnswer(button, isRight) {
  const quiz = button.parentElement;
  const buttons = quiz.querySelectorAll('button');
  const feedback = quiz.querySelector('.feedback');

  // Clear the red from the last try
  buttons.forEach(function (b) {
    b.classList.remove('wrong');
  });

  if (isRight) {
    button.classList.add('right');
    feedback.textContent = 'Correct! Nice job! 🎉';
    // Lock the quiz so nothing else can be clicked
    buttons.forEach(function (b) {
      b.disabled = true;
    });
  } else {
    button.classList.add('wrong');
    feedback.textContent = 'Not quite. Read the lesson again and try another answer.';
  }
}