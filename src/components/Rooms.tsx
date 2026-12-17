import { Suspense, lazy, useState } from "react";
import rooms from "../data/rooms.json";
import { Comparison } from "./Comparison";
import { Light, RoomCard, Rosace, Section, SectionTitle } from "./common";

const Lightbox = lazy(() => import("./common/Lightbox").then((m) => ({ default: m.Lightbox })));

export function Rooms() {
	const [lightbox, setLightbox] = useState<{
		images: string[];
		index: number;
	} | null>(null);

	return (
		<Section
			id="salles"
			className="py-16 sm:py-24"
			decor={
				<>
					{/* Warm lights drifting behind the panes at different depths: the glass
					    blurs and tints them, and the gaps between the cards show them moving. */}
					{/* The first one is on the right, under the photo of the section above:
					    far layers show early, and it must not rise behind the intro text. */}
					<Light
						tone="ember"
						speed={0.3}
						className="top-[3%] -right-[12%] w-[min(120vw,740px)] opacity-40 dark:opacity-[0.36]"
					/>
					<Light
						tone="amber"
						speed={0.2}
						className="top-[30%] -left-[14%] w-[min(120vw,720px)] opacity-40 dark:opacity-[0.32]"
					/>
					<Light
						tone="rose"
						speed={0.4}
						className="top-[60%] left-[30%] w-[min(130vw,820px)] opacity-30 dark:opacity-30"
					/>
					<Rosace speed={0.5} className="top-[12%] left-[34%] w-[min(110vw,34rem)]" />
					<Rosace speed={0.3} className="top-[56%] -right-40 w-[min(120vw,40rem)]" />
					<Rosace speed={0.65} className="top-[82%] -left-24 w-72" />
				</>
			}
		>
			<div data-reveal>
				<SectionTitle>Nos salles</SectionTitle>
			</div>
			<div className="grid lg:grid-cols-3 gap-5 lg:gap-6 mt-10">
				{rooms.map((room, i) => (
					<RoomCard
						key={room.id}
						room={room}
						revealDelay={i * 110}
						onOpenLightbox={(images, index) => setLightbox({ images, index })}
					/>
				))}
			</div>
			<Comparison />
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
