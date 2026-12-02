// My version of the instructor's approach.
//
// The two numbers and the operation are stored as strings, so pressing a
// button just adds a character to the end of the number being typed.

let firstNumber = '';
let secondNumber = '';
let operation = '';
let result = '';   // the last answer, so a new operation can continue from it

const screen = document.querySelector('#screen');

// How each operation is shown on the screen (matching the buttons)
const SYMBOLS = { '+': '+', '-': '−', x: '×', '/': '÷' };

// Show what's being typed: the second number once it has started;
// otherwise the first number, followed by the operation if one is chosen
// (so after 5 + the screen says "5 +" instead of looking like nothing happened)
function updateScreen() {
  if (secondNumber !== '') {
    screen.innerText = secondNumber;
  } else if (operation !== '') {
    screen.innerText = `${formatNumber(Number(firstNumber))} ${SYMBOLS[operation]}`;
  } else {
    screen.innerText = firstNumber;
  }
}

// ----- Buttons -----

// A digit (0-9) or the decimal point: add it to the end of the number
// being typed. That's the second number once an operation is chosen.
function handleDigit(digit) {
  result = '';
  if (operation !== '') {
    secondNumber += digit;
  } else {
    firstNumber += digit;
  }
  updateScreen();
}

// Only one decimal point per number: 1.2.3 is not a number.
// A number that starts with the point gets a 0 in front (.5 becomes 0.5).
function addDecimalPoint(number) {
  if (number === '') {
    return '0.';
  }
  if (String(number).includes('.')) {
    return number;
  }
  return number + '.';
}

function handleDecimal() {
  result = '';
  if (operation !== '') {
    secondNumber = addDecimalPoint(secondNumber);
  } else {
    firstNumber = addDecimalPoint(firstNumber);
  }
  updateScreen();
}

// +, -, x or /
function handleOperation(newOperation) {
  // Both numbers entered (as in 2 + 3, then -): work out the answer so
  // far, and continue from it with the new operation
  if (firstNumber !== '' && secondNumber !== '') {
    calculate();
    if (result === '') {
      return;   // dividing by zero: calculate() showed the message and reset
    }
    firstNumber = result;
    operation = newOperation;
    updateScreen();
    return;
  }

  if (result !== '') {
    // Right after =: start from the answer
    firstNumber = result;
    operation = newOperation;
  } else if (firstNumber !== '') {
    operation = newOperation;
  }
  updateScreen();
}

// =
function handleEqual() {
  // Nothing to calculate yet (no operator, or no second number): leave the screen as it is
  if (operation === '' || secondNumber === '') {
    return;
  }
  calculate();
  // Start fresh; the answer stays in result in case an operation follows
  firstNumber = '';
  operation = '';
}

// Backspace key: remove the last character of the number being typed
function handleBackspace() {
  if (secondNumber !== '') {
    secondNumber = secondNumber.slice(0, -1);
  } else if (operation === '' && typeof firstNumber === 'string') {
    firstNumber = firstNumber.slice(0, -1);
  }
  updateScreen();
}

// C
function clearScreen() {
  screen.innerText = '';
  firstNumber = '';
  operation = '';
  secondNumber = '';
  result = '';
}

// Computers store decimals in binary, so 0.1 + 0.2 comes out as
// 0.30000000000000004. Showing 12 significant digits displays 0.3.
// Only the display is rounded; the full value is kept for the next step,
// so 1 / 3 x 3 still comes out as 1.
function formatNumber(number) {
  return String(Number(number.toPrecision(12)));
}

// Work out firstNumber (operation) secondNumber, store and show it
function calculate() {
  const a = Number(firstNumber);
  const b = Number(secondNumber);
  secondNumber = '';

  if (operation === '+') {
    result = a + b;
  } else if (operation === '-') {
    result = a - b;
  } else if (operation === 'x') {
    result = a * b;
  } else if (operation === '/') {
    if (b === 0) {
      clearScreen();
      screen.innerText = "Can't divide by 0";
      return;
    }
    result = a / b;
  }

  screen.innerText = formatNumber(result);
}

// ----- Event listeners -----

// Each button's id says what it does
const digitButtons = {
  zero: '0', one: '1', two: '2', three: '3', four: '4',
  five: '5', six: '6', seven: '7', eight: '8', nine: '9',
};
for (const [id, digit] of Object.entries(digitButtons)) {
  document.getElementById(id).addEventListener('click', function () {
    handleDigit(digit);
  });
}

const operationButtons = { add: '+', subtract: '-', multiply: 'x', divide: '/' };
for (const [id, symbol] of Object.entries(operationButtons)) {
  document.getElementById(id).addEventListener('click', function () {
    handleOperation(symbol);
  });
}

document.getElementById('decimal').addEventListener('click', handleDecimal);
document.getElementById('clear').addEventListener('click', clearScreen);
document.getElementById('equal').addEventListener('click', handleEqual);

// ----- Keyboard (added in 2026) -----
// Type with the keyboard as well as clicking. Each key "presses" the
// matching on-screen button, so it lights up the same way.

const KEY_TO_BUTTON = {
  '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four',
  '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine',
  '.': 'decimal', ',': 'decimal',
  '+': 'add', '-': 'subtract', '*': 'multiply', 'x': 'multiply', 'X': 'multiply', '/': 'divide',
  'Enter': 'equal', '=': 'equal',
  'Escape': 'clear', 'c': 'clear', 'C': 'clear',
};

function handleKeyDown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }
  if (event.key === 'Backspace') {
    event.preventDefault();
    handleBackspace();
    return;
  }
  const id = KEY_TO_BUTTON[event.key];
  if (!id) {
    return;
  }
  // Stop / from opening the browser's quick find, and Enter from also
  // pressing whichever button has focus
  event.preventDefault();
  const button = document.getElementById(id);
  button.click();
  button.classList.add('pressed');
  setTimeout(function () {
    button.classList.remove('pressed');
  }, 120);
}

document.addEventListener('keydown', handleKeyDown);
