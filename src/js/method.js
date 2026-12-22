// The ball on the track turns as you scroll, and each stop lights up once the ball has passed it.
const track = document.querySelector(".track"), ball = track?.querySelector(".track-ball"), stops = [...document.querySelectorAll(".stop")];
if (track) {
  let raf = 0;
  const update = () => {
    raf = 0;
    const r = ball.getBoundingClientRect(), by = r.top + r.height / 2;
    // one turn for every 107 px rolled (the ball is 34 px across)
    ball.style.setProperty("--roll", ((scrollY / 107) % 1).toFixed(3));
    for (const s of stops) s.classList.toggle("passed", s.getBoundingClientRect().top + 24 < by);
  };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(update); }, { passive: true });
  update();
}
