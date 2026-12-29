const Logo = ({ size = 30 }) => (
	<svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
		<rect width="32" height="32" rx="9" fill="#ffc83a" />
		<g fill="#15252b">
			<circle cx="10" cy="10" r="2.8" /><circle cx="22" cy="10" r="2.8" /><circle cx="16" cy="16" r="2.8" />
			<circle cx="10" cy="22" r="2.8" /><circle cx="22" cy="22" r="2.8" />
		</g>
	</svg>
);

export default Logo;
