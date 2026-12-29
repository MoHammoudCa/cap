import { useState } from "react";
import { Link } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import Avatar from "../ui/Avatar";

// rows of people. `action` gets a person and returns the button for the right-hand side
const PeopleList = ({ people, action }) => {
	const [search, setSearch] = useState("");
	const words = search.trim().toLowerCase();
	const shown = people.filter((p) => !words || `${p.name} ${p.email || ""}`.toLowerCase().includes(words));

	return (
		<div className="stack" style={{ gap: 14 }}>
			{people.length > 6 && (
				<div className="with-icon">
					<FiSearch size={20} aria-hidden="true" />
					<input className="input" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
						placeholder="Search by name or email" aria-label="Search people" />
				</div>
			)}
			{shown.length ? (
				<ul className="rows">
					{shown.map((person) => (
						<li key={person.id} className="person">
							<Link className="person__who" to={`/organizer/${person.id}`}>
								<Avatar person={person} size={44} />
								<div><b>{person.name}</b>{person.email && <small>{person.email}</small>}</div>
							</Link>
							{action?.(person)}
						</li>
					))}
				</ul>
			) : (
				<p className="muted">Nobody matches "{search}".</p>
			)}
		</div>
	);
};

export default PeopleList;
