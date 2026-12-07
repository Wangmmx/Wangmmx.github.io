(() => {
  'use strict';
  const links = Array.from(document.querySelectorAll('[data-project-image]'));
  if (!links.length) return;
  function sizeThumbnail(link) {
    const image = link.querySelector('img');
    if (!image.naturalWidth) return;
    // A CSS pixel can occupy several screen pixels: avoid stretching phone captures.
    const density = Math.max(1, window.devicePixelRatio || 1);
    link.style.setProperty('--project-image-width', Math.floor(image.naturalWidth / density) + 'px');
    const long = image.naturalHeight / image.naturalWidth > 3;
    link.classList.toggle('is-long', long);
    link.querySelector('.project-image-hint').textContent = long ? '长图 · 查看完整原图 ↗' : '查看原图 ↗';
  }
  links.forEach(link => {
    const image = link.querySelector('img');
    image.addEventListener('load', () => sizeThumbnail(link));
    if (image.complete) sizeThumbnail(link);
  });
  window.addEventListener('resize', () => links.forEach(sizeThumbnail));
  const dialog = document.getElementById('project-image-viewer');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const large = dialog.querySelector('.project-viewer-image');
  const canvas = dialog.querySelector('.project-viewer-canvas');
  const counter = dialog.querySelector('.project-viewer-counter');
  const caption = dialog.querySelector('.project-viewer-caption');
  const sizeButtons = Array.from(dialog.querySelectorAll('[data-project-size]'));
  let index = 0, returnFocus = null, original = false;
  function scrollToStart() { canvas.scrollTop = 0; canvas.scrollLeft = 0; }
  function updateDimensions() {
    if (large.naturalWidth) large.style.setProperty('--project-original-width', large.naturalWidth + 'px');
  }
  large.addEventListener('load', () => { updateDimensions();scrollToStart(); });
  function setSize(value) {
    original = value === 'original';
    dialog.classList.toggle('is-original', original);
    sizeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.projectSize === value)));
    scrollToStart();
  }
  function show(next) {
    index = (next + links.length) % links.length;
    const link = links[index], image = link.querySelector('img');
    // Clear stale intrinsic sizing while the next original file loads.
    large.style.removeProperty('--project-original-width');
    large.alt = image.alt;
    large.src = link.href;
    caption.textContent = link.dataset.imageCaption || image.alt;
    counter.textContent = `${index + 1} / ${links.length}`;
    if (large.complete) updateDimensions();
    scrollToStart();
  }
  links.forEach((link, i) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();returnFocus = link;setSize('fit');show(i);
    document.documentElement.classList.add('project-image-modal-open');dialog.showModal();
  }));
  sizeButtons.forEach(button => button.addEventListener('click', () => setSize(button.dataset.projectSize)));
  dialog.querySelectorAll('[data-project-step]').forEach(button => {
    button.disabled = links.length < 2;
    button.addEventListener('click', () => show(index + Number(button.dataset.projectStep)));
  });
  dialog.querySelector('.project-viewer-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      // In original-size mode arrow keys remain available for image scrolling.
      if (original && event.target === canvas) return;
      event.preventDefault();event.stopPropagation();show(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('project-image-modal-open');
    if (returnFocus && returnFocus.isConnected) returnFocus.focus({preventScroll:true});
  });
})();
