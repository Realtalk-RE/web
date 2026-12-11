/**
 * ATLAS, the Learn page's training co-pilot: interface sounds and a spoken voice.
 *
 * Sound is off until the visitor turns it on, and the choice is remembered. Interface sounds are
 * made with the Web Audio API, so there are no audio files to load or license.
 *
 * Voice: if a recorded line exists in RECORDED (files in /static/learn/voice/), it plays that.
 * Otherwise it falls back to the browser's built-in British English voice.
 */

export const HOST_NAME = 'ATLAS';
const KEY = 'rt-learn-sound';

/** Recorded voice lines, by line id. Add files to static/learn/voice/ and list them here. */
export const RECORDED = {
	// greeting: '/learn/voice/greeting.mp3',
	// 'start-here': '/learn/voice/start-here.mp3',
};

let ctx = null;
let audio = null;

export const soundOn = () => {
	try {
		return localStorage.getItem(KEY) === 'on';
	} catch {
		return false;
	}
};

export const setSound = (on) => {
	try {
		localStorage.setItem(KEY, on ? 'on' : 'off');
	} catch {
		/* private mode: the choice lasts for this visit */
	}
	if (!on) stopVoice();
};

function audioContext() {
	if (typeof window === 'undefined') return null;
	const AC = window.AudioContext || window.webkitAudioContext;
	if (!AC) return null;
	ctx ??= new AC();
	if (ctx.state === 'suspended') ctx.resume();
	return ctx;
}

function tone({ type = 'sine', from, to = from, length = 0.08, volume = 0.05, delay = 0 }) {
	const ac = audioContext();
	if (!ac) return;
	const t = ac.currentTime + delay;
	const osc = ac.createOscillator();
	const gain = ac.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(from, t);
	osc.frequency.exponentialRampToValueAtTime(to, t + length);
	gain.gain.setValueAtTime(0.0001, t);
	gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
	gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
	osc.connect(gain).connect(ac.destination);
	osc.start(t);
	osc.stop(t + length + 0.02);
}

/** Short interface sounds. */
export const sfx = {
	click: () => tone({ type: 'square', from: 1400, to: 900, length: 0.04, volume: 0.025 }),
	hover: () => tone({ type: 'sine', from: 2200, length: 0.025, volume: 0.008 }),
	open: () => {
		tone({ type: 'sine', from: 320, to: 960, length: 0.22, volume: 0.04 });
		tone({ type: 'triangle', from: 1800, to: 2400, length: 0.06, volume: 0.015, delay: 0.18 });
	},
	online: () => {
		tone({ type: 'sine', from: 660, length: 0.09, volume: 0.035 });
		tone({ type: 'sine', from: 880, length: 0.09, volume: 0.035, delay: 0.1 });
		tone({ type: 'sine', from: 1320, length: 0.16, volume: 0.03, delay: 0.2 });
	}
};

// Calm, refined British male voices, best first. "Enhanced" and "Premium" versions sound most natural.
const PREFERRED = [
	'Daniel (Enhanced)',
	'Daniel (Premium)',
	'Daniel', // macOS and iOS, British male
	'Microsoft Ryan Online',
	'Microsoft Thomas Online',
	'Arthur',
	'Google UK English Male',
	'Microsoft Ryan',
	'Microsoft George',
	'Oliver'
];

function britishVoice() {
	const voices = window.speechSynthesis?.getVoices() ?? [];
	const gb = voices.filter((v) => v.lang?.toLowerCase().replace('_', '-') === 'en-gb');
	for (const name of PREFERRED) {
		const v = gb.find((x) => x.name.includes(name));
		if (v) return v;
	}
	// Prefer any British male-sounding voice over a female default when names are unknown.
	return gb.find((v) => /male|man|daniel|arthur|george|ryan|thomas|oliver/i.test(v.name)) ?? gb[0] ?? null;
}

export function stopVoice() {
	if (typeof window === 'undefined') return;
	audio?.pause();
	audio = null;
	window.speechSynthesis?.cancel();
}

/**
 * Speak a line. Calls onstart and onend so the page can animate the host while it talks.
 * Returns false when no voice is available.
 */
export function speak(text, { id, onstart, onend } = {}) {
	if (typeof window === 'undefined') return false;
	stopVoice();

	if (id && RECORDED[id]) {
		audio = new Audio(RECORDED[id]);
		audio.onplay = () => onstart?.();
		audio.onended = audio.onerror = () => onend?.();
		audio.play().catch(() => onend?.());
		return true;
	}

	const synth = window.speechSynthesis;
	if (!synth) return false;
	const say = () => {
		const u = new SpeechSynthesisUtterance(text);
		const voice = britishVoice();
		if (voice) u.voice = voice;
		u.lang = 'en-GB';
		// A touch slower and lower than default: composed and precise.
		u.rate = 0.97;
		u.pitch = 0.85;
		u.onstart = () => onstart?.();
		u.onend = u.onerror = () => onend?.();
		synth.speak(u);
	};
	// Some browsers load their voice list after the page; wait for it once.
	if (synth.getVoices().length) say();
	else synth.addEventListener('voiceschanged', say, { once: true });
	return true;
}

/** A greeting that fits the visitor's time of day. */
export function greeting() {
	const h = new Date().getHours();
	const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
	return `${part}. I'm ${HOST_NAME}, your RealTalk training co-pilot. Choose a section and I'll brief you.`;
}

/** The line ATLAS says when a section opens. */
export function briefing(group, index, total) {
	const n = group.items.length;
	return `Section ${index + 1} of ${total}: ${group.label}. ${group.intro} ${n} ${n === 1 ? 'subject is' : 'subjects are'} ready for you.`;
}
