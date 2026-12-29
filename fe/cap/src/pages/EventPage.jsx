import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { FiArrowLeft, FiCalendar, FiClock, FiMapPin, FiUsers, FiCheck, FiEdit2 } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMe } from "../context/MeContext";
import { useFeedback } from "../ui/feedback";
import Avatar from "../ui/Avatar";
import DateStamp from "../ui/DateStamp";
import { Empty, Failed, Skeleton } from "../ui/State";
import EventCard from "../components/EventCard";
import { useAsync, useTitle } from "../lib/hooks";
import { asset, categoriesOf, clock, coverOf, hasEnded, longDate, priceLabel, spotsLeft } from "../lib/format";

// upcoming events that share a category or an organizer with this one
const similarTo = (event, all) => {
	const mine = categoriesOf(event);
	return all
		.filter((other) => other.id !== event.id && !hasEnded(other))
		.map((other) => ({
			other,
			score: categoriesOf(other).filter((c) => mine.includes(c)).length * 3 + (other.organizer?.id === event.organizer?.id ? 2 : 0),
		}))
		.filter((x) => x.score > 0)
		.sort((a, b) => b.score - a.score)
		.slice(0, 3)
		.map((x) => x.other);
};

const EventPage = () => {
	const { id } = useParams();
	const { pathname } = useLocation();
	const { user } = useAuth();
	const { going, setAttending } = useMe();
	const { toast, confirm } = useFeedback();
	const [count, setCount] = useState(0);
	const [busy, setBusy] = useState(false);

	const page = useAsync(async () => {
		const [event, attending] = await Promise.all([api.get(`/events/${id}`), api.get(`/attendees/count/${id}`)]);
		return { event: event.data, attending: attending.data };
	}, [id]);
	const others = useAsync(() => api.get("/events/").then((r) => r.data), []);

	const event = page.data?.event;
	useTitle(event?.title);
	useEffect(() => { if (page.data) setCount(page.data.attending); }, [page.data]);

	if (page.error?.response?.status === 404) {
		return (
			<div className="container">
				<Empty title="This event isn't here" action={<Link className="btn" to="/">See all events</Link>}>
					It may have been cancelled by the organizer.
				</Empty>
			</div>
		);
	}
	if (page.error) return <div className="container"><Failed what="this event" onRetry={page.reload} /></div>;
	if (!event) return <div className="container stack" aria-busy="true"><Skeleton height={420} /><Skeleton height={160} /></div>;

	const ended = hasEnded(event);
	const mine = user && event.organizer?.id === user.id;
	const isGoing = going.has(event.id);
	const spots = spotsLeft(event, count);
	const similar = others.data ? similarTo(event, others.data) : [];

	const change = async (on) => {
		setBusy(true);
		try {
			await setAttending(event.id, on);
			setCount((n) => n + (on ? 1 : -1));
			if (on) toast(`You're going to ${event.title}`, { action: "Undo", onAction: () => change(false) });
			else toast("Your spot is cancelled");
		} catch {
			toast(on ? "Couldn't reserve your spot. Try again." : "Couldn't cancel your spot. Try again.", { error: true });
		}
		setBusy(false);
	};

	const cancel = async () => {
		const sure = await confirm({
			title: "Cancel your spot?",
			body: event.capacity ? "Your place goes back to someone else." : `You'll no longer be on the list for ${event.title}.`,
			yes: "Cancel my spot", no: "Keep it", danger: true,
		});
		if (sure) change(false);
	};

	let action;
	if (ended) action = <p className="muted">This event has ended{isGoing ? ". You were there." : "."}</p>;
	else if (mine) {
		action = (
			<>
				<Link className="btn" to={`/event/${event.id}/attendees`}><FiUsers aria-hidden="true" /> See who's coming</Link>
				<Link className="btn btn--ghost" to={`/event/${event.id}/edit`}><FiEdit2 aria-hidden="true" /> Edit event</Link>
			</>
		);
	} else if (!user) action = <Link className="btn" to="/login" state={{ from: pathname }}>Log in to reserve</Link>;
	else if (isGoing) {
		action = (
			<>
				<p className="going"><FiCheck aria-hidden="true" /> You're going</p>
				<button type="button" className="btn btn--quiet-danger" onClick={cancel} disabled={busy}>Cancel my spot</button>
			</>
		);
	} else if (spots?.full) action = <p className="muted">Every spot is taken. Check back in case someone cancels.</p>;
	else action = <button type="button" className="btn" onClick={() => change(true)} disabled={busy}>Reserve a spot</button>;

	return (
		<div className="container stack has-cta">
			<Link className="back" to="/"><FiArrowLeft aria-hidden="true" /> All events</Link>

			<div className="event">
				<div className="stack">
					<div>
						<img
							className="event__cover" src={coverOf(event)} alt="" width="800" height="450"
							onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = asset("default-event.svg"); }}
						/>
						<div className="event__head">
							<DateStamp date={event.date} large />
							<div className="stack" style={{ gap: 8 }}>
								<h1>{event.title}</h1>
								<div className="chips">{categoriesOf(event).map((c) => <span key={c} className="tag">{c}</span>)}</div>
							</div>
						</div>
					</div>

					{event.organizer && (
						<Link className="event__host" to={`/organizer/${event.organizer.id}`}>
							<Avatar person={event.organizer} size={44} />
							<span>Hosted by <b>{event.organizer.name}</b></span>
						</Link>
					)}

					<section className="stack" style={{ gap: 10 }}>
						<h2>About this event</h2>
						<p className="prose">{event.description || "The organizer hasn't added a description."}</p>
					</section>
				</div>

				<aside className="ticket" aria-label="Details and booking">
					<p className="ticket__price">{priceLabel(event.price)}</p>
					<dl>
						<div><dt><FiCalendar aria-label="Date" /></dt><dd>{longDate(event.date)}</dd></div>
						<div><dt><FiClock aria-label="Time" /></dt><dd>{clock(event.date)}</dd></div>
						<div><dt><FiMapPin aria-label="Place" /></dt><dd>{event.location}</dd></div>
						<div>
							<dt><FiUsers aria-label="People" /></dt>
							<dd style={{ flex: 1 }}>
								{count} going
								{spots && <small>{spots.full ? "No spots left" : `${spots.text} of ${event.capacity}`}</small>}
								{event.capacity > 0 && <div className="bar" style={{ marginTop: 8 }}><i style={{ width: `${Math.min(100, (count / event.capacity) * 100)}%` }} /></div>}
							</dd>
						</div>
					</dl>
					<div className="ticket__cta">{action}</div>
				</aside>
			</div>

			{similar.length > 0 && (
				<section className="stack">
					<h2>More like this</h2>
					<div className="grid">{similar.map((other) => <EventCard key={other.id} event={other} />)}</div>
				</section>
			)}
		</div>
	);
};

export default EventPage;
