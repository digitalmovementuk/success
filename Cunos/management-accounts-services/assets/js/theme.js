document.addEventListener("DOMContentLoaded", () => {
	const nav = document.getElementById("nav");
	const hero = document.querySelector(".cuno-hero, [data-hero-parallax]");
	const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

	// Reference (App.tsx <Nav />) scroll behaviour: morph to a floating pill once
	// scrolled, and flip to the light treatment once the header sits over a light
	// section (past the first viewport).
	const toggleNav = () => {
		if (!nav) {
			return;
		}

		const scrolled = window.scrollY > 12;
		const overLight = window.scrollY > window.innerHeight - 80;

		nav.dataset.scrolled = scrolled ? "true" : "false";
		nav.dataset.overLight = overLight ? "true" : "false";
		nav.style.clipPath = scrolled
			? "inset(0.5rem 4% 0.5rem 4% round 999px)"
			: "inset(0 0 0 0 round 0)";
	};
	const updateNavClip = toggleNav; // kept for the resize handler below.

	// Slide-in drawer (mobile / utility menu).
	const drawer = document.querySelector("[data-drawer]");
	const backdrop = document.querySelector("[data-drawer-backdrop]");
	const drawerOpenBtn = document.querySelector("[data-drawer-open]");
	if (drawer && backdrop && drawerOpenBtn) {
		let drawerOpen = false;
		const setDrawer = (open) => {
			drawerOpen = open;
			drawerOpenBtn.setAttribute("aria-expanded", open ? "true" : "false");
			document.body.style.overflow = open ? "hidden" : "";
			if (open) {
				drawer.hidden = false;
				backdrop.hidden = false;
				// next frame so the transition runs from the off-screen state.
				requestAnimationFrame(() => {
					drawer.classList.remove("translate-x-full");
					backdrop.classList.remove("opacity-0");
				});
			} else {
				drawer.classList.add("translate-x-full");
				backdrop.classList.add("opacity-0");
				const onEnd = () => {
					if (!drawerOpen) {
						drawer.hidden = true;
						backdrop.hidden = true;
					}
					drawer.removeEventListener("transitionend", onEnd);
				};
				drawer.addEventListener("transitionend", onEnd);
			}
		};
		drawerOpenBtn.addEventListener("click", () => setDrawer(true));
		backdrop.addEventListener("click", () => setDrawer(false));
		document.querySelectorAll("[data-drawer-close]").forEach((el) => el.addEventListener("click", () => setDrawer(false)));
		drawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));
		document.addEventListener("keydown", (e) => {
			if (e.key === "Escape" && drawerOpen) {
				setDrawer(false);
			}
		});
	}

	const updateHeroMotion = () => {
		if (!hero || prefersReducedMotion.matches) {
			return;
		}

		const rect = hero.getBoundingClientRect();
		const travel = Math.max(hero.offsetHeight - window.innerHeight * 0.45, 1);
		const progress = Math.min(Math.max(-rect.top / travel, 0), 1);
		hero.style.setProperty("--hero-progress", progress.toFixed(3));
	};

	const runRevealObserver = () => {
		const revealItems = document.querySelectorAll(".reveal, .reveal-up");

		revealItems.forEach((item, idx) => {
			const attr = item.getAttribute("data-reveal-delay");
			const delay = attr !== null && attr !== "" ? parseFloat(attr) : Math.min(idx % 4, 3) * 80;
			item.style.setProperty("--reveal-delay", `${delay}ms`);
		});

		if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
			revealItems.forEach((item) => item.classList.add("is-visible"));
			return;
		}

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) {
						return;
					}

					entry.target.classList.add("is-visible");
					observer.unobserve(entry.target);
				});
			},
			{ threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
		);

		revealItems.forEach((item) => observer.observe(item));
	};

	const runCountUp = () => {
		const counters = document.querySelectorAll(".cuno-count[data-count-to]");

		if (!counters.length) {
			return;
		}

		const format = (value, decimals, group) => {
			let out = value.toFixed(decimals);
			if (group) {
				const parts = out.split(".");
				parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
				out = parts.join(".");
			}
			return out;
		};

		const animate = (el) => {
			const target = parseFloat(el.getAttribute("data-count-to"));
			const decimals = parseInt(el.getAttribute("data-count-decimals"), 10) || 0;
			const group = el.getAttribute("data-count-group") === "1";

			if (!isFinite(target)) {
				return;
			}

			const duration = 1100;
			const start = performance.now();

			const tick = (now) => {
				const progress = Math.min((now - start) / duration, 1);
				// ease-out cubic
				const eased = 1 - Math.pow(1 - progress, 3);
				el.textContent = format(target * eased, decimals, group);
				if (progress < 1) {
					requestAnimationFrame(tick);
				}
			};

			requestAnimationFrame(tick);
		};

		if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) {
			// Leave the server-rendered final value in place.
			return;
		}

		// Zero out now so the count visibly runs from 0 when scrolled into view.
		counters.forEach((el) => {
			const decimals = parseInt(el.getAttribute("data-count-decimals"), 10) || 0;
			const group = el.getAttribute("data-count-group") === "1";
			el.textContent = format(0, decimals, group);
		});

		const observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (!entry.isIntersecting) {
						return;
					}
					animate(entry.target);
					observer.unobserve(entry.target);
				});
			},
			{ threshold: 0.4 }
		);

		counters.forEach((el) => observer.observe(el));
	};

	const initOutcomesTabs = () => {
		const tabs = document.querySelectorAll("[data-outcomes-tab]");
		const panels = document.querySelectorAll(".cuno-outcomes__panel");

		if (!tabs.length || !panels.length) {
			return;
		}

		tabs.forEach((tab) => {
			tab.addEventListener("click", () => {
				const idx = Number.parseInt(tab.dataset.outcomesTab, 10);

				tabs.forEach((button) => {
					const active = button === tab;
					button.classList.toggle("is-active", active);
					button.setAttribute("aria-selected", active ? "true" : "false");
				});

				panels.forEach((panel, panelIdx) => {
					const active = panelIdx === idx;
					panel.classList.toggle("is-active", active);
					panel.hidden = !active;
				});
			});
		});
	};

	const onScroll = () => {
		toggleNav();
		updateHeroMotion();
	};

	window.addEventListener("scroll", onScroll, { passive: true });
	window.addEventListener("resize", () => {
		updateHeroMotion();
		updateNavClip();
	});

	const initFaqAnimation = () => {
		const items = document.querySelectorAll("[data-faq-item]");
		if (!items.length) return;

		items.forEach((item) => {
			const toggle = item.querySelector("[data-faq-toggle]");
			if (!toggle) return;

			toggle.addEventListener("click", () => {
				const opened = item.classList.toggle("is-open");
				toggle.setAttribute("aria-expanded", opened ? "true" : "false");
			});
		});
	};

	const initCapsCarousel = () => {
		const carousels = document.querySelectorAll("[data-caps-carousel]");
		if (!carousels.length) return;

		const mq = window.matchMedia("(max-width: 767px)");

		carousels.forEach((root) => {
			const track = root.querySelector("[data-caps-track]");
			const dotsWrap = root.querySelector("[data-caps-dots]");
			if (!track) return;

			const cards = Array.from(track.querySelectorAll(".cuno-cap-card"));
			if (!cards.length) return;

			let current = 0;
			let width = 0;

			const dots = cards.map((_, i) => {
				const dot = document.createElement("button");
				dot.type = "button";
				dot.className = "cuno-caps__dot";
				dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
				dot.addEventListener("click", () => { goTo(i); pause(); });
				dotsWrap && dotsWrap.appendChild(dot);
				return dot;
			});

			const setActive = (i) => {
				current = i;
				dots.forEach((d, idx) => d.classList.toggle("is-active", idx === i));
			};

			const apply = (px, animated = true) => {
				if (animated) {
					if (track.classList.contains("is-dragging")) {
						track.classList.remove("is-dragging");
						/* force reflow so transition applies to next transform */
						void track.offsetWidth;
					}
				} else {
					track.classList.add("is-dragging");
				}
				track.style.transform = `translate3d(${px}px, 0, 0)`;
			};

			const goTo = (i) => {
				const idx = Math.max(0, Math.min(cards.length - 1, i));
				width = root.clientWidth;
				apply(-idx * width, true);
				setActive(idx);
			};

			const next = () => goTo((current + 1) % cards.length);

			let timer = null;
			let paused = false;
			const start = () => {
				if (timer || paused || !mq.matches || prefersReducedMotion.matches) return;
				timer = setInterval(next, 5000);
			};
			const stop = () => {
				if (timer) { clearInterval(timer); timer = null; }
			};
			const pause = () => {
				paused = true;
				stop();
				setTimeout(() => { paused = false; start(); }, 8000);
			};

			let dragging = false;
			let startX = 0;
			let startY = 0;
			let startIndex = 0;
			let axisLocked = false;
			let axis = null;

			const onDown = (e) => {
				if (!mq.matches) return;
				dragging = true;
				axisLocked = false;
				axis = null;
				width = root.clientWidth;
				startIndex = current;
				startX = e.clientX;
				startY = e.clientY;
				pause();
			};

			const onMove = (e) => {
				if (!dragging) return;
				const dx = e.clientX - startX;
				const dy = e.clientY - startY;
				if (!axisLocked) {
					if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
					axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
					axisLocked = true;
				}
				if (axis !== "x") return;
				e.preventDefault();
				const clamped = Math.max(-width, Math.min(width, dx));
				apply(-startIndex * width + clamped, false);
			};

			const onUp = (e) => {
				if (!dragging) return;
				dragging = false;
				if (axis !== "x") {
					goTo(current);
					return;
				}
				const dx = e.clientX - startX;
				const threshold = Math.max(40, width * 0.18);
				let target = startIndex;
				if (dx <= -threshold) target = startIndex + 1;
				else if (dx >= threshold) target = startIndex - 1;
				goTo(target);
			};

			track.addEventListener("pointerdown", onDown);
			window.addEventListener("pointermove", onMove, { passive: false });
			window.addEventListener("pointerup", onUp);
			window.addEventListener("pointercancel", onUp);

			root.addEventListener("mouseenter", stop);
			root.addEventListener("mouseleave", () => { if (!paused) start(); });

			window.addEventListener("resize", () => {
				width = root.clientWidth;
				apply(-current * width, false);
			});

			mq.addEventListener("change", () => {
				stop();
				if (mq.matches) {
					goTo(current);
					start();
				} else {
					track.style.transform = "";
				}
			});

			setActive(0);
			if (mq.matches) goTo(0);
			if (mq.matches) start();
		});
	};

	runRevealObserver();
	runCountUp();
	initOutcomesTabs();
	initFaqAnimation();
	initCapsCarousel();
	onScroll();
});
