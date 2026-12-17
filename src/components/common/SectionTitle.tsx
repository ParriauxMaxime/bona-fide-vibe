import type { ReactNode } from "react";

/** Section heading: a short warm rule, then the title in the display serif. */
export function SectionTitle({
	children,
	className = "mb-6",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<h2
			className={`font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance text-stone-900 dark:text-stone-50 before:block before:w-12 before:h-[3px] before:mb-5 before:rounded-full before:bg-gradient-to-r before:from-orange-500 before:to-amber-400 ${className}`}
		>
			{children}
		</h2>
	);
}
