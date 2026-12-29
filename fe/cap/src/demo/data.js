import { demoUser } from "./session";
import { NOTIFIER_ID } from "../lib/format";

// everyone and everything here is made up
const cover = (name) => `${import.meta.env.BASE_URL}demo/${name}.svg`;

// dates are counted from today, so the demo never runs out of upcoming events
const at = (days, hour, minute = 0) => {
	const d = new Date();
	d.setDate(d.getDate() + days);
	d.setHours(hour, minute, 0, 0);
	return d.toISOString();
};

// initials drawn here, so names don't go to an avatar service
const avatar = (name, color) => {
	const initials = name.split(" ").map((w) => w[0]).join("");
	return "data:image/svg+xml," + encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="${color}"/><text x="40" y="51" font-family="sans-serif" font-size="30" fill="#fff" text-anchor="middle">${initials}</text></svg>`
	);
};

const person = (id, name, color) => ({ id, name, email: `${id}@example.com`, role: "USER", profilePicture: avatar(name, color) });

export const sample = () => {
	const users = [
		{ ...demoUser, profilePicture: avatar("Demo User", "#009999") },
		person("lina", "Lina Haddad", "#c2571a"),
		person("karim", "Karim Saab", "#3d6b35"),
		person("nour", "Nour Khalil", "#5e548e"),
		person("ziad", "Ziad Fares", "#1f6f8b"),
		person("maya", "Maya Rizk", "#b23a5b"),
		{ ...person("funlb", "FunLB", "#15252b"), id: NOTIFIER_ID },
	];

	const event = (id, organizerId, title, categories, image, location, date, capacity, price, description) =>
		({ id, organizerId, title, categories, image: cover(image), location, date, capacity, price, description });

	const events = [
		event("e1", "lina", "Sunset on the beach", "Music,Food", "beach", "Batroun", at(4, 17, 30), 120, 10, "Live acoustic set as the sun goes down, with a grill going from 6.\n\nBring something to sit on."),
		event("e2", "karim", "Qadisha Valley hike", "Sports,Health", "hike", "Bcharre", at(6, 8), 25, 15, "A 9 km walk through the valley with a guide. Medium level.\n\nWear proper shoes and bring 2 litres of water."),
		event("e3", "nour", "Beirut tech meetup", "Technology,Business", "tech", "Badaro, Beirut", at(9, 18, 30), 60, 0, "Three short talks about side projects that got real users, then pizza."),
		event("e4", "maya", "Indie bands night", "Music", "concert", "Hamra, Beirut", at(12, 21), 200, 20, "Four local bands, one stage. Doors open at 8."),
		event("e5", "lina", "Mouneh workshop", "Food,Education", "food", "Zahle", at(15, 11), 16, 30, "Learn to make three preserves from the Bekaa and take a jar of each home."),
		event("e6", "ziad", "Five-a-side football cup", "Sports", "football", "Jounieh", at(18, 16), 40, 5, "Eight teams, one evening. Come with a team or sign up alone and we'll find you one."),
		event("e7", "nour", "Young painters exhibition", "Arts", "art", "Gemmayze, Beirut", at(21, 17), 80, 0, "Work by twelve painters under 25. Most of them will be there to talk about it."),
		event("e8", "maya", "Yoga by the sea", "Health", "yoga", "Tyre", at(24, 7), 20, 8, "One hour, all levels, then coffee. Mats are provided."),
		event("e9", "me", "Second-hand book swap", "Education,Other", "books", "Saida", at(8, 15), 50, 0, "Bring a book, leave with a book. That's the whole idea."),
		event("e10", "ziad", "Corniche 5K", "Sports,Health", "run", "Beirut", at(-12, 7), 300, 5, "A flat, easy run along the sea."),
		event("e11", "me", "Open mic evening", "Music,Arts", "concert", "Tripoli", at(-30, 20), 70, 0, "Songs, poems and a few jokes."),
	];

	const going = {
		e1: ["me", "karim", "nour", "ziad", "maya"], e2: ["lina", "maya"], e3: ["karim", "lina", "ziad"], e4: ["nour", "ziad", "lina"],
		e5: ["nour"], e6: ["karim"], e7: ["lina", "maya", "karim"], e8: ["nour", "lina"], e9: ["lina", "nour", "maya"],
		e10: ["me", "karim", "maya"], e11: ["lina", "ziad"],
	};
	const liked = {
		e1: ["me", "karim", "maya"], e2: ["me", "ziad"], e3: ["karim", "maya"], e4: ["lina", "nour", "ziad", "karim"], e6: ["karim"],
		e7: ["nour", "maya"], e8: ["lina"], e9: ["lina", "nour"], e10: ["maya"], e11: ["ziad"],
	};
	const pairs = (lists) => Object.entries(lists).flatMap(([eventId, ids]) => ids.map((userId) => ({ eventId, userId })));

	return {
		users,
		events,
		attendees: pairs(going),
		likes: pairs(liked),
		follows: [
			{ followerId: "me", followedId: "lina" }, { followerId: "me", followedId: "maya" },
			{ followerId: "nour", followedId: "me" }, { followerId: "karim", followedId: "me" }, { followerId: "ziad", followedId: "me" },
			{ followerId: "karim", followedId: "lina" }, { followerId: "nour", followedId: "lina" }, { followerId: "lina", followedId: "ziad" },
		],
		messages: [
			{ id: "m1", senderId: "lina", recipientId: "me", title: "Book swap", content: "Can I bring two boxes of books? My shelves are full.", timestamp: at(-1, 18, 20), read: false },
			{ id: "m2", senderId: NOTIFIER_ID, recipientId: "me", title: "Attendance Confirmation: Sunset on the beach", content: "You have successfully registered for the event 'Sunset on the beach'.", timestamp: at(-3, 12), read: true },
		],
	};
};
