import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft } from "./ChevronLeft";
import { ChevronRight } from "./ChevronRight";

const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;
const SNAP = "transform 280ms cubic-bezier(0.22, 0.61, 0.36, 1)";

type Point = { x: number; y: number };
type Zoom = { s: number; x: number; y: number };

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Full-screen photo viewer.
 *
 * Touch: swipe to change photo, pinch to zoom (up to 4x) around the fingers,
 * drag to move around a zoomed photo, double tap to zoom in or out. Dragging a
 * zoomed photo past its edge carries on into the next or previous photo.
 * Everything moves through transforms set straight on the DOM, so a gesture
 * never re-renders the component.
 */
export function Lightbox({
	images,
	initialIndex,
	onClose,
}: {
	images: string[];
	initialIndex: number;
	onClose: () => void;
}) {
	const [index, setIndex] = useState(initialIndex);
	const indexRef = useRef(index);
	indexRef.current = index;
	const rootRef = useRef<HTMLDivElement>(null);
	const boxRef = useRef<HTMLDivElement>(null);
	const trackRef = useRef<HTMLDivElement>(null);
	const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
	const zoom = useRef<Zoom>({ s: 1, x: 0, y: 0 });
	/** True when the last gesture moved: its click must not close the viewer. */
	const moved = useRef(false);
	const mounted = useRef(false);

	const placeTrack = (dx: number, animate: boolean) => {
		const track = trackRef.current;
		const box = boxRef.current;
		if (!track || !box) return;
		track.style.transition = animate && !reducedMotion() ? SNAP : "none";
		track.style.transform = `translate3d(${-indexRef.current * box.clientWidth + dx}px, 0, 0)`;
	};

	const placeImage = (animate: boolean) => {
		const img = imgRefs.current[indexRef.current];
		if (!img) return;
		const { s, x, y } = zoom.current;
		img.style.transition = animate && !reducedMotion() ? SNAP : "none";
		img.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
	};

	const resetZoom = () => {
		zoom.current = { s: 1, x: 0, y: 0 };
		for (const img of imgRefs.current) {
			if (!img) continue;
			img.style.transition = "none";
			img.style.transform = "";
		}
	};

	const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);

	// biome-ignore lint/correctness/useExhaustiveDependencies: the helpers read the index from its ref
	useLayoutEffect(() => {
		resetZoom();
		placeTrack(0, mounted.current);
		mounted.current = true;
	}, [index]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: the helpers read the index from its ref
	useEffect(() => {
		const root = rootRef.current;
		const box = boxRef.current;
		if (!root || !box) return;

		const pointers = new Map<number, Point>();
		/** Zoom and finger positions when the current set of fingers went down. */
		let start: (Zoom & { mid: Point; dist: number }) | null = null;
		let down: Point = { x: 0, y: 0 };
		let trackDx = 0;
		let lastX = 0;
		let lastT = 0;
		let vx = 0;
		let lastTap = { t: 0, x: 0, y: 0 };

		const center = (): Point => {
			const r = box.getBoundingClientRect();
			return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
		};

		// How far a photo at scale s may move before its edge leaves the screen edge.
		const limits = (s: number): Point => {
			const img = imgRefs.current[indexRef.current];
			if (!img) return { x: 0, y: 0 };
			return {
				x: Math.max(0, (img.offsetWidth * s - box.clientWidth) / 2),
				y: Math.max(0, (img.offsetHeight * s - box.clientHeight) / 2),
			};
		};

		const baseline = () => {
			const pts = [...pointers.values()];
			if (pts.length === 0) {
				start = null;
				return;
			}
			const two = pts.length > 1;
			start = {
				...zoom.current,
				mid: two ? { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 } : pts[0],
				dist: two ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0,
			};
		};

		const onDown = (e: PointerEvent) => {
			if ((e.target as Element).closest("button")) return;
			if (e.pointerType === "mouse" && e.button !== 0) return;
			// No pointer capture: the viewer covers the screen anyway, and capture
			// would retarget the click, so a tap on the photo would close it.
			pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
			if (pointers.size === 1) {
				moved.current = false;
				down = { x: e.clientX, y: e.clientY };
				lastX = e.clientX;
				lastT = e.timeStamp;
				vx = 0;
				trackDx = 0;
			} else if (trackDx) {
				// A second finger turns a swipe into a pinch: put the strip back.
				trackDx = 0;
				placeTrack(0, true);
			}
			baseline();
		};

		const onMove = (e: PointerEvent) => {
			if (!pointers.has(e.pointerId) || !start) return;
			pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
			if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) moved.current = true;
			const pts = [...pointers.values()];
			const c = center();

			if (pts.length >= 2) {
				// Pinch: the point of the photo under the fingers stays under them.
				const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
				const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
				const s = Math.min(MAX_SCALE, Math.max(1, (start.s * dist) / (start.dist || dist)));
				const px = (start.mid.x - c.x - start.x) / start.s;
				const py = (start.mid.y - c.y - start.y) / start.s;
				const lim = limits(s);
				zoom.current = {
					s,
					x: clamp(mid.x - c.x - px * s, lim.x),
					y: clamp(mid.y - c.y - py * s, lim.y),
				};
				placeImage(false);
				return;
			}

			const p = pts[0];
			const dt = e.timeStamp - lastT;
			if (dt > 0) vx = 0.8 * ((p.x - lastX) / dt) + 0.2 * vx;
			lastX = p.x;
			lastT = e.timeStamp;

			if (start.s > 1) {
				// Move around the zoomed photo; past its side edge, drag the strip.
				const lim = limits(start.s);
				const wantX = start.x + p.x - start.mid.x;
				const x = clamp(wantX, lim.x);
				zoom.current = { s: start.s, x, y: clamp(start.y + p.y - start.mid.y, lim.y) };
				placeImage(false);
				trackDx = wantX - x;
			} else {
				trackDx = p.x - start.mid.x;
			}
			placeTrack(trackDx, false);
		};

		const onUp = (e: PointerEvent) => {
			if (!pointers.has(e.pointerId)) return;
			pointers.delete(e.pointerId);
			if (pointers.size > 0) {
				baseline();
				return;
			}
			start = null;

			if (zoom.current.s < 1.05 && zoom.current.s !== 1) {
				zoom.current = { s: 1, x: 0, y: 0 };
				placeImage(true);
			}

			if (trackDx !== 0) {
				const width = box.clientWidth;
				const flick = Math.abs(vx) > 0.4 && Math.sign(vx) === Math.sign(trackDx);
				if (Math.abs(trackDx) > width * 0.2 || (flick && Math.abs(trackDx) > 16)) {
					step(trackDx < 0 ? 1 : -1);
				} else {
					placeTrack(0, true);
				}
				trackDx = 0;
				return;
			}

			if (moved.current || e.type === "pointercancel") return;
			// Double tap: zoom in on the tapped point, or back out.
			const now = e.timeStamp;
			if (now - lastTap.t < 300 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30) {
				lastTap = { t: 0, x: 0, y: 0 };
				moved.current = true;
				if (zoom.current.s > 1) {
					zoom.current = { s: 1, x: 0, y: 0 };
				} else {
					const c = center();
					const s = DOUBLE_TAP_SCALE;
					const lim = limits(s);
					zoom.current = {
						s,
						x: clamp((e.clientX - c.x) * (1 - s), lim.x),
						y: clamp((e.clientY - c.y) * (1 - s), lim.y),
					};
				}
				placeImage(true);
			} else {
				lastTap = { t: now, x: e.clientX, y: e.clientY };
			}
		};

		const onResize = () => {
			resetZoom();
			placeTrack(0, false);
		};

		root.addEventListener("pointerdown", onDown);
		root.addEventListener("pointermove", onMove);
		root.addEventListener("pointerup", onUp);
		root.addEventListener("pointercancel", onUp);
		window.addEventListener("resize", onResize);
		return () => {
			root.removeEventListener("pointerdown", onDown);
			root.removeEventListener("pointermove", onMove);
			root.removeEventListener("pointerup", onUp);
			root.removeEventListener("pointercancel", onUp);
			window.removeEventListener("resize", onResize);
		};
	}, [images.length]);

	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === "Escape") onClose();
			if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + images.length) % images.length);
			if (e.key === "ArrowRight") setIndex((i) => (i + 1) % images.length);
		};
		window.addEventListener("keydown", handleKeyDown);
		document.body.style.overflow = "hidden";
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
			document.body.style.overflow = "";
		};
	}, [images.length, onClose]);

	// Portal to <body>: the sections give their content a z-index, which would
	// otherwise trap the lightbox under the sticky glass header.
	return createPortal(
		<div
			ref={rootRef}
			className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center cursor-pointer touch-none select-none"
			onClick={(e) => {
				// A tap on the dark area closes; a tap on the photo, or the end of a
				// swipe, pinch or drag, does not.
				if (moved.current) {
					moved.current = false;
					return;
				}
				if ((e.target as Element).closest("img")) return;
				onClose();
			}}
			onKeyDown={(e) => e.key === "Escape" && onClose()}
			role="presentation"
		>
			<div ref={boxRef} className="relative overflow-hidden w-full h-full sm:w-[90vw] sm:h-[90vh]">
				<div ref={trackRef} className="flex h-full will-change-transform">
					{images.map((src, i) => (
						<div key={src} className="basis-full h-full shrink-0 flex items-center justify-center">
							<img
								ref={(el) => {
									imgRefs.current[i] = el;
								}}
								src={src}
								alt=""
								draggable={false}
								className="max-h-full max-w-full object-contain cursor-default origin-center"
								decoding="async"
							/>
						</div>
					))}
				</div>
			</div>
			<button
				type="button"
				onClick={(e) => {
					e.stopPropagation();
					onClose();
				}}
				className="btn-photo absolute top-4 right-4 w-12 h-12"
				aria-label="Fermer"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					className="h-6 w-6"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					aria-hidden="true"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M6 18L18 6M6 6l12 12"
					/>
				</svg>
			</button>
			<button
				type="button"
				onClick={(e) => {
					e.stopPropagation();
					step(-1);
				}}
				className="btn-photo absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-12 h-12"
				aria-label="Image précédente"
			>
				<ChevronLeft className="h-6 w-6" />
			</button>
			<button
				type="button"
				onClick={(e) => {
					e.stopPropagation();
					step(1);
				}}
				className="btn-photo absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-12 h-12"
				aria-label="Image suivante"
			>
				<ChevronRight className="h-6 w-6" />
			</button>
			<div className="absolute bottom-4 px-3 py-1 rounded-full bg-black/60 text-white text-sm font-medium tabular-nums pointer-events-none">
				{index + 1} / {images.length}
			</div>
		</div>,
		document.body,
	);
}
