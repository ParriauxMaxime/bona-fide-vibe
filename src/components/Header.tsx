import owner from "../data/owner.json";

const navLinks = [
	{ href: "#salles", label: "Les salles" },
	{ href: "#tarifs", label: "Tarifs" },
];

export function Header({
	darkMode,
	setDarkMode,
}: {
	darkMode: boolean;
	setDarkMode: (v: boolean) => void;
}) {
	return (
		// Full-width smoked glass bar, fixed over the page so the backdrop shows
		// through it from the very top (no plain band above the first section).
		// The glass is only the surface; the controls on it are solid.
		<header data-scrolled="false" className="header-glass fixed inset-x-0 top-0 z-40">
			<div className="relative max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-[4.5rem] flex items-center justify-between gap-4">
				<h1 className="min-w-0 flex flex-col justify-center">
					<span className="font-display text-xl sm:text-[1.375rem] leading-tight font-semibold tracking-tight text-stone-900 dark:text-white truncate">
						Salles Saint-Pierre
					</span>
					{/* The full association name needs room: from tablets up only */}
					<span className="hidden md:block text-[0.8125rem] leading-snug text-stone-600 dark:text-stone-400 truncate">
						{owner.associationName}
					</span>
				</h1>

				<div className="flex items-center gap-2 sm:gap-3 shrink-0">
					<nav aria-label="Navigation principale" className="hidden lg:flex items-center mr-2">
						{navLinks.map((link) => (
							<a
								key={link.href}
								href={link.href}
								className="group relative px-3.5 py-2 text-[0.9375rem] font-medium text-stone-700 dark:text-stone-200 hover:text-stone-950 dark:hover:text-white transition-colors"
							>
								{link.label}
								<span
									className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-orange-500 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 motion-reduce:transition-none"
									aria-hidden="true"
								/>
							</a>
						))}
					</nav>

					<button
						type="button"
						onClick={() => setDarkMode(!darkMode)}
						className="btn btn-solid !px-0 w-11 !min-h-11 !rounded-full"
						aria-label={darkMode ? "Passer au thème clair" : "Passer au thème sombre"}
					>
						{darkMode ? (
							<svg
								xmlns="http://www.w3.org/2000/svg"
								className="h-5 w-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								aria-hidden="true"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
								/>
							</svg>
						) : (
							<svg
								xmlns="http://www.w3.org/2000/svg"
								className="h-5 w-5"
								fill="none"
								viewBox="0 0 24 24"
								stroke="currentColor"
								aria-hidden="true"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
								/>
							</svg>
						)}
					</button>

					<a href="#contact" className="btn btn-primary !min-h-11 !px-4 sm:!px-5">
						<span className="sm:hidden">Contact</span>
						<span className="hidden sm:inline">Nous contacter</span>
					</a>
				</div>
			</div>
		</header>
	);
}
