const city = document.querySelector('.city');
const canvas = city.querySelector('canvas');
const range = city.querySelector('input');
const output = city.querySelector('output');
const years = city.dataset.years.split(',').map(Number);
const last = years.length - 1;
const context = canvas.getContext('2d');
const folder = window.innerWidth * window.devicePixelRatio > 1300 ? '2000' : '1200';
const PLAY_MS = 5200;

let frames = [];
let isTouched = false;

const yearAt = (position) => {
  const index = Math.min(Math.floor(position), last - 1);
  return Math.round(years[index] + (years[index + 1] - years[index]) * (position - index));
};

const show = (position) => {
  const index = Math.floor(position);
  const blend = position - index;
  context.globalAlpha = 1;
  context.drawImage(frames[index], 0, 0, canvas.width, canvas.height);
  if (blend > 0.001) {
    context.globalAlpha = blend;
    context.drawImage(frames[index + 1], 0, 0, canvas.width, canvas.height);
  }
  output.textContent = yearAt(position);
  range.setAttribute('aria-valuetext', String(yearAt(position)));
};

const play = () => {
  let start;
  const step = (time) => {
    if (isTouched) return;
    start ??= time;
    const progress = Math.min(1, (time - start) / PLAY_MS);
    range.value = progress * last;
    show(progress * last);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const loadFrame = async (year) => {
  const image = new Image();
  image.src = `img/city/${folder}/${year}.webp`;
  await image.decode();
  return image;
};

const handleInput = () => {
  isTouched = true;
  show(Number(range.value));
};

const start = async () => {
  frames = await Promise.all(years.map(loadFrame));
  canvas.width = frames[0].naturalWidth;
  canvas.height = frames[0].naturalHeight;
  show(last);
  city.classList.add('is-ready');
  range.disabled = false;
  range.addEventListener('input', handleInput);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) play();
};

// The picture of the last year stays when a frame fails to load.
start().catch(() => {});
