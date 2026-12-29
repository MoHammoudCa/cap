import { useState } from "react";
import { FiImage } from "react-icons/fi";
import { uploadImage } from "../api/images";
import { useAuth } from "../context/AuthContext";
import EventCard from "./EventCard";
import { CATEGORIES, categoriesOf, forDateInput } from "../lib/format";

const blank = { title: "", description: "", location: "", date: "", capacity: "", price: "", categories: [], image: "" };

const check = (v) => {
	const errors = {};
	if (!v.title.trim()) errors.title = "Give your event a name.";
	if (!v.description.trim()) errors.description = "Say what people can expect.";
	if (!v.location.trim()) errors.location = "Say where it happens.";
	if (!v.date) errors.date = "Pick a date and a time.";
	if (!(Number(v.capacity) >= 1)) errors.capacity = "How many people can come? At least 1.";
	if (v.price === "" || !(Number(v.price) >= 0)) errors.price = "Enter a price, or 0 if it's free.";
	if (!v.categories.length) errors.categories = "Pick at least one category.";
	return errors;
};

// used for both creating and editing. onSubmit gets the event the way the server wants it
const EventForm = ({ event, submitLabel, onSubmit, onCancel }) => {
	const { user } = useAuth();
	const [values, setValues] = useState(event
		? { ...blank, ...event, categories: categoriesOf(event), date: event.date ? forDateInput(event.date) : "", image: event.image || "" }
		: blank);
	const [errors, setErrors] = useState({});
	const [uploading, setUploading] = useState(false);
	const [saving, setSaving] = useState(false);

	const set = (name, value) => {
		setValues((v) => ({ ...v, [name]: value }));
		setErrors((e) => ({ ...e, [name]: undefined }));
	};
	const field = (name) => ({
		id: name, name, value: values[name], onChange: (e) => set(name, e.target.value),
		"aria-invalid": Boolean(errors[name]), "aria-describedby": errors[name] ? `${name}-error` : undefined,
	});
	const Problem = ({ name }) => errors[name] ? <span id={`${name}-error`} className="field__error">{errors[name]}</span> : null;

	const pickImage = async (e) => {
		const file = e.target.files[0];
		e.target.value = "";
		if (!file) return;
		if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
			return setErrors((er) => ({ ...er, image: "Choose a picture (JPG, PNG, GIF or WebP) under 5 MB." }));
		}
		setUploading(true);
		try {
			set("image", await uploadImage(file));
		} catch {
			setErrors((er) => ({ ...er, image: "Couldn't upload that picture. Try again, or try a smaller one." }));
		}
		setUploading(false);
	};

	const submit = async (e) => {
		e.preventDefault();
		const found = check(values);
		setErrors(found);
		const first = Object.keys(found)[0];
		if (first) return document.getElementById(first)?.focus();
		setSaving(true);
		try {
			await onSubmit({
				title: values.title.trim(), description: values.description.trim(), location: values.location.trim(),
				date: new Date(values.date).toISOString(),
				capacity: parseInt(values.capacity, 10), price: Math.round(Number(values.price)),
				categories: values.categories.join(","), image: values.image,
			});
		} catch {
			setErrors({ form: "Couldn't save the event. Check your connection and try again." });
			setSaving(false);
		}
	};

	const toggle = (category) =>
		set("categories", values.categories.includes(category)
			? values.categories.filter((c) => c !== category)
			: [...values.categories, category]);

	return (
		<div className="formgrid">
			<form className="form" onSubmit={submit} noValidate>
				{errors.form && <p className="notice" role="alert">{errors.form}</p>}

				<div className="field">
					<label htmlFor="title">Name</label>
					<input className="input" {...field("title")} maxLength={80} placeholder="Sunset picnic in Batroun" />
					<Problem name="title" />
				</div>

				<div className="field-row">
					<div className="field">
						<label htmlFor="date">Date and time</label>
						<input className="input" type="datetime-local" {...field("date")} />
						<Problem name="date" />
					</div>
					<div className="field">
						<label htmlFor="location">Place</label>
						<input className="input" {...field("location")} placeholder="Town or venue" />
						<Problem name="location" />
					</div>
				</div>

				<div className="field">
					<label htmlFor="description">What's happening</label>
					<textarea className="textarea" {...field("description")} />
					<Problem name="description" />
				</div>

				<div className="field-row">
					<div className="field">
						<label htmlFor="capacity">Spots</label>
						<input className="input" type="number" inputMode="numeric" min="1" {...field("capacity")} />
						<Problem name="capacity" />
					</div>
					<div className="field">
						<label htmlFor="price">Price in dollars</label>
						<input className="input" type="number" inputMode="numeric" min="0" {...field("price")} />
						{errors.price ? <Problem name="price" /> : <span className="field__hint">Enter 0 for a free event.</span>}
					</div>
				</div>

				<div className="field">
					<span className="label" id="categories-label">Categories</span>
					<div className="chips" role="group" aria-labelledby="categories-label">
						{CATEGORIES.map((category, i) => (
							<button key={category} type="button" className="chip" id={i === 0 ? "categories" : undefined}
								aria-pressed={values.categories.includes(category)} onClick={() => toggle(category)}>
								{category}
							</button>
						))}
					</div>
					<Problem name="categories" />
				</div>

				<div className="field">
					<span className="label">Picture</span>
					<label className="drop">
						{values.image ? <img src={values.image} alt="The picture you chose" /> : <FiImage size={28} aria-hidden="true" />}
						<b>{uploading ? "Uploading..." : values.image ? "Choose a different picture" : "Choose a picture"}</b>
						{!values.image && <span>Optional. Wide pictures look best.</span>}
						<input className="sr-only" type="file" accept="image/*" onChange={pickImage} disabled={uploading} />
					</label>
					{errors.image && <span className="field__error" role="alert">{errors.image}</span>}
				</div>

				<div className="form__actions">
					<button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
					<button type="submit" className="btn" disabled={saving || uploading}>{saving ? "Saving..." : submitLabel}</button>
				</div>
			</form>

			<aside className="preview" aria-label="Preview">
				<p className="muted">How it will look</p>
				<EventCard preview event={{
					...values, date: values.date || null, organizer: user, capacity: Number(values.capacity) || 0,
				}} />
			</aside>
		</div>
	);
};

export default EventForm;
