const viewer = document.querySelector('.viewer');
const links = [...document.querySelectorAll('.shot-link')];

const ZOOM = 2;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

if (viewer && typeof viewer.showModal === 'function' && links.length) {
  const image = document.createElement('img');
  image.className = 'viewer-img';
  viewer.querySelector('.viewer-figure').prepend(image);
  const caption = viewer.querySelector('.viewer-caption');
  const count = viewer.querySelector('.viewer-count');
  const zoom = viewer.querySelector('.viewer-zoom');
  let current = 0;

  const hideZoom = () => {
    zoom.hidden = true;
    viewer.classList.remove('is-zooming');
  };

  const show = (index) => {
    current = (index + links.length) % links.length;
    const link = links[current];
    const thumb = link.querySelector('img');
    hideZoom();
    image.src = link.href;
    image.width = Number(link.dataset.fullWidth);
    image.height = Number(link.dataset.fullHeight);
    image.alt = thumb.alt;
    caption.textContent = thumb.alt;
    count.textContent = `${current + 1} / ${links.length}`;
    zoom.style.backgroundImage = `url("${link.href}")`;
  };

  const handleImagePointerMove = (event) => {
    if (event.pointerType !== 'mouse' || !finePointer.matches) return;
    const box = image.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (x < 0 || y < 0 || x > box.width || y > box.height) {
      hideZoom();
      return;
    }
    const size = zoom.offsetWidth || 220;
    zoom.hidden = false;
    viewer.classList.add('is-zooming');
    zoom.style.translate = `${event.clientX - size / 2}px ${event.clientY - size / 2}px`;
    zoom.style.backgroundSize = `${box.width * ZOOM}px ${box.height * ZOOM}px`;
    zoom.style.backgroundPosition = `${size / 2 - x * ZOOM}px ${size / 2 - y * ZOOM}px`;
  };

  const handleLinkClick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    show(links.indexOf(event.currentTarget));
    viewer.showModal();
  };

  const handleControlClick = (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) {
      if (event.target === viewer || event.target.classList.contains('viewer-figure')) viewer.close();
      return;
    }
    const { action } = button.dataset;
    if (action === 'close') viewer.close();
    if (action === 'prev') show(current - 1);
    if (action === 'next') show(current + 1);
  };

  const handleKeydown = (event) => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  };

  const handleClose = () => {
    hideZoom();
    links[current].focus();
  };

  links.forEach((link) => link.addEventListener('click', handleLinkClick));
  viewer.addEventListener('click', handleControlClick);
  viewer.addEventListener('keydown', handleKeydown);
  viewer.addEventListener('close', handleClose);
  image.addEventListener('pointermove', handleImagePointerMove);
  image.addEventListener('pointerleave', hideZoom);
}
