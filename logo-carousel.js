const carousel = document.querySelector('.logo-carousel');
const viewport = carousel.querySelector('.logo-viewport');
const track = carousel.querySelector('.logo-track');
const originals = carousel.querySelector('.logo-set');
const controls = carousel.querySelector('.logo-controls');
const motionButton = controls.querySelector('[data-motion]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let paused = reducedMotion.matches;
let position = 0;
let cycleWidth;
let previousTime;
let frame;
let visible = false;
let pointerId = null;
let pointerX;

function render() {
  position = ((position % cycleWidth) + cycleWidth) % cycleWidth;
  track.style.transform = `translateX(${-position}px)`;
}

function animate(time) {
  const elapsed = previousTime === undefined ? 0 : Math.min(time - previousTime, 50);
  previousTime = time;
  position += elapsed * .024;
  render();
  frame = requestAnimationFrame(animate);
}

function updateMotion() {
  const action = paused ? 'Play' : 'Pause';
  motionButton.setAttribute('aria-label', action);
  motionButton.title = action;
  carousel.classList.toggle('is-playing', !paused);
  const shouldMove = visible && !paused && pointerId === null && !document.hidden;
  if (shouldMove && frame === undefined) frame = requestAnimationFrame(animate);
  if (!shouldMove) {
    cancelAnimationFrame(frame);
    frame = undefined;
    previousTime = undefined;
  }
}

function resize() {
  cycleWidth = originals.getBoundingClientRect().width;
  const setsNeeded = Math.ceil(viewport.clientWidth / cycleWidth) + 1;
  while (track.children.length < setsNeeded) track.append(originals.cloneNode(true));
  while (track.children.length > setsNeeded) track.lastElementChild.remove();
  render();
}

viewport.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0 || pointerId !== null) return;
  pointerId = event.pointerId;
  pointerX = event.clientX;
  viewport.setPointerCapture(pointerId);
  carousel.classList.add('is-dragging');
  updateMotion();
});
viewport.addEventListener('pointermove', event => {
  if (event.pointerId !== pointerId) return;
  position += pointerX - event.clientX;
  pointerX = event.clientX;
  render();
});
function release(event) {
  if (event.pointerId !== pointerId) return;
  pointerId = null;
  carousel.classList.remove('is-dragging');
  updateMotion();
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  viewport.addEventListener(event, release);
}

controls.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button === motionButton) {
    paused = !paused;
    updateMotion();
  } else {
    position += Number(button.dataset.step) * originals.firstElementChild.getBoundingClientRect().width;
    render();
  }
});
reducedMotion.addEventListener('change', event => {
  paused = event.matches;
  updateMotion();
});
document.addEventListener('visibilitychange', updateMotion);

updateMotion();
controls.hidden = false;
carousel.classList.add('is-ready');
resize();
new ResizeObserver(resize).observe(viewport);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(viewport);
