import { useRef, useState } from "react";
import { ChevronLeft } from "./ChevronLeft";
import { ChevronRight } from "./ChevronRight";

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
	const [deltaX, setDeltaX] = useState(0);
	const startX = useRef(0);
	const swiped = useRef(false);

	const onTouchStart = (e: React.TouchEvent) => {
		startX.current = e.touches[0].clientX;
		swiped.current = false;
	};

	const onTouchMove = (e: React.TouchEvent) => {
		setDeltaX(e.touches[0].clientX - startX.current);
	};

	const onTouchEnd = () => {
		if (deltaX < -50) {
			setIndex((i) => (i + 1) % images.length);
			swiped.current = true;
		} else if (deltaX > 50) {
			setIndex((i) => (i - 1 + images.length) % images.length);
			swiped.current = true;
		}
		setDeltaX(0);
	};

	return (
		<div
			className={`relative bg-stone-200 dark:bg-stone-800 group/carousel overflow-hidden ${className}`}
		>
			<div
				className={`flex h-full ${deltaX === 0 ? "transition-transform duration-500 ease-out motion-reduce:transition-none" : ""}`}
				style={{ transform: `translateX(calc(-${index * 100}% + ${deltaX}px))` }}
				onTouchStart={onTouchStart}
				onTouchMove={onTouchMove}
				onTouchEnd={onTouchEnd}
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
