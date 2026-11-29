// 부품 2: 오늘 통계 — 오늘 총 집중 시간과 할 일별 시간을 막대로 표시
// 사용: index.html 맨 아래에 <script src="js/stats.js"></script> 추가
(function () {
  const box = document.getElementById("addon-stats");
  if (!box) return;

  function draw() {
    const mine = App.sessions.filter(function (s) { return s.date === App.today(); });
    const total = mine.reduce(function (sum, s) { return sum + s.seconds; }, 0);

    const byTask = {};
    mine.forEach(function (s) { byTask[s.text] = (byTask[s.text] || 0) + s.seconds; });
    const rows = Object.keys(byTask);
    const max = Math.max.apply(null, rows.map(function (k) { return byTask[k]; }).concat(1));

    box.innerHTML = "";
    const h = document.createElement("h2");
    h.textContent = "오늘 통계 · 총 " + App.fmt(total);
    box.appendChild(h);

    if (!rows.length) {
      const p = document.createElement("p");
      p.textContent = "아직 오늘 기록이 없어요.";
      box.appendChild(p);
      return;
    }
    rows.forEach(function (name) {
      const label = document.createElement("div");
      label.className = "bar-label";
      const a = document.createElement("span");
      a.textContent = name;
      const b = document.createElement("span");
      b.textContent = App.fmt(byTask[name]);
      label.append(a, b);

      const bar = document.createElement("div");
      bar.className = "bar";
      const fill = document.createElement("i");
      fill.style.width = Math.round((byTask[name] / max) * 100) + "%";
      bar.appendChild(fill);
      box.append(label, bar);
    });
  }

  App.on("session", draw);
  draw();
})();
