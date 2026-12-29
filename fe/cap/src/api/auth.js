import api from "./axios";

export const login = async (email, password) => {
	try {
		return (await api.post("/auth/signin", { email, password })).data;
	} catch (error) {
		throw error.response?.data || error;
	}
};

export const register = async (details) => {
	try {
		return (await api.post("/auth/signup", details)).data;
	} catch (error) {
		throw error.response?.data || error;
	}
};

export const getCurrentUser = () => {
	try {
		return JSON.parse(localStorage.getItem("user"));
	} catch {
		return null;
	}
};
