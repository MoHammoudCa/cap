import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useFeedback } from "../ui/feedback";
import Dialog from "../ui/Dialog";

const MessageForm = ({ to, subject, onClose }) => {
	const { user } = useAuth();
	const { toast } = useFeedback();
	const [title, setTitle] = useState(subject);
	const [content, setContent] = useState("");
	const [problem, setProblem] = useState("");
	const [sending, setSending] = useState(false);

	const send = async (e) => {
		e.preventDefault();
		if (!title.trim() || !content.trim()) return setProblem("Write a subject and a message.");
		setSending(true);
		try {
			await api.post("/messages", { senderId: user.id, recipientId: to.id, title: title.trim(), content: content.trim() });
			toast(`Message sent to ${to.name}`);
			onClose();
		} catch {
			setProblem("Couldn't send the message. Try again.");
			setSending(false);
		}
	};

	return (
		<form className="form" style={{ gap: 14 }} onSubmit={send}>
			{problem && <p className="notice" role="alert">{problem}</p>}
			<div className="field">
				<label htmlFor="msg-title">Subject</label>
				<input id="msg-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
			</div>
			<div className="field">
				<label htmlFor="msg-content">Message</label>
				<textarea id="msg-content" className="textarea" value={content} onChange={(e) => setContent(e.target.value)} />
			</div>
			<div className="dlg__actions">
				<button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
				<button type="submit" className="btn" disabled={sending}>{sending ? "Sending..." : "Send message"}</button>
			</div>
		</form>
	);
};

const MessageDialog = ({ to, subject = "", open, onClose }) => (
	<Dialog open={open} onClose={onClose} title={`Message ${to?.name || ""}`}>
		<MessageForm to={to} subject={subject} onClose={onClose} />
	</Dialog>
);

export default MessageDialog;
