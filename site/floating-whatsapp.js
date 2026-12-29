const header = document.querySelector('.home-header');
const button = document.querySelector('.floating-whatsapp');

const observer = new IntersectionObserver(([entry]) => {
  button.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
});

observer.observe(header);
