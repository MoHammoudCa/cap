import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import Dialog from "./Dialog";

const Feedback = createContext();

// toast("Saved"), toast("Couldn't save", { error: true }), toast("You're going", { action: "Undo", onAction })
// confirm({ title, body, yes, danger }) resolves to true or false
export const FeedbackProvider = ({ children }) => {
	const [toasts, setToasts] = useState([]);
	const [question, setQuestion] = useState(null);
	const answer = useRef(null);
	const nextId = useRef(1);

	const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

	const toast = useCallback((text, options = {}) => {
		const id = nextId.current++;
		// one at a time, so an old Undo can't sit under a newer message
		setToasts([{ id, text, ...options }]);
		setTimeout(() => dismiss(id), options.action ? 7000 : 4000);
	}, [dismiss]);

	const confirm = useCallback((q) => new Promise((resolve) => {
		answer.current = resolve;
		setQuestion(q);
	}), []);

	const close = (value) => {
		answer.current?.(value);
		answer.current = null;
		setQuestion(null);
	};

	const value = useMemo(() => ({ toast, confirm }), [toast, confirm]);

	return (
		<Feedback.Provider value={value}>
			{children}

			<div className="toasts" role="status" aria-live="polite">
				{toasts.map((t) => (
					<div key={t.id} className={"toast" + (t.error ? " toast--error" : "")}>
						<span>{t.text}</span>
						{t.action && (
							<button type="button" onClick={() => { dismiss(t.id); t.onAction(); }}>{t.action}</button>
						)}
					</div>
				))}
			</div>

			<Dialog open={Boolean(question)} onClose={() => close(false)} title={question?.title}>
				{question?.body && <p className="muted">{question.body}</p>}
				<div className="dlg__actions">
					<button type="button" className="btn btn--ghost" onClick={() => close(false)}>{question?.no || "Cancel"}</button>
					<button type="button" className={"btn" + (question?.danger ? " btn--danger" : "")} onClick={() => close(true)}>
						{question?.yes}
					</button>
				</div>
			</Dialog>
		</Feedback.Provider>
	);
};

export const useFeedback = () => useContext(Feedback);
