import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { FiHome, FiCalendar, FiPlus, FiMail, FiUser, FiInfo, FiLogIn } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useMe } from "../../context/MeContext";
import Avatar from "../../ui/Avatar";
import Logo from "../../ui/Logo";
import DemoNote from "../../demo/DemoNote";

const Unread = ({ count }) =>
	count > 0 && <span className="count" aria-label={`${count} unread`}>{count}</span>;

const Shell = () => {
	const { user } = useAuth();
	const { unread } = useMe();
	const { pathname } = useLocation();

	useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

	return (
		<div className="app">
			<a className="skip" href="#main">Skip to content</a>
			{import.meta.env.VITE_DEMO && <DemoNote />}

			<header className="topbar">
				<div className="container topbar__in">
					<Link className="brand" to="/"><Logo /> FunLB</Link>
					<nav className="nav" aria-label="Main">
						<NavLink to="/" end>Home</NavLink>
						{user && <NavLink to="/my-events">My events</NavLink>}
						{user && <NavLink to="/inbox">Inbox <Unread count={unread} /></NavLink>}
						<NavLink to="/about">About</NavLink>
					</nav>
					<div className="topbar__end">
						{user ? (
							<>
								<Link className="btn btn--create" to="/add-event"><FiPlus aria-hidden="true" /> Create event</Link>
								<Link to="/profile" aria-label="Your profile"><Avatar person={user} /></Link>
							</>
						) : (
							<Link className="btn" to="/login">Log in</Link>
						)}
					</div>
				</div>
			</header>

			<main id="main" className="page">
				<Outlet />
			</main>

			<footer className="footer">
				<div className="container footer__in">
					<p>FunLB. Events around Lebanon. Beirut, {new Date().getFullYear()}.</p>
					<ul>
						<li><Link to="/">Browse events</Link></li>
						<li><Link to="/add-event">Host an event</Link></li>
						<li><Link to="/about">About</Link></li>
						<li><a href="mailto:info@funlb.com">info@funlb.com</a></li>
						{!import.meta.env.VITE_DEMO && <li><a href="tel:+96170554528">+961 70 554 528</a></li>}
					</ul>
				</div>
			</footer>

			<nav className="tabbar" aria-label="Main, phone">
				<NavLink to="/" end><FiHome size={22} aria-hidden="true" />Home</NavLink>
				{user ? (
					<>
						<NavLink to="/my-events"><FiCalendar size={22} aria-hidden="true" />My events</NavLink>
						<NavLink to="/add-event" className="tab--create" aria-label="Create event">
							<span><FiPlus size={24} aria-hidden="true" /></span>
						</NavLink>
						<NavLink to="/inbox"><FiMail size={22} aria-hidden="true" />Inbox<Unread count={unread} /></NavLink>
						<NavLink to="/profile"><FiUser size={22} aria-hidden="true" />Profile</NavLink>
					</>
				) : (
					<>
						<NavLink to="/about"><FiInfo size={22} aria-hidden="true" />About</NavLink>
						<NavLink to="/login"><FiLogIn size={22} aria-hidden="true" />Log in</NavLink>
					</>
				)}
			</nav>
		</div>
	);
};

export default Shell;
