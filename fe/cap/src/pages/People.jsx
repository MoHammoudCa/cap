import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PeopleList from "../components/PeopleList";
import { useFeedback } from "../ui/feedback";
import { Empty, Failed, Skeleton } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

const TEXT = {
	followers: {
		title: "Your followers", button: "Remove", done: (name) => `${name} no longer follows you`,
		empty: ["No followers yet", "People who follow you hear about every event you post."],
	},
	following: {
		title: "People you follow", button: "Unfollow", done: (name) => `You unfollowed ${name}`,
		empty: ["You don't follow anyone yet", "Follow an organizer from their page to hear about their next event."],
	},
};

// your own followers, or the people you follow
const People = ({ kind }) => {
	const text = TEXT[kind];
	useTitle(text.title);
	const { user } = useAuth();
	const { toast, confirm } = useFeedback();

	const people = useAsync(async () => {
		const { data: ids } = await api.get(`/follows/${kind}/${user.id}`);
		return Promise.all(ids.map((id) => api.get(`/users/${id}`).then((r) => r.data)));
	}, [kind, user.id]);

	const remove = async (person) => {
		if (kind === "followers") {
			const sure = await confirm({ title: `Remove ${person.name}?`, body: "They stop hearing about your events. They can follow you again.", yes: "Remove follower", danger: true });
			if (!sure) return;
		}
		const params = kind === "followers" ? { followerId: person.id, followedId: user.id } : { followerId: user.id, followedId: person.id };
		try {
			await api.delete("/follows", { params });
			people.setData((list) => list.filter((p) => p.id !== person.id));
			toast(text.done(person.name));
		} catch {
			toast("Couldn't do that. Try again.", { error: true });
		}
	};

	let body;
	if (people.error) body = <Failed what="the list" onRetry={people.reload} />;
	else if (!people.data) body = <div className="stack" style={{ gap: 8 }} aria-busy="true"><Skeleton height={68} count={3} /></div>;
	else if (!people.data.length) body = <Empty title={text.empty[0]} action={<Link className="btn" to="/">Browse events</Link>}>{text.empty[1]}</Empty>;
	else {
		body = <PeopleList people={people.data} action={(person) => (
			<button type="button" className="btn btn--ghost btn--sm" onClick={() => remove(person)}>
				{text.button}<span className="sr-only"> {person.name}</span>
			</button>
		)} />;
	}

	return (
		<div className="page--narrow"><div className="container stack">
			<div>
				<Link className="back" to="/profile"><FiArrowLeft aria-hidden="true" /> Your profile</Link>
				<h1>{text.title}</h1>
			</div>
			{body}
		</div></div>
	);
};

export default People;
