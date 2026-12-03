import { drawStudy, studies } from './art.js';

const byId = (id) => document.getElementById(id);
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

function playIntro() {
  const dialog = byId('site-intro');
  const { hash, hostname } = window.location;
  if (motion.matches || (hash && hash !== '#top') || typeof dialog.showModal !== 'function') return;

  const localPreview = ['127.0.0.1', 'localhost', '[::1]'].includes(hostname);
  if (!localPreview) {
    const introVersion = '2';
    try {
      if (sessionStorage.getItem('linezero-intro-progress-seen') === introVersion) return;
      sessionStorage.setItem('linezero-intro-progress-seen', introVersion);
    } catch {
      // The intro still works when session storage is unavailable.
    }
  }

  const bar = byId('site-intro-progress');
  const label = byId('site-intro-percent');
  const render = drawStudy(byId('site-intro-art'), 0, { transparent: true, ink: '#f2efe6' });
  render(0);
  dialog.showModal();

  const start = performance.now();
  const fillDuration = 2700;
  const drawingDuration = 1450;
  const exitDuration = 600;
  let drawn = 0;
  let frame = requestAnimationFrame(draw);
  let finish;

  function draw(now) {
    const elapsed = Math.max(0, now - start);
    if (elapsed >= fillDuration) {
      complete();
      return;
    }
    const drawing = Math.min(1, elapsed / drawingDuration);
    if (drawing !== drawn) render(drawing);
    drawn = drawing;
    const percent = Math.floor(elapsed / fillDuration * 100);
    if (bar.value !== percent) {
      bar.value = percent;
      label.textContent = `${percent}%`;
    }
    frame = requestAnimationFrame(draw);
  }

  function complete() {
    if (bar.value === 100) return;
    cancelAnimationFrame(frame);
    if (drawn < 1) render(1);
    bar.value = 100;
    label.textContent = '100%';
    dialog.classList.add('is-complete');
    finish = setTimeout(() => dialog.close(), exitDuration);
  }

  function skip(event) {
    event.preventDefault();
    complete();
  }

  dialog.querySelector('form').addEventListener('submit', skip);
  dialog.addEventListener('cancel', skip);
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    clearTimeout(finish);
  }, { once: true });
}

playIntro();

const supply = byId('supply');

function renderMintSupply(minted) {
  const capacity = Number(supply.dataset.capacity);
  const known = Number.isInteger(minted) && capacity > 0 && minted >= 0 && minted <= capacity;
  const percentage = known ? minted / capacity * 100 : 0;
  const count = known ? minted.toLocaleString('en-US') : '—';
  supply.textContent = `${count} / ${capacity.toLocaleString('en-US')}`;
  byId('progress').style.width = `${percentage}%`;
  byId('supply-percent').textContent = `${known ? Math.floor(percentage) : '—'}% minted`;
}

renderMintSupply(Number(supply.dataset.minted?.trim() || NaN));

const quantity = byId('quantity');
const minus = byId('minus');
const plus = byId('plus');
const quantityPresets = document.querySelectorAll('.quantity-presets button');

function updateQuantityControls() {
  const value = quantity.valueAsNumber;
  const minimum = Number(quantity.min);
  const maximum = Number(quantity.max);
  minus.disabled = !(value > minimum);
  plus.disabled = !(value < maximum);
  quantityPresets.forEach((button) => {
    const preset = Number(button.value);
    button.disabled = preset < minimum || preset > maximum;
    button.setAttribute('aria-pressed', String(value === preset));
  });
}

function setQuantity(value) {
  const minimum = Number(quantity.min);
  const amount = Number.isFinite(value) ? Math.trunc(value) : minimum;
  quantity.value = String(Math.min(Number(quantity.max), Math.max(minimum, amount)));
  updateQuantityControls();
}

quantity.addEventListener('input', updateQuantityControls);
quantity.addEventListener('change', () => setQuantity(quantity.valueAsNumber));
minus.addEventListener('click', () => setQuantity(quantity.valueAsNumber - 1));
plus.addEventListener('click', () => setQuantity(quantity.valueAsNumber + 1));
quantityPresets.forEach((button) => button.addEventListener('click', () => setQuantity(Number(button.value))));
updateQuantityControls();

const cards = [];
const drawingToggle = byId('drawing-toggle');
const studyPreview = byId('study-preview');
const drawDuration = 2700;
const cycleDuration = drawDuration + 1900;
let currentStudy = 0;
let renderStudy;
let frame = 0;
let elapsed = 0;
let lastTime;
let lastProgress;
let paused = false;

function animateDrawing(now) {
  if (lastTime !== undefined) elapsed = (elapsed + Math.min(now - lastTime, 100)) % cycleDuration;
  lastTime = now;
  const progress = Math.min(elapsed / drawDuration, 1);
  if (progress !== lastProgress) renderStudy(progress);
  lastProgress = progress;
  frame = requestAnimationFrame(animateDrawing);
}

function updateDrawing() {
  cancelAnimationFrame(frame);
  lastTime = undefined;
  lastProgress = undefined;
  drawingToggle.hidden = motion.matches;
  drawingToggle.setAttribute('aria-label', paused ? 'Play drawing animation' : 'Pause drawing animation');
  drawingToggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  if (motion.matches) renderStudy(1);
  else if (!paused) frame = requestAnimationFrame(animateDrawing);
}

function selectStudy(index) {
  currentStudy = (index + studies.length) % studies.length;
  const study = studies[currentStudy];
  const canvas = byId('feature-art');
  const studyNumber = String(currentStudy + 1).padStart(2, '0');
  const studyCount = String(studies.length).padStart(2, '0');
  const description = `${study.name}, a geometric line art face`;
  renderStudy = drawStudy(canvas, currentStudy, { poster: true });
  elapsed = 0;
  updateDrawing();
  canvas.setAttribute('aria-label', description);
  byId('art-name').textContent = study.name;
  byId('art-index').textContent = `Study ${studyNumber} / ${studyCount}`;
  drawStudy(studyPreview, currentStudy);
  studyPreview.setAttribute('aria-label', description);
  byId('study-preview-name').textContent = study.name;
  byId('study-preview-index').textContent = `${studyNumber} / ${studyCount}`;
  cards.forEach((card, index) => card.setAttribute('aria-pressed', String(index === currentStudy)));
}

studies.forEach((study, index) => {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'study-card';
  const canvas = document.createElement('canvas');
  canvas.width = 432;
  canvas.height = 288;
  canvas.setAttribute('aria-hidden', 'true');
  const meta = document.createElement('span');
  meta.className = 'study-meta';
  const label = document.createElement('span');
  label.textContent = study.name;
  const number = document.createElement('span');
  number.className = 'mono study-number';
  number.textContent = String(index + 1).padStart(2, '0');
  number.setAttribute('aria-hidden', 'true');
  meta.append(label, number);
  card.append(canvas, meta);
  card.addEventListener('click', () => selectStudy(index));
  byId('studies').append(card);
  cards.push(card);
  drawStudy(canvas, index);
});

byId('previous').addEventListener('click', () => selectStudy(currentStudy - 1));
byId('next').addEventListener('click', () => selectStudy(currentStudy + 1));
byId('study-previous').addEventListener('click', () => selectStudy(currentStudy - 1));
byId('study-next').addEventListener('click', () => selectStudy(currentStudy + 1));
drawingToggle.addEventListener('click', () => {
  paused = !paused;
  updateDrawing();
});
motion.addEventListener('change', updateDrawing);
selectStudy(0);

const navLinks = [...document.querySelectorAll('nav a')];
function updateNavigation() {
  const hash = window.location.hash;
  const current = navLinks.find((link) => link.hash === hash) ?? navLinks[0];
  navLinks.forEach((link) => link.removeAttribute('aria-current'));
  current.setAttribute('aria-current', 'location');
}
window.addEventListener('hashchange', updateNavigation);
updateNavigation();
