import { type CSSProperties, Suspense, lazy, useState } from "react";
import building from "../data/building.json";
import rooms from "../data/rooms.json";
import { GlassPanel, ImageCarousel, Light, Rosace, Section } from "./common";

const Lightbox = lazy(() => import("./common/Lightbox").then((m) => ({ default: m.Lightbox })));

const outsideImages = [
	`${__PUBLIC_PATH__}media/outside.webp`,
	`${__PUBLIC_PATH__}media/outside-2.webp`,
	`${__PUBLIC_PATH__}media/outside-3.webp`,
];

// "Salles Saint-Pierre - Pontarlier": the town becomes the line above the name.
const [title, place] = building.name.split(" - ");

// Key figures, read from the rooms themselves so they can never disagree with the cards.
const capacities = rooms.map((room) => room.capacity);
const facts = [
	{ label: "Salles", value: String(rooms.length) },
	{ label: "Personnes", value: `${Math.min(...capacities)} à ${Math.max(...capacities)}` },
	{ label: "À partir de", value: `${Math.min(...rooms.map((room) => room.price))} €` },
];

function rise(delay: number): CSSProperties {
	return { "--rise-delay": `${delay}ms` } as CSSProperties;
}

export function Context() {
	const [lightbox, setLightbox] = useState<{
		images: string[];
		index: number;
	} | null>(null);

	return (
		<Section
			className="pt-28 sm:pt-36 pb-16 sm:pb-24"
			decor={
				<>
					{/* The warm light stays on the photo side: the text keeps a quiet, dark ground */}
					<Light
						tone="amber"
						mode="top"
						speed={0.22}
						className="top-0 -right-[18%] w-[min(120vw,820px)] opacity-25 dark:opacity-[0.22]"
					/>
					<Light
						tone="ember"
						mode="top"
						speed={0.4}
						className="top-[55%] right-[8%] w-[min(90vw,560px)] opacity-25 dark:opacity-[0.16]"
					/>
					<Rosace
						mode="top"
						speed={0.32}
						className="top-10 -right-48 w-[min(150vw,46rem)] hidden sm:block"
					/>
					<Rosace mode="top" speed={0.6} className="top-[72%] -left-32 w-80" />
				</>
			}
		>
			<div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-14 gap-y-8 lg:gap-y-7">
				<h2 className="rise lg:self-end flex flex-col-reverse gap-3 sm:gap-4">
					<span className="font-display text-[2.75rem] sm:text-6xl xl:text-[4.25rem] leading-[1.02] font-semibold tracking-tight text-balance text-stone-900 dark:text-white">
						{title}
					</span>
					{place && (
						<span className="inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-orange-700 dark:text-amber-400">
							<span
								className="w-8 h-[3px] rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
								aria-hidden="true"
							/>
							{place}
						</span>
					)}
				</h2>

				<div
					data-parallax="-0.07"
					data-parallax-mode="top"
					className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center"
					style={rise(140)}
				>
					<GlassPanel className="rise rounded-[1.75rem]" innerClassName="p-2">
						<div className="rounded-[1.25rem] overflow-hidden">
							<ImageCarousel
								images={outsideImages}
								onImageClick={(index) => setLightbox({ images: outsideImages, index })}
								className="aspect-[4/3]"
								eager
							/>
						</div>
					</GlassPanel>
				</div>

				<div className="lg:self-start">
					<div
						className="rise max-w-xl space-y-4 text-lg leading-relaxed text-stone-700 dark:text-stone-200"
						style={rise(90)}
					>
						<p>{building.description[0]}</p>
						<p className="text-stone-600 dark:text-stone-300">{building.description[1]}</p>
					</div>

					{/* From sm up the two buttons share the width of the text column */}
					<div className="rise mt-8 max-w-xl flex flex-col sm:flex-row gap-3" style={rise(180)}>
						<a href="#salles" className="btn btn-primary sm:flex-1">
							Voir les salles
							<svg
								className="w-5 h-5"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2.25"
								strokeLinecap="round"
								strokeLinejoin="round"
								aria-hidden="true"
							>
								<path d="M12 5v14" />
								<path d="m19 12-7 7-7-7" />
							</svg>
						</a>
						<a
							href={building.mapsUrl}
							target="_blank"
							rel="noopener noreferrer"
							// Short label so both buttons fit on one row; the full address is in
							// the tooltip, the screen reader label and the contact section.
							className="btn btn-solid !font-medium sm:flex-1"
							title={`${building.address}, ${building.postalCode} ${building.city}`}
							aria-label={`Voir sur Maps : ${building.address}, ${building.postalCode} ${building.city}`}
						>
							{/* Official Google Maps icon, from gstatic.com/images/branding/productlogos/maps/v7/192px.svg */}
							<svg className="h-5 w-5 shrink-0" viewBox="28 4 136 184" aria-hidden="true">
								<path
									fill="#4285F4"
									d="M113.89,84.4l25.27-19.25l11.22-24.21c-7.47-14.26-20.37-25.24-35.88-30.11L91.18,26.58L77.95,54.29l0,0c4.3-5.21,10.75-8.49,18-8.49c13.02,0,23.43,10.53,23.43,23.43C119.37,75,117.29,80.32,113.89,84.4z"
								/>
								<path
									fill="#1A73E8"
									d="M95.94,8c-18.9,0-35.65,8.49-46.97,21.96l10.78,17.66l18.2,6.68c0.11-0.11,36.56-43.46,36.56-43.46C108.62,9.02,102.39,8,95.94,8z"
								/>
								<path
									fill="#FBBC04"
									d="M113.89,84.4c-4.3,5.09-10.7,8.38-17.95,8.38c-13.02,0-23.43-10.53-23.43-23.43c0-5.55,2.26-11.09,5.43-15.05L51.09,73.5L40.71,98.66c6.45,14.03,17.09,25.35,28.07,39.5l28.78-22.9L113.89,84.4z"
								/>
								<path
									fill="#34A853"
									d="M157.4,69.35c0-10.3-2.6-19.92-7.02-28.41l-81.61,97.22c3.62,4.64,7.13,9.62,10.64,15.05C91.87,172.46,88.13,184,96.06,184c8.04,0,4.53-11.54,16.98-30.79C133.52,121.18,157.4,106.58,157.4,69.35z"
								/>
								<path
									fill="#EA4335"
									d="M77.95,54.29L48.97,29.96C40.03,40.6,34.6,54.41,34.6,69.35c0,11.54,2.26,20.94,6.11,29.31L77.95,54.29z"
								/>
							</svg>
							Voir sur Maps
						</a>
					</div>

					<dl
						// Three equal columns, each figure centred in its own: the short "3" and the
						// long "25 à 150" then sit at the same distance from the dividers.
						className="rise mt-9 max-w-xl grid grid-cols-3 divide-x divide-stone-900/10 dark:divide-white/10 border-t border-stone-900/10 dark:border-white/10 pt-6"
						style={rise(270)}
					>
						{facts.map((fact) => (
							<div
								key={fact.label}
								className="flex flex-col-reverse items-center gap-1 px-2 text-center"
							>
								<dd className="font-display text-[1.375rem] sm:text-3xl font-semibold tabular-nums whitespace-nowrap text-stone-900 dark:text-white">
									{fact.value}
								</dd>
								<dt className="text-[0.6875rem] sm:text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
									{fact.label}
								</dt>
							</div>
						))}
					</dl>
				</div>
			</div>
			{lightbox && (
				<Suspense fallback={null}>
					<Lightbox
						images={lightbox.images}
						initialIndex={lightbox.index}
						onClose={() => setLightbox(null)}
					/>
				</Suspense>
			)}
		</Section>
	);
}
