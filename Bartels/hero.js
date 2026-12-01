const dialog = document.querySelector("#menu");
const openMenu = document.querySelector(".menu-trigger");
const closeMenu = document.querySelector(".menu-close");
const film = document.querySelector(".film");
const playback = document.querySelector(".playback");
const portrait = matchMedia("(orientation: portrait)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let wantsMotion = !reducedMotion.matches;
let heroVisible = true;
let menuDestination;
const masthead = document.querySelector(".masthead");
const desktopNav = document.querySelector(".main-nav");
const menuGroups = dialog.querySelector(".menu-groups");
const desktopWidth = matchMedia("(min-width: 993px)");
const sections = [...document.querySelectorAll("[data-header-tone]")];
const hoverAvailable = matchMedia("(hover: hover)");
const root = document.documentElement;

// Both versions use the same labels, links and ordering.
desktopNav.replaceChildren(...[...menuGroups.children].map(item => item.cloneNode(true)));
const desktopGroups = [...desktopNav.querySelectorAll("details")];

function closeDesktopGroups(except) {
  for (const group of desktopGroups) {
    if (group !== except) group.open = false;
  }
}

for (const group of desktopGroups) {
  group.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse" || !hoverAvailable.matches) return;
    closeDesktopGroups(group);
    group.open = true;
  });
  group.addEventListener("pointerleave", () => {
    // Keyboard users can continue through a submenu if the pointer moves away.
    if (!group.contains(document.activeElement)) group.open = false;
  });
  group.querySelector("summary").addEventListener("click", event => {
    if (event.detail && hoverAvailable.matches && event.pointerType === "mouse") {
      event.preventDefault();
      group.open = true;
    }
    closeDesktopGroups(group);
  });
  group.addEventListener("focusout", event => {
    if (!group.contains(event.relatedTarget)) group.open = false;
  });
}
desktopNav.addEventListener("keydown", event => {
  const group = event.target.closest("details");
  if (event.key === "Escape" && group?.open) {
    group.open = false;
    group.querySelector("summary").focus();
    event.preventDefault();
  }
  if (event.key === "ArrowDown" && event.target.matches("summary")) {
    event.preventDefault();
    closeDesktopGroups(group);
    group.open = true;
    group.querySelector("a").focus();
  }
});
document.addEventListener("pointerdown", event => {
  if (!desktopNav.contains(event.target)) closeDesktopGroups();
});
desktopNav.addEventListener("click", event => {
  if (event.target.closest("a")) closeDesktopGroups();
});
desktopWidth.addEventListener("change", () => closeDesktopGroups());

let toneFrame;
function syncHeaderTone() {
  toneFrame = 0;
  const midpoint = masthead.offsetHeight / 2;
  const section = sections.find(item => item.getBoundingClientRect().bottom > midpoint);
  if (section) masthead.dataset.tone = section.dataset.headerTone;
}
function requestHeaderTone() {
  if (!toneFrame) toneFrame = requestAnimationFrame(syncHeaderTone);
}
window.addEventListener("scroll", requestHeaderTone, { passive: true });
window.addEventListener("resize", requestHeaderTone);
window.addEventListener("pageshow", requestHeaderTone);
syncHeaderTone();

// Start with readable content. Motion enhances individual blocks only as they enter.
if ("IntersectionObserver" in window && Element.prototype.animate) {
  const reveal = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      reveal.unobserve(target);
      if (reducedMotion.matches) continue;
      target.animate(
        [{ opacity: .55, transform: "translateY(13px)" }, { opacity: 1, transform: "none" }],
        { duration: 550, easing: "cubic-bezier(.2,.66,.23,1)" }
      );
    }
  }, { threshold: .12 });
  document.querySelectorAll(".features-intro, .feature-copy, .story-copy, [data-reveal]").forEach(item => reveal.observe(item));
}

function updatePlayback() {
  const playing = !film.paused && !film.ended;
  playback.classList.toggle("is-playing", playing);
  playback.setAttribute("aria-label", playing ? "Film anhalten" : "Film abspielen");
}

function startFilm() {
  const src = portrait.matches
    ? (film.dataset.mobileSrc || "assets/hero-mobile.mp4")
    : (film.dataset.desktopSrc || "assets/hero-desktop.mp4");
  if (film.getAttribute("src") !== src) {
    film.classList.remove("has-frame");
    film.src = src;
  }
  film.play().catch(() => updatePlayback());
}

function syncMotion() {
  if (wantsMotion && heroVisible && !dialog.open && !document.hidden) {
    startFilm();
  } else {
    film.pause();
  }
}

openMenu.addEventListener("click", () => {
  closeDesktopGroups();
  dialog.scrollTop = 0;
  dialog.querySelectorAll("details[open]").forEach(group => { group.open = false; });
  root.style.setProperty("--scrollbar-gap", (innerWidth - root.clientWidth) + "px");
  dialog.showModal();
  root.classList.add("has-menu");
  openMenu.setAttribute("aria-expanded", "true");
  syncMotion();
});
closeMenu.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  const link = event.target.closest("a[href^='#']");
  if (!link) return;
  menuDestination = document.getElementById(link.hash.slice(1));
  dialog.close();
});
dialog.addEventListener("close", () => {
  root.classList.remove("has-menu");
  openMenu.setAttribute("aria-expanded", "false");
  (menuDestination || openMenu).focus({ preventScroll: true });
  if (menuDestination) menuDestination.scrollIntoView({ block: "start", behavior: "instant" });
  menuDestination = null;
  requestHeaderTone();
  syncMotion();
});

film.addEventListener("playing", () => {
  film.classList.add("has-frame");
  updatePlayback();
});
film.addEventListener("pause", updatePlayback);
film.addEventListener("error", () => {
  film.classList.remove("has-frame");
  playback.hidden = true;
});
playback.addEventListener("click", () => {
  wantsMotion = film.paused;
  syncMotion();
});
portrait.addEventListener("change", () => {
  film.classList.remove("has-frame");
  if (wantsMotion) syncMotion();
});
reducedMotion.addEventListener("change", () => {
  wantsMotion = !reducedMotion.matches;
  if (!wantsMotion) film.classList.remove("has-frame");
  syncMotion();
});
document.addEventListener("visibilitychange", syncMotion);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    heroVisible = entry.intersectionRatio >= 0.02;
    syncMotion();
  }, { rootMargin: `-${document.querySelector(".masthead").offsetHeight}px 0px 0px`, threshold: 0.02 });
  observer.observe(document.querySelector(".hero"));
}
playback.hidden = false;
syncMotion();
