import { format } from "date-fns";

export const CATEGORIES = ["Music", "Sports", "Arts", "Business", "Food", "Technology", "Education", "Health", "Other"];

// the account the backend sends notifications from (see NotifierAccount.java)
export const NOTIFIER_ID = "12c93775-2273-4b80-8fa7-ac4e03deb396";

export const asset = (path) => import.meta.env.BASE_URL + path;
export const coverOf = (event) => event.image || asset("default-event.svg");

export const categoriesOf = (event) =>
	Array.isArray(event.categories)
		? event.categories
		: String(event.categories || "").split(",").map((c) => c.trim()).filter(Boolean);

export const hasEnded = (event) => Boolean(event.date) && new Date(event.date) < new Date();

export const dayAndTime = (date) => format(new Date(date), "EEEE, h:mm a");
export const longDate = (date) => format(new Date(date), "EEEE, MMMM d, yyyy");
export const clock = (date) => format(new Date(date), "h:mm a");
export const shortDateTime = (date) => format(new Date(date), "MMM d, h:mm a");
// what <input type="datetime-local"> wants, in the visitor's own time zone
export const forDateInput = (date) => format(new Date(date), "yyyy-MM-dd'T'HH:mm");

export const priceLabel = (price) => (Number(price) > 0 ? `$${price}` : "Free");

export function spotsLeft(event, going) {
	if (!event.capacity) return null;
	const left = event.capacity - going;
	if (left <= 0) return { text: "Full", low: true, full: true };
	if (left <= Math.max(3, event.capacity * 0.15)) return { text: `Only ${left} left`, low: true };
	return { text: `${left} spots left` };
}

// "Invalid email or password" comes back as plain text, other errors as objects
export const errorText = (error, fallback) => {
	const text = typeof error === "string" ? error : error?.response?.data?.message || "";
	return text.replace(/^Error:\s*/, "") || fallback;
};
