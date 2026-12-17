type DecorProps = {
	/** Position and size (Tailwind classes). The element is absolutely positioned. */
	className: string;
	/** See usePageMotion: higher is further away, negative passes in front. */
	speed: number;
	/** "top" for the first screen, so it looks as designed before any scroll. */
	mode?: "center" | "top";
};

/** Soft coloured light. Meant to sit behind glass, or beside text, never right behind it. */
export function Light({
	tone,
	className,
	speed,
	mode,
}: DecorProps & { tone: "ember" | "amber" | "rose" }) {
	return (
		<div
			data-parallax={speed}
			data-parallax-mode={mode}
			className={`absolute aspect-square light light-${tone} ${className}`}
		/>
	);
}

/** Thin concentric rings: the crisp shapes that make depth visible while scrolling. */
export function Rosace({ className, speed, mode }: DecorProps) {
	return (
		<div
			data-parallax={speed}
			data-parallax-mode={mode}
			className={`absolute aspect-square rosace ${className}`}
		/>
	);
}
