import axios from "axios";

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080/api",
	headers: {
		"Content-Type": "application/json",
	},
});

// Request interceptor to add auth token
api.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem("token");
		if (token) {
			config.headers["Authorization"] = `Bearer ${token}`;
		}
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

// Response interceptor to handle 401 errors
api.interceptors.response.use(
	(response) => response,
	(error) => {
		// a wrong password is also a 401, and the login form shows that itself
		if (error.response?.status === 401 && !error.config?.url?.startsWith("/auth/")) {
			localStorage.removeItem("token");
			localStorage.removeItem("user");
			window.location.href = `${import.meta.env.BASE_URL}login`;
		}
		return Promise.reject(error);
	}
);

// the demo build answers requests in the browser, see src/demo
if (import.meta.env.VITE_DEMO) {
	api.defaults.adapter = async (config) => (await import("../demo/server")).answer(config);
}

export default api;
