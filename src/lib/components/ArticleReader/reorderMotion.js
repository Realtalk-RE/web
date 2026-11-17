import { tick } from 'svelte';
import { moveItem } from './articleEdit.js';

const WIND_UP_MS = 160;
const WIND_UP_PX = 10;
const WIND_UP_SQUASH = 'scale(1.02, 0.97)';
const WIND_UP_EASING = 'cubic-bezier(0.3, 0, 0.2, 1)';
const SETTLE_MS = 560;
const LIFT_SCALE = 1.03;
const NEIGHBOR_STAGGER_MS = 30;
const SPRING_DAMPING = 0.55;
const SPRING_SAMPLES = 28;
const BOUNCE_FALLBACK = 'cubic-bezier(0.34, 1.4, 0.64, 1)';

function springEasing() {
	const omega = 4 / SPRING_DAMPING;
	const damped = omega * Math.sqrt(1 - SPRING_DAMPING ** 2);
	const decay = SPRING_DAMPING * omega;
	const points = Array.from({ length: SPRING_SAMPLES + 1 }, (_, i) => {
		const t = i / SPRING_SAMPLES;
		const progress =
			1 - Math.exp(-decay * t) * (Math.cos(damped * t) + (decay / damped) * Math.sin(damped * t));
		return i === SPRING_SAMPLES ? 1 : Number(progress.toFixed(4));
	});
	return `linear(${points.join(', ')})`;
}

const SPRING =
	typeof CSS !== 'undefined' && CSS.supports?.('animation-timing-function', 'linear(0, 1)')
		? springEasing()
		: BOUNCE_FALLBACK;

export const prefersReducedMotion = () =>
	typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function measure(items) {
	return new Map(items.map((item) => [item, item.getBoundingClientRect()]));
}

function settle(item, before, mover, windUp, index, movedIndex) {
	const now = item.getBoundingClientRect();
	const from = before.get(item);
	const dx = from.left - now.left;
	const dy = from.top - now.top;
	const lifted = item === mover;
	if (!dx && !dy && !lifted) return;
	const start = `translate(${dx}px, ${dy + (lifted ? windUp.dy : 0)}px)`;
	const startScale = lifted ? (windUp.squashed ? WIND_UP_SQUASH : `scale(${LIFT_SCALE})`) : 'scale(1)';
	item.animate(
		[{ transform: `${start} ${startScale}` }, { transform: 'translate(0, 0) scale(1)' }],
		{
			duration: SETTLE_MS,
			easing: SPRING,
			delay: lifted ? 0 : Math.abs(index - movedIndex) * NEIGHBOR_STAGGER_MS,
			fill: 'backwards'
		}
	);
}

export async function reorder(list, from, to, scope, kind, { anticipate = true } = {}) {
	if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return;
	const selector = `[data-flip="${kind}"]`;
	const itemsBefore = [...scope.querySelectorAll(selector)];
	const mover = itemsBefore[from];
	if (prefersReducedMotion() || !mover || itemsBefore.length !== list.length) {
		moveItem(list, from, to);
		return;
	}
	const running = itemsBefore.flatMap((item) => item.getAnimations());
	const canAnticipate = anticipate && running.length === 0;
	running.forEach((animation) => animation.cancel());
	const before = measure(itemsBefore);
	const direction = to > from ? 1 : -1;
	const windUp = { dy: 0, squashed: false };
	if (canAnticipate) {
		windUp.dy = -direction * WIND_UP_PX;
		windUp.squashed = true;
		const pull = mover.animate(
			[
				{ transform: 'translate(0, 0) scale(1)' },
				{ transform: `translate(0, ${windUp.dy}px) ${WIND_UP_SQUASH}` }
			],
			{ duration: WIND_UP_MS, easing: WIND_UP_EASING, fill: 'forwards' }
		);
		try {
			await pull.finished;
		} catch {
			return;
		}
		pull.cancel();
	}
	moveItem(list, from, to);
	await tick();
	const itemsAfter = [...scope.querySelectorAll(selector)];
	const movedIndex = itemsAfter.indexOf(mover);
	itemsAfter.forEach((item, index) => {
		if (before.has(item)) settle(item, before, mover, windUp, index, movedIndex);
	});
}
