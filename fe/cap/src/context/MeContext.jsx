import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "./AuthContext";

const MeContext = createContext();

const flip = (set, id, on) => {
	const next = new Set(set);
	if (on) next.add(id); else next.delete(id);
	return next;
};

// What the signed-in person liked and reserved, and how many unread messages they have.
// Asked once here, so every card on a page doesn't have to ask for itself.
export const MeProvider = ({ children }) => {
	const { user } = useAuth();
	const [liked, setLiked] = useState(new Set());
	const [going, setGoing] = useState(new Set());
	const [unread, setUnread] = useState(0);
	const [ready, setReady] = useState(false);

	const refreshUnread = useCallback(async () => {
		if (!user) return setUnread(0);
		const { data } = await api.get(`/messages/unread-count/${user.id}`);
		setUnread(Number(data) || 0);
	}, [user]);

	useEffect(() => {
		if (!user) {
			setLiked(new Set());
			setGoing(new Set());
			setUnread(0);
			setReady(true);
			return;
		}
		setReady(false);
		Promise.all([
			api.get(`/likes/user/${user.id}`),
			api.get(`/attendees/user/${user.id}/upcoming`),
			api.get(`/attendees/user/${user.id}/ended`),
		]).then(([likes, upcoming, ended]) => {
			setLiked(new Set(likes.data));
			setGoing(new Set([...upcoming.data, ...ended.data].map((a) => a.event.id)));
		}).catch(() => { /* cards still work, they just start un-liked */ }).finally(() => setReady(true));
		refreshUnread().catch(() => {});
	}, [user, refreshUnread]);

	// both show the change straight away and put it back if the request fails
	const toggleLike = async (eventId) => {
		const on = !liked.has(eventId);
		const params = { userId: user.id, eventId };
		setLiked((set) => flip(set, eventId, on));
		try {
			if (on) await api.post("/likes", null, { params });
			else await api.delete("/likes", { params });
		} catch (error) {
			setLiked((set) => flip(set, eventId, !on));
			throw error;
		}
	};

	const setAttending = async (eventId, on) => {
		const params = { userId: user.id, eventId };
		if (on) await api.post("/attendees", null, { params });
		else await api.delete("/attendees", { params });
		setGoing((set) => flip(set, eventId, on));
		if (on) refreshUnread().catch(() => {}); // a confirmation lands in the inbox
	};

	return (
		<MeContext.Provider value={{ ready, liked, going, unread, toggleLike, setAttending, refreshUnread }}>
			{children}
		</MeContext.Provider>
	);
};

export const useMe = () => useContext(MeContext);
