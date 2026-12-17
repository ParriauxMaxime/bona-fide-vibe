/**
 * The one background of the page, fixed behind everything. Because the
 * sections themselves are transparent, there is no seam between them: they
 * all sit on this same sheet, and only their lights and rings differ.
 *
 * The dot grid scrolls at half the page speed (see usePageMotion, mode
 * "tile"); it is the crisp reference that makes the glass read as frosted.
 */
export function Backdrop() {
	return (
		<div className="fixed inset-0 z-0 overflow-hidden pointer-events-none" aria-hidden="true">
			<div className="absolute inset-0 backdrop-base" />
			{/* Dots fade out towards the edges of the screen, so they never fight the header */}
			<div
				className="absolute inset-0"
				style={{
					maskImage:
						"radial-gradient(130% 85% at 50% 45%, black 35%, rgba(0,0,0,0.35) 75%, transparent)",
					WebkitMaskImage:
						"radial-gradient(130% 85% at 50% 45%, black 35%, rgba(0,0,0,0.35) 75%, transparent)",
				}}
			>
				<div
					data-parallax="0.5"
					data-parallax-mode="tile"
					data-parallax-tile="28"
					className="absolute inset-x-0 top-0 -bottom-7 backdrop-dots"
				/>
			</div>
			<div className="absolute inset-0 grain" />
		</div>
	);
}
