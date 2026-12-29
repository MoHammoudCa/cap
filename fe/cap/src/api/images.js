import api from "./axios";

// the backend passes the picture on to imgBB, so the key never reaches the browser
export const uploadImage = async (file) => {
	const formData = new FormData();
	formData.append("image", file);
	const response = await api.post("/images", formData, {
		headers: { "Content-Type": "multipart/form-data" },
	});
	return response.data.url;
};
