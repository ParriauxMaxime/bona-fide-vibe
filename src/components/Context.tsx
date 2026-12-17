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

					<div className="rise mt-8 flex flex-col sm:flex-row sm:flex-wrap gap-3" style={rise(180)}>
						<a href="#salles" className="btn btn-primary">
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
							className="btn btn-solid py-2 !font-medium text-left leading-snug"
						>
							<svg
								className="h-5 w-5 shrink-0 text-orange-600 dark:text-amber-400"
								viewBox="0 0 24 24"
								fill="currentColor"
								aria-hidden="true"
							>
								<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
							</svg>
							{building.address}, {building.postalCode} {building.city}
						</a>
					</div>

					<dl
						className="rise mt-9 max-w-xl grid grid-cols-3 divide-x divide-stone-900/10 dark:divide-white/10 border-t border-stone-900/10 dark:border-white/10 pt-6"
						style={rise(270)}
					>
						{facts.map((fact) => (
							<div key={fact.label} className="flex flex-col-reverse gap-1 px-3 sm:px-5 first:pl-0">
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
