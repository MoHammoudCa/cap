import { createContext, useContext, useState } from "react";
import { login as loginApi, register as registerApi, getCurrentUser } from "../api/auth";

const AuthContext = createContext();

const remember = (response) => {
	const user = { id: response.id, name: response.name, email: response.email, role: response.role };
	localStorage.setItem("token", response.token);
	localStorage.setItem("user", JSON.stringify(user));
	return user;
};

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(getCurrentUser);

	const login = async (email, password) => {
		const signedIn = remember(await loginApi(email, password));
		setUser(signedIn);
		return signedIn;
	};

	const register = async (details) => {
		const signedIn = remember(await registerApi(details));
		setUser(signedIn);
		return signedIn;
	};

	const logout = () => {
		localStorage.removeItem("token");
		localStorage.removeItem("user");
		setUser(null);
	};

	return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
