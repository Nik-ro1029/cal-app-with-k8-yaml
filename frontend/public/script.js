const exprEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const errorEl = document.getElementById("error");

let expression = "";
let justEvaluated = false;

const OPERATORS = ["+", "-", "*", "/", "%", "**"];

function render() {
  exprEl.textContent = expression.replace(/\*\*/g, "^").replace(/\*/g, "×").replace(/\//g, "÷");
}

function showError(message) {
  errorEl.textContent = message || "";
}

function append(value) {
  showError("");
  const isOperator = OPERATORS.includes(value);

  if (justEvaluated) {
    // Continue from the result when an operator is pressed, otherwise start fresh.
    expression = isOperator ? resultEl.textContent : "";
    justEvaluated = false;
  }

  const last = expression.slice(-1);
  if (isOperator && expression === "" && value !== "-") return;
  if (isOperator && ["+", "-", "*", "/", "%"].includes(last) && value !== "-") {
    expression = expression.replace(/(\*\*|[+\-*/%])+$/, "");
  }

  expression += value;
  render();
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  resultEl.textContent = "0";
  showError("");
  render();
}

function backspace() {
  if (justEvaluated) return clearAll();
  expression = expression.slice(0, expression.endsWith("**") ? -2 : -1);
  showError("");
  render();
}

async function calculate() {
  if (!expression) return;
  try {
    const res = await fetch("/api/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expression }),
    });
    const data = await res.json();
    if (!res.ok) return showError(data.error || "Something went wrong.");
    showError("");
    resultEl.textContent = data.result;
    justEvaluated = true;
  } catch {
    showError("Can't reach the server. Try again.");
  }
}

document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.dataset.value) return append(btn.dataset.value);
  if (btn.dataset.action === "clear") return clearAll();
  if (btn.dataset.action === "back") return backspace();
  if (btn.dataset.action === "equals") return calculate();
});

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[0-9.]$/.test(e.key) || ["+", "-", "*", "/", "%"].includes(e.key)) {
    e.preventDefault();
    append(e.key);
  } else if (e.key === "^") {
    append("**");
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calculate();
  } else if (e.key === "Backspace") {
    backspace();
  } else if (e.key === "Escape") {
    clearAll();
  }
});
