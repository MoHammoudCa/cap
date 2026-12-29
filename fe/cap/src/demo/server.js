// Stands in for the Spring Boot backend in the demo. Same addresses, same answers, but the data
// is the sample in data.js and changes are kept in this tab only. Nothing is sent anywhere.
import { AxiosError } from "axios";
import { sample } from "./data";
import { demoUser } from "./session";
import { NOTIFIER_ID } from "../lib/format";

const KEY = "funlb.demo.data2";
let db;
try {
	db = JSON.parse(sessionStorage.getItem(KEY));
} catch { /* start again from the sample */ }
db ||= sample();

const save = () => {
	try {
		sessionStorage.setItem(KEY, JSON.stringify(db));
	} catch { /* a big picture can fill the storage, the open page still has it */ }
};

const newId = () => Math.random().toString(36).slice(2, 10);
const user = (id) => db.users.find((u) => u.id === id);
const nested = (id) => { const { email: _email, ...rest } = user(id); return rest; };
const event = (id) => {
	const e = db.events.find((x) => x.id === id);
	if (!e) throw { status: 404 };
	const { organizerId, ...rest } = e;
	return { ...rest, organizer: nested(organizerId) };
};
const allEvents = () => db.events.map((e) => event(e.id));
const attendance = (a) => ({ id: `${a.userId}-${a.eventId}`, user: nested(a.userId), event: event(a.eventId) });
const ended = (a) => new Date(event(a.eventId).date) < new Date();
const same = (a) => (b) => Object.keys(a).every((k) => a[k] === b[k]);
const has = (list, row) => list.some(same(row));
const add = (list, row) => { if (!has(list, row)) list.push(row); };
const drop = (name, row) => { db[name] = db[name].filter((x) => !same(row)(x)); };
const notify = (title, content) =>
	db.messages.unshift({ id: newId(), senderId: NOTIFIER_ID, recipientId: demoUser.id, title, content, timestamp: new Date().toISOString(), read: false });

const asDataUrl = (file) => new Promise((done, fail) => {
	const reader = new FileReader();
	reader.onload = () => done(reader.result);
	reader.onerror = fail;
	reader.readAsDataURL(file);
});

const editable = ({ title, description, location, categories, date, image, capacity, price }) =>
	({ title, description, location, categories: String(categories), date: new Date(date).toISOString(), image, capacity, price });

// [method, address, what to answer]. q: the ?parameters, b: the body, the rest: the :parts of the address
const routes = [
	["post", "/auth/signin", () => ({ ...demoUser, token: "demo" })],
	["post", "/auth/signup", () => ({ ...demoUser, token: "demo" })],

	["get", "/events/", allEvents],
	["get", "/events/user/:id", (q, b, id) => allEvents().filter((e) => e.organizer.id === id)],
	["get", "/events/:id", (q, b, id) => event(id)],
	["post", "/events", (q, b) => {
		const id = newId();
		db.events.push({ id, organizerId: demoUser.id, ...editable(b) });
		return event(id);
	}],
	["put", "/events/:id", (q, b, id) => {
		Object.assign(db.events.find((e) => e.id === id), editable(b));
		return event(id);
	}],
	["delete", "/events/:id", (q, b, id) => {
		drop("events", { id });
		drop("attendees", { eventId: id });
		drop("likes", { eventId: id });
	}],

	["get", "/users/:id", (q, b, id) => { if (!user(id)) throw { status: 404 }; return user(id); }],
	["put", "/users/:id", (q, b, id) => Object.assign(user(id), { name: b.name, profilePicture: b.profilePicture })],

	["get", "/attendees/check", (q) => has(db.attendees, q)],
	["get", "/attendees/count/:id", (q, b, eventId) => db.attendees.filter(same({ eventId })).length],
	["get", "/attendees/event/:id", (q, b, eventId) => db.attendees.filter(same({ eventId })).map(attendance)],
	["get", "/attendees/user/:id/ended", (q, b, userId) => db.attendees.filter(same({ userId })).filter(ended).map(attendance)],
	["get", "/attendees/user/:id/ended/count", (q, b, userId) => db.attendees.filter(same({ userId })).filter(ended).length],
	["get", "/attendees/user/:id/upcoming", (q, b, userId) => db.attendees.filter(same({ userId })).filter((a) => !ended(a)).map(attendance)],
	["post", "/attendees", (q) => {
		add(db.attendees, q);
		const { title } = event(q.eventId);
		notify(`Attendance Confirmation: ${title}`, `You have successfully registered for the event '${title}'.`);
	}],
	["delete", "/attendees", (q) => drop("attendees", q)],

	["get", "/likes/status", (q) => ({ isLiked: has(db.likes, q) })],
	["get", "/likes/count/:id", (q, b, eventId) => ({ count: db.likes.filter(same({ eventId })).length })],
	["get", "/likes/user/:id", (q, b, userId) => db.likes.filter(same({ userId })).map((l) => l.eventId)],
	["get", "/likes/user-events/:id", (q, b, userId) => db.likes.filter(same({ userId })).map(attendance)],
	["post", "/likes", (q) => add(db.likes, q)],
	["delete", "/likes", (q) => drop("likes", q)],

	["get", "/follows/status", (q) => ({ isFollowing: has(db.follows, q) })],
	["get", "/follows/count/:id", (q, b, followedId) => ({ count: db.follows.filter(same({ followedId })).length })],
	["get", "/follows/followers/:id", (q, b, followedId) => db.follows.filter(same({ followedId })).map((f) => f.followerId)],
	["get", "/follows/following/:id", (q, b, followerId) => db.follows.filter(same({ followerId })).map((f) => f.followedId)],
	["post", "/follows", (q, b) => add(db.follows, b)],
	["delete", "/follows", (q) => drop("follows", q)],

	["get", "/messages/inbox/:id", (q, b, recipientId) => db.messages.filter(same({ recipientId })).map((m) => ({ ...m, sender: nested(m.senderId) }))],
	["get", "/messages/unread-count/:id", (q, b, recipientId) => db.messages.filter(same({ recipientId, read: false })).length],
	["put", "/messages/:id/read", (q, b, id) => Object.assign(db.messages.find((m) => m.id === id), { read: true })],
	["post", "/messages", (q, b) => { db.messages.push({ ...b, id: newId(), timestamp: new Date().toISOString(), read: false }); }],

	["post", "/images", async (q, b) => ({ url: await asDataUrl(b.get("image")) })],
].map(([method, path, run]) => [method, new RegExp(`^${path.replace(/:id/g, "([^/]+)")}$`), run]);

export const answer = async (config) => {
	const reply = (status, data) => ({ data, status, statusText: "", headers: {}, config, request: null });
	const body = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
	for (const [method, path, run] of routes) {
		const match = method === config.method && config.url.match(path);
		if (!match) continue;
		try {
			const data = await run({ ...config.params }, body, ...match.slice(1));
			if (method !== "get") save();
			return reply(200, structuredClone(data ?? null));
		} catch (error) {
			if (!error.status) throw error;
			throw new AxiosError("Not found", AxiosError.ERR_BAD_REQUEST, config, null, reply(error.status, null));
		}
	}
	throw new AxiosError(`The demo has no answer for ${config.method} ${config.url}`, AxiosError.ERR_BAD_REQUEST, config, null, reply(404, null));
};
