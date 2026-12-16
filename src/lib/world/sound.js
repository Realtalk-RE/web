const MASTER_LEVEL = 0.32;
const FADE_IN_SECONDS = 0.9;
const FADE_OUT_SECONDS = 0.3;
const BIRD_GAP_SECONDS = [3.5, 9];

export const KIND_NOTES = {
	house: [0, 7],
	townhouse: [2, 9],
	condo: [4, 11],
	multifamily: [-5, 2],
	commercial: [-12, -5],
	land: [7, 12]
};

export function noteFrequency(semitonesFromA4) {
	return 440 * 2 ** (semitonesFromA4 / 12);
}

export function notesFor(kind) {
	return KIND_NOTES[kind] ?? KIND_NOTES.house;
}

export function nextBirdGap(random = Math.random) {
	const [low, high] = BIRD_GAP_SECONDS;
	return low + random() * (high - low);
}

export function createTownSound() {
	let ctx = null;
	let master = null;
	let wind = null;
	let birdTimer = 0;
	let enabled = false;
	let disposed = false;

	function context() {
		if (ctx) return ctx;
		const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext;
		if (!Context) return null;
		ctx = new Context();
		master = ctx.createGain();
		master.gain.value = 0;
		master.connect(ctx.destination);
		return ctx;
	}

	function noiseBuffer() {
		const length = ctx.sampleRate * 2;
		const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		let last = 0;
		for (let i = 0; i < length; i++) {
			last = (last + (Math.random() * 2 - 1) * 0.08) / 1.04;
			data[i] = last * 6;
		}
		return buffer;
	}

	function tone(frequency, delay, length, peak, type = 'sine') {
		const start = ctx.currentTime + delay;
		const osc = ctx.createOscillator();
		const gain = ctx.createGain();
		osc.type = type;
		osc.frequency.value = frequency;
		gain.gain.setValueAtTime(0.0001, start);
		gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
		osc.connect(gain);
		gain.connect(master);
		osc.start(start);
		osc.stop(start + length + 0.05);
	}

	function chirp() {
		if (!enabled || !ctx) return;
		const base = 1800 + Math.random() * 1400;
		for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) {
			const start = ctx.currentTime + i * 0.13;
			const osc = ctx.createOscillator();
			const gain = ctx.createGain();
			osc.type = 'sine';
			osc.frequency.setValueAtTime(base, start);
			osc.frequency.exponentialRampToValueAtTime(base * 1.45, start + 0.09);
			gain.gain.setValueAtTime(0.0001, start);
			gain.gain.exponentialRampToValueAtTime(0.05, start + 0.02);
			gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.1);
			osc.connect(gain);
			gain.connect(master);
			osc.start(start);
			osc.stop(start + 0.14);
		}
		birdTimer = setTimeout(chirp, nextBirdGap() * 1000);
	}

	function startWind() {
		if (wind) return;
		const source = ctx.createBufferSource();
		source.buffer = noiseBuffer();
		source.loop = true;
		const filter = ctx.createBiquadFilter();
		filter.type = 'lowpass';
		filter.frequency.value = 520;
		const level = ctx.createGain();
		level.gain.value = 0.45;
		const swell = ctx.createOscillator();
		const depth = ctx.createGain();
		swell.frequency.value = 0.08;
		depth.gain.value = 0.2;
		swell.connect(depth);
		depth.connect(level.gain);
		source.connect(filter);
		filter.connect(level);
		level.connect(master);
		source.start();
		swell.start();
		wind = { source, swell };
	}

	function stopWind() {
		if (!wind) return;
		wind.source.stop();
		wind.swell.stop();
		wind = null;
	}

	function onVisibility() {
		if (!ctx || !enabled) return;
		if (document.hidden) ctx.suspend();
		else ctx.resume();
	}

	let fadeTimer = 0;

	return {
		get enabled() {
			return enabled;
		},
		setEnabled(next) {
			if (disposed || next === enabled) return;
			const audio = context();
			if (!audio) return;
			enabled = next;
			clearTimeout(birdTimer);
			clearTimeout(fadeTimer);
			const now = audio.currentTime;
			master.gain.cancelScheduledValues(now);
			master.gain.setValueAtTime(master.gain.value, now);
			if (next) {
				audio.resume();
				startWind();
				master.gain.linearRampToValueAtTime(MASTER_LEVEL, now + FADE_IN_SECONDS);
				birdTimer = setTimeout(chirp, 1200);
				document.addEventListener('visibilitychange', onVisibility);
			} else {
				master.gain.linearRampToValueAtTime(0, now + FADE_OUT_SECONDS);
				fadeTimer = setTimeout(stopWind, FADE_OUT_SECONDS * 1000 + 60);
				document.removeEventListener('visibilitychange', onVisibility);
			}
		},
		pick(kind) {
			if (!enabled || !ctx) return;
			const [first, second] = notesFor(kind);
			tone(noteFrequency(first), 0, 0.45, 0.16);
			tone(noteFrequency(second), 0.09, 0.55, 0.12);
		},
		tick() {
			if (!enabled || !ctx) return;
			tone(1400, 0, 0.06, 0.07, 'triangle');
		},
		whoosh() {
			if (!enabled || !ctx) return;
			tone(220, 0, 0.35, 0.05, 'sawtooth');
			tone(330, 0.05, 0.3, 0.04, 'sawtooth');
		},
		dispose() {
			disposed = true;
			enabled = false;
			clearTimeout(birdTimer);
			clearTimeout(fadeTimer);
			document.removeEventListener('visibilitychange', onVisibility);
			stopWind();
			ctx?.close();
			ctx = null;
		}
	};
}
