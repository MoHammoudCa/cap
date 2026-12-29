export const Empty = ({ title, children, action }) => (
	<div className="state">
		<h2>{title}</h2>
		{children && <p>{children}</p>}
		{action}
	</div>
);

export const Failed = ({ what = "this page", onRetry }) => (
	<div className="state" role="alert">
		<h2>Couldn't load {what}</h2>
		<p>Check your connection and try again.</p>
		{onRetry && <button type="button" className="btn" onClick={onRetry}>Try again</button>}
	</div>
);

export const Skeleton = ({ height = 120, count = 1 }) =>
	Array.from({ length: count }, (_, i) => <div key={i} className="skel" style={{ height }} aria-hidden="true" />);
