import { tap } from '#lib/feedback/haptics.js';

const VOLUME = 0.65;

let context;

export function keyClick() {
	tap();
	const Context = window.AudioContext ?? window.webkitAudioContext;
	if (!Context) return;
	context ??= new Context();
	if (context.state === 'suspended') context.resume();

	const start = context.currentTime;
	const rate = context.sampleRate;
	const length = Math.floor(rate * 0.045);
	const buffer = context.createBuffer(1, length, rate);
	const samples = buffer.getChannelData(0);
	for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 5;

	const snap = context.createBufferSource();
	snap.buffer = buffer;
	const tone = context.createBiquadFilter();
	tone.type = 'bandpass';
	tone.frequency.value = 2600 + Math.random() * 500;
	tone.Q.value = 1.1;
	const snapLevel = context.createGain();
	snapLevel.gain.value = 0.7 * VOLUME;
	snap.connect(tone).connect(snapLevel).connect(context.destination);

	const thud = context.createOscillator();
	thud.type = 'sine';
	thud.frequency.setValueAtTime(190, start);
	thud.frequency.exponentialRampToValueAtTime(55, start + 0.06);
	const thudLevel = context.createGain();
	thudLevel.gain.setValueAtTime(0.5 * VOLUME, start);
	thudLevel.gain.exponentialRampToValueAtTime(0.001, start + 0.07);
	thud.connect(thudLevel).connect(context.destination);

	snap.start(start);
	thud.start(start);
	thud.stop(start + 0.08);
}
