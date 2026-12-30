import { SAMPLES_ON, sampleArrival } from '#lib/forums/mockFeed.js';

export const FIRST_ARRIVAL_MS = 20_000;
export const NEXT_ARRIVAL_MS = 45_000;
export const MOST_WAITING = 9;

export const arrivals = $state({ posts: [] });

let sent = 0;

function arrive() {
	if (document.hidden || arrivals.posts.length >= MOST_WAITING) return;
	sent += 1;
	arrivals.posts = [sampleArrival(sent), ...arrivals.posts];
}

export function watchArrivals() {
	if (!SAMPLES_ON) return;
	let timer = setTimeout(function next() {
		arrive();
		timer = setTimeout(next, NEXT_ARRIVAL_MS);
	}, FIRST_ARRIVAL_MS);
	return () => clearTimeout(timer);
}
