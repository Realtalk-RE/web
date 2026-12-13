const MUTE_KEY = 'rt-learn-muted';
const MASTER_VOLUME = 0.22;

let context = null;
let master = null;

export function isMuted() {
	if (typeof localStorage === 'undefined') return false;
	return localStorage.getItem(MUTE_KEY) === '1';
}

export function setMuted(muted) {
	if (typeof localStorage === 'undefined') return;
	localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
}

function audio() {
	if (typeof window === 'undefined' || isMuted()) return null;
	const Context = window.AudioContext || window.webkitAudioContext;
	if (!Context) return null;
	if (!context) {
		context = new Context();
		master = context.createGain();
		master.gain.value = MASTER_VOLUME;
		master.connect(context.destination);
	}
	if (context.state === 'suspended') context.resume();
	return context;
}

function tone(ctx, { frequency, start = 0, length = 0.18, type = 'sine', volume = 1, glideTo }) {
	const at = ctx.currentTime + start;
	const osc = ctx.createOscillator();
	const envelope = ctx.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(frequency, at);
	if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, at + length);
	envelope.gain.setValueAtTime(0.0001, at);
	envelope.gain.exponentialRampToValueAtTime(volume, at + 0.012);
	envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
	osc.connect(envelope).connect(master);
	osc.start(at);
	osc.stop(at + length + 0.05);
}

function noise(ctx, { start = 0, length = 0.08, frequency = 3000, volume = 0.4 }) {
	const at = ctx.currentTime + start;
	const size = Math.floor(ctx.sampleRate * length);
	const buffer = ctx.createBuffer(1, size, ctx.sampleRate);
	const samples = buffer.getChannelData(0);
	for (let i = 0; i < size; i++) samples[i] = Math.random() * 2 - 1;
	const source = ctx.createBufferSource();
	source.buffer = buffer;
	const band = ctx.createBiquadFilter();
	band.type = 'bandpass';
	band.frequency.value = frequency;
	band.Q.value = 1.2;
	const envelope = ctx.createGain();
	envelope.gain.setValueAtTime(volume, at);
	envelope.gain.exponentialRampToValueAtTime(0.0001, at + length);
	source.connect(band).connect(envelope).connect(master);
	source.start(at);
}

const SOUNDS = {
	tap(ctx) {
		tone(ctx, { frequency: 880, length: 0.06, type: 'triangle', volume: 0.35 });
	},
	pick(ctx) {
		tone(ctx, { frequency: 620, glideTo: 760, length: 0.09, type: 'triangle', volume: 0.4 });
	},
	drop(ctx) {
		noise(ctx, { length: 0.05, frequency: 1800, volume: 0.25 });
		tone(ctx, { frequency: 420, length: 0.07, type: 'sine', volume: 0.3 });
	},
	tick(ctx) {
		tone(ctx, { frequency: 1320, length: 0.03, type: 'square', volume: 0.08 });
	},
	correct(ctx) {
		tone(ctx, { frequency: 659.25, length: 0.16, type: 'triangle', volume: 0.6 });
		tone(ctx, { frequency: 987.77, start: 0.09, length: 0.3, type: 'triangle', volume: 0.55 });
		tone(ctx, { frequency: 1975.5, start: 0.09, length: 0.22, type: 'sine', volume: 0.12 });
	},
	wrong(ctx) {
		tone(ctx, { frequency: 220, glideTo: 165, length: 0.26, type: 'sawtooth', volume: 0.16 });
		tone(ctx, { frequency: 233, glideTo: 174, length: 0.26, type: 'triangle', volume: 0.3 });
	},
	next(ctx) {
		noise(ctx, { length: 0.14, frequency: 900, volume: 0.12 });
		tone(ctx, { frequency: 520, glideTo: 780, length: 0.12, type: 'sine', volume: 0.25 });
	},
	xp(ctx) {
		tone(ctx, { frequency: 1568, length: 0.08, type: 'sine', volume: 0.25 });
		tone(ctx, { frequency: 2093, start: 0.05, length: 0.1, type: 'sine', volume: 0.18 });
	},
	complete(ctx) {
		const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
		notes.forEach((frequency, i) =>
			tone(ctx, { frequency, start: i * 0.085, length: 0.42, type: 'triangle', volume: 0.45 })
		);
		tone(ctx, { frequency: 2093, start: 0.42, length: 0.6, type: 'sine', volume: 0.15 });
	}
};

export function play(name) {
	const ctx = audio();
	if (!ctx || !SOUNDS[name]) return;
	SOUNDS[name](ctx);
}
