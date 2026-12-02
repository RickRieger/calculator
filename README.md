# Calculator

### 🔗 Live site: **[rickrieger.github.io/calculator](https://rickrieger.github.io/calculator/)**

A calculator built with **HTML, CSS and JavaScript**, from the **Code Immersives** bootcamp in New York City. I built it in **March 2021**, following the approach the instructor showed in class, and came back to it in **June 2022** to make chained calculations work and polish the look. In **2026** I fixed the remaining wrong answers and made it work on phones and with a keyboard.

**Use it** by clicking the buttons or typing:

| Key | Does |
| --- | --- |
| <kbd>0</kbd>–<kbd>9</kbd>, <kbd>.</kbd> | type a number |
| <kbd>+</kbd> <kbd>-</kbd> <kbd>*</kbd> (or <kbd>x</kbd>) <kbd>/</kbd> | choose an operation |
| <kbd>Enter</kbd> or <kbd>=</kbd> | calculate |
| <kbd>Backspace</kbd> | delete the last digit |
| <kbd>Esc</kbd> or <kbd>C</kbd> | clear |

You can chain calculations: `2 + 3 −` shows 5 and waits for the next number, so `2 + 3 − 1 =` gives 4.

## How it works

The whole calculator is four variables in [`main.js`](main.js):

```js
let firstNumber = '';    // what's typed before the operation
let secondNumber = '';   // what's typed after it
let operation = '';      // '+', '-', 'x' or '/'
let result = '';         // the last answer, so a new operation can continue from it
```

The numbers are kept as **strings** while they're typed, so pressing 7 then 5 is just `'7' + '5'`, which gives `'75'`. They become real numbers only when it's time to calculate (`Number('75')`). Each button does one small thing to those variables:

- **A digit** adds itself to whichever number is being typed: the second one if an operation has been chosen, otherwise the first.
- **An operation** remembers itself. If both numbers are already there (`2 + 3`, then `−`), it first works out the answer so far and carries on from it.
- **=** works out the answer, shows it, and starts fresh. It keeps the answer in `result`, so pressing an operation next continues from it.

Two details that come up in every calculator:

- **Floating-point decimals.** Computers store decimals in binary, so `0.1 + 0.2` is really `0.30000000000000004`. The screen shows 12 significant digits (`0.3`). The full value is kept for the next step, so `1 ÷ 3 × 3` still comes out as exactly 1.
- **Layout from the HTML order.** The buttons are written column by column in the HTML (`+ 7 4 1 0`, then `− 8 5 2 .`, …). CSS grid with `grid-auto-flow: column` lays them out the same way, and `=` spans the last four rows.

## Run it

It's a static page, so there's nothing to install: open `index.html` in a browser. It's published with **GitHub Pages** from the `master` branch.

## Cleanup log

### 2026-12-02

I tested every kind of input on the 2022 version and found four wrong answers. Each fix below is its own commit.

**1. Pressing 1 or `.` right after `=` reused the old answer**

*Why:* every digit button cleared the stored `result`, except **1** and the decimal point. So after `2 + 2 = 4`, typing `1 + 1 =` gave **5**: the `+` found a leftover result and used 4 in place of the 1 just typed. Both now clear it like the other buttons.

**2. A chained calculation used the old operator**

*Why:* my June 2022 change made a second operator work out the answer so far, but it kept the **old** operator instead of the one just pressed. `2 + 3 − 1 =` gave **6**: after `2 + 3` showed 5, the `−` was ignored and `5 + 1` was calculated. Now the new operator replaces the old one, which gives 4.

Before:

```js
function handleSubtraction() {
  if (firstNumber && secondNumber) {
    calcResult();
    return;            // operation is still '+'
  }
```

After:

```js
  if (firstNumber !== '' && secondNumber !== '') {
    calculate();
    firstNumber = result;
    operation = newOperation;   // continue with the operator just pressed
```

**3. `=` with nothing to calculate blanked the screen**

*Why:* typing `5` and pressing `=` showed an **empty** screen, because with no operation there was no result to display. `5 + =` quietly used 0 for the missing number. Now `=` waits until there's an operation and a second number.

**4. A number could have two decimal points**

*Why:* `1.2.3` could be typed, and any calculation with it showed **NaN** (Not a Number). A second decimal point in the same number is now ignored. A number that starts with the point gets a 0 in front, so `.5` shows as `0.5`.

**5. Tidied `main.js`**

*Why:* there were ten copies of the digit function that differed only in their digit (`handleNumberOne` … `handleNumberZero`), four nearly identical operator functions, and two calculate functions with the same math. Now there's one `handleDigit(digit)`, one `handleOperation(symbol)` and one `calculate()`. The event listeners are set up in a loop from the buttons' ids. I also removed a check on a `.clicked` property that doesn't exist, so it never did anything.

To make sure the tidy-up changed nothing, I ran the old and new code through the same **400 fixed sequences of button presses** (3,724 presses in all). The screen matched after every press.

Before (ten of these):

```js
function handleNumberSeven() {
  result = '';
  if (operation !== '') {
    secondNumber += '7';
    updateScreen();
  } else {
    firstNumber += '7';
    updateScreen();
  }
}
```

After:

```js
function handleDigit(digit) {
  result = '';
  if (operation !== '') {
    secondNumber += digit;
  } else {
    firstNumber += digit;
  }
  updateScreen();
}
```

**6. A clearer screen**

*Why:* three things on the screen were confusing.

- **The chosen operation didn't show.** After `5 +`, the screen still said just `5`, so it looked as if the `+` hadn't registered. It now shows `5 +` until the next number starts.
- **Long decimals.** `0.1 + 0.2` showed `0.30000000000000004`; see [How it works](#how-it-works).
- **Dividing by zero.** `7 ÷ 0` showed `Infinity`. It now says "Can't divide by 0" and starts over.

**7. Keyboard support and screen-reader labels**

*Why:* a calculator on a computer should work from the keyboard (see the table at the top). Each key lights up its on-screen button. The operator buttons now show the usual symbols (`−`, `×`, `÷`) instead of `-`, `x` and `/`. Every symbol button also has a spoken label ("divided by", "clear"), and the screen announces each new value to screen readers. The page title said "Document"; it now says "Calculator".

**8. It fits on phones**

*Why:* the calculator sat in a fixed **800 × 1000** box with 50px text on every element, so on a phone the page scrolled both ways. The buttons are now a **CSS grid**. The calculator is its old size (560 × 750) on a big screen and shrinks to fit a small one, with text sizes that follow its width. The colors, rounded shape, glow and button shadows are the same as before. I compared screenshots of the old and new versions on desktop, and checked at 375px wide: no scrolling, and `=` lines up under `÷`. I also removed CSS for form elements the page doesn't have, and a `.vscode` debugger setting.

**9. Version tags on the script and stylesheet links**

*Why:* browsers keep GitHub Pages files for up to 10 minutes. Right after this update, a returning visitor could get the new page with the **old** `main.js`, which still gave the old wrong answers. The links are now `main.js?v=2026-12-02` and `style.css?v=2026-12-02`. Changing that date makes browsers fetch the new files right away.

### 2022-06-06 (my earlier update)

- Made a second operator calculate the answer so far ("calculate after operation is clicked more than once").
- Changed the button press effect from `:focus` to `:active`, so it shows only while a button is held.
- Added the glowing shadow and border around the calculator.
