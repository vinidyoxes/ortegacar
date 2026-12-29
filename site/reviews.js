const track = document.querySelector('#reviews-track');
const reviews = track.closest('.home-reviews');
const controls = reviews.querySelector('.reviews-controls');
const previous = controls.querySelector('[data-review-step="-1"]');
const next = controls.querySelector('[data-review-step="1"]');
const progress = reviews.querySelector('.reviews-progress');
const cards = [...track.children];
const edgeTolerance = 1;
let scheduled = false;

function updateControls() {
  scheduled = false;

  const maxScroll = track.scrollWidth - track.clientWidth;
  const left = Math.max(0, Math.min(track.scrollLeft, maxScroll));
  const hasOverflow = maxScroll > edgeTolerance;
  const focusedButton = document.activeElement;

  controls.hidden = !hasOverflow;
  progress.hidden = !hasOverflow;
  previous.disabled = left <= edgeTolerance;
  next.disabled = maxScroll - left <= edgeTolerance;
  progress.style.setProperty('--reviews-progress', (left + track.clientWidth) / (track.scrollWidth || 1));

  if (hasOverflow && focusedButton === previous && previous.disabled) {
    next.focus({ preventScroll: true });
  } else if (hasOverflow && focusedButton === next && next.disabled) {
    previous.focus({ preventScroll: true });
  }
}

function scheduleUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateControls);
}

previous.addEventListener('click', () => {
  const before = track.scrollLeft - edgeTolerance;
  const card = cards.findLast((item) => item.offsetLeft < before);
  track.scrollTo({ left: card?.offsetLeft ?? 0 });
});

next.addEventListener('click', () => {
  const after = track.scrollLeft + edgeTolerance;
  const card = cards.find((item) => item.offsetLeft > after);
  track.scrollTo({ left: card?.offsetLeft ?? track.scrollWidth });
});

track.classList.add('is-enhanced');
track.addEventListener('scroll', scheduleUpdate, { passive: true });
new ResizeObserver(scheduleUpdate).observe(track);
updateControls();
