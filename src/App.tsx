import { useEffect, useState } from "react";
import { Contact } from "./components/Contact";
import { Context } from "./components/Context";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Rooms } from "./components/Rooms";
import { Backdrop, usePageMotion } from "./components/common";

export function App() {
	const [darkMode, setDarkMode] = useState(true);

	useEffect(() => {
		if (darkMode) {
			document.documentElement.classList.add("dark");
		} else {
			document.documentElement.classList.remove("dark");
		}
	}, [darkMode]);

	usePageMotion();

	return (
		// page-clip: the sections' lights bleed past their own box on purpose; this is
		// where they stop, so they never add a horizontal scroll or space under the footer.
		<div className="page-clip relative min-h-screen text-stone-700 dark:text-stone-200 font-sans">
			<Backdrop />
			<Header darkMode={darkMode} setDarkMode={setDarkMode} />
			<main className="relative z-10">
				<Context />
				<Rooms />
				<Contact />
			</main>
			<Footer />
		</div>
	);
}
