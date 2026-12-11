const STORAGE_KEY = 'rt-learn-progress';
const DAY_MS = 86_400_000;

function blank() {
	return { xp: 0, done: {}, steps: {}, streak: 0, lastDay: '' };
}

function today() {
	return new Date().toISOString().slice(0, 10);
}

function load() {
	if (typeof localStorage === 'undefined') return blank();
	try {
		return { ...blank(), ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
	} catch {
		return blank();
	}
}

export const progress = $state(blank());

let loaded = false;

export function hydrateProgress() {
	if (loaded || typeof window === 'undefined') return;
	loaded = true;
	Object.assign(progress, load());
	const gap = progress.lastDay ? (Date.parse(today()) - Date.parse(progress.lastDay)) / DAY_MS : 0;
	if (gap > 1) progress.streak = 0;
}

function save() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export const lessonKey = (subjectId, topicId) => `${subjectId}/${topicId}`;

export function isDone(subjectId, topicId) {
	return Boolean(progress.done[lessonKey(subjectId, topicId)]);
}

export function doneCount(subjectId, topics) {
	return topics.filter((t) => isDone(subjectId, t.id)).length;
}

export function saveStep(subjectId, topicId, reached, total) {
	hydrateProgress();
	progress.steps = { ...progress.steps, [lessonKey(subjectId, topicId)]: reached / total };
	save();
}

export function lessonShare(subjectId, topicId) {
	if (isDone(subjectId, topicId)) return 1;
	return progress.steps?.[lessonKey(subjectId, topicId)] ?? 0;
}

export function finishLesson(subjectId, topicId, earned) {
	hydrateProgress();
	const day = today();
	const extendsStreak = progress.lastDay !== day;
	if (extendsStreak) progress.streak = progress.streak + 1;
	progress.lastDay = day;
	progress.xp += earned;
	progress.done[lessonKey(subjectId, topicId)] = day;
	const { [lessonKey(subjectId, topicId)]: _finished, ...openSteps } = progress.steps ?? {};
	progress.steps = openSteps;
	save();
	return { streak: progress.streak, extendsStreak };
}
