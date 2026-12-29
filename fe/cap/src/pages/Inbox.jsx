import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCornerUpLeft } from "react-icons/fi";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMe } from "../context/MeContext";
import MessageDialog from "../components/MessageDialog";
import Avatar from "../ui/Avatar";
import { Empty, Failed, Skeleton } from "../ui/State";
import { useAsync, useTitle } from "../lib/hooks";
import { NOTIFIER_ID, shortDateTime } from "../lib/format";

const Inbox = () => {
	useTitle("Inbox");
	const { user } = useAuth();
	const { refreshUnread } = useMe();
	const [openId, setOpenId] = useState(null);
	const [replyTo, setReplyTo] = useState(null);
	const inbox = useAsync(() => api.get(`/messages/inbox/${user.id}`).then((r) => r.data), [user.id]);

	const open = (message) => {
		setOpenId(openId === message.id ? null : message.id);
		if (message.read) return;
		inbox.setData((list) => list.map((m) => (m.id === message.id ? { ...m, read: true } : m)));
		api.put(`/messages/${message.id}/read`).then(refreshUnread).catch(() => {});
	};

	let body;
	if (inbox.error) body = <Failed what="your messages" onRetry={inbox.reload} />;
	else if (!inbox.data) body = <div className="stack" style={{ gap: 8 }} aria-busy="true"><Skeleton height={64} count={4} /></div>;
	else if (!inbox.data.length) {
		body = <Empty title="No messages yet" action={<Link className="btn" to="/">Find an event</Link>}>Booking confirmations and messages from organizers land here.</Empty>;
	} else {
		body = (
			<ul className="rows">
				{inbox.data.map((message) => {
					const isOpen = openId === message.id;
					const sender = message.sender;
					return (
						<li key={message.id} className={message.read ? "msg--read" : ""}>
							<button type="button" className="msg__head" aria-expanded={isOpen} onClick={() => open(message)}>
								<span className={"msg__dot" + (message.read ? " msg__dot--read" : "")} />
								<Avatar person={sender} size={40} />
								<span className="msg__text">
									<b>{message.title}{!message.read && <span className="sr-only"> (unread)</span>}</b>
									<small>{sender?.name}</small>
								</span>
								<span className="msg__when">{shortDateTime(message.timestamp)}</span>
							</button>
							{isOpen && (
								<div className="msg__body">
									<p className="prose">{message.content}</p>
									{sender && sender.id !== NOTIFIER_ID && (
										<button type="button" className="btn btn--ghost btn--sm" onClick={() => setReplyTo(message)}>
											<FiCornerUpLeft aria-hidden="true" /> Reply to {sender.name}
										</button>
									)}
								</div>
							)}
						</li>
					);
				})}
			</ul>
		);
	}

	const unread = inbox.data?.filter((m) => !m.read).length;

	return (
		<div className="page--narrow"><div className="container stack">
			<div>
				<h1>Inbox</h1>
				{inbox.data?.length > 0 && <p className="muted">{unread ? `${unread} unread` : "You've read everything."}</p>}
			</div>
			{body}
			<MessageDialog
				to={replyTo?.sender} open={Boolean(replyTo)} onClose={() => setReplyTo(null)}
				subject={replyTo ? `Re: ${replyTo.title.replace(/^Re:\s*/i, "")}` : ""}
			/>
		</div></div>
	);
};

export default Inbox;
