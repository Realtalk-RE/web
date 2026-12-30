const time = (at) => new Date(at).getTime();

export const toRemote = ({ dealId, title, place, href, at }) => ({
	deal_key: dealId,
	title,
	place,
	href,
	at
});

function fromRemote(doc, own, now) {
	const moved = !own || time(own.at) !== time(doc.at);
	return {
		id: doc.id,
		dealId: doc.deal_key ?? '',
		title: doc.title,
		place: doc.place ?? '',
		href: doc.href ?? '',
		at: doc.at,
		alerted: moved ? time(doc.at) <= now : !!own.alerted,
		dirty: false,
		synced: true
	};
}

export function mergeReminders(local, remote, finished, now = Date.now()) {
	const mine = new Map(local.map((reminder) => [reminder.id, reminder]));
	const theirs = new Set(remote.map((doc) => doc.id));
	const kept = local
		.filter((reminder) => !theirs.has(reminder.id) && (!reminder.synced || reminder.dirty))
		.map((reminder) => ({ ...reminder, dirty: true }));
	const pulled = remote
		.filter((doc) => !finished.includes(doc.id))
		.map((doc) =>
			mine.get(doc.id)?.dirty ? mine.get(doc.id) : fromRemote(doc, mine.get(doc.id), now)
		);
	return [...kept, ...pulled];
}

export const givesUp = (status) =>
	status >= 400 && status < 500 && ![401, 403, 408, 429].includes(status);
