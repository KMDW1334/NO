// 핵심 기능: 할 일 + 예상 시간 + 시작/종료로 실제 걸린 시간 기록
// 팀원 부품(js/*.js)은 App.on(...)으로 이 앱에 연결됩니다.

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
}

const App = {
  tasks: load("tasks", []),       // { id, text, est, spent(초), done }
  sessions: load("sessions", []), // { taskId, text, date, seconds }
  active: null,                   // { id, startedAt }
  _listeners: {},

  // 이벤트: "tick"({task, elapsed}), "session"(기록 1건), "render"
  on(name, fn) { (this._listeners[name] = this._listeners[name] || []).push(fn); },
  emit(name, data) { (this._listeners[name] || []).forEach(function (fn) { fn(data); }); },

  save() {
    try {
      localStorage.setItem("tasks", JSON.stringify(this.tasks));
      localStorage.setItem("sessions", JSON.stringify(this.sessions));
    } catch (e) {}
  },
  today() { return new Date().toLocaleDateString("sv-SE"); }, // YYYY-MM-DD
  fmt(sec) {
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + "분 " + String(s).padStart(2, "0") + "초";
  },
  clock(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    const mm = String(m).padStart(2, "0"), ss = String(s).padStart(2, "0");
    return h ? h + ":" + mm + ":" + ss : mm + ":" + ss;
  }
};

const els = {
  list: document.getElementById("list"),
  empty: document.getElementById("empty"),
  text: document.getElementById("text"),
  est: document.getElementById("est"),
  clock: document.getElementById("clock"),
  label: document.getElementById("now-label"),
  now: document.getElementById("now")
};
let ticker = null;

function elapsed() {
  return App.active ? Math.floor((Date.now() - App.active.startedAt) / 1000) : 0;
}

function metaText(task, extra) {
  const spent = task.spent + (extra || 0);
  const parts = [];
  if (task.est) parts.push("예상 " + task.est + "분");
  if (spent > 0) parts.push("실제 " + App.fmt(spent));
  if (task.est && spent > 0) {
    const diff = Math.round(spent / 60) - task.est;
    parts.push(diff > 0 ? "(+" + diff + "분)" : diff < 0 ? "(" + diff + "분)" : "(딱 맞음)");
  }
  return parts.join(" · ") || "아직 기록 없음";
}

function startTask(id) {
  if (App.active) stopTask();
  App.active = { id: id, startedAt: Date.now() };
  ticker = setInterval(tick, 1000);
  render();
  tick();
}

function stopTask() {
  if (!App.active) return;
  const task = App.tasks.find(function (t) { return t.id === App.active.id; });
  const seconds = elapsed();
  clearInterval(ticker);
  App.active = null;
  if (task && seconds > 0) {
    task.spent += seconds;
    const record = { taskId: task.id, text: task.text, date: App.today(), seconds: seconds };
    App.sessions.push(record);
    App.save();
    App.emit("session", record);
  }
  render();
}

function tick() {
  if (!App.active) return;
  const task = App.tasks.find(function (t) { return t.id === App.active.id; });
  const sec = elapsed();
  els.clock.textContent = App.clock(sec);
  const meta = document.getElementById("meta-" + task.id);
  if (meta) meta.textContent = metaText(task, sec);
  App.emit("tick", { task: task, elapsed: sec });
}

function render() {
  els.list.innerHTML = "";
  App.tasks.forEach(function (task, i) {
    const running = App.active && App.active.id === task.id;
    const li = document.createElement("li");
    li.className = (task.done ? "done " : "") + (running ? "active" : "");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.setAttribute("aria-label", "완료 표시");
    check.addEventListener("change", function () { task.done = check.checked; App.save(); render(); });

    const body = document.createElement("div");
    body.className = "body";
    const title = document.createElement("div");
    title.className = "title";
    title.textContent = task.text;
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.id = "meta-" + task.id;
    meta.textContent = metaText(task, running ? elapsed() : 0);
    body.append(title, meta);

    const toggle = document.createElement("button");
    toggle.textContent = running ? "종료" : "시작";
    toggle.className = running ? "stop" : "";
    toggle.addEventListener("click", function () { running ? stopTask() : startTask(task.id); });

    const del = document.createElement("button");
    del.className = "ghost";
    del.textContent = "삭제";
    del.addEventListener("click", function () {
      if (running) stopTask();
      App.tasks.splice(i, 1);
      App.save();
      render();
    });

    li.append(check, body, toggle, del);
    els.list.appendChild(li);
  });

  els.empty.style.display = App.tasks.length ? "none" : "block";
  els.now.className = App.active ? "running" : "";
  if (App.active) {
    const t = App.tasks.find(function (x) { return x.id === App.active.id; });
    els.label.textContent = "진행 중: " + t.text;
  } else {
    els.clock.textContent = "00:00";
    els.label.textContent = "할 일의 ‘시작’ 버튼을 눌러 시간을 재세요.";
    document.title = "걸린 시간 기록 To do";
  }
  App.emit("render");
}

function addTask() {
  const text = els.text.value.trim();
  if (!text) return;
  App.tasks.push({ id: Date.now(), text: text, est: Number(els.est.value) || 0, spent: 0, done: false });
  els.text.value = "";
  els.est.value = "";
  App.save();
  render();
}

document.getElementById("add").addEventListener("click", addTask);
els.text.addEventListener("keydown", function (e) { if (e.key === "Enter") addTask(); });

render();
