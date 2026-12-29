import { Link, useParams } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PeopleList from "../components/PeopleList";
import { useFeedback } from "../ui/feedback";
import { Empty, Failed, Skeleton } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

// the organizer's list of who reserved a spot
const Attendees = () => {
	const { id } = useParams();
	const { user } = useAuth();
	const { toast, confirm } = useFeedback();

	const page = useAsync(async () => {
		const { data: event } = await api.get(`/events/${id}`);
		if (event.organizer?.id !== user.id) return { event, people: null };
		const { data: attendees } = await api.get(`/attendees/event/${id}`);
		const people = await Promise.all(attendees.map((a) => api.get(`/users/${a.user.id}`).then((r) => r.data)));
		return { event, people };
	}, [id, user.id]);
	useTitle(page.data ? `Who's coming to ${page.data.event.title}` : "Who's coming");

	const remove = async (person) => {
		const sure = await confirm({ title: `Remove ${person.name}?`, body: "They lose their spot. Let them know why, if you can.", yes: "Remove from event", danger: true });
		if (!sure) return;
		try {
			await api.delete("/attendees", { params: { userId: person.id, eventId: id } });
			page.setData((p) => ({ ...p, people: p.people.filter((x) => x.id !== person.id) }));
			toast(`${person.name} was removed`);
		} catch {
			toast("Couldn't remove them. Try again.", { error: true });
		}
	};

	let body;
	if (page.error) body = <Failed what="the list" onRetry={page.reload} />;
	else if (!page.data) body = <div className="stack" style={{ gap: 8 }} aria-busy="true"><Skeleton height={68} count={3} /></div>;
	else if (!page.data.people) body = <Empty title="Only the organizer can see this">The list of people coming is private.</Empty>;
	else if (!page.data.people.length) body = <Empty title="Nobody has reserved yet">Share the event's link to get the first names on the list.</Empty>;
	else {
		body = <PeopleList people={page.data.people} action={(person) => (
			<button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(person)}>
				Remove<span className="sr-only"> {person.name}</span>
			</button>
		)} />;
	}

	const event = page.data?.event;
	const people = page.data?.people;

	return (
		<div className="page--narrow"><div className="container stack">
			<div>
				<Link className="back" to={`/event/${id}`}><FiArrowLeft aria-hidden="true" /> Back to the event</Link>
				<h1>Who's coming</h1>
				{event && people && (
					<p className="muted">{event.title}: {people.length}{event.capacity ? ` of ${event.capacity} spots taken` : " people"}</p>
				)}
			</div>
			{body}
		</div></div>
	);
};

export default Attendees;
