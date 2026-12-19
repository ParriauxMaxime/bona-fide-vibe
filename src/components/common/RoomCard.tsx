import type rooms from "../../data/rooms.json";
import { GlassPanel } from "./GlassPanel";
import { ImageCarousel } from "./ImageCarousel";

function People({ className }: { className?: string }) {
	return (
		<svg
			className={className}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
			<circle cx="9" cy="7" r="4" />
			<path d="M22 21v-2a4 4 0 0 0-3-3.87" />
			<path d="M16 3.13a4 4 0 0 1 0 7.75" />
		</svg>
	);
}

function Area({ className }: { className?: string }) {
	return (
		<svg
			className={className}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M3 9V3h6" />
			<path d="M21 15v6h-6" />
			<path d="M3 3l7 7" />
			<path d="M21 21l-7-7" />
		</svg>
	);
}

function Download({ className }: { className?: string }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 20 20"
			fill="currentColor"
			className={className}
			aria-hidden="true"
		>
			<path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
			<path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
		</svg>
	);
}

export function RoomCard({
	room,
	onOpenLightbox,
	revealDelay,
}: {
	room: (typeof rooms)[number];
	onOpenLightbox: (images: string[], index: number) => void;
	revealDelay?: number;
}) {
	const images = room.images.map((src) => `${__PUBLIC_PATH__}${src.slice(1)}`);

	return (
		// The card is a surface, so it is glass and does not react to the pointer.
		// What can be pressed in it (photo controls, contracts) is solid.
		<GlassPanel
			as="article"
			noSnippet
			reveal
			revealDelay={revealDelay}
			className="rounded-3xl flex flex-col"
			innerClassName="flex flex-col grow md:max-lg:flex-row"
		>
			{/* Tablets: one card per row, photo on the left, so no card is left alone on a line */}
			<div className="p-2 pb-0 md:max-lg:pb-2 md:max-lg:w-[46%] md:max-lg:shrink-0">
				<div className="rounded-2xl overflow-hidden md:max-lg:h-full">
					<ImageCarousel
						images={images}
						onImageClick={(index) => onOpenLightbox(images, index)}
						className="aspect-[3/2] md:max-lg:aspect-auto md:max-lg:h-full md:max-lg:min-h-64"
					/>
				</div>
			</div>

			<div className="flex flex-col grow p-6 pt-5">
				<div className="flex items-end justify-between gap-4">
					<h3 className="font-display text-2xl font-semibold tracking-tight text-stone-900 dark:text-white">
						{room.name}
					</h3>
					<p className="text-right shrink-0 leading-tight">
						<span className="block text-xs uppercase tracking-wider text-stone-500 dark:text-stone-400">
							À partir de
						</span>
						<span className="font-display text-2xl font-semibold tabular-nums text-stone-900 dark:text-white">
							{room.price}&nbsp;€
						</span>
					</p>
				</div>

				<ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.9375rem] font-medium text-stone-700 dark:text-stone-200">
					<li className="inline-flex items-center gap-2">
						<People className="w-[1.125rem] h-[1.125rem] text-orange-600 dark:text-orange-400" />
						{room.capacity} personnes
					</li>
					<li className="inline-flex items-center gap-2">
						<Area className="w-[1.125rem] h-[1.125rem] text-orange-600 dark:text-orange-400" />
						{room.surface}&nbsp;m²
					</li>
				</ul>

				<p className="mt-4 leading-relaxed text-stone-600 dark:text-stone-300">
					{room.description}
				</p>

				{room.amenities.length > 0 && (
					<ul className="mt-4 flex flex-wrap gap-2">
						{room.amenities.map((amenity) => (
							<li
								key={amenity}
								className="text-sm px-2.5 py-1 rounded-md bg-stone-900/5 dark:bg-white/[0.07] text-stone-700 dark:text-stone-200"
							>
								{amenity}
							</li>
						))}
					</ul>
				)}

				<div className="flex flex-col gap-2.5 mt-auto pt-6">
					{/* The year is in the file name: a new contract gets a new URL, so no browser
					    or Downloads folder can serve last year's copy in its place. */}
					{room.contracts.map((contract) => (
						<a
							key={contract.file}
							href={`${__PUBLIC_PATH__}media/${room.id}/${contract.file}`}
							target="_blank"
							rel="noopener noreferrer"
							className="btn btn-solid !justify-start !px-4 py-2.5 text-left text-[0.9375rem] leading-snug"
						>
							<Download className="w-5 h-5 shrink-0 text-orange-600 dark:text-orange-400" />
							<span className="grow">{contract.label}</span>
							<span className="shrink-0 text-[0.6875rem] font-bold tracking-wider text-stone-500 dark:text-stone-300">
								PDF
							</span>
						</a>
					))}
				</div>
			</div>
		</GlassPanel>
	);
}
