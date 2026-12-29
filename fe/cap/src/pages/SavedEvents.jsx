import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMe } from "../context/MeContext";
import EventGrid from "../components/EventGrid";
import { Empty } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

const KINDS = {
	liked: {
		title: "Events you liked", path: (id) => `/likes/user-events/${id}`,
		empty: ["No liked events yet", "Tap the heart on an event to keep it here."],
	},
	attended: {
		title: "Events you went to", path: (id) => `/attendees/user/${id}/ended`,
		empty: ["Nothing here yet", "After an event you reserved has ended, it shows up here."],
	},
};

const SavedEvents = ({ kind }) => {
	const { title, path, empty } = KINDS[kind];
	useTitle(title);
	const { user } = useAuth();
	const { liked, ready } = useMe();
	const rows = useAsync(() => api.get(path(user.id)).then((r) => r.data.map((row) => row.event)), [kind, user.id]);
	// un-liking a card takes it off this page straight away
	const events = kind !== "liked" ? rows.data : ready ? rows.data?.filter((e) => liked.has(e.id)) : undefined;

	return (
		<div className="container stack">
			<div>
				<Link className="back" to="/profile"><FiArrowLeft aria-hidden="true" /> Your profile</Link>
				<h1>{title}</h1>
			</div>
			<h2 className="sr-only">Events</h2>
			<EventGrid events={events} loading={rows.loading || !ready} error={rows.error} onRetry={rows.reload}
				empty={<Empty title={empty[0]} action={<Link className="btn" to="/">Browse events</Link>}>{empty[1]}</Empty>} />
		</div>
	);
};

export default SavedEvents;
