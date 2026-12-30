import { feedbackMailto } from '#lib/beta.js';
import { noteText } from './note.js';

const KEY = 'rt_testing';
const FAILED = 'We couldn’t send that. Try again.';

let saved = $state({ tester: '', marks: {} });
let comment = $state(null);

export const testing = {
	get tester() {
		return saved.tester;
	},
	set tester(tester) {
		save({ ...saved, tester });
	},
	get marks() {
		return saved.marks;
	},
	get comment() {
		return comment;
	}
};

function save(next) {
	saved = next;
	try {
		localStorage.setItem(KEY, JSON.stringify(next));
	} catch {
		return;
	}
}

export function loadTesting() {
	try {
		const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}');
		saved = { tester: String(stored?.tester ?? ''), marks: { ...stored?.marks } };
	} catch {
		return;
	}
}

export function setMark(href, mark) {
	const marks = { ...saved.marks };
	if (marks[href] === mark) delete marks[href];
	else marks[href] = mark;
	save({ ...saved, marks });
}

export function openComment({ page, spot = '', kind = 'broken' }) {
	comment = { page, spot, kind };
}

export function closeComment() {
	comment = null;
}

export async function sendNote(note) {
	const full = {
		...note,
		tester: saved.tester,
		screen: `${window.innerWidth} x ${window.innerHeight}`
	};
	try {
		const res = await fetch('/feedback/send', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(full)
		});
		if (res.ok) return { ok: true };
		const data = await res.json().catch(() => ({}));
		if (data.fallback) {
			window.location.href = feedbackMailto({ message: noteText(full) });
			return { ok: false, emailed: true };
		}
		return { ok: false, error: data.error ?? FAILED };
	} catch {
		return { ok: false, error: FAILED };
	}
}
