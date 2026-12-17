import owner from "../data/owner.json";

export function Footer() {
	return (
		<footer className="relative z-10 pb-10">
			<div className="max-w-6xl mx-auto px-4 sm:px-6">
				<div
					className="h-px bg-gradient-to-r from-transparent via-stone-400/50 dark:via-white/20 to-transparent"
					aria-hidden="true"
				/>
				<div className="pt-8 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 text-sm text-stone-600 dark:text-stone-400">
					<p className="font-medium text-stone-700 dark:text-stone-300">{owner.associationName}</p>
					<address className="not-italic">{owner.address}</address>
				</div>
			</div>
		</footer>
	);
}
