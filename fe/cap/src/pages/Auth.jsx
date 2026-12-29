import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiCheck, FiCircle, FiEye, FiEyeOff } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import Logo from "../ui/Logo";
import { useFeedback } from "../ui/feedback";
import { useTitle } from "../lib/hooks";
import { errorText } from "../lib/format";

const RULES = [
	["At least 8 characters", /.{8,}/],
	["An uppercase letter", /[A-Z]/],
	["A lowercase letter", /[a-z]/],
	["A number", /[0-9]/],
	["A symbol, like ! or #", /[^A-Za-z0-9]/],
];
const demo = import.meta.env.VITE_DEMO;

// /login and /signup are the same page with a different form
const Auth = ({ mode }) => {
	const signup = mode === "signup";
	useTitle(signup ? "Sign up" : "Log in");
	const { user, login, register } = useAuth();
	const { toast } = useFeedback();
	const navigate = useNavigate();
	const from = useLocation().state?.from || "/";

	const [name, setName] = useState("");
	const [email, setEmail] = useState(demo ? "demo@example.com" : "");
	const [password, setPassword] = useState(demo ? "demo" : "");
	const [show, setShow] = useState(false);
	const [errors, setErrors] = useState({});
	const [busy, setBusy] = useState(false);

	if (user && !busy) return <Navigate to={from} replace />;

	const submit = async (e) => {
		e.preventDefault();
		const found = {};
		if (signup && !name.trim()) found.name = "Enter your name.";
		if (!/^\S+@\S+\.\S+$/.test(email)) found.email = "Enter an email address, like name@example.com.";
		if (!password) found.password = "Enter your password.";
		else if (signup && !demo && RULES.some(([, rule]) => !rule.test(password))) found.password = "Your password is missing something from the list below.";
		setErrors(found);
		const first = Object.keys(found)[0];
		if (first) return document.getElementById(first)?.focus();

		setBusy(true);
		try {
			const who = signup ? await register({ name: name.trim(), email, password }) : await login(email, password);
			toast(signup ? `Welcome to FunLB, ${who.name}` : `Welcome back, ${who.name}`);
			navigate(from, { replace: true });
		} catch (error) {
			setErrors({ form: errorText(error, signup ? "Couldn't create your account. Try again." : "Couldn't log you in. Try again.") });
			setBusy(false);
		}
	};

	const invalid = (field) => ({ "aria-invalid": Boolean(errors[field]), "aria-describedby": errors[field] ? `${field}-error` : undefined });
	const problem = (field) => errors[field] && <span id={`${field}-error`} className="field__error">{errors[field]}</span>;

	return (
		<div className="container">
			<div className="auth">
				<div className="auth__art" aria-hidden="true">
					<span className="brand"><Logo /> FunLB</span>
					<div>
					<div className="auth__stamps">
						<span className="stamp stamp--lg"><b>4</b><span>Fri</span></span>
						<span className="stamp stamp--lg"><b>5</b><span>Sat</span></span>
						<span className="stamp stamp--lg"><b>6</b><span>Sun</span></span>
					</div>
					<p>Your weekend starts here.</p>
					</div>
				</div>

				<form className="auth__form" onSubmit={submit} noValidate>
					<div>
						<h1>{signup ? "Create your account" : "Log in"}</h1>
						<p className="muted" style={{ marginTop: 6 }}>
							{signup ? "Already have one? " : "New here? "}
							<Link className="link" to={signup ? "/login" : "/signup"} state={{ from }}>{signup ? "Log in" : "Create an account"}</Link>
						</p>
					</div>

					{demo && <p className="field__hint">This is the demo. Press the button and you're in, whatever you type.</p>}
					{errors.form && <p className="notice" role="alert">{errors.form}</p>}

					{signup && (
						<div className="field">
							<label htmlFor="name">Name</label>
							<input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" {...invalid("name")} />
							{problem("name")}
						</div>
					)}
					<div className="field">
						<label htmlFor="email">Email</label>
						<input id="email" className="input" type="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)}
							autoComplete="email" spellCheck="false" {...invalid("email")} />
						{problem("email")}
					</div>
					<div className="field">
						<label htmlFor="password">Password</label>
						<div className="with-button">
							<input id="password" className="input" type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
								autoComplete={signup ? "new-password" : "current-password"} {...invalid("password")} />
							<button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}>
								{show ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
							</button>
						</div>
						{problem("password")}
						{signup && !demo && (
							<ul className="rules" aria-label="Your password needs">
								{RULES.map(([label, rule]) => {
									const ok = rule.test(password);
									return <li key={label} data-ok={ok}>{ok ? <FiCheck aria-hidden="true" /> : <FiCircle aria-hidden="true" />}{label}<span className="sr-only">{ok ? ", done" : ", missing"}</span></li>;
								})}
							</ul>
						)}
					</div>

					<button type="submit" className="btn btn--block" disabled={busy}>
						{busy ? "One moment..." : signup ? "Create account" : "Log in"}
					</button>
				</form>
			</div>
		</div>
	);
};

export default Auth;
