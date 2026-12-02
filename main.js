// My version of the instructor's approach.
//
// The two numbers and the operation are stored as strings, so pressing a
// button just adds a character to the end of the number being typed.

let firstNumber = '';
let secondNumber = '';
let operation = '';
let result = '';   // the last answer, so a new operation can continue from it

const screen = document.querySelector('#screen');

// Show the number being typed: the second one once it has started,
// otherwise the first
function updateScreen() {
  if (firstNumber && !secondNumber) {
    screen.innerText = firstNumber;
  } else {
    screen.innerText = secondNumber;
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

// Only one decimal point per number: 1.2.3 is not a number
function handleDecimal() {
  result = '';
  if (operation !== '') {
    if (!String(secondNumber).includes('.')) {
      secondNumber += '.';
    }
  } else {
    if (!String(firstNumber).includes('.')) {
      firstNumber += '.';
    }
  }
  updateScreen();
}

// +, -, x or /
function handleOperation(newOperation) {
  // Both numbers entered (as in 2 + 3, then -): work out the answer so
  // far, and continue from it with the new operation
  if (firstNumber && secondNumber) {
    calculate();
    firstNumber = result;
    operation = newOperation;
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

// c
function clearScreen() {
  screen.innerText = '';
  firstNumber = '';
  operation = '';
  secondNumber = '';
  result = '';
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
    result = a / b;
  }

  screen.innerText = result;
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
