// 부품 1: 포모도로 알림 — 한 할 일에 25분 연속 집중하면 휴식 알림
// 사용: index.html 맨 아래에 <script src="js/pomodoro.js"></script> 추가
(function () {
  const FOCUS_SEC = 25 * 60; // 집중 시간(초)
  App.on("tick", function (data) {
    if (data.elapsed > 0 && data.elapsed % FOCUS_SEC === 0) {
      alert("25분 집중 완료! 5분 쉬고 다시 시작하세요.");
    }
  });
})();
