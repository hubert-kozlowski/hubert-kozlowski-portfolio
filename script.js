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

// Track the section under the header, including when several short rows are visible.
function highlightSection() {
  const current = sections.findLast(section => section.getBoundingClientRect().top <= 110);
  sectionLinks.forEach(link => {
    const active = link.hash === '#' + current?.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('resize', highlightSection);

if ('IntersectionObserver' in window) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colourScheme = window.matchMedia('(prefers-color-scheme: dark)');
  const scenes = new Map();
  let frame = 0;
  let lastTime = 0;

  function field(kind, x, y, variant) {
    const phase = variant * 0.6;
    let light = 0;
    function line(distance, width = 0.045) {
      distance /= width;
      light = Math.max(light, Math.exp(-distance * distance));
    }
    if (kind === 'others' || kind === 'community') {
      const centers = kind === 'others' ? [0.5] : [0.34, 0.66];
      for (const center of centers) {
        const radius = Math.hypot((x - center) * (kind === 'others' ? 1.7 : 3.1), (y - 0.5) * 1.1);
        for (const ring of [0.24, 0.43, 0.62, 0.81]) line(radius - ring - variant * 0.035, 0.04);
      }
    } else {
      for (const lane of [-1.5, -0.5, 0.5, 1.5]) {
        let center;
        if (kind === 'top') {
          center = 0.48 + 0.17 * Math.sin(x * 6.28 + phase) + lane * 0.15;
        } else if (kind === 'about') {
          center = 0.5 + 0.11 * Math.sin(x * 6.28 + phase + lane * 0.65) + lane * 0.15;
        } else if (kind === 'learn-more') {
          center = 0.5 + 0.14 * Math.sin(x * 9.42 + phase + lane * 0.45) + lane * 0.16;
        } else if (kind === 'industry') {
          center = 0.51 + 0.09 * Math.tanh(5 * Math.sin(x * 9.42 + phase)) + lane * 0.15;
        } else if (kind === 'development') {
          center = 0.64 - 0.28 * x + 0.07 * Math.sin(x * 6.28 + phase) + lane * 0.15;
        } else {
          center = 0.52 + lane * (0.08 + x * 0.12) - 0.18 * x + variant * 0.035;
        }
        line(y - center);
      }
    }
    return light * Math.min(1, x * 8, (1 - x) * 8);
  }

  function resize(scene) {
    const { width, height } = scene.art.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    scene.canvas.width = Math.round(width * scale);
    scene.canvas.height = Math.round(height * scale);
    scene.context.setTransform(scale, 0, 0, scale, 0, 0);
    scene.width = width;
    scene.height = height;
    scene.colour = getComputedStyle(scene.art).color;
    scene.dots = [];
    for (let row = 0; row * 11 + 5.5 < height; row++) {
      for (let column = 0; column * 11 + 5.5 < width; column++) {
        const x = column * 11 + 5.5;
        const y = row * 11 + 5.5;
        const seed = Math.sin(column * 127.1 + row * 311.7 + scene.index * 19.19) * 43758.5453;
        const delay = (seed - Math.floor(seed)) * 3000;
        const first = field(scene.kind, x / width, y / height, 0);
        const second = field(scene.kind, x / width, y / height, 1);
        if (Math.max(first, second) > 0.025) scene.dots.push({ x, y, first, second, delay });
      }
    }
    draw(scene);
  }

  function draw(scene) {
    const { context, width, height, dots, colour } = scene;
    const time = scene.elapsed % 12000;
    const returning = time >= 6000;
    const localTime = time % 6000;
    const buckets = Array.from({ length: 16 }, () => []);
    for (const dot of dots) {
      const progress = Math.max(0, Math.min(1, (localTime - dot.delay) / 2000));
      const eased = progress * progress * (3 - 2 * progress);
      const mix = returning ? 1 - eased : eased;
      const opacity = dot.first + (dot.second - dot.first) * mix;
      const bucket = Math.round(opacity * 15);
      if (bucket) buckets[bucket].push(dot);
    }
    context.clearRect(0, 0, width, height);
    context.fillStyle = colour;
    for (let i = 1; i < buckets.length; i++) {
      if (!buckets[i].length) continue;
      context.globalAlpha = i / 15;
      context.beginPath();
      for (const dot of buckets[i]) {
        context.moveTo(dot.x + 1.35, dot.y);
        context.arc(dot.x, dot.y, 1.35, 0, Math.PI * 2);
      }
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function tick(time) {
    frame = 0;
    if (document.hidden || reducedMotion.matches) {
      lastTime = 0;
      return;
    }
    if (lastTime && time - lastTime < 33) {
      frame = requestAnimationFrame(tick);
      return;
    }
    const delta = lastTime ? Math.min(time - lastTime, 50) : 0;
    lastTime = time;
    for (const scene of scenes.values()) {
      if (!scene.visible) continue;
      scene.elapsed += delta;
      draw(scene);
    }
    if ([...scenes.values()].some((scene) => scene.visible)) frame = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function start() {
    if (!frame && !document.hidden && !reducedMotion.matches && [...scenes.values()].some((scene) => scene.visible)) {
      frame = requestAnimationFrame(tick);
    }
  }

  const artObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const scene = scenes.get(entry.target);
      scene.visible = entry.isIntersecting;
    });
    start();
  });
  const resizeObserver = 'ResizeObserver' in window ? new ResizeObserver((entries) => {
    entries.forEach((entry) => resize(scenes.get(entry.target)));
  }) : null;

  document.querySelectorAll('.dot-art').forEach((art, index) => {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) return;
    const scene = { art, canvas, context, index, kind: art.parentElement.id, elapsed: 0, visible: false };
    scenes.set(art, scene);
    art.appendChild(canvas);
    resize(scene);
    art.classList.add('dot-art-ready');
    artObserver.observe(art);
    resizeObserver?.observe(art);
  });

  if (!resizeObserver) window.addEventListener('resize', () => scenes.forEach(resize));
  colourScheme.addEventListener('change', () => scenes.forEach(resize));
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }
    start();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }
    start();
  });
}

function printPage() {
  window.print();
}
document.querySelector('#print-page')?.addEventListener('click', printPage);

// Keep About visible and the remaining sections readable without JavaScript.
const disclosures = new Map();
for (const section of document.querySelectorAll('.module-section:not(#about)')) {
  const title = section.querySelector('h2');
  const content = section.querySelector('.module-content');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'section-toggle';
  button.textContent = title.textContent;
  const icon = document.createElement('span');
  icon.className = 'toggle-icon';
  icon.setAttribute('aria-hidden', 'true');
  button.append(icon);
  content.id = section.id + '-content';
  button.setAttribute('aria-controls', content.id);
  title.replaceChildren(button);

  function expand(open) {
    section.classList.toggle('collapsed', !open);
    button.setAttribute('aria-expanded', String(open));
  }

  button.addEventListener('click', () => {
    const opening = section.classList.contains('collapsed');
    expand(opening);
    highlightSection();
    if (!opening && section.getBoundingClientRect().top < 0) section.scrollIntoView();
  });
  disclosures.set('#' + section.id, expand);
  expand(location.hash === '#' + section.id);
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link) disclosures.get(link.hash)?.(true);
});
window.addEventListener('hashchange', () => disclosures.get(location.hash)?.(true));
highlightSection();
