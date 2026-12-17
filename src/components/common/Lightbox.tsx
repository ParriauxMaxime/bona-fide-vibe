import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft } from "./ChevronLeft";
import { ChevronRight } from "./ChevronRight";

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
			className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center cursor-pointer"
			onClick={onClose}
			onKeyDown={(e) => e.key === "Escape" && onClose()}
			role="presentation"
		>
			<div
				className="relative overflow-hidden w-[90vw] h-[90vh]"
				onClick={(e) => {
					if (!swiped.current) e.stopPropagation();
				}}
				onKeyDown={(e) => e.stopPropagation()}
				role="presentation"
			>
				<div
					className={`flex h-full ${deltaX === 0 ? "transition-transform duration-300 ease-in-out motion-reduce:transition-none" : ""}`}
					style={{ transform: `translateX(calc(-${index * 100}% + ${deltaX}px))` }}
					onTouchStart={onTouchStart}
					onTouchMove={onTouchMove}
					onTouchEnd={onTouchEnd}
				>
					{images.map((src) => (
						<div
							key={src}
							className="w-[90vw] h-full flex-shrink-0 flex items-center justify-center"
						>
							<img
								src={src}
								alt=""
								className="max-h-full max-w-full object-contain cursor-default"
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
					setIndex((i) => (i - 1 + images.length) % images.length);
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
					setIndex((i) => (i + 1) % images.length);
				}}
				className="btn-photo absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-12 h-12"
				aria-label="Image suivante"
			>
				<ChevronRight className="h-6 w-6" />
			</button>
			<div className="absolute bottom-4 px-3 py-1 rounded-full bg-black/60 text-white text-sm font-medium tabular-nums">
				{index + 1} / {images.length}
			</div>
		</div>,
		document.body,
	);
}
