// ---------- 타이머 ----------
const display = document.getElementById("display");
const minutesInput = document.getElementById("minutes");
let remaining = 25 * 60;
let timerId = null;

function render() {
  const m = String(Math.floor(remaining / 60)).padStart(2, "0");
  const s = String(remaining % 60).padStart(2, "0");
  display.textContent = m + ":" + s;
  document.title = m + ":" + s + " - 집중 타이머";
}

function start() {
  if (timerId) return;
  timerId = setInterval(function () {
    remaining -= 1;
    render();
    if (remaining <= 0) {
      pause();
      alert("시간이 끝났어요!");
    }
  }, 1000);
}

function pause() {
  clearInterval(timerId);
  timerId = null;
}

function reset() {
  pause();
  const min = Math.max(1, Number(minutesInput.value) || 25);
  remaining = min * 60;
  render();
}

document.getElementById("start").addEventListener("click", start);
document.getElementById("pause").addEventListener("click", pause);
document.getElementById("reset").addEventListener("click", reset);
minutesInput.addEventListener("change", reset);

// ---------- 할 일 ----------
const input = document.getElementById("todo-input");
const list = document.getElementById("list");
const empty = document.getElementById("empty");
let todos = [];

try {
  todos = JSON.parse(localStorage.getItem("todos")) || [];
} catch (e) {
  todos = [];
}

function save() {
  try {
    localStorage.setItem("todos", JSON.stringify(todos));
  } catch (e) {}
}

function renderTodos() {
  list.innerHTML = "";
  todos.forEach(function (t, i) {
    const li = document.createElement("li");
    if (t.done) li.className = "done";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = t.done;
    check.setAttribute("aria-label", "완료 표시");
    check.addEventListener("change", function () {
      todos[i].done = check.checked;
      save();
      renderTodos();
    });

    const text = document.createElement("span");
    text.textContent = t.text;

    const del = document.createElement("button");
    del.className = "ghost";
    del.textContent = "삭제";
    del.addEventListener("click", function () {
      todos.splice(i, 1);
      save();
      renderTodos();
    });

    li.append(check, text, del);
    list.appendChild(li);
  });
  empty.style.display = todos.length ? "none" : "block";
}

function addTodo() {
  const value = input.value.trim();
  if (!value) return;
  todos.push({ text: value, done: false });
  input.value = "";
  save();
  renderTodos();
}

document.getElementById("add").addEventListener("click", addTodo);
input.addEventListener("keydown", function (e) {
  if (e.key === "Enter") addTodo();
});

render();
renderTodos();
const themeBtn = document.getElementById("theme-toggle");
themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark");
  themeBtn.textContent = document.body.classList.contains("dark") ? "☀️ 라이트모드" : "🌙 다크모드";
});
