import { useEffect, useRef } from "react";

// the browser's own <dialog>: it traps focus, closes on Escape and gives focus back afterwards
const Dialog = ({ open, onClose, title, children }) => {
	const ref = useRef(null);

	useEffect(() => {
		const dialog = ref.current;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	}, [open]);

	return (
		<dialog
			ref={ref}
			className="dlg"
			aria-labelledby="dlg-title"
			onClose={onClose}
			onClick={(e) => e.target === ref.current && onClose()}
		>
			{open && (
				<div className="dlg__in">
					<h2 id="dlg-title">{title}</h2>
					{children}
				</div>
			)}
		</dialog>
	);
};

export default Dialog;
