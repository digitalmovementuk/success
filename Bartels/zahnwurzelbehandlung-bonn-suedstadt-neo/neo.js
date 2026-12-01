(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 840px)');
  const filmStage = document.querySelector('.film-stage');
  const film = filmStage.querySelector('video');
  const filmButton = filmStage.querySelector('.motion');
  const progress = document.querySelector('.reading-progress');
  const directory = document.querySelector('.directory-list');
  const directoryButton = document.querySelector('.directory-motion');
  const originals = Array.from(directory.children);
  let filmVisible = false;
  let filmPreference = null;

  function showPlayback() {
    filmButton.setAttribute('aria-label', film.paused ? 'Film abspielen' : 'Film anhalten');
    filmButton.firstElementChild.textContent = film.paused ? '▶' : 'Ⅱ';
  }

  function syncFilm() {
    if (filmVisible && !document.hidden && (filmPreference ?? !reduced.matches)) {
      if (!film.hasAttribute('src')) film.src = film.dataset.src;
      film.play().catch(showPlayback);
    } else {
      film.pause();
    }
  }

  filmButton.hidden = false;
  filmButton.addEventListener('click', () => {
    filmPreference = film.paused;
    syncFilm();
  });
  film.addEventListener('play', showPlayback);
  film.addEventListener('pause', showPlayback);
  film.addEventListener('error', () => { filmButton.hidden = true; });
  new IntersectionObserver(([entry]) => {
    filmVisible = entry.isIntersecting;
    syncFilm();
  }).observe(filmStage);

  let paint = 0;
  function updateScroll() {
    paint = 0;
    const available = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (available > 0 ? Math.min(1, Math.max(0, scrollY / available)) : 0) + ')';
    if (!reduced.matches && filmVisible) {
      const center = filmStage.parentElement.getBoundingClientRect().top + filmStage.offsetHeight / 2;
      const fraction = Math.min(1, Math.max(0, (innerHeight - center) / (innerHeight / 2)));
      filmStage.style.setProperty('--film-scale', String(.9 + fraction * .1));
    }
  }
  function queueScroll() {
    if (!paint) paint = requestAnimationFrame(updateScroll);
  }
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll);
  new ResizeObserver(queueScroll).observe(document.body);

  let directoryVisible = false;
  let directoryPreference = null;
  let animation = 0;
  let previous = 0;
  let remainder = 0;
  let loopWidth = 0;
  let dragging = false;
  let resumeAfter = 0;

  function move(time) {
    const elapsed = previous ? Math.min(64, time - previous) : 0;
    previous = time;
    if (!dragging && !directory.matches(':focus-within') && time >= resumeAfter && loopWidth > 0) {
      remainder += elapsed * .026;
      const pixels = Math.floor(remainder);
      if (pixels) {
        remainder -= pixels;
        directory.scrollLeft = (directory.scrollLeft + pixels) % loopWidth;
      }
    }
    animation = requestAnimationFrame(move);
  }

  function syncDirectory() {
    cancelAnimationFrame(animation);
    previous = 0;
    const enabled = directoryPreference ?? !reduced.matches;
    directoryButton.setAttribute('aria-label', enabled ? 'Bewegung der Themen pausieren' : 'Bewegung der Themen starten');
    directoryButton.firstElementChild.textContent = enabled ? 'Ⅱ' : '▶';
    if (enabled && narrow.matches && directoryVisible && !document.hidden) animation = requestAnimationFrame(move);
  }

  function measure() {
    const duplicate = directory.querySelector('[data-duplicate]');
    loopWidth = duplicate ? duplicate.offsetLeft - originals[0].offsetLeft : 0;
  }

  function setLayout() {
    const duplicates = directory.querySelectorAll('[data-duplicate]');
    if (narrow.matches && !duplicates.length) {
      for (const item of originals) {
        const duplicate = item.cloneNode(true);
        duplicate.dataset.duplicate = '';
        duplicate.setAttribute('aria-hidden', 'true');
        duplicate.querySelector('a').tabIndex = -1;
        directory.append(duplicate);
      }
    } else if (!narrow.matches) {
      duplicates.forEach(item => item.remove());
      directory.scrollLeft = 0;
    }
    directoryButton.hidden = !narrow.matches;
    measure();
    syncDirectory();
  }

  directoryButton.addEventListener('click', () => {
    directoryPreference = !(directoryPreference ?? !reduced.matches);
    syncDirectory();
  });
  directory.addEventListener('pointerdown', () => { dragging = true; });
  function endDrag() {
    if (dragging) {
      resumeAfter = performance.now() + 1800;
      dragging = false;
    }
  }
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);
  directory.addEventListener('wheel', () => { resumeAfter = performance.now() + 1800; }, { passive: true });
  new IntersectionObserver(([entry]) => {
    directoryVisible = entry.isIntersecting;
    syncDirectory();
  }).observe(directory);
  new ResizeObserver(measure).observe(directory);
  narrow.addEventListener('change', setLayout);
  reduced.addEventListener('change', () => {
    filmPreference = null;
    directoryPreference = null;
    syncFilm();
    syncDirectory();
  });
  document.addEventListener('visibilitychange', () => {
    syncFilm();
    syncDirectory();
  });
  setLayout();
  updateScroll();
})();
