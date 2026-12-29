import { Link } from "react-router-dom";
import { Empty } from "../ui/State";
import { useTitle } from "../lib/hooks";

const NotFound = () => {
	useTitle("Page not found");
	return (
		<div className="container">
			<Empty title="There's nothing at this address" action={<Link className="btn" to="/">See all events</Link>}>
				The link may be old, or the event may have been removed.
			</Empty>
		</div>
	);
};

export default NotFound;
