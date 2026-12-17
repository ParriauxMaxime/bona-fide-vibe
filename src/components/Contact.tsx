import type { ReactNode } from "react";
import building from "../data/building.json";
import owner from "../data/owner.json";
import { GlassPanel, Light, Rosace, Section, SectionTitle } from "./common";

function Phone({ className }: { className?: string }) {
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
			<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
		</svg>
	);
}

function Mail({ className }: { className?: string }) {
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
			<rect width="20" height="16" x="2" y="4" rx="2" />
			<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
		</svg>
	);
}

function MapPin({ className }: { className?: string }) {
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
			<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
			<circle cx="12" cy="10" r="3" />
		</svg>
	);
}

function Arrow({ className }: { className?: string }) {
	return (
		<svg
			className={className}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.25"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M5 12h14" />
			<path d="m13 6 6 6-6 6" />
		</svg>
	);
}

/**
 * One way to get in touch. A solid, full-width control: on glass, only what
 * can be pressed is opaque. The phone is the main one, so it takes the accent.
 */
function ContactLink({
	href,
	external,
	primary,
	icon,
	label,
	children,
}: {
	href: string;
	external?: boolean;
	primary?: boolean;
	icon: ReactNode;
	label: string;
	children: ReactNode;
}) {
	return (
		<a
			href={href}
			{...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
			className={`btn ${primary ? "btn-primary" : "btn-solid"} group/link !justify-start !gap-4 !p-3.5 sm:!p-4 !rounded-2xl text-left`}
		>
			<span
				className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center ${primary ? "bg-white/20 text-white" : "bg-orange-100 text-orange-700 dark:bg-stone-900/60 dark:text-orange-400"}`}
			>
				{icon}
			</span>
			<span className="min-w-0 grow">
				<span
					className={`block text-xs font-semibold uppercase tracking-wider ${primary ? "text-orange-100" : "text-stone-500 dark:text-stone-300"}`}
				>
					{label}
				</span>
				<span className="block [overflow-wrap:anywhere] leading-snug">{children}</span>
			</span>
			<Arrow className="shrink-0 w-5 h-5 opacity-70 transition-transform duration-200 group-hover/link:translate-x-1 motion-reduce:transition-none" />
		</a>
	);
}

const mapQuery = encodeURIComponent(
	`${building.address}, ${building.postalCode} ${building.city}, ${building.country}`,
);

export function Contact() {
	return (
		<Section
			id="contact"
			className="pt-12 sm:pt-16 pb-20 sm:pb-28"
			decor={
				<>
					<Light
						tone="rose"
						speed={0.35}
						className="top-[8%] -left-[14%] w-[min(120vw,760px)] opacity-30 dark:opacity-[0.28]"
					/>
					<Light
						tone="amber"
						speed={0.55}
						className="top-[38%] right-[2%] w-[min(110vw,620px)] opacity-30 dark:opacity-[0.22]"
					/>
					<Rosace speed={0.45} className="top-[26%] left-[22%] w-[min(120vw,36rem)]" />
				</>
			}
		>
			<div data-reveal>
				<SectionTitle>Réservez votre salle</SectionTitle>
				<p className="text-lg leading-relaxed text-stone-700 dark:text-stone-200 max-w-2xl">
					Contactez-nous pour vérifier les disponibilités et réserver votre salle.
					<br className="hidden sm:inline" /> Nous vous répondrons dans les plus brefs délais.
				</p>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-stretch mt-10">
				<GlassPanel
					reveal
					className="rounded-[2rem] flex flex-col justify-center"
					innerClassName="p-5 sm:p-8 lg:p-10"
				>
					<p className="font-display text-3xl font-semibold tracking-tight text-stone-900 dark:text-white mb-6">
						{owner.fullName}
					</p>

					<div className="flex flex-col gap-3">
						<ContactLink
							href={`tel:${owner.phone.replace(/\s/g, "")}`}
							primary
							icon={<Phone className="w-5 h-5" />}
							label="Téléphone"
						>
							<span className="text-2xl font-semibold tabular-nums tracking-wide whitespace-nowrap">
								{owner.phone}
							</span>
						</ContactLink>

						<ContactLink
							href={`mailto:${owner.email}`}
							icon={<Mail className="w-5 h-5" />}
							label="E-mail"
						>
							{/* One line, cut with an ellipsis on narrow screens: the link opens the mail app anyway */}
							<span
								className="block truncate text-[0.9375rem] sm:text-base font-medium"
								title={owner.email}
							>
								{owner.email}
							</span>
						</ContactLink>

						<ContactLink
							href={building.mapsUrl}
							external
							icon={<MapPin className="w-5 h-5" />}
							label="Adresse"
						>
							{/* Phones: street on one line, postal code and town on the next; one line from sm up */}
							<span className="font-medium flex flex-col sm:block">
								<span>
									{building.address}
									<span className="hidden sm:inline">,</span>
								</span>{" "}
								<span>
									{building.postalCode} {building.city}
								</span>
							</span>
						</ContactLink>
					</div>
				</GlassPanel>

				{/* The map sits in a glass frame, like the photos */}
				<GlassPanel
					reveal
					revealDelay={110}
					className="rounded-[2rem] h-96 lg:h-auto lg:min-h-[26rem]"
					innerClassName="h-full p-2"
				>
					<div className="h-full rounded-3xl overflow-hidden bg-stone-200 dark:bg-stone-800">
						<iframe
							title="Localisation des Salles Saint-Pierre"
							src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
							width="100%"
							height="100%"
							className="block dark:brightness-90 dark:saturate-[0.85]"
							style={{ border: 0 }}
							allowFullScreen
							loading="lazy"
							referrerPolicy="no-referrer-when-downgrade"
						/>
					</div>
				</GlassPanel>
			</div>
		</Section>
	);
}
