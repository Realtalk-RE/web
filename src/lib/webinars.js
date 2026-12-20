export const WEBINARS = [];

export function upcomingWebinars(now = Date.now(), list = WEBINARS) {
	return list
		.filter((w) => Date.parse(w.startsAt) > now)
		.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}
