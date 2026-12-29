import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import EventForm from "../components/EventForm";
import { useFeedback } from "../ui/feedback";
import { useTitle } from "../lib/hooks";

const AddEvent = () => {
	useTitle("Create event");
	const navigate = useNavigate();
	const { toast } = useFeedback();

	const create = async (event) => {
		const { data } = await api.post("/events", event);
		toast("Event created");
		navigate(`/event/${data.id}`);
	};

	return (
		<div className="container stack">
			<h1>Create an event</h1>
			<EventForm submitLabel="Create event" onSubmit={create} onCancel={() => navigate(-1)} />
		</div>
	);
};

export default AddEvent;
