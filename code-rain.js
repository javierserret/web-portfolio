{
  const strip = document.querySelector('.code-rain');
  const button = strip.querySelector('button');
  const track = strip.querySelector('.code-rain-track');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duplicate = track.firstElementChild.cloneNode(true);

  duplicate.setAttribute('aria-hidden', 'true');
  track.append(duplicate);
  strip.classList.add('is-ready');
  button.hidden = false;

  function setPlaying(playing) {
    strip.classList.toggle('is-playing', playing);
    const label = playing ? 'Pause' : 'Play';
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  setPlaying(!reducedMotion.matches);
  button.addEventListener('click', () => setPlaying(!strip.classList.contains('is-playing')));
  reducedMotion.addEventListener('change', event => setPlaying(!event.matches));
}
