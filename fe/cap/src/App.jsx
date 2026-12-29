import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Shell from "./components/layout/Shell";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import Home from "./pages/Home";
import EventPage from "./pages/EventPage";
import Organizer from "./pages/Organizer";
import About from "./pages/About";
import Auth from "./pages/Auth";
import AddEvent from "./pages/AddEvent";
import EditEvent from "./pages/EditEvent";
import MyEvents from "./pages/MyEvents";
import Profile from "./pages/Profile";
import Inbox from "./pages/Inbox";
import People from "./pages/People";
import SavedEvents from "./pages/SavedEvents";
import Attendees from "./pages/Attendees";
import NotFound from "./pages/NotFound";

const App = () => (
	// on GitHub Pages the site sits under /cap/
	<Router basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
		<Routes>
			<Route element={<Shell />}>
				<Route path="/" element={<Home />} />
				<Route path="/event/:id" element={<EventPage />} />
				<Route path="/photo/:id" element={<EventPage />} />
				<Route path="/organizer/:id" element={<Organizer />} />
				<Route path="/about" element={<About />} />
				<Route path="/login" element={<Auth mode="login" />} />
				<Route path="/signup" element={<Auth mode="signup" />} />

				<Route element={<ProtectedRoute />}>
					<Route path="/add-event" element={<AddEvent />} />
					<Route path="/event/:id/edit" element={<EditEvent />} />
					<Route path="/event/:id/attendees" element={<Attendees />} />
					<Route path="/my-events" element={<MyEvents />} />
					<Route path="/profile" element={<Profile />} />
					<Route path="/inbox" element={<Inbox />} />
					<Route path="/user/:id/followers" element={<People kind="followers" />} />
					<Route path="/user/:id/following" element={<People kind="following" />} />
					<Route path="/user/:id/liked-events" element={<SavedEvents kind="liked" />} />
					<Route path="/user/:id/attended-events" element={<SavedEvents kind="attended" />} />
				</Route>

				<Route path="/logout" element={<Navigate to="/profile" replace />} />
				<Route path="*" element={<NotFound />} />
			</Route>
		</Routes>
	</Router>
);

export default App;
