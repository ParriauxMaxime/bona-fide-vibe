import type { ReactNode } from "react";

/**
 * A page section. It has no background of its own: every section sits on the
 * shared Backdrop, so they flow into each other without a cut. `decor` holds
 * the section's lights and rings; they are not clipped here and may bleed
 * into the neighbouring sections (the page wrapper clips at the page edges).
 */
export function Section({
	id,
	decor,
	className = "py-20 sm:py-28",
	children,
}: {
	id?: string;
	decor?: ReactNode;
	/** Vertical padding of the section. */
	className?: string;
	children: ReactNode;
}) {
	return (
		<section id={id} className={`relative ${className}`}>
			{decor && (
				<div className="absolute inset-0 pointer-events-none" aria-hidden="true">
					{decor}
				</div>
			)}
			<div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">{children}</div>
		</section>
	);
}
