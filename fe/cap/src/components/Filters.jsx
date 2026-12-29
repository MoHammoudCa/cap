import { useMemo, useState } from "react";
import { FiSearch } from "react-icons/fi";
import { CATEGORIES, categoriesOf, hasEnded } from "../lib/format";

const WHEN = [["upcoming", "Upcoming"], ["past", "Past"], ["all", "All"]];
const byDate = (a, b) => new Date(a.date) - new Date(b.date);

// const { shown, filters, clear, active } = useEventFilters(events), then <Filters {...filters} />
export function useEventFilters(events, startWith = "upcoming") {
	const [search, setSearch] = useState("");
	const [picked, setPicked] = useState([]);
	const [when, setWhen] = useState(startWith);

	const shown = useMemo(() => {
		const words = search.trim().toLowerCase();
		const matches = (events || []).filter((event) =>
			(!words || `${event.title} ${event.description} ${event.location}`.toLowerCase().includes(words)) &&
			(!picked.length || categoriesOf(event).some((c) => picked.includes(c))));
		// what's next comes first, and for past events the most recent
		const upcoming = matches.filter((e) => !hasEnded(e)).sort(byDate);
		const past = matches.filter(hasEnded).sort(byDate).reverse();
		return when === "upcoming" ? upcoming : when === "past" ? past : [...upcoming, ...past];
	}, [events, search, picked, when]);

	return {
		shown,
		when,
		active: Boolean(search.trim() || picked.length),
		clear: () => { setSearch(""); setPicked([]); },
		filters: { search, setSearch, picked, setPicked, when, setWhen },
	};
}

const Filters = ({ search, setSearch, picked, setPicked, when, setWhen }) => {
	const toggle = (category) =>
		setPicked(picked.includes(category) ? picked.filter((c) => c !== category) : [...picked, category]);

	return (
		<div className="filters" role="search">
			<div className="with-icon">
				<FiSearch size={20} aria-hidden="true" />
				<input className="input" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
					placeholder="Search by name or place" aria-label="Search events" />
			</div>
			<div className="filters__row">
				<div className="chips" role="group" aria-label="Categories">
					{CATEGORIES.map((category) => (
						<button key={category} type="button" className="chip" aria-pressed={picked.includes(category)} onClick={() => toggle(category)}>
							{category}
						</button>
					))}
				</div>
				<div className="seg" role="group" aria-label="When">
					{WHEN.map(([value, label]) => (
						<button key={value} type="button" aria-pressed={when === value} onClick={() => setWhen(value)}>{label}</button>
					))}
				</div>
			</div>
		</div>
	);
};

export default Filters;
