import { useEffect } from "react";

type Mode = "center" | "top" | "tile";

type Layer = {
	el: HTMLElement;
	speed: number;
	mode: Mode;
	/** Tile height in px, for a repeating pattern that scrolls forever (mode "tile"). */
	tile: number;
	/** Document Y of the layer's centre when it is not shifted. */
	center: number;
	shift: number;
};

/**
 * One scroll listener for the whole page. It drives:
 *
 * - `[data-parallax="<speed>"]` layers, moved with transforms (never
 *   `background-attachment: fixed`, which leaves stale paint bands in Chromium
 *   and is ignored on iOS). A layer scrolls at `1 - speed` of the page speed:
 *   0.5 looks far away, a negative speed passes in front like a reflection.
 *   `data-parallax-mode`:
 *     - "center" (default): the layer sits at its CSS position when it is in
 *       the middle of the viewport, so it never drifts far while on screen;
 *     - "top": the layer sits at its CSS position when the page is at the top
 *       (for the first screen, which must look as designed on load);
 *     - "tile": a fixed, repeating pattern; `data-parallax-tile` is its period.
 * - `[data-reveal]` blocks, which fade up the first time they enter the viewport.
 * - `[data-scrolled]` on the header.
 *
 * Everything is skipped with `prefers-reduced-motion`: layers stay where the
 * CSS puts them and blocks are simply visible.
 */
export function usePageMotion() {
	useEffect(() => {
		const header = document.querySelector<HTMLElement>("[data-scrolled]");
		const markScrolled = () => {
			if (header) header.dataset.scrolled = String(window.scrollY > 12);
		};

		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			markScrolled();
			window.addEventListener("scroll", markScrolled, { passive: true });
			return () => window.removeEventListener("scroll", markScrolled);
		}

		// --- reveal on first view
		const viewportH = window.innerHeight;
		const revealer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					entry.target.classList.remove("reveal-pending");
					revealer.unobserve(entry.target);
				}
			},
			{ rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
		);
		for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
			// Only hide what is still below the fold, so nothing on screen blinks.
			if (el.getBoundingClientRect().top > viewportH * 0.92) {
				el.classList.add("reveal-pending");
				revealer.observe(el);
			}
		}

		// An in-page link (header "Contact", "Voir les salles"...) scrolls past whole
		// sections in one go: show their blocks at once instead of fading each one
		// in mid-flight, which would add work to every frame of that scroll.
		const revealAll = (event: MouseEvent) => {
			if (!(event.target as Element | null)?.closest?.('a[href^="#"]')) return;
			for (const el of document.querySelectorAll<HTMLElement>(".reveal-pending")) {
				el.style.transition = "none";
				el.classList.remove("reveal-pending");
				revealer.unobserve(el);
			}
		};
		document.addEventListener("click", revealAll);

		// --- parallax
		// On touch screens the full-screen dot grid stays still: moving it under
		// every glass pane forces each blur to be redone. Lights and rings still move.
		const touch = window.matchMedia("(pointer: coarse)").matches;
		let layers: Layer[] = [];
		let frame = 0;

		const measure = () => {
			const previous = new Map(layers.map((layer) => [layer.el, layer.shift]));
			const found = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]")).filter(
				(el) => !(touch && el.dataset.parallaxMode === "tile"),
			);
			layers = found.map((el) => {
				const shift = previous.get(el) ?? 0;
				const rect = el.getBoundingClientRect();
				return {
					el,
					speed: Number(el.dataset.parallax) || 0,
					mode: (el.dataset.parallaxMode as Mode | undefined) ?? "center",
					tile: Number(el.dataset.parallaxTile) || 0,
					center: rect.top + rect.height / 2 + window.scrollY - shift,
					shift,
				};
			});
		};

		const update = () => {
			frame = 0;
			const scrollY = window.scrollY;
			const middle = scrollY + window.innerHeight / 2;
			for (const layer of layers) {
				let shift: number;
				if (layer.mode === "tile") shift = -((scrollY * (1 - layer.speed)) % layer.tile);
				else if (layer.mode === "top") shift = scrollY * layer.speed;
				else shift = (middle - layer.center) * layer.speed;
				shift = Math.round(shift * 10) / 10;
				if (shift === layer.shift) continue;
				layer.shift = shift;
				layer.el.style.transform = `translate3d(0, ${shift}px, 0)`;
			}
			markScrolled();
		};

		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		const remeasure = () => {
			measure();
			schedule();
		};

		measure();
		update();

		// The page gets taller when photos or fonts arrive; natural positions move with it.
		const resizer = new ResizeObserver(remeasure);
		resizer.observe(document.body);
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", remeasure, { passive: true });

		return () => {
			document.removeEventListener("click", revealAll);
			revealer.disconnect();
			resizer.disconnect();
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", remeasure);
			if (frame) cancelAnimationFrame(frame);
			for (const layer of layers) layer.el.style.transform = "";
			for (const el of document.querySelectorAll(".reveal-pending")) {
				el.classList.remove("reveal-pending");
			}
		};
	}, []);
}
