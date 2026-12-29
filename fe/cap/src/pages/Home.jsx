import api from "../api/axios";
import EventGrid from "../components/EventGrid";
import Filters, { useEventFilters } from "../components/Filters";
import { Empty } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

const Home = () => {
	useTitle("");
	const events = useAsync(() => api.get("/events/").then((r) => r.data));
	const { shown, when, active, clear, filters } = useEventFilters(events.data);
	const kind = when === "all" ? "" : when === "past" ? "past " : "upcoming ";

	return (
		<div className="container stack">
			<header className="hero">
				<h1>What's on in Lebanon</h1>
				<p>Concerts, hikes, workshops and nights out. Pick one and save your spot.</p>
			</header>
			<Filters {...filters} />
			<section className="stack" aria-live="polite">
				{events.data && <h2>{shown.length} {kind}{shown.length === 1 ? "event" : "events"}</h2>}
				<EventGrid
					events={events.data && shown} loading={events.loading} error={events.error} onRetry={events.reload}
					empty={active ? (
						<Empty title="Nothing matches" action={<button type="button" className="btn btn--ghost" onClick={clear}>Clear the filters</button>}>
							Try another word, or fewer categories.
						</Empty>
					) : (
						<Empty title={`No ${kind}events yet`}>When someone posts one, it shows up here.</Empty>
					)}
				/>
			</section>
		</div>
	);
};

export default Home;
