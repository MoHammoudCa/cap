const DemoNote = () => {
	const reset = () => {
		Object.keys(sessionStorage).filter((k) => k.startsWith("funlb.")).forEach((k) => sessionStorage.removeItem(k));
		window.location.href = import.meta.env.BASE_URL;
	};

	return (
		<div
			className="small text-white px-3 py-1"
			style={{ position: "fixed", left: 12, bottom: 12, zIndex: 1050, background: "#234", borderRadius: 10, maxWidth: "calc(100vw - 24px)" }}
		>
			Demo with made-up events.{" "}
			<button type="button" onClick={reset} className="btn btn-link btn-sm p-0 text-white" style={{ textDecoration: "underline", verticalAlign: "baseline", display: "inline", width: "auto", margin: 0 }}>
				Start over
			</button>
			{" · "}
			<a href="https://github.com/MoHammoudCa/cap" className="text-white" style={{ textDecoration: "underline" }}>Code</a>
		</div>
	);
};

export default DemoNote;
