import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCamera, FiLogOut } from "react-icons/fi";
import api from "../api/axios";
import { uploadImage } from "../api/images";
import { useAuth } from "../context/AuthContext";
import EventGrid from "../components/EventGrid";
import { useFeedback } from "../ui/feedback";
import Avatar from "../ui/Avatar";
import { Empty, Failed, Skeleton } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";

const Profile = () => {
	useTitle("Your profile");
	const { user, logout } = useAuth();
	const { toast } = useFeedback();
	const [uploading, setUploading] = useState(false);

	const profile = useAsync(async () => {
		const get = (path) => api.get(path).then((r) => r.data);
		const [me, followers, following, liked, attended, upcoming] = await Promise.all([
			get(`/users/${user.id}`), get(`/follows/followers/${user.id}`), get(`/follows/following/${user.id}`),
			get(`/likes/user/${user.id}`), get(`/attendees/user/${user.id}/ended/count`), get(`/attendees/user/${user.id}/upcoming`),
		]);
		return {
			me, followers: followers.length, following: following.length, liked: liked.length, attended,
			upcoming: upcoming.map((a) => a.event).sort((a, b) => new Date(a.date) - new Date(b.date)),
		};
	}, [user.id]);

	const changePhoto = async (e) => {
		const file = e.target.files[0];
		e.target.value = "";
		if (!file) return;
		if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
			return toast("Choose a picture under 5 MB.", { error: true });
		}
		setUploading(true);
		try {
			const profilePicture = await uploadImage(file);
			const { data } = await api.put(`/users/${user.id}`, { name: profile.data.me.name, profilePicture });
			profile.setData((p) => ({ ...p, me: data }));
			toast("Profile picture updated");
		} catch {
			toast("Couldn't update your picture. Try again.", { error: true });
		}
		setUploading(false);
	};

	if (profile.error) return <div className="container"><Failed what="your profile" onRetry={profile.reload} /></div>;
	if (!profile.data) return <div className="container stack" aria-busy="true"><Skeleton height={230} /><Skeleton height={300} /></div>;
	const { me, upcoming } = profile.data;

	const stat = (to, number, label) => <Link to={to}><b>{number}</b><span>{label}</span></Link>;

	return (
		<div className="container stack">
			<section className="panel">
				<div className="who">
					<div className="photo">
						<Avatar person={me} size={96} />
						<label>
							<FiCamera aria-hidden="true" />
							<span className="sr-only">{uploading ? "Uploading your picture" : "Change your picture"}</span>
							<input className="sr-only" type="file" accept="image/*" onChange={changePhoto} disabled={uploading} />
						</label>
					</div>
					<div className="who__text">
						<h1>{me.name}</h1>
						<p className="muted">{me.email}</p>
					</div>
					<button type="button" className="btn btn--ghost" onClick={logout}><FiLogOut aria-hidden="true" /> Log out</button>
				</div>
				<nav className="stats" aria-label="Your activity">
					{stat(`/user/${user.id}/followers`, profile.data.followers, "Followers")}
					{stat(`/user/${user.id}/following`, profile.data.following, "Following")}
					{stat(`/user/${user.id}/liked-events`, profile.data.liked, "Liked events")}
					{stat(`/user/${user.id}/attended-events`, profile.data.attended, "Attended")}
				</nav>
			</section>

			<section className="stack">
				<h2>You're going to</h2>
				<EventGrid events={upcoming} empty={
					<Empty title="Nothing booked yet" action={<Link className="btn" to="/">Find an event</Link>}>
						Events you reserve a spot for show up here.
					</Empty>
				} />
			</section>
		</div>
	);
};

export default Profile;
