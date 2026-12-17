import { useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft } from "./ChevronLeft";
import { ChevronRight } from "./ChevronRight";

const SNAP = "transform 280ms cubic-bezier(0.22, 0.61, 0.36, 1)";

type Drag = {
	id: number;
	x: number;
	y: number;
	dx: number;
	/** Set once the finger has moved: "x" is a swipe, "y" is the page scrolling. */
	lock: "x" | "y" | null;
	lastX: number;
	lastT: number;
	/** Horizontal speed in px/ms, for flicks. */
	vx: number;
};

export function ImageCarousel({
	images,
	onImageClick,
	className = "aspect-[3/2]",
	eager,
}: {
	images: string[];
	onImageClick: (index: number) => void;
	className?: string;
	/** Load the first photo right away (for the one at the top of the page). */
	eager?: boolean;
}) {
	const [index, setIndex] = useState(0);
	const indexRef = useRef(index);
	indexRef.current = index;
	const trackRef = useRef<HTMLDivElement>(null);
	const drag = useRef<Drag | null>(null);
	const swiped = useRef(false);
	const mounted = useRef(false);

	// The strip is moved straight on the DOM: a finger drag must not re-render
	// the component on every move.
	const place = (dx: number, animate: boolean) => {
		const track = trackRef.current;
		if (!track) return;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		track.style.transition = animate && !reduced ? SNAP : "none";
		track.style.transform = `translate3d(calc(${-indexRef.current * 100}% + ${dx}px), 0, 0)`;
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: place reads the index from its ref
	useLayoutEffect(() => {
		place(0, mounted.current);
		mounted.current = true;
	}, [index]);

	// Touch only: the page keeps scrolling vertically (touch-action: pan-y) and a
	// swipe is taken only once the finger clearly moves sideways.
	const onPointerDown = (e: React.PointerEvent) => {
		if (e.pointerType === "mouse") return;
		swiped.current = false;
		drag.current = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			dx: 0,
			lock: null,
			lastX: e.clientX,
			lastT: e.timeStamp,
			vx: 0,
		};
	};

	const onPointerMove = (e: React.PointerEvent) => {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		const dx = e.clientX - d.x;
		const dy = e.clientY - d.y;
		if (!d.lock) {
			if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
			d.lock = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
			if (d.lock === "x") (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		}
		if (d.lock !== "x") return;
		const dt = e.timeStamp - d.lastT;
		if (dt > 0) d.vx = 0.8 * ((e.clientX - d.lastX) / dt) + 0.2 * d.vx;
		d.lastX = e.clientX;
		d.lastT = e.timeStamp;
		d.dx = dx;
		place(dx, false);
	};

	const onPointerUp = (e: React.PointerEvent) => {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		drag.current = null;
		if (d.lock !== "x") return;
		swiped.current = true;
		const width = trackRef.current?.clientWidth ?? 1;
		const flick = Math.abs(d.vx) > 0.4 && Math.sign(d.vx) === Math.sign(d.dx);
		if (Math.abs(d.dx) > width * 0.2 || (flick && Math.abs(d.dx) > 16)) {
			const step = d.dx < 0 ? 1 : -1;
			setIndex((i) => (i + step + images.length) % images.length);
		} else {
			place(0, true);
		}
	};

	const onPointerCancel = (e: React.PointerEvent) => {
		const d = drag.current;
		if (!d || d.id !== e.pointerId) return;
		drag.current = null;
		if (d.lock === "x") place(0, true);
	};

	return (
		<div
			className={`relative bg-stone-200 dark:bg-stone-800 group/carousel overflow-hidden ${className}`}
		>
			<div
				ref={trackRef}
				className="flex h-full touch-pan-y will-change-transform"
				onPointerDown={onPointerDown}
				onPointerMove={onPointerMove}
				onPointerUp={onPointerUp}
				onPointerCancel={onPointerCancel}
			>
				{images.map((src, i) => (
					<button
						type="button"
						key={src}
						onClick={() => {
							if (!swiped.current) onImageClick(index);
						}}
						className="w-full h-full flex-shrink-0 cursor-zoom-in p-0 border-0 bg-transparent overflow-hidden focus-visible:-outline-offset-4"
						aria-label={`Voir l'image ${i + 1} en plein écran`}
						tabIndex={i === index ? 0 : -1}
					>
						<img
							src={src}
							alt=""
							className="w-full h-full object-cover transition-transform duration-[900ms] ease-out group-hover/carousel:scale-[1.035] motion-reduce:transition-none motion-reduce:transform-none"
							loading={eager && i === 0 ? "eager" : "lazy"}
							decoding="async"
						/>
					</button>
				))}
			</div>

			{/* Soft shade under the controls, so they stay readable on bright photos */}
			<div
				className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent pointer-events-none"
				aria-hidden="true"
			/>

			{/* Controls are always visible: nothing to discover by hovering */}
			<button
				type="button"
				onClick={() => setIndex((i) => (i - 1 + images.length) % images.length)}
				className="btn-photo absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 opacity-85 hover:opacity-100"
				aria-label="Image précédente"
			>
				<ChevronLeft />
			</button>
			<button
				type="button"
				onClick={() => setIndex((i) => (i + 1) % images.length)}
				className="btn-photo absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 opacity-85 hover:opacity-100"
				aria-label="Image suivante"
			>
				<ChevronRight />
			</button>

			<div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 flex">
				{images.map((src, i) => (
					<button
						type="button"
						key={src}
						onClick={() => setIndex(i)}
						className="group/dot w-6 h-7 flex items-center justify-center cursor-pointer"
						aria-label={`Image ${i + 1}`}
						aria-current={i === index ? "true" : undefined}
					>
						<span
							className={`block h-2 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.6)] transition-all duration-300 motion-reduce:transition-none ${i === index ? "w-5 bg-white" : "w-2 bg-white/60 group-hover/dot:bg-white"}`}
						/>
					</button>
				))}
			</div>

			<button
				type="button"
				onClick={() => onImageClick(index)}
				className="btn-photo absolute top-3 right-3 w-10 h-10 opacity-85 hover:opacity-100"
				aria-label="Plein écran"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					className="h-[1.125rem] w-[1.125rem]"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					aria-hidden="true"
				>
					<path
						strokeLinecap="round"
						strokeLinejoin="round"
						strokeWidth={2}
						d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"
					/>
				</svg>
			</button>
		</div>
	);
}
