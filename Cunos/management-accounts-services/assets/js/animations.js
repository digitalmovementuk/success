/**
 * Theme animation entry — Motion (vendored, framer-motion's vanilla API).
 *
 * Resolved via the import map printed in <head> (see inc/assets.php). Server
 * rendered DOM is animated in place, so content stays in the HTML (SEO/LCP
 * safe). Initial hidden states live under `.motion-ready` (added in <head>
 * only when motion is allowed) so there is no flash and no-JS still shows
 * everything. This module is the shared entry point for the subpage redesign.
 */
import { animate, inView, scroll } from "motion";

const root = document.documentElement;
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const EASE = [0.22, 1, 0.36, 1];

/* Hero entrance — mirrors the reference framer-motion sequence exactly. */
function heroEntrance() {
	const hero = document.querySelector("#subpage-hero");
	if (!hero) {
		return;
	}

	// motion-ready is only set when motion is allowed; otherwise elements are
	// already visible (initial states never applied) — nothing to animate.
	if (REDUCED || !root.classList.contains("motion-ready")) {
		return;
	}

	const eyebrow = hero.querySelector(".cuno-subhero__eyebrow");
	const line = hero.querySelector(".cuno-subhero__line");
	const phrases = hero.querySelectorAll(".cuno-subhero__phrase");
	const deck = hero.querySelector(".cuno-subhero__deck");
	const cta = hero.querySelector(".cuno-subhero__cta");

	if (eyebrow) {
		animate(eyebrow, { opacity: [0, 1], y: [22, 0] }, { duration: 0.8, delay: 0.05, ease: EASE });
	}
	if (line) {
		animate(line, { scaleX: [0, 1] }, { duration: 1.1, delay: 0.3, ease: EASE });
	}
	// Each headline phrase staggers in (baseDelay 0.4s + 0.16s per phrase),
	// matching the reference <RevealHeading> exactly.
	phrases.forEach((phrase, i) => {
		animate(
			phrase,
			{ opacity: [0, 1], y: [30, 0], filter: ["blur(12px)", "blur(0px)"] },
			{ duration: 0.85, delay: 0.4 + i * 0.16, ease: EASE }
		);
	});
	if (deck) {
		animate(deck, { opacity: [0, 1], y: [22, 0] }, { duration: 0.9, delay: 1.3, ease: EASE });
	}
	if (cta) {
		animate(cta, { opacity: [0, 1], y: [22, 0] }, { duration: 0.9, delay: 1.55, ease: EASE });
	}
}

/* Magnetic CTA — spring follow, matching the reference <MagneticButton>. */
function magneticButton() {
	if (REDUCED) {
		return;
	}

	const btn = document.querySelector(".cuno-subhero__btn");
	if (!btn) {
		return;
	}

	const STRENGTH = 0.25;
	const SPRING = { type: "spring", stiffness: 240, damping: 22, mass: 0.6 };

	btn.addEventListener("pointermove", (event) => {
		const rect = btn.getBoundingClientRect();
		const dx = event.clientX - (rect.left + rect.width / 2);
		const dy = event.clientY - (rect.top + rect.height / 2);
		animate(btn, { x: dx * STRENGTH, y: dy * STRENGTH }, SPRING);
	});

	btn.addEventListener("pointerleave", () => {
		animate(btn, { x: 0, y: 0 }, SPRING);
	});
}

/* "The promise" pull-quote — mirrors the reference <PullQuote>: a scroll
   parallax glow, a RevealHeading word stagger, and a whileInView fade-up on
   the serif quote. */
function quotePromise() {
	const section = document.querySelector("#subpage-quote");
	if (!section) {
		return;
	}

	const glow = section.querySelector(".cuno-quote__glow");

	if (REDUCED || !root.classList.contains("motion-ready")) {
		// Initial states never applied; still wire the glow parallax statically.
		if (glow && !REDUCED) {
			scroll(animate(glow, { y: [40, -40] }, { ease: "linear" }), { target: section });
		}
		return;
	}

	const eyebrow = section.querySelector(".cuno-quote__eyebrow");
	const bar = section.querySelector(".cuno-quote__bar");
	const words = section.querySelectorAll(".cuno-quote__word");
	const line = section.querySelector(".cuno-quote__line");

	// Glow drifts 40 → -40 across the section's scroll, like the reference useTransform.
	if (glow) {
		scroll(animate(glow, { y: [40, -40] }, { ease: "linear" }), { target: section });
	}

	inView(
		section,
		() => {
			if (eyebrow) {
				animate(eyebrow, { opacity: [0, 1] }, { duration: 0.5, ease: EASE });
			}
			if (bar) {
				animate(bar, { scaleX: [0, 1] }, { duration: 0.9, delay: 0.15, ease: EASE });
			}
			words.forEach((word, i) => {
				animate(
					word,
					{ opacity: [0, 1], y: [30, 0], filter: ["blur(12px)", "blur(0px)"] },
					{ duration: 0.85, delay: 0.05 + i * 0.14, ease: EASE }
				);
			});
			if (line) {
				animate(line, { opacity: [0, 1], y: [14, 0] }, { duration: 0.9, delay: 0.3, ease: EASE });
			}
		},
		{ margin: VIEW_MARGIN }
	);
}

/* Generic Motion reveal for the redesigned subpage sections — ports the
   reference's shared primitives (Eyebrow, fadeUp, stagger). Driven by data
   attributes so markup stays declarative:

     [data-motion="eyebrow"]  fade the label (0.5s) + scaleX its [data-motion-bar]
                              (0.9s, delay 0.15) — the reference <Eyebrow>.
     [data-motion="fade-up"]  opacity 0→1, y → 0. Tunable via data-motion-y
                              (22), -dur (0.8), -delay (0).
     [data-motion="stagger"]  staggers [data-motion-child] descendants. Tunable
                              via data-motion-y (22), -dur (0.8), -stagger (0.1),
                              -delay-children (0.05) — the reference fadeUp+stagger.

   Initial hidden states live under `.motion-ready` (set pre-paint only when
   motion is allowed), so there is no flash and no-JS / reduced-motion shows
   everything. */
// Negative bottom margin shrinks the detection box upward, so an element must
// scroll well into view (not just peek in from the bottom) before it animates —
// otherwise the reveal is over before it reaches a comfortable reading position.
const VIEW_MARGIN = "0px 0px -25% 0px";

function motionNum(el, attr, fallback) {
	const value = el.getAttribute(attr);
	return value === null ? fallback : parseFloat(value);
}

function motionReveal() {
	if (REDUCED || !root.classList.contains("motion-ready")) {
		return;
	}

	document.querySelectorAll('[data-motion="eyebrow"]').forEach((label) => {
		inView(
			label,
			() => {
				animate(label, { opacity: [0, 1] }, { duration: 0.5, ease: EASE });
				const bar = label.querySelector("[data-motion-bar]");
				if (bar) {
					animate(bar, { scaleX: [0, 1] }, { duration: 0.9, delay: 0.15, ease: EASE });
				}
			},
			{ margin: VIEW_MARGIN }
		);
	});

	document.querySelectorAll('[data-motion="heading"]').forEach((el) => {
		const delay = motionNum(el, "data-motion-delay", 0);
		inView(
			el,
			() => {
				animate(
					el,
					{ opacity: [0, 1], y: [30, 0], filter: ["blur(12px)", "blur(0px)"] },
					{ duration: 0.85, delay, ease: EASE }
				);
			},
			{ margin: VIEW_MARGIN }
		);
	});

	document.querySelectorAll('[data-motion="fade-up"]').forEach((el) => {
		const y = motionNum(el, "data-motion-y", 22);
		const duration = motionNum(el, "data-motion-dur", 0.8);
		const delay = motionNum(el, "data-motion-delay", 0);
		inView(
			el,
			() => {
				animate(el, { opacity: [0, 1], y: [y, 0] }, { duration, delay, ease: EASE });
			},
			{ margin: VIEW_MARGIN }
		);
	});

	/* Per-word heading reveal — mirrors the reference <RevealHeading>: each
	   [data-motion-word] staggers in (y + blur). Tunable via data-motion-delay
	   (0.1 base) and data-motion-gap (0.15 per word). */
	document.querySelectorAll('[data-motion="words"]').forEach((el) => {
		const words = el.querySelectorAll("[data-motion-word]");
		const base = motionNum(el, "data-motion-delay", 0.1);
		const gap = motionNum(el, "data-motion-gap", 0.15);
		inView(
			el,
			() => {
				words.forEach((word, i) => {
					animate(
						word,
						{ opacity: [0, 1], y: [30, 0], filter: ["blur(12px)", "blur(0px)"] },
						{ duration: 0.85, delay: base + i * gap, ease: EASE }
					);
				});
			},
			{ margin: VIEW_MARGIN }
		);
	});

	document.querySelectorAll('[data-motion="scale-in"]').forEach((el) => {
		const duration = motionNum(el, "data-motion-dur", 0.95);
		const delay = motionNum(el, "data-motion-delay", 0);
		inView(
			el,
			() => {
				animate(el, { opacity: [0, 1], scale: [0.96, 1] }, { duration, delay, ease: EASE });
			},
			{ margin: VIEW_MARGIN }
		);
	});

	document.querySelectorAll('[data-motion="stagger"]').forEach((container) => {
		const children = container.querySelectorAll("[data-motion-child]");
		const y = motionNum(container, "data-motion-y", 22);
		const duration = motionNum(container, "data-motion-dur", 0.8);
		const step = motionNum(container, "data-motion-stagger", 0.1);
		const base = motionNum(container, "data-motion-delay-children", 0.05);
		inView(
			container,
			() => {
				children.forEach((child, i) => {
					animate(
						child,
						{ opacity: [0, 1], y: [y, 0] },
						{ duration, delay: base + i * step, ease: EASE }
					);
				});
			},
			{ margin: VIEW_MARGIN }
		);
	});
}

/* Engagement "outcome" orbs — two radial blooms that drift in opposite
   directions across the section's scroll, mirroring the reference useTransform
   parallax. Decorative, so it runs whenever motion is allowed (independent of
   the .motion-ready entrance gate). */
function engagementOrbs() {
	if (REDUCED) {
		return;
	}
	const section = document.querySelector("#subpage-engagement");
	if (!section) {
		return;
	}
	const orb1 = section.querySelector('[data-orb="1"]');
	const orb2 = section.querySelector('[data-orb="2"]');
	const opacity = [0.4, 1, 1, 0.5];
	if (orb1) {
		scroll(animate(orb1, { y: [-140, 140], opacity }, { ease: "linear" }), { target: section });
	}
	if (orb2) {
		scroll(animate(orb2, { y: [140, -140], opacity }, { ease: "linear" }), { target: section });
	}
}

/* FAQ accordion — single-open, first item open, height-animated answer panel,
   +/− toggle. Mirrors the reference FAQ/FAQItem. Progressive enhancement: with
   no JS every panel stays open (no inline collapse in the markup). */
function faqAccordion() {
	const list = document.querySelector("#subpage-faq [data-faq]");
	if (!list) {
		return;
	}
	const items = Array.from(list.querySelectorAll("[data-faq-q]"));
	if (!items.length) {
		return;
	}

	const ICON_OPEN = ["border-[#0071E3]", "bg-[#0071E3]", "text-white"];
	const ICON_CLOSED = ["border-black/[0.12]", "bg-white"];

	const setOpen = (item, open, withMotion) => {
		const panel = item.querySelector("[data-faq-panel]");
		const toggle = item.querySelector("[data-faq-trigger]");
		const icon = item.querySelector("[data-faq-icon]");
		const plus = item.querySelector("[data-faq-plus]");
		const minus = item.querySelector("[data-faq-minus]");

		toggle.setAttribute("aria-expanded", open ? "true" : "false");
		if (plus) plus.classList.toggle("hidden", open);
		if (minus) minus.classList.toggle("hidden", !open);
		if (icon) {
			ICON_OPEN.forEach((c) => icon.classList.toggle(c, open));
			ICON_CLOSED.forEach((c) => icon.classList.toggle(c, !open));
		}

		if (REDUCED || !withMotion) {
			panel.style.height = open ? "auto" : "0px";
			panel.style.opacity = open ? "1" : "0";
			return;
		}

		if (open) {
			const target = panel.scrollHeight;
			animate(panel, { height: ["0px", target + "px"], opacity: [0, 1] }, { duration: 0.4, ease: EASE })
				.finished.then(() => {
					panel.style.height = "auto";
				})
				.catch(() => {});
		} else {
			const from = panel.scrollHeight;
			animate(panel, { height: [from + "px", "0px"], opacity: [1, 0] }, { duration: 0.4, ease: EASE }).finished.catch(() => {});
		}
	};

	// Match the approved service-page master: open the first answer on load.
	items.forEach((item, index) => {
		const panel = item.querySelector("[data-faq-panel]");
		panel.style.overflow = "hidden";
		setOpen(item, index === 0, false);
	});

	items.forEach((item) => {
		const toggle = item.querySelector("[data-faq-trigger]");
		toggle.addEventListener("click", () => {
			const isOpen = toggle.getAttribute("aria-expanded") === "true";
			if (isOpen) {
				setOpen(item, false, true);
				return;
			}
			items.forEach((other) => {
				if (other !== item && other.querySelector("[data-faq-trigger]").getAttribute("aria-expanded") === "true") {
					setOpen(other, false, true);
				}
			});
			setOpen(item, true, true);
		});
	});
}

/* ============================ HOMEPAGE ============================ */
/* The functions below are guarded by homepage-only IDs so they are no-ops on
   subpages. They port the reference App.tsx homepage: the 300svh sticky-scroll
   hero, the contact orbs and the interactive finance-audit scorecard. */

const clamp01 = (v) => Math.max(0, Math.min(1, v));

/* Hero slide-1 entrance — kicker, headline lines, subhead and CTAs fade up,
   mirroring the reference framer-motion mount sequence. */
function homeHeroEntrance() {
	const hero = document.querySelector("[data-hero]");
	if (!hero || REDUCED || !root.classList.contains("motion-ready")) {
		return;
	}
	hero.querySelectorAll("[data-hero-line]").forEach((el) => {
		const delay = parseFloat(el.getAttribute("data-hero-delay")) || 0;
		animate(el, { opacity: [0, 1], y: [30, 0], filter: ["blur(12px)", "blur(0px)"] }, { duration: 0.85, delay, ease: EASE });
	});
	hero.querySelectorAll("[data-hero-fade]").forEach((el) => {
		const delay = parseFloat(el.getAttribute("data-hero-delay")) || 0;
		animate(el, { opacity: [0, 1], y: [10, 0] }, { duration: 0.6, delay, ease: EASE });
	});
}

/* Hero scroll — video parallax/zoom and the slide-2 word-by-word reveal with a
   marker that sweeps the highlighted sentence. Direct port of <Hero/>/<ScrollWord/>. */
function homeHeroScroll() {
	const hero = document.querySelector("[data-hero]");
	if (!hero || REDUCED) {
		return;
	}

	// Video parallax + zoom across the whole section.
	const video = hero.querySelector("[data-hero-video]");
	if (video) {
		scroll(
			(p) => {
				video.style.transform = `translateY(${p * 80}px) scale(${1.05 + p * 0.11})`;
			},
			{ target: hero, offset: ["start start", "end end"] }
		);
	}

	// Word reveal driven by the paragraph wrapper's own scroll progress.
	const paragraph = hero.querySelector("[data-hero-paragraph]");
	if (!paragraph) {
		return;
	}
	const words = Array.from(paragraph.querySelectorAll("[data-hero-word]"));
	if (!words.length) {
		return;
	}

	const REVEAL_START = 0.34;
	const REVEAL_END = 0.55;
	const HL_START = 0.56;
	const HL_END = 0.66;
	const total = words.length;
	const span = REVEAL_END - REVEAL_START;
	const step = span / total;

	// Precompute per-word timing + marker config.
	const items = words.map((el) => {
		const index = parseInt(el.getAttribute("data-hero-index"), 10) || 0;
		const wStart = REVEAL_START + index * step;
		const wEnd = wStart + step * 1.25;
		const isHl = el.getAttribute("data-hero-hl") === "1";
		const order = isHl ? parseInt(el.getAttribute("data-hero-hl-order"), 10) || 0 : -1;
		const count = isHl ? parseInt(el.getAttribute("data-hero-hl-count"), 10) || 1 : 0;
		const perWord = count > 0 ? (HL_END - HL_START) / count : 0;
		const hlA = isHl ? HL_START + order * perWord : 0;
		const hlB = isHl ? hlA + perWord : 1;
		return {
			el,
			text: el.querySelector("[data-hero-word-text]"),
			mark: el.querySelector("[data-hero-mark]"),
			wStart,
			wEnd,
			isHl,
			hlA,
			hlB,
		};
	});

	// Non-linear marker sweep — quick start, slow middle, snap to end.
	const markerScale = (p, a, b) => {
		if (p <= a) return 0;
		if (p >= b) return 1;
		const stops = [0, 0.3, 0.62, 0.88, 1];
		const vals = [0, 0.42, 0.78, 0.96, 1];
		const t = (p - a) / (b - a);
		for (let i = 1; i < stops.length; i++) {
			if (t <= stops[i]) {
				const lt = (t - stops[i - 1]) / (stops[i] - stops[i - 1]);
				return vals[i - 1] + (vals[i] - vals[i - 1]) * lt;
			}
		}
		return 1;
	};

	scroll(
		(p) => {
			items.forEach((it) => {
				const t = clamp01((p - it.wStart) / (it.wEnd - it.wStart));
				it.el.style.opacity = String(t);
				it.el.style.filter = `blur(${(1 - t) * 5}px)`;
				if (it.isHl && it.mark) {
					const ms = markerScale(p, it.hlA, it.hlB);
					it.mark.style.transform = `scaleX(${ms})`;
					// Flip text white → black only once the white marker is actually
					// behind it, so a highlighted word is never black-on-dark.
					if (it.text) {
						it.text.style.color = ms > 0.6 ? "#000000" : "#ffffff";
					}
				}
			});
		},
		{ target: paragraph, offset: ["start end", "end start"] }
	);
}

/* Contact orbs — two radial blooms drift in opposite directions across the
   section's scroll. Mirrors the reference useTransform parallax. */
function homeContactOrbs() {
	if (REDUCED) {
		return;
	}
	const section = document.querySelector("#contact[data-contact]");
	if (!section) {
		return;
	}
	const orb1 = section.querySelector('[data-orb="1"]');
	const orb2 = section.querySelector('[data-orb="2"]');
	const opacity = [0.4, 1, 1, 0.5];
	if (orb1) {
		scroll(animate(orb1, { y: [-120, 120], opacity }, { ease: "linear" }), { target: section });
	}
	if (orb2) {
		scroll(animate(orb2, { y: [120, -120], opacity }, { ease: "linear" }), { target: section });
	}
}

/* Finance-audit scorecard — vanilla state machine porting <Scorecard/>: intro →
   7 scored questions → animated results → email capture → success. */
const SC_WEIGHTS = { cash: 0.4, reporting: 0.3, planning: 0.3 };
const SC_PILLAR_ORDER = ["cash", "reporting", "planning"];
const SC_BAR_COLORS = { cash: "#0071E3", reporting: "#5cb3ff", planning: "#1d4ed8" };

function scBand(score) {
	if (score >= 80) return { label: "Excellent control", color: "#10b981", cls: "border-emerald-500/25 bg-emerald-50 text-emerald-700" };
	if (score >= 60) return { label: "Solid foundation", color: "#0071E3", cls: "border-[#0071E3]/25 bg-[#eef5ff] text-[#0071E3]" };
	if (score >= 40) return { label: "Notable gaps", color: "#f59e0b", cls: "border-amber-500/25 bg-amber-50 text-amber-700" };
	return { label: "Major gaps", color: "#ef4444", cls: "border-red-500/25 bg-red-50 text-red-700" };
}

function homeScorecard() {
	const tool = document.querySelector("#scorecard [data-sc-tool]");
	if (!tool) {
		return;
	}
	const configEl = tool.querySelector("[data-sc-config]");
	let config;
	try {
		config = JSON.parse(configEl.textContent);
	} catch (e) {
		return;
	}
	const questions = config.questions || [];
	const pillars = config.pillars || {};
	const nextSteps = config.next_steps || {};
	if (!questions.length) {
		return;
	}

	const steps = {};
	tool.querySelectorAll("[data-sc-step]").forEach((el) => {
		steps[el.getAttribute("data-sc-step")] = el;
	});

	let qIndex = 0;
	let answers = new Array(questions.length).fill(-1);

	const show = (name) => {
		Object.keys(steps).forEach((key) => {
			const el = steps[key];
			const active = key === name;
			el.hidden = !active;
			if (active) {
				el.setAttribute("data-sc-active", "");
				if (!REDUCED && root.classList.contains("motion-ready")) {
					animate(el, { opacity: [0, 1], y: [16, 0] }, { duration: 0.4, ease: EASE });
				}
			} else {
				el.removeAttribute("data-sc-active");
			}
		});
	};

	const computeScores = () => {
		const sums = { cash: { s: 0, m: 0 }, reporting: { s: 0, m: 0 }, planning: { s: 0, m: 0 } };
		questions.forEach((q, i) => {
			if (answers[i] >= 0) sums[q.pillar].s += answers[i];
			sums[q.pillar].m += 3;
		});
		const per = {};
		SC_PILLAR_ORDER.forEach((p) => {
			per[p] = sums[p].m ? Math.round((sums[p].s / sums[p].m) * 100) : 0;
		});
		const overall = Math.round(per.cash * SC_WEIGHTS.cash + per.reporting * SC_WEIGHTS.reporting + per.planning * SC_WEIGHTS.planning);
		return { overall, per };
	};

	const nextStep = (pillar, score) => {
		const set = nextSteps[pillar] || {};
		if (score >= 70) return set.high || "";
		if (score >= 40) return set.mid || "";
		return set.low || "";
	};

	/* ---- Question rendering ---- */
	const qStep = steps.question;
	const pillarEl = qStep.querySelector("[data-sc-q-pillar]");
	const progressEl = qStep.querySelector("[data-sc-q-progress]");
	const barsEl = qStep.querySelector("[data-sc-q-bars]");
	const counterEl = qStep.querySelector("[data-sc-q-counter]");
	const textEl = qStep.querySelector("[data-sc-q-text]");
	const optionsEl = qStep.querySelector("[data-sc-q-options]");
	const backLabel = qStep.querySelector("[data-sc-back-label]");

	const renderQuestion = () => {
		const q = questions[qIndex];
		const total = questions.length;
		const pct = Math.round(((qIndex + 1) / total) * 100);
		pillarEl.textContent = (pillars[q.pillar] && pillars[q.pillar].label) || "";
		progressEl.textContent = `${pct}% complete`;
		counterEl.textContent = `Question ${qIndex + 1} of ${total}`;
		textEl.textContent = q.question;
		backLabel.textContent = qIndex === 0 ? "Back to intro" : "Previous question";

		barsEl.innerHTML = "";
		for (let i = 0; i < total; i++) {
			const seg = document.createElement("span");
			seg.className = `h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= qIndex ? "bg-[#0071E3]" : "bg-black/[0.06]"}`;
			barsEl.appendChild(seg);
		}

		optionsEl.innerHTML = "";
		q.options.forEach((opt, optIndex) => {
			const label = opt[0];
			const score = opt[1];
			const selected = answers[qIndex] === score;
			const li = document.createElement("li");
			const btn = document.createElement("button");
			btn.type = "button";
			btn.className = `group flex min-h-[60px] w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left text-[17px] font-medium transition-all duration-200 ${
				selected
					? "border-[#0071E3] bg-[#eef5ff] text-[#1d1d1f] shadow-[0_4px_18px_-6px_rgba(0,113,227,0.35)]"
					: "border-black/[0.1] bg-white text-[#1d1d1f] hover:-translate-y-0.5 hover:border-black/20 hover:shadow-[0_8px_22px_-12px_rgba(15,15,30,0.18)]"
			}`;
			btn.innerHTML =
				`<span class="flex min-w-0 items-center gap-3"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-semibold transition-colors ${
					selected ? "bg-[#0071E3] text-white" : "bg-black/[0.04] text-[#6e6e73] group-hover:bg-[#eef5ff] group-hover:text-[#0071E3]"
				}">${optIndex + 1}</span><span>${label}</span></span>` +
				`<span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-all ${
					selected ? "border-[#0071E3] bg-[#0071E3] text-white" : "border-black/[0.18] bg-white text-transparent group-hover:border-black/30"
				}"><svg viewBox="0 0 24 24" fill="none" class="h-3 w-3"><path d="m5 12 5 5 9-10" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
			btn.addEventListener("click", () => onAnswer(score));
			li.appendChild(btn);
			optionsEl.appendChild(li);
		});
	};

	const onAnswer = (score) => {
		answers[qIndex] = score;
		renderQuestion();
		setTimeout(() => {
			if (qIndex < questions.length - 1) {
				qIndex += 1;
				renderQuestion();
			} else {
				renderReveal();
				show("reveal");
			}
		}, 240);
	};

	/* ---- Results rendering ---- */
	const revealStep = steps.reveal;
	const dialEl = revealStep.querySelector("[data-sc-dial]");
	const barsWrap = revealStep.querySelector("[data-sc-bars]");
	const nextWrap = revealStep.querySelector("[data-sc-next]");
	const bandEl = revealStep.querySelector("[data-sc-band]");
	const bandDot = revealStep.querySelector("[data-sc-band-dot]");
	const bandLabel = revealStep.querySelector("[data-sc-band-label]");

	const renderReveal = () => {
		const { overall, per } = computeScores();
		const band = scBand(overall);

		bandEl.className = `inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${band.cls}`;
		bandDot.style.backgroundColor = band.color;
		bandLabel.textContent = band.label;

		// Radial dial.
		const size = 160;
		const radius = 64;
		const stroke = 12;
		const center = size / 2;
		const circ = 2 * Math.PI * radius;
		const filled = clamp01(overall / 100) * circ;
		dialEl.innerHTML =
			`<div class="relative" style="width:${size}px;height:${size}px">` +
			`<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">` +
			`<circle cx="${center}" cy="${center}" r="${radius}" stroke="#e8e8ed" stroke-width="${stroke}" fill="none"/>` +
			`<circle data-sc-dial-arc cx="${center}" cy="${center}" r="${radius}" stroke="${band.color}" stroke-width="${stroke}" stroke-linecap="round" fill="none" stroke-dasharray="${circ}" stroke-dashoffset="${circ}" transform="rotate(-90 ${center} ${center})"/>` +
			`</svg>` +
			`<div class="absolute inset-0 flex flex-col items-center justify-center">` +
			`<span data-sc-dial-num style="font-size:44px;font-weight:300;line-height:1;letter-spacing:-0.02em;color:#1d1d1f">0</span>` +
			`<span class="mt-1 text-[11px] uppercase tracking-[0.14em] text-[#86868b]">out of 100</span>` +
			`</div></div>`;
		const arc = dialEl.querySelector("[data-sc-dial-arc]");
		const num = dialEl.querySelector("[data-sc-dial-num]");
		if (REDUCED) {
			arc.setAttribute("stroke-dashoffset", String(circ - filled));
			num.textContent = String(overall);
		} else {
			animate(arc, { strokeDashoffset: [circ, circ - filled] }, { duration: 1.4, ease: EASE });
			const start = performance.now();
			const tick = (now) => {
				const t = Math.min((now - start) / 1400, 1);
				const eased = 1 - Math.pow(1 - t, 3);
				num.textContent = String(Math.round(overall * eased));
				if (t < 1) requestAnimationFrame(tick);
			};
			requestAnimationFrame(tick);
		}

		// Pillar bars.
		barsWrap.innerHTML = "";
		SC_PILLAR_ORDER.forEach((p, i) => {
			const row = document.createElement("div");
			row.innerHTML =
				`<div class="flex items-baseline justify-between"><span class="text-[13px] font-medium text-[#1d1d1f]">${(pillars[p] && pillars[p].label) || p}</span><span class="text-[13px] font-medium text-[#6e6e73]">${per[p]}/100</span></div>` +
				`<div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-black/[0.06]"><div data-sc-fill class="h-full rounded-full" style="width:0;background-color:${SC_BAR_COLORS[p]}"></div></div>`;
			barsWrap.appendChild(row);
			const fill = row.querySelector("[data-sc-fill]");
			if (REDUCED) {
				fill.style.width = `${per[p]}%`;
			} else {
				animate(fill, { width: ["0%", `${per[p]}%`] }, { duration: 1, delay: 0.4 + i * 0.15, ease: EASE });
			}
		});

		// Next-steps cards.
		nextWrap.innerHTML = "";
		SC_PILLAR_ORDER.forEach((p) => {
			const card = document.createElement("div");
			card.className = "rounded-xl border border-black/[0.06] bg-[#fbfbfd] p-3";
			card.innerHTML =
				`<p class="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#0071E3]">${(pillars[p] && pillars[p].label) || p}</p>` +
				`<p class="mt-1.5 text-[12.5px] leading-[1.45] text-[#1d1d1f] sm:text-[13px]">${nextStep(p, per[p])}</p>`;
			nextWrap.appendChild(card);
		});
	};

	/* ---- Capture ---- */
	const captureStep = steps.capture;
	const captureScore = captureStep.querySelector("[data-sc-capture-score]");
	const scoreField = captureStep.querySelector("[data-sc-score-field]");
	const fallbackForm = captureStep.querySelector("[data-sc-fallback-form]");

	const fillCapture = () => {
		const { overall, per } = computeScores();
		captureScore.innerHTML = `<span class="font-medium">${overall}/100</span><span class="text-[#6e6e73]"> · Cash ${per.cash} · Reporting ${per.reporting} · Planning ${per.planning}</span>`;
		if (scoreField) {
			scoreField.value = `${overall}/100 · Cash ${per.cash} · Reporting ${per.reporting} · Planning ${per.planning}`;
		}
	};

	/* ---- Wiring ---- */
	const startBtn = steps.intro.querySelector("[data-sc-start]");
	if (startBtn) {
		startBtn.addEventListener("click", () => {
			qIndex = 0;
			answers = new Array(questions.length).fill(-1);
			renderQuestion();
			show("question");
		});
	}
	const backBtn = qStep.querySelector("[data-sc-back]");
	if (backBtn) {
		backBtn.addEventListener("click", () => {
			if (qIndex > 0) {
				qIndex -= 1;
				renderQuestion();
			} else {
				show("intro");
			}
		});
	}
	const continueBtn = revealStep.querySelector("[data-sc-continue]");
	if (continueBtn) {
		continueBtn.addEventListener("click", () => {
			fillCapture();
			show("capture");
		});
	}
	const captureBack = captureStep.querySelector("[data-sc-capture-back]");
	if (captureBack) {
		captureBack.addEventListener("click", () => show("reveal"));
	}
	if (fallbackForm) {
		fallbackForm.addEventListener("submit", (e) => {
			e.preventDefault();
			if (fallbackForm.checkValidity && !fallbackForm.checkValidity()) {
				fallbackForm.reportValidity();
				return;
			}
			show("sent");
		});
	}
	// WPForms AJAX success (when a real form is embedded) advances to the success step.
	document.addEventListener("wpformsAjaxSubmitSuccess", () => {
		if (captureStep.hasAttribute("data-sc-active")) {
			show("sent");
		}
	});
	const resetBtn = steps.sent.querySelector("[data-sc-reset]");
	if (resetBtn) {
		resetBtn.addEventListener("click", () => {
			qIndex = 0;
			answers = new Array(questions.length).fill(-1);
			show("intro");
		});
	}
}

heroEntrance();
magneticButton();
quotePromise();
motionReveal();
engagementOrbs();
faqAccordion();
homeHeroEntrance();
homeHeroScroll();
homeContactOrbs();
homeScorecard();
