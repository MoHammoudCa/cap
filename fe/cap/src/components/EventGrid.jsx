import EventCard from "./EventCard";
import { Failed, Skeleton } from "../ui/State";

const EventGrid = ({ events, loading, error, onRetry, empty, actionsFor }) => {
	if (error) return <Failed what="the events" onRetry={onRetry} />;
	if (loading && !events) return <div className="grid" aria-busy="true"><Skeleton height={380} count={6} /></div>;
	if (!events?.length) return empty;
	return (
		<div className="grid">
			{events.map((event) => <EventCard key={event.id} event={event} actions={actionsFor?.(event)} />)}
		</div>
	);
};

export default EventGrid;
