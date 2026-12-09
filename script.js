document.documentElement.classList.add('js');

const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('#nav-links');
let lastMenuTrigger = null;

function setMenu(open) {
  if (!navToggle || !navLinks) return;
  navLinks.classList.toggle('open', open);
  navToggle.setAttribute('aria-expanded', String(open));
  if (open) lastMenuTrigger = document.activeElement;
}

navToggle?.addEventListener('click', () => {
  setMenu(navToggle.getAttribute('aria-expanded') !== 'true');
});

navLinks?.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navLinks?.classList.contains('open')) {
    setMenu(false);
    if (lastMenuTrigger instanceof HTMLElement) lastMenuTrigger.focus();
  }
});

document.addEventListener('click', (event) => {
  if (!navLinks?.classList.contains('open')) return;
  if (!event.target.closest('.nav')) setMenu(false);
});

const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const sections = sectionLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if ('IntersectionObserver' in window && sections.length) {
  const byId = new Map(sectionLinks.map((link) => [link.getAttribute('href').slice(1), link]));
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    sectionLinks.forEach((link) => link.classList.remove('active'));
    byId.get(visible.target.id)?.classList.add('active');
  }, { rootMargin: '-20% 0px -62% 0px', threshold: [0.01, 0.15, 0.35] });
  sections.forEach((section) => observer.observe(section));
}

if ('IntersectionObserver' in window) {
  const artElements = document.querySelectorAll('.dot-art');
  const dotOrder = [0, 5, 2, 7, 3, 6, 1, 4];
  artElements.forEach((art) => {
    const layers = document.createDocumentFragment();
    dotOrder.forEach((order, index) => {
      for (const next of [false, true]) {
        const layer = document.createElement('span');
        layer.className = next ? 'dot-art-layer dot-art-layer-next' : 'dot-art-layer';
        layer.style.setProperty('--dot-x', `${(index % 4) * 11}px`);
        layer.style.setProperty('--dot-y', `${Math.floor(index / 4) * 11}px`);
        layer.style.setProperty('--dot-delay', `${order * 0.22}s`);
        layers.appendChild(layer);
      }
    });
    art.appendChild(layers);
    art.classList.add('dot-art-ready');
  });
  const artObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('dot-art-visible', entry.isIntersecting);
    });
  });
  artElements.forEach((art) => artObserver.observe(art));

  function updateArtVisibility() {
    document.documentElement.classList.toggle('dot-art-hidden', document.hidden);
  }
  document.addEventListener('visibilitychange', updateArtVisibility);
  updateArtVisibility();
}

function printPage() {
  window.print();
}
document.querySelector('#print-page')?.addEventListener('click', printPage);
