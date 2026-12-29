import { useEffect, useState } from "react";

// runs `load` on mount and whenever deps change. reload() runs it again, setData() patches the result
export function useAsync(load, deps = []) {
	const [state, setState] = useState({ loading: true });
	const [run, setRun] = useState(0);

	useEffect(() => {
		let current = true;
		setState((s) => ({ ...s, loading: true, error: null }));
		load()
			.then((data) => current && setState({ data, loading: false }))
			.catch((error) => current && setState({ error, loading: false }));
		return () => { current = false; };
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [...deps, run]);

	return {
		...state,
		reload: () => setRun((n) => n + 1),
		setData: (change) => setState((s) => ({ ...s, data: typeof change === "function" ? change(s.data) : change })),
	};
}

export function useTitle(title) {
	useEffect(() => {
		document.title = title ? `${title} | FunLB` : "FunLB";
	}, [title]);
}
