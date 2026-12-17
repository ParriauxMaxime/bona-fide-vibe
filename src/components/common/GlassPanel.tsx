import type { CSSProperties, ReactNode } from "react";

/**
 * Smoked glass pane (see `.glass` in index.css): a tinted, frosted backdrop
 * with a lit rim, a sheen at the top, grain, and a faint reflection that
 * slides across it while the page scrolls.
 *
 * Glass is for surfaces only. Whatever can be pressed inside it stays solid.
 *
 * `className` sets the size, rounding and layout of the pane; `innerClassName`
 * the padding and layout of its content. With `reveal`, the pane fades up the
 * first time it enters the viewport. (The fade must be on the pane itself: an
 * ancestor with opacity would cut the backdrop blur off from the page.)
 */
export function GlassPanel({
	as: Tag = "div",
	id,
	className = "",
	innerClassName = "",
	reveal,
	revealDelay = 0,
	noSnippet,
	children,
}: {
	as?: "div" | "article";
	id?: string;
	className?: string;
	innerClassName?: string;
	reveal?: boolean;
	/** Delay in ms, to stagger neighbouring panes. */
	revealDelay?: number;
	/** Keep the pane's text out of search result snippets. */
	noSnippet?: boolean;
	children: ReactNode;
}) {
	return (
		<Tag
			id={id}
			className={`glass ${className}`}
			data-reveal={reveal ? "" : undefined}
			data-nosnippet={noSnippet ? "" : undefined}
			style={revealDelay ? ({ "--reveal-delay": `${revealDelay}ms` } as CSSProperties) : undefined}
		>
			<div className="absolute inset-0 pointer-events-none" aria-hidden="true">
				<div className="absolute inset-x-0 top-0 h-56 glass-sheen" />
				<div data-parallax="-0.3" className="absolute -inset-x-1/4 top-[40%] h-44 glass-streak" />
				<div className="absolute inset-0 grain" />
			</div>
			<div className={`relative z-[1] ${innerClassName}`}>{children}</div>
		</Tag>
	);
}
