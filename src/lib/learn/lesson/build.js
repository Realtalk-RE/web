import { LIBRARY, subjectFor, topicIn } from '../library.js';
import { BUILD_ORDER, TOPICS as CONSTRUCTION, WHO } from '../construction.js';
import { AUGMENT, AUTHORED } from './authored/index.js';
import { DASH } from './dash.js';
import { PART_STAGE } from './house.js';
import { seeded, shuffle } from './format.js';

const TERM = /^([^:]{2,48}):\s+(.+)$/;
const SEQUENCE_TITLES = new Set(['The steps', 'Phases']);

const learn = (title, extra) => ({ kind: 'learn', title, ...extra });

function pickFrom(list, count, seed) {
	return shuffle(list, seed).slice(0, count);
}

function choice(title, prompt, correct, distractors, explain, seed) {
	const options = shuffle([correct, ...distractors], seed);
	return { kind: 'choice', title, prompt, options, answer: options.indexOf(correct), explain };
}

const textPoints = (section) => section.points.filter((point) => typeof point === 'string');

function termPairs(points) {
	return points
		.map((p) => p.match(TERM))
		.filter(Boolean)
		.map((m) => [m[1], m[2].replace(/\.$/, '')]);
}

function fromSections(subject, topic) {
	const seed = `${subject.id}/${topic.id}`;
	const sections = topic.sections ?? [];
	const steps = [
		learn(topic.name, {
			prompt: topic.note,
			body: topic.summary,
			widget: { name: 'badge', props: { icon: topic.icon } }
		})
	];

	for (const section of sections) {
		const texts = textPoints(section);
		const pairs = termPairs(texts);
		if (SEQUENCE_TITLES.has(section.title) && texts.length >= 3) {
			steps.push(learn(section.title, { points: section.points }));
			const items = texts.slice(0, 6).map((p) => p.split(/[,:.]/)[0].trim());
			if (new Set(items).size === items.length) {
				steps.push({
					kind: 'order',
					title: 'Put these in order.',
					prompt: 'Drag them, or use the arrows.',
					items,
					explain: items.join(' → ')
				});
			}
		} else if (pairs.length >= 4) {
			steps.push(learn(section.title, { points: section.points }));
			steps.push({
				kind: 'match',
				title: 'Match each term to its meaning.',
				prompt: 'Tap a term, then its meaning.',
				pairs: pickFrom(pairs, 4, seed),
				explain: 'You’ll see these terms in every deal you look at.'
			});
		} else {
			steps.push(learn(section.title, { points: section.points }));
		}
	}

	const quizzable = sections.filter((section) => textPoints(section).length);
	if (quizzable.length >= 2) {
		const rand = seeded(seed);
		const asked = shuffle(quizzable, `${seed}-q`).slice(0, Math.min(3, quizzable.length));
		for (const section of asked) {
			const texts = textPoints(section);
			const point = texts[Math.floor(rand() * texts.length)];
			const correct = section.title;
			const others = quizzable.filter((s) => s !== section).map((s) => s.title);
			steps.push(
				choice(
					'Which idea does this belong to?',
					`“${point}”`,
					correct,
					others.slice(0, 3),
					`That point is part of “${correct}.”`,
					`${seed}-${correct}`
				)
			);
		}
	} else if (quizzable.length === 1 && termPairs(textPoints(quizzable[0])).length < 4) {
		const own = textPoints(quizzable[0])[0];
		const elsewhere = LIBRARY.filter((s) => s.id !== subject.id)
			.flatMap((s) => s.topics.flatMap((t) => (t.sections ?? []).flatMap(textPoints)))
			.filter((p) => !p.includes(':'));
		const decoys = pickFrom(elsewhere, 2, seed);
		steps.push(
			choice(
				'Quick check.',
				`Which of these is from the lesson on ${topic.name.toLowerCase()}?`,
				own,
				decoys,
				`Right. ${own}`,
				`${seed}-own`
			)
		);
	}

	return steps;
}

function construction(topic) {
	const seed = `construction/${topic.id}`;
	const steps = [
		learn(topic.name, {
			prompt: topic.note,
			body: topic.summary,
			widget: { name: 'house', props: { focus: topic.id, interactive: false } }
		}),
		learn('How it works', { points: topic.how })
	];

	if (topic.parts?.length >= 4) {
		steps.push({
			kind: 'match',
			title: 'Match each part to what it does.',
			prompt: 'Tap a part, then its job.',
			pairs: pickFrom(topic.parts, 4, seed),
			explain: 'Knowing the names helps you read an inspection report and talk to contractors.'
		});
	}

	const lifespanValues = [...new Set((topic.lifespans ?? []).map((l) => l.value))];
	if (lifespanValues.length >= 3) {
		const [asked] = pickFrom(topic.lifespans, 1, `${seed}-life`);
		const decoys = pickFrom(
			lifespanValues.filter((v) => v !== asked.value),
			2,
			`${seed}-decoy`
		);
		steps.push(
			choice(
				'How long does it last?',
				`${asked.label}: about how long?`,
				asked.value,
				decoys,
				`${asked.label} usually lasts ${asked.value}. Ask its age before you make an offer.`,
				`${seed}-lc`
			)
		);
	}

	if (topic.redFlags?.length) {
		steps.push(learn('Red flags on a walkthrough', { points: topic.redFlags.slice(0, 5) }));
	}

	const whoLabels = Object.values(WHO);
	for (const repair of pickFrom(topic.repairs ?? [], 2, `${seed}-who`)) {
		steps.push({
			kind: 'choice',
			title: 'Who should do this job?',
			prompt: repair.name,
			options: whoLabels,
			keepOrder: true,
			answer: whoLabels.indexOf(WHO[repair.who]),
			explain: repair.note
		});
	}

	if (PART_STAGE[topic.id] !== undefined) {
		steps.push({
			kind: 'order',
			title: 'Build the house in order.',
			prompt: 'Then press Check to watch it go up.',
			scene: 'house',
			items: BUILD_ORDER.map(([name]) => name),
			explain: `Houses go up in the same order every time. ${topic.name} happens during “${BUILD_ORDER[PART_STAGE[topic.id]][0]}.”`
		});
	}

	if (topic.tips?.length) steps.push(learn('Tips before you buy', { points: topic.tips }));
	return steps;
}

function withAugment(key, generated) {
	const augment = AUGMENT[key];
	if (!augment) return generated;
	return [augment.intro ?? generated[0], ...generated.slice(1), ...(augment.extra ?? [])];
}

export function subjectTopics(subjectId) {
	if (subjectId === 'construction') {
		return { id: 'construction', name: 'Construction', topics: CONSTRUCTION };
	}
	return subjectFor(subjectId);
}

export function lessonFor(subjectId, topicId) {
	const subject = subjectTopics(subjectId);
	if (!subject) return null;
	const topic =
		subjectId === 'construction'
			? CONSTRUCTION.find((t) => t.id === topicId)
			: topicIn(subject, topicId);
	if (!topic) return null;
	const key = `${subject.id}/${topic.id}`;
	const steps =
		AUTHORED[key] ??
		withAugment(
			key,
			subject.id === 'construction' ? construction(topic) : fromSections(subject, topic)
		);
	const dash = DASH[key];
	const withDash = dash
		? [
				steps[0],
				{
					kind: 'learn',
					title: 'At a glance',
					prompt: dash.read,
					widget: { name: 'dash', props: { spec: dash } }
				},
				...steps.slice(1)
			]
		: steps;
	const mixed = withDash.map((step, i) => {
		if (step.kind !== 'choice' || step.keepOrder) return step;
		const correct = step.options[step.answer];
		const options = shuffle(step.options, `${key}/${i}`);
		return { ...step, options, answer: options.indexOf(correct) };
	});
	return {
		subjectId: subject.id,
		subjectName: subject.name,
		topicId: topic.id,
		title: topic.name,
		icon: topic.icon,
		steps: mixed
	};
}
