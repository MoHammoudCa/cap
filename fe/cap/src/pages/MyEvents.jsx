import { Link } from "react-router-dom";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import EventGrid from "../components/EventGrid";
import Filters, { useEventFilters } from "../components/Filters";
import { useFeedback } from "../ui/feedback";
import { Empty } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

const MyEvents = () => {
	useTitle("My events");
	const { user } = useAuth();
	const { toast, confirm } = useFeedback();
	const events = useAsync(() => api.get(`/events/user/${user.id}`).then((r) => r.data), [user.id]);
	const { shown, active, clear, filters } = useEventFilters(events.data, "all");

	const remove = async (event) => {
		const sure = await confirm({
			title: `Delete ${event.title}?`,
			body: "Everyone who reserved a spot is told it's cancelled. This can't be undone.",
			yes: "Delete event", no: "Keep it", danger: true,
		});
		if (!sure) return;
		try {
			await api.delete(`/events/${event.id}`);
			events.setData((list) => list.filter((e) => e.id !== event.id));
			toast("Event deleted");
		} catch {
			toast("Couldn't delete the event. Try again.", { error: true });
		}
	};

	const create = <Link className="btn" to="/add-event"><FiPlus aria-hidden="true" /> Create event</Link>;

	return (
		<div className="container stack">
			<div className="pagehead">
				<h1>My events</h1>
				{events.data?.length > 0 && create}
			</div>
			{events.data?.length > 6 && <Filters {...filters} />}
			<h2 className="sr-only">Events</h2>
			<EventGrid
				events={events.data && shown} loading={events.loading} error={events.error} onRetry={events.reload}
				actionsFor={(event) => (
					<>
						<Link className="btn btn--ghost btn--sm" to={`/event/${event.id}/edit`}><FiEdit2 aria-hidden="true" /> Edit</Link>
						<button type="button" className="btn btn--quiet-danger btn--sm" onClick={() => remove(event)}><FiTrash2 aria-hidden="true" /> Delete</button>
					</>
				)}
				empty={active || events.data?.length ? (
					<Empty title="Nothing matches" action={<button type="button" className="btn btn--ghost" onClick={clear}>Clear the filters</button>} />
				) : (
					<Empty title="You haven't posted an event yet" action={create}>It takes about a minute, and people can start reserving right away.</Empty>
				)}
			/>
		</div>
	);
};

export default MyEvents;
