// ---------- SCIENTIFIC CALCULATOR ENGINE ----------
// State
let currentInput = "0";       // current displayed value
let previousValue = null;
let currentOperation = null;   // +, -, *, /, ^, mod
let waitingForOperand = false; // after operator, next number clears current
let expressionHistory = "";     // for visual display
let memory = 0;

// DOM elements
const currentDisplayEl = document.getElementById("currentDisplay");
const expressionDisplayEl = document.getElementById("expressionDisplay");

// Helper: update UI
function updateDisplay() {
    // Format current input nicely
    let displayVal = currentInput;
    if (displayVal === "") displayVal = "0";
    // Prevent too many decimals
    if (displayVal.length > 22 && displayVal.includes(".")) {
        let num = parseFloat(displayVal);
        if (!isNaN(num)) displayVal = num.toFixed(10).replace(/\.?0+$/, '');
        if (displayVal.length > 22) displayVal = displayVal.slice(0, 20);
    }
    currentDisplayEl.textContent = displayVal;
    // Build expression preview
    if (currentOperation && previousValue !== null && !waitingForOperand) {
        let opSym = "";
        if (currentOperation === "+") opSym = "+";
        else if (currentOperation === "-") opSym = "−";
        else if (currentOperation === "*") opSym = "×";
        else if (currentOperation === "/") opSym = "÷";
        else if (currentOperation === "^") opSym = "^";
        else if (currentOperation === "mod") opSym = "mod";
        expressionDisplayEl.textContent = `${formatNumber(previousValue)} ${opSym}`;
    } else {
        expressionDisplayEl.textContent = expressionHistory || "";
    }
}

function formatNumber(num) {
    if (num === null || num === undefined) return "";
    let str = num.toString();
    if (str.length > 18) str = parseFloat(num).toExponential(8);
    return str;
}

// Core arithmetic
function operate(op, a, b) {
    a = parseFloat(a);
    b = parseFloat(b);
    if (isNaN(a)) a = 0;
    if (isNaN(b)) b = 0;
    switch (op) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": if (b === 0) return "Error"; return a / b;
        case "^": return Math.pow(a, b);
        case "mod": return a % b;
        default: return b;
    }
}

function performOperation() {
    if (currentOperation === null || previousValue === null || waitingForOperand) return;
    let result = operate(currentOperation, previousValue, currentInput);
    if (result === "Error") {
        currentInput = "Error";
        previousValue = null;
        currentOperation = null;
        waitingForOperand = false;
        expressionHistory = "";
        updateDisplay();
        return;
    }
    // Format result
    if (isNaN(result) || !isFinite(result)) {
        currentInput = "Error";
        previousValue = null;
        currentOperation = null;
        waitingForOperand = false;
        updateDisplay();
        return;
    }
    // Rounding for clean display
    if (Math.abs(result) > 1e12 || (Math.abs(result) < 1e-9 && result !== 0)) {
        currentInput = result.toExponential(10);
    } else {
        let rounded = parseFloat(result.toFixed(10));
        currentInput = rounded.toString();
    }
    previousValue = null;
    currentOperation = null;
    waitingForOperand = true;  // ready for next number
    updateDisplay();
}

// Append digit or decimal
function appendNumber(num) {
    if (currentInput === "Error") {
        clearAll();
    }
    if (waitingForOperand) {
        currentInput = "";
        waitingForOperand = false;
        expressionHistory = "";
    }
    if (num === ".") {
        if (currentInput.includes(".")) return;
        if (currentInput === "") currentInput = "0.";
        else currentInput += ".";
    } else {
        if (currentInput === "0" && num !== ".") currentInput = num;
        else currentInput += num;
    }
    // Limit length
    if (currentInput.length > 24) currentInput = currentInput.slice(0, 24);
    updateDisplay();
}

function setOperation(op) {
    if (currentInput === "Error") {
        clearAll();
    }
    if (currentOperation !== null && !waitingForOperand) {
        performOperation();
    }
    if (currentInput !== "Error") {
        previousValue = parseFloat(currentInput);
        currentOperation = op;
        waitingForOperand = true;
        expressionHistory = `${formatNumber(previousValue)} ${op === "^" ? "^" : (op === "mod" ? "mod" : op)}`;
        updateDisplay();
    }
}

// Scientific Functions (single operand)
function applyScientificFunction(func) {
    if (currentInput === "Error") clearAll();
    let value = parseFloat(currentInput);
    if (isNaN(value)) value = 0;
    let result;
    switch (func) {
        case "sin": result = Math.sin(value); break;
        case "cos": result = Math.cos(value); break;
        case "tan": result = Math.tan(value); break;
        case "asin": result = Math.asin(value); break;
        case "acos": result = Math.acos(value); break;
        case "atan": result = Math.atan(value); break;
        case "ln": result = Math.log(value); break;
        case "log": result = Math.log10(value); break;
        case "sqrt": result = Math.sqrt(value); break;
        case "exp": result = Math.exp(value); break;
        case "power2": result = Math.pow(value, 2); break;
        case "power3": result = Math.pow(value, 3); break;
        case "reciprocal": result = (value === 0) ? "Error" : 1 / value; break;
        case "percent": result = value / 100; break;
        case "sign": result = -value; break;
        case "tenpower": result = Math.pow(10, value); break;
        case "factorial": result = factorial(value); break;
        default: return;
    }
    if (result === "Error" || isNaN(result) || !isFinite(result)) {
        currentInput = "Error";
        previousValue = null;
        currentOperation = null;
        waitingForOperand = false;
    } else {
        currentInput = formatScientificResult(result);
        waitingForOperand = true;
        previousValue = null;
        currentOperation = null;
        expressionHistory = `${func}(${value})`;
    }
    updateDisplay();
}

function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) return "Error";
    if (n > 170) return Infinity;
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
}

function formatScientificResult(num) {
    if (Math.abs(num) > 1e12 || (Math.abs(num) < 1e-9 && num !== 0)) {
        return num.toExponential(10);
    }
    let rounded = parseFloat(num.toFixed(10));
    return rounded.toString();
}

// Power x^y (binary operation)
function setPowerOperation() {
    if (currentInput === "Error") clearAll();
    if (currentOperation !== null && !waitingForOperand) {
        performOperation();
    }
    if (currentInput !== "Error") {
        previousValue = parseFloat(currentInput);
        currentOperation = "^";
        waitingForOperand = true;
        expressionHistory = `${formatNumber(previousValue)} ^`;
        updateDisplay();
    }
}

function setModOperation() {
    if (currentInput === "Error") clearAll();
    if (currentOperation !== null && !waitingForOperand) {
        performOperation();
    }
    if (currentInput !== "Error") {
        previousValue = parseFloat(currentInput);
        currentOperation = "mod";
        waitingForOperand = true;
        expressionHistory = `${formatNumber(previousValue)} mod`;
        updateDisplay();
    }
}

// Memory functions
function memoryClear() { memory = 0; }
function memoryAdd() { memory += parseFloat(currentInput); if (isNaN(memory)) memory = 0; }
function memorySubtract() { memory -= parseFloat(currentInput); if (isNaN(memory)) memory = 0; }
function memoryRecall() { 
    if (currentInput === "Error") clearAll();
    currentInput = memory.toString();
    waitingForOperand = true;
    previousValue = null;
    currentOperation = null;
    updateDisplay();
}

// constants
function insertConstant(constant) {
    if (currentInput === "Error") clearAll();
    if (waitingForOperand) {
        currentInput = "";
        waitingForOperand = false;
    }
    if (constant === "pi") currentInput = Math.PI.toString();
    else if (constant === "e") currentInput = Math.E.toString();
    updateDisplay();
}

function deleteLast() {
    if (currentInput === "Error") {
        clearAll();
        return;
    }
    if (waitingForOperand) {
        currentInput = "0";
        waitingForOperand = false;
        updateDisplay();
        return;
    }
    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
        currentInput = "0";
    } else {
        currentInput = currentInput.slice(0, -1);
        if (currentInput === "" || currentInput === "-") currentInput = "0";
    }
    updateDisplay();
}

function clearAll() {
    currentInput = "0";
    previousValue = null;
    currentOperation = null;
    waitingForOperand = false;
    expressionHistory = "";
    updateDisplay();
}

function evaluateEquals() {
    if (currentOperation !== null && !waitingForOperand && previousValue !== null) {
        performOperation();
    } else {
        if (currentInput === "Error") clearAll();
        updateDisplay();
    }
}

// percent shortcut on main
function percentOperation() {
    let val = parseFloat(currentInput);
    if (isNaN(val)) val = 0;
    let percentVal = val / 100;
    currentInput = percentVal.toString();
    waitingForOperand = true;
    previousValue = null;
    currentOperation = null;
    updateDisplay();
}

// ----- KEYBOARD SUPPORT ----
function handleKeyboard(e) {
    const key = e.key;
    if (/^[0-9]$/.test(key)) {
        e.preventDefault();
        appendNumber(key);
    } else if (key === '.') {
        e.preventDefault();
        appendNumber('.');
    } else if (key === '+' || key === '-' || key === '*') {
        e.preventDefault();
        let opMap = {'+': '+', '-': '-', '*': '*'};
        setOperation(opMap[key]);
    } else if (key === '/') {
        e.preventDefault();
        setOperation('/');
    } else if (key === 'Enter') {
        e.preventDefault();
        evaluateEquals();
    } else if (key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    } else if (key === 'Escape') {
        e.preventDefault();
        clearAll();
    } else if (key === 's') {
        e.preventDefault();
        applyScientificFunction("sin");
    } else if (key === 'c') {
        e.preventDefault();
        applyScientificFunction("cos");
    } else if (key === 't') {
        e.preventDefault();
        applyScientificFunction("tan");
    } else if (key === 'r') {
        e.preventDefault();
        applyScientificFunction("sqrt");
    } else if (key === 'p') {
        e.preventDefault();
        insertConstant("pi");
    } else if (key === 'e') {
        e.preventDefault();
        insertConstant("e");
    } else if (key === '^') {
        e.preventDefault();
        setPowerOperation();
    } else if (key === '!') {
        e.preventDefault();
        applyScientificFunction("factorial");
    } else if (key === '%') {
        e.preventDefault();
        percentOperation();
    } else if (key === 'm' && e.shiftKey) {
        e.preventDefault();
        memoryAdd();
    } else if (key === 'M') {
        e.preventDefault();
        memoryRecall();
    }
}

// Attach event listeners to buttons
function bindButtons() {
    // numbers & decimal
    document.querySelectorAll('.number, .decimal').forEach(btn => {
        btn.addEventListener('click', () => {
            const num = btn.getAttribute('data-num');
            if (num !== null) appendNumber(num);
        });
    });
    // arithmetic operators
    document.querySelectorAll('.operator').forEach(btn => {
        btn.addEventListener('click', () => {
            const op = btn.getAttribute('data-op');
            if (op === '+') setOperation('+');
            else if (op === '-') setOperation('-');
            else if (op === '*') setOperation('*');
            else if (op === '/') setOperation('/');
        });
    });
    document.querySelector('[data-action="equals"]')?.addEventListener('click', () => evaluateEquals());
    document.querySelector('[data-action="clear"]')?.addEventListener('click', () => clearAll());
    document.querySelector('[data-action="delete"]')?.addEventListener('click', () => deleteLast());
    // scientific functions
    document.querySelectorAll('[data-func]').forEach(btn => {
        btn.addEventListener('click', () => {
            const func = btn.getAttribute('data-func');
            if (func === "powerxy") setPowerOperation();
            else if (func === "mod") setModOperation();
            else if (func === "percent") percentOperation();
            else if (func === "sign") applyScientificFunction("sign");
            else if (func === "factorial") applyScientificFunction("factorial");
            else if (func === "reciprocal") applyScientificFunction("reciprocal");
            else if (func === "tenpower") applyScientificFunction("tenpower");
            else applyScientificFunction(func);
        });
    });
    // memory buttons
    document.querySelectorAll('[data-mem]').forEach(btn => {
        btn.addEventListener('click', () => {
            const memAction = btn.getAttribute('data-mem');
            if (memAction === 'mc') memoryClear();
            else if (memAction === 'mplus') memoryAdd();
            else if (memAction === 'mminus') memorySubtract();
            else if (memAction === 'mr') memoryRecall();
        });
    });
    // constants
    document.querySelectorAll('[data-const]').forEach(btn => {
        btn.addEventListener('click', () => {
            const constant = btn.getAttribute('data-const');
            insertConstant(constant);
        });
    });
}

function init() {
    bindButtons();
    window.addEventListener('keydown', handleKeyboard);
    updateDisplay();
}

init();
