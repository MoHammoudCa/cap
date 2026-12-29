const DemoNote = () => {
	const reset = () => {
		Object.keys(sessionStorage).filter((k) => k.startsWith("funlb.")).forEach((k) => sessionStorage.removeItem(k));
		window.location.href = import.meta.env.BASE_URL;
	};

	return (
		<p className="demo-note">
			Demo with made-up events. <button type="button" onClick={reset}>Start over</button> or{" "}
			<a href="https://github.com/MoHammoudCa/cap">see the code</a>.
		</p>
	);
};

export default DemoNote;
