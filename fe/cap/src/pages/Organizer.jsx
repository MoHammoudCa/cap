import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { FiMail, FiUserCheck, FiUserPlus } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import EventGrid from "../components/EventGrid";
import Filters, { useEventFilters } from "../components/Filters";
import MessageDialog from "../components/MessageDialog";
import { useFeedback } from "../ui/feedback";
import Avatar from "../ui/Avatar";
import { Empty, Failed, Skeleton } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

const Organizer = () => {
	const { id } = useParams();
	const { pathname } = useLocation();
	const { user } = useAuth();
	const { toast } = useFeedback();
	const [following, setFollowing] = useState(false);
	const [followers, setFollowers] = useState(0);
	const [writing, setWriting] = useState(false);
	const isMe = user?.id === id;

	const page = useAsync(async () => {
		const get = (path, config) => api.get(path, config).then((r) => r.data);
		const [person, events, count, status] = await Promise.all([
			get(`/users/${id}`), get(`/events/user/${id}`), get(`/follows/count/${id}`),
			user && !isMe ? get("/follows/status", { params: { followerId: user.id, followedId: id } }) : { isFollowing: false },
		]);
		return { person, events, count: count.count, isFollowing: status.isFollowing };
	}, [id, user?.id]);

	useTitle(page.data?.person.name);
	useEffect(() => {
		if (page.data) { setFollowers(page.data.count); setFollowing(page.data.isFollowing); }
	}, [page.data]);

	const { shown, active, clear, filters } = useEventFilters(page.data?.events, "all");

	const toggleFollow = async () => {
		const on = !following;
		setFollowing(on);
		setFollowers((n) => n + (on ? 1 : -1));
		try {
			if (on) await api.post("/follows", { followerId: user.id, followedId: id });
			else await api.delete("/follows", { params: { followerId: user.id, followedId: id } });
		} catch {
			setFollowing(!on);
			setFollowers((n) => n - (on ? 1 : -1));
			toast("Couldn't save that. Try again.", { error: true });
		}
	};

	if (page.error?.response?.status === 404) {
		return <div className="container"><Empty title="This person isn't here" action={<Link className="btn" to="/">See all events</Link>} /></div>;
	}
	if (page.error) return <div className="container"><Failed what="this page" onRetry={page.reload} /></div>;
	if (!page.data) return <div className="container stack" aria-busy="true"><Skeleton height={140} /><Skeleton height={300} /></div>;
	const { person, events } = page.data;

	return (
		<div className="container stack">
			<section className="panel who">
				<Avatar person={person} size={88} />
				<div className="who__text">
					<h1>{person.name}</h1>
					<p className="muted">{followers} {followers === 1 ? "follower" : "followers"}, {events.length} {events.length === 1 ? "event" : "events"}</p>
				</div>
				<div className="who__actions">
					{isMe && <Link className="btn btn--ghost" to="/profile">Go to your profile</Link>}
					{!user && <Link className="btn" to="/login" state={{ from: pathname }}>Log in to follow</Link>}
					{user && !isMe && (
						<>
							<button type="button" className={"btn" + (following ? " btn--ghost" : "")} aria-pressed={following} onClick={toggleFollow}>
								{following ? <><FiUserCheck aria-hidden="true" /> Following</> : <><FiUserPlus aria-hidden="true" /> Follow</>}
							</button>
							<button type="button" className="btn btn--ghost" onClick={() => setWriting(true)}><FiMail aria-hidden="true" /> Message</button>
						</>
					)}
				</div>
			</section>

			<section className="stack">
				<h2>Events by {person.name}</h2>
				{events.length > 6 && <Filters {...filters} />}
				<EventGrid events={shown} empty={active || events.length ? (
					<Empty title="Nothing matches" action={<button type="button" className="btn btn--ghost" onClick={clear}>Clear the filters</button>} />
				) : (
					<Empty title="No events yet">{person.name} hasn't posted anything so far.</Empty>
				)} />
			</section>

			<MessageDialog to={person} open={writing} onClose={() => setWriting(false)} />
		</div>
	);
};

export default Organizer;
