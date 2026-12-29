import { format } from "date-fns";

// the yellow calendar tile. The date is always written out next to it too, so this one is decoration.
// The year only shows on events from past years
const DateStamp = ({ date, large }) => {
	if (!date) return null;
	const d = new Date(date);
	return (
		<span className={"stamp" + (large ? " stamp--lg" : "")} aria-hidden="true">
			<b>{format(d, "d")}</b>
			<span>{format(d, "MMM")}</span>
			{d.getFullYear() < new Date().getFullYear() && <small>{d.getFullYear()}</small>}
		</span>
	);
};

export default DateStamp;
