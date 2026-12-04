/* Home page: animated phone demo (seat → pay → QR scan) synced with the step list */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const seats = document.getElementById("ph-seats");
    const steps = [...document.querySelectorAll("#tsteps .tstep")];
    const views = [...document.querySelectorAll(".phone .ph-view")];
    if (!seats || !steps.length) return;

    // mini seat map: 9 rows × 12, a few booked seats, first rows gold
    const taken = new Set([3, 4, 15, 22, 23, 40, 41, 58, 70, 71, 77, 90, 91, 100]);
    let html = "";
    for (let i = 0; i < 108; i++) html += `<i class="${i < 24 ? "t1" : ""} ${taken.has(i) ? "x" : ""}"></i>`;
    seats.innerHTML = html;
    const cells = seats.querySelectorAll("i");
    const pick = [53, 54];

    const qr = document.getElementById("ph-qr");
    if (qr && typeof window.qrcode === "function") {
      const q = window.qrcode(0, "M"); q.addData("SJZ1|RL27|DEMO|E-14|SAMPLE0000"); q.make();
      qr.insertAdjacentHTML("afterbegin", q.createSvgTag({ cellSize: 3, margin: 1, scalable: true }));
    }

    let step = 0, timer = null, sub = [];
    function show(n) {
      step = n;
      steps.forEach((s, i) => { s.classList.remove("on"); if (i === n) { void s.offsetWidth; s.classList.add("on"); } });
      views.forEach((v, i) => v.classList.toggle("on", i === n));
      sub.forEach(clearTimeout); sub = [];
      cells.forEach((c) => c.classList.remove("sel"));
      if (n === 0) pick.forEach((p, k) => sub.push(setTimeout(() => cells[p].classList.add("sel"), 700 + k * 500)));
    }
    function start() { if (timer) return; show(step); timer = setInterval(() => show((step + 1) % 3), 3400); }
    function stop() { clearInterval(timer); timer = null; }
    steps.forEach((s, i) => s.addEventListener("click", () => { stop(); show(i); start(); }));
    steps.forEach((s) => (s.style.cursor = "pointer"));

    if (window.SJZ?.reduce) { show(2); return; }
    new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.3 }).observe(document.querySelector(".tix"));
  });
})();
