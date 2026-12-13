import * as haptics from './haptics.js';
import { play } from './sound.js';

const HAPTICS_OFF_KEY = 'rt-haptics-off';

export function hapticsOn() {
	if (typeof localStorage === 'undefined') return true;
	return localStorage.getItem(HAPTICS_OFF_KEY) !== '1';
}

export function setHapticsOn(on) {
	if (typeof localStorage === 'undefined') return;
	localStorage.setItem(HAPTICS_OFF_KEY, on ? '0' : '1');
}

const MOMENTS = {
	tap: { haptic: 'tap' },
	select: { haptic: 'select' },
	success: { haptic: 'success', sound: 'correct' },
	celebrate: { haptic: 'success', sound: 'complete' },
	error: { haptic: 'warning', sound: 'wrong' }
};

export function feedback(moment) {
	const { haptic, sound } = MOMENTS[moment] ?? {};
	if (haptic) haptics[haptic]?.();
	if (sound) play(sound);
}

export { isMuted as soundsMuted, setMuted as setSoundsMuted } from './sound.js';
