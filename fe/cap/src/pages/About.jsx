import { Link } from "react-router-dom";
import { FiCheck } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import { useTitle } from "../lib/hooks";

const GOING_OUT = [
	"Search events by name, place or category.",
	"Reserve a spot in one tap. A confirmation lands in your inbox.",
	"Like an event to find it again later.",
	"Follow an organizer and hear about their next event.",
];
const HOSTING = [
	"Post an event in about a minute.",
	"See who's coming and manage the list.",
	"Your followers are told when you post.",
	"Everyone who reserved is told when you change or cancel an event.",
];

const List = ({ items }) => (
	<ul>{items.map((item) => <li key={item}><FiCheck aria-hidden="true" /><span>{item}</span></li>)}</ul>
);

const About = () => {
	useTitle("About");
	const { user } = useAuth();

	return (
		<div className="container">
			<div className="about">
				<header className="hero">
					<h1>Find something to do. Bring people to what you do.</h1>
					<p>
						Events in Lebanon are announced in a hundred different places: stories, group chats, posters.
						FunLB puts them on one page, and lets you save your spot while you're there.
					</p>
				</header>

				<div className="about__cols">
					<section className="panel stack" style={{ gap: 14 }}>
						<h2>If you're going out</h2>
						<List items={GOING_OUT} />
					</section>
					<section className="panel stack" style={{ gap: 14 }}>
						<h2>If you're hosting</h2>
						<List items={HOSTING} />
					</section>
				</div>

				<section className="founder">
					<img className="avatar" style={{ "--s": "72px" }} src="https://i.ibb.co/9mWLbrWL/My-Pic-zoomed.jpg" alt="" width="72" height="72" loading="lazy" />
					<p>FunLB was started in 2024 by <b>Mohammad Hammoud</b>, to make it easier to find out what's on around the country.</p>
				</section>

				<div>
					{user
						? <Link className="btn" to="/">Find an event</Link>
						: <Link className="btn" to="/signup">Create an account</Link>}
				</div>
			</div>
		</div>
	);
};

export default About;
