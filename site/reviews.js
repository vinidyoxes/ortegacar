const track = document.querySelector('#reviews-track');
const reviews = track.closest('.home-reviews');
const controls = reviews.querySelector('.reviews-controls');
const previous = controls.querySelector('[data-review-step="-1"]');
const next = controls.querySelector('[data-review-step="1"]');
const progress = reviews.querySelector('.reviews-progress');
const cards = [...track.children];
const edgeTolerance = 1;
const desktopPages = track.hasAttribute('data-review-pages') && matchMedia('(min-width: 1024px)');
const cardsPerPage = 3;
const wheelPause = 160;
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

function movePage(step, behavior = 'auto') {
  const maxScroll = track.scrollWidth - track.clientWidth;
  const pageStarts = cards
    .filter((_, index) => index % cardsPerPage === 0)
    .map((card) => Math.min(card.offsetLeft, maxScroll));
  const closest = pageStarts.reduce((current, offset, index) =>
    Math.abs(offset - track.scrollLeft) < Math.abs(pageStarts[current] - track.scrollLeft) ? index : current, 0);
  const destination = pageStarts[closest + step];
  if (destination === undefined || Math.abs(destination - track.scrollLeft) <= edgeTolerance) return false;

  track.scrollTo({ left: destination, behavior });
  return true;
}

previous.addEventListener('click', () => {
  if (desktopPages?.matches) {
    movePage(-1);
    return;
  }
  const before = track.scrollLeft - edgeTolerance;
  const card = cards.findLast((item) => item.offsetLeft < before);
  track.scrollTo({ left: card?.offsetLeft ?? 0 });
});

next.addEventListener('click', () => {
  if (desktopPages?.matches) {
    movePage(1);
    return;
  }
  const after = track.scrollLeft + edgeTolerance;
  const card = cards.find((item) => item.offsetLeft > after);
  track.scrollTo({ left: card?.offsetLeft ?? track.scrollWidth });
});

if (desktopPages) {
  let lastWheelTime = -Infinity;
  let lastWheelDirection;

  track.addEventListener('wheel', (event) => {
    if (!desktopPages.matches || event.ctrlKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    const direction = Math.sign(event.deltaY);
    const continuesGesture = direction === lastWheelDirection && event.timeStamp - lastWheelTime < wheelPause;
    if (!continuesGesture && !movePage(direction, 'instant')) return;

    event.preventDefault();
    lastWheelTime = event.timeStamp;
    lastWheelDirection = direction;
  }, { passive: false });

  track.addEventListener('keydown', (event) => {
    if (!desktopPages.matches || event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    if (movePage(event.key === 'ArrowRight' ? 1 : -1)) event.preventDefault();
  });
}

track.classList.add('is-enhanced');
track.addEventListener('scroll', scheduleUpdate, { passive: true });
new ResizeObserver(scheduleUpdate).observe(track);
updateControls();
