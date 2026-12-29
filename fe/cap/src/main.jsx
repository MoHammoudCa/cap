import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/figtree";
import "./styles/ui.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { MeProvider } from "./context/MeContext.jsx";
import { FeedbackProvider } from "./ui/feedback.jsx";
import { startDemo } from "./demo/session";

if (import.meta.env.VITE_DEMO) startDemo();

createRoot(document.getElementById("root")).render(
	<StrictMode>
		<AuthProvider>
			<MeProvider>
				<FeedbackProvider>
					<App />
				</FeedbackProvider>
			</MeProvider>
		</AuthProvider>
	</StrictMode>
);
