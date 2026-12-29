import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FiClock, FiMapPin, FiHeart, FiCheck } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMe } from "../context/MeContext";
import { useFeedback } from "../ui/feedback";
import Avatar from "../ui/Avatar";
import DateStamp from "../ui/DateStamp";
import { coverOf, dayAndTime, hasEnded, priceLabel, spotsLeft, asset } from "../lib/format";

// preview: the card as shown beside the event form. It has no links and asks the server nothing
const EventCard = ({ event, actions, preview = false }) => {
	const { user } = useAuth();
	const { liked, going, toggleLike } = useMe();
	const { toast } = useFeedback();
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const [likes, setLikes] = useState(0);
	const [attending, setAttending] = useState(0);

	useEffect(() => {
		if (preview) return;
		api.get(`/likes/count/${event.id}`).then((r) => setLikes(r.data.count)).catch(() => {});
		api.get(`/attendees/count/${event.id}`).then((r) => setAttending(r.data)).catch(() => {});
	}, [event.id, preview]);

	const isLiked = liked.has(event.id);
	const ended = hasEnded(event);
	const spots = spotsLeft(event, attending);

	const like = async () => {
		if (!user) return navigate("/login", { state: { from: pathname } });
		const change = isLiked ? -1 : 1;
		setLikes((n) => n + change);
		try {
			await toggleLike(event.id);
		} catch {
			setLikes((n) => n - change);
			toast("Couldn't save that. Try again.", { error: true });
		}
	};

	let status = null;
	if (ended) status = <span className="status">Ended</span>;
	else if (going.has(event.id)) status = <span className="status status--going"><FiCheck aria-hidden="true" /> Going</span>;
	else if (spots) status = <span className={"status" + (spots.low ? " status--low" : "")}>{spots.text}</span>;

	return (
		<article className={"ecard" + (ended ? " ecard--ended" : "")}>
			<div className="ecard__media">
				<img
					src={coverOf(event)} alt="" loading="lazy" width="800" height="500"
					onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = asset("default-event.svg"); }}
				/>
				{!preview && (
					<button type="button" className="like" aria-pressed={isLiked} onClick={like}
						aria-label={`${isLiked ? "Unlike" : "Like"} ${event.title}, ${likes} likes`}>
						<FiHeart size={18} aria-hidden="true" />{likes > 0 && likes}
					</button>
				)}
			</div>
			<div className="ecard__body">
				<DateStamp date={event.date} />
				<h3>
					{preview
						? event.title || "Your event's name"
						: <Link className="ecard__link" to={`/event/${event.id}`}>{event.title}</Link>}
				</h3>
				{event.date && <p className="meta"><FiClock aria-hidden="true" />{dayAndTime(event.date)}</p>}
				{event.location && <p className="meta"><FiMapPin aria-hidden="true" />{event.location}</p>}
				{event.organizer && !preview && (
					<Link className="ecard__by" to={`/organizer/${event.organizer.id}`}>
						<Avatar person={event.organizer} size={24} />{event.organizer.name}
					</Link>
				)}
				<div className="ecard__foot">
					<span className="price">{priceLabel(event.price)}</span>
					{status}
				</div>
				{actions && <div className="ecard__actions">{actions}</div>}
			</div>
		</article>
	);
};

export default EventCard;
