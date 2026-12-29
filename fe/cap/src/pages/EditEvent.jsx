import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import EventForm from "../components/EventForm";
import { useFeedback } from "../ui/feedback";
import { Empty, Failed, Skeleton } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

const EditEvent = () => {
	useTitle("Edit event");
	const { id } = useParams();
	const { user } = useAuth();
	const navigate = useNavigate();
	const { toast } = useFeedback();
	const event = useAsync(() => api.get(`/events/${id}`).then((r) => r.data), [id]);

	const save = async (changes) => {
		await api.put(`/events/${id}`, changes);
		toast("Changes saved");
		navigate(`/event/${id}`);
	};

	let body;
	if (event.error) body = <Failed what="this event" onRetry={event.reload} />;
	else if (!event.data) body = <Skeleton height={480} />;
	else if (event.data.organizer?.id !== user.id) {
		body = <Empty title="This isn't your event" action={<Link className="btn" to={`/event/${id}`}>Back to the event</Link>}>Only the organizer can change it.</Empty>;
	} else body = <EventForm event={event.data} submitLabel="Save changes" onSubmit={save} onCancel={() => navigate(-1)} />;

	return (
		<div className="container stack">
			<h1>Edit event</h1>
			{body}
		</div>
	);
};

export default EditEvent;
