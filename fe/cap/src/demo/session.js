// The demo opens signed in as a made-up person. Logging out works until the tab is closed.
const STARTED = "funlb.demo.started";

export const demoUser = { id: "me", name: "Demo User", email: "demo@example.com", role: "USER" };

export const startDemo = () => {
	if (sessionStorage.getItem(STARTED)) return;
	sessionStorage.setItem(STARTED, "1");
	localStorage.setItem("token", "demo");
	localStorage.setItem("user", JSON.stringify(demoUser));
};
