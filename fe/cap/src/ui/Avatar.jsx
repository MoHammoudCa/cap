const COLORS = ["#c2571a", "#3d6b35", "#5e548e", "#1f6f8b", "#b23a5b", "#7a5c12", "#0a6c6c"];

// a person's picture, or their initials on a colour picked from their name
const Avatar = ({ person, size = 40 }) => {
	const name = person?.name || "?";
	const picture = person?.profilePicture;
	const style = { "--s": `${size}px` };

	// older accounts have a placeholder text here instead of a link
	if (picture && /^(https?:|data:|\/)/.test(picture)) {
		return <img className="avatar" style={style} src={picture} alt="" width={size} height={size} />;
	}
	const initials = name.split(/\s+/).map((word) => word[0]).slice(0, 2).join("").toUpperCase();
	const color = COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length];
	return <span className="avatar" style={{ ...style, background: color }} aria-hidden="true">{initials}</span>;
};

export default Avatar;
