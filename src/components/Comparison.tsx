import pricing from "../data/pricing.json";
import { GlassPanel, SectionTitle } from "./common";

const rooms = [
	{ key: "large" as const, label: "Grande salle" },
	{ key: "medium" as const, label: "Moyenne salle" },
	{ key: "small" as const, label: "Petite salle" },
];

function Price({ value, className = "" }: { value: number | null; className?: string }) {
	if (value === null) {
		return (
			<span className={`text-stone-400 dark:text-stone-500 ${className}`}>
				<span aria-hidden="true">—</span>
				<span className="sr-only">Non proposé</span>
			</span>
		);
	}
	return (
		<span
			className={`font-display font-semibold tabular-nums whitespace-nowrap text-stone-900 dark:text-white ${className}`}
		>
			{value.toLocaleString("fr-FR")}&nbsp;€
		</span>
	);
}

const headCell =
	"pb-4 text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400";

export function Comparison() {
	return (
		<GlassPanel
			id="tarifs"
			reveal
			className="mt-14 sm:mt-20 rounded-[2rem]"
			innerClassName="p-6 sm:p-10 lg:p-12"
		>
			<SectionTitle className="mb-3">Comparatif des tarifs</SectionTitle>
			<p className="text-stone-600 dark:text-stone-300 mb-8 sm:mb-10">
				Tarifs applicables au {pricing.effectiveDate}*
			</p>

			{/* Wide screens: a real table */}
			<table className="hidden lg:table w-full text-left">
				<thead>
					<tr>
						<th scope="col" className={`${headCell} pr-6`}>
							Durée
						</th>
						{rooms.map((room) => (
							<th key={room.key} scope="col" className={`${headCell} px-4 text-right`}>
								{room.label}
							</th>
						))}
						<th scope="col" className={`${headCell} pl-10`}>
							Observations
						</th>
					</tr>
				</thead>
				<tbody>
					{pricing.rows.map((row) => (
						<tr
							key={row.duration}
							className="border-t border-stone-900/10 dark:border-white/10 align-baseline"
						>
							<th
								scope="row"
								className="py-6 pr-6 w-[24%] text-[1.0625rem] font-semibold leading-snug text-stone-900 dark:text-white"
							>
								{row.duration}
							</th>
							{rooms.map((room) => (
								<td key={room.key} className="py-6 px-4 text-right">
									<Price value={row[room.key]} className="text-2xl" />
								</td>
							))}
							<td className="py-6 pl-10 w-[36%] text-[0.9375rem] leading-relaxed text-stone-600 dark:text-stone-300 whitespace-pre-line">
								{row.observations}
							</td>
						</tr>
					))}
				</tbody>
			</table>

			{/* Phones and tablets: one block per duration */}
			<div className="lg:hidden">
				{pricing.rows.map((row) => (
					<section
						key={row.duration}
						className="border-t border-stone-900/10 dark:border-white/10 py-6 last:pb-0"
					>
						<h3 className="text-lg font-semibold leading-snug text-stone-900 dark:text-white">
							{row.duration}
						</h3>
						<dl className="mt-3">
							{rooms.map((room) => (
								<div
									key={room.key}
									className="flex items-baseline justify-between gap-4 py-2 border-b border-dashed border-stone-900/10 dark:border-white/10 last:border-b-0"
								>
									<dt className="text-stone-700 dark:text-stone-200">{room.label}</dt>
									<dd>
										<Price value={row[room.key]} className="text-xl" />
									</dd>
								</div>
							))}
						</dl>
						{row.observations && (
							<p className="mt-3 text-[0.9375rem] leading-relaxed text-stone-600 dark:text-stone-300 whitespace-pre-line">
								{row.observations}
							</p>
						)}
					</section>
				))}
			</div>

			<p className="mt-8 lg:mt-4 lg:pt-8 lg:border-t border-stone-900/10 dark:border-white/10 text-[0.9375rem] text-stone-700 dark:text-stone-200">
				<span className="text-orange-600 dark:text-amber-400 font-semibold">* </span>
				{pricing.footnote}
			</p>
		</GlassPanel>
	);
}
