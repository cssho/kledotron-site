// 動画は、見えている間だけ動かす。動きを減らす設定の時は、押すまで動かさない。
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const movies = [...document.querySelectorAll('.movie')].map(box => ({
  video: box.querySelector('video'),
  play: box.querySelector('[data-play]'),
  sound: box.querySelector('[data-sound]'),
  wanted: !calm,
  seen: false,
}));

const show = m => {
  m.play.classList.toggle('paused', m.video.paused);
  m.play.title = m.video.paused ? m.play.dataset.resume : m.play.dataset.pause;
  m.play.setAttribute('aria-label', m.play.title);
  m.sound?.setAttribute('aria-pressed', String(!m.video.muted));
};
const update = m => {
  if (m.wanted && m.seen) m.video.play().catch(() => { m.wanted = false; show(m); });
  else m.video.pause();
};
const eye = new IntersectionObserver(entries => entries.forEach(entry => {
  const m = movies.find(m => m.video === entry.target);
  m.seen = entry.isIntersecting;
  update(m);
}), { threshold: 0.25 });

for (const m of movies) {
  m.play.hidden = false;
  m.play.addEventListener('click', () => { m.wanted = m.video.paused; update(m); });
  m.sound?.addEventListener('click', () => {
    const on = m.video.muted;
    // 音を出すのは 1 つだけ。
    for (const other of movies) { other.video.muted = true; show(other); }
    m.video.muted = !on;
    if (on) { m.wanted = true; update(m); }
    show(m);
  });
  for (const event of ['play', 'pause']) m.video.addEventListener(event, () => show(m));
  show(m);
  eye.observe(m.video);
}
