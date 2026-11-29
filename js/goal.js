// 부품 3: 하루 목표 시간 — 목표(분)를 정하면 오늘 달성률을 막대로 표시
// 사용: index.html 맨 아래에 <script src="js/goal.js"></script> 추가
(function () {
  const box = document.getElementById("addon-goal");
  if (!box) return;

  let goal = 120; // 기본 목표(분)
  try { goal = Number(localStorage.getItem("goal")) || goal; } catch (e) {}

  const title = document.createElement("h2");
  const row = document.createElement("div");
  row.className = "row";
  const input = document.createElement("input");
  input.type = "number";
  input.min = "1";
  input.value = goal;
  input.setAttribute("aria-label", "하루 목표(분)");
  const unit = document.createElement("span");
  unit.textContent = "분이 하루 목표";
  row.append(input, unit);
  const bar = document.createElement("div");
  bar.className = "bar";
  const fill = document.createElement("i");
  bar.appendChild(fill);
  box.append(title, row, bar);

  function draw() {
    const sec = App.sessions
      .filter(function (s) { return s.date === App.today(); })
      .reduce(function (sum, s) { return sum + s.seconds; }, 0);
    const pct = Math.min(100, Math.round((sec / 60 / goal) * 100));
    fill.style.width = pct + "%";
    title.textContent = "오늘 목표 " + pct + "%" + (pct >= 100 ? " · 달성!" : "");
  }

  input.addEventListener("change", function () {
    goal = Math.max(1, Number(input.value) || 120);
    try { localStorage.setItem("goal", String(goal)); } catch (e) {}
    draw();
  });

  App.on("session", draw);
  draw();
})();
