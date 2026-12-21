const MAX_FRAME_SECONDS = 1 / 30;
const FADE_OUT_FRACTION_OF_LIFE = 0.35;
const GOLDEN_RATIO_FRACTION = 0.618;

let particles = [];
let canvas = null;
let ctx = null;
let width = 0;
let height = 0;
let frame = 0;
let last = 0;
let waiting = [];
let timers = [];

export function prefersReducedMotion() {
	return typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const random = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function token(name) {
	return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}

function sparkPalette() {
	return ['rt-blue', 'rt-blue-text', 'rt-up', 'rt-cta'].map(token);
}

function resize() {
	if (!canvas || !ctx) return;
	const dpr = Math.min(window.devicePixelRatio || 1, 2);
	width = window.innerWidth;
	height = window.innerHeight;
	canvas.width = Math.round(width * dpr);
	canvas.height = Math.round(height * dpr);
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function ensureCanvas() {
	if (canvas) return;
	canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	Object.assign(canvas.style, {
		position: 'fixed',
		inset: '0',
		width: '100vw',
		height: '100vh',
		pointerEvents: 'none',
		zIndex: '2147483000'
	});
	document.body.appendChild(canvas);
	ctx = canvas.getContext('2d');
	resize();
	window.addEventListener('resize', resize);
}

function teardown() {
	cancelAnimationFrame(frame);
	frame = 0;
	window.removeEventListener('resize', resize);
	canvas?.remove();
	canvas = null;
	ctx = null;
	particles = [];
	const done = waiting;
	waiting = [];
	done.forEach((resolve) => resolve());
}

function tick(now) {
	if (!ctx) return;
	const dt = Math.min((now - last) / 1000, MAX_FRAME_SECONDS);
	last = now;
	ctx.clearRect(0, 0, width, height);

	const snapshot = particles;
	particles = [];
	const alive = [];
	for (const p of snapshot) {
		p.age += dt;
		if (p.age >= p.life || (p.dieBelow != null && p.y > height + p.dieBelow)) {
			p.onDeath?.(p);
			continue;
		}
		p.vx *= 1 - p.drag * dt;
		p.vy *= 1 - p.drag * dt;
		p.vy += p.gravity * dt;
		p.px = p.x;
		p.py = p.y;
		p.x += p.vx * dt;
		p.y += p.vy * dt;
		p.update?.(p, dt);
		const remaining = 1 - p.age / p.life;
		const alpha = p.noFade ? 1 : Math.min(1, remaining / FADE_OUT_FRACTION_OF_LIFE);
		p.draw(ctx, p, alpha);
		alive.push(p);
	}
	particles = alive.concat(particles);

	if (particles.length === 0 && timers.length === 0) teardown();
	else frame = requestAnimationFrame(tick);
}

function spawn(batch) {
	ensureCanvas();
	particles.push(...batch);
	if (!frame) {
		last = performance.now();
		frame = requestAnimationFrame(tick);
	}
}

function finished() {
	return new Promise((resolve) => waiting.push(() => resolve(undefined)));
}

function drawStreak(c, p, alpha) {
	const flicker = p.age > p.life * 0.6 ? random(0.4, 1) : 1;
	c.globalAlpha = alpha * flicker;
	c.strokeStyle = p.color;
	c.lineWidth = p.size;
	c.lineCap = 'round';
	c.beginPath();
	c.moveTo(p.px ?? p.x, p.py ?? p.y);
	c.lineTo(p.x, p.y);
	c.stroke();
	c.globalAlpha = 1;
}

function drawRocket(c, p) {
	c.globalAlpha = 1;
	c.strokeStyle = p.color;
	c.lineWidth = 3;
	c.lineCap = 'round';
	c.beginPath();
	c.moveTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04);
	c.lineTo(p.x, p.y);
	c.stroke();
}

function explode(rocket, palette) {
	const count = Math.round(random(56, 76));
	const colors = [pick(palette), pick(palette)];
	const power = random(260, 380);
	const sparks = [];
	for (let i = 0; i < count; i++) {
		const angle = (Math.PI * 2 * i) / count + random(-0.08, 0.08);
		const onInnerRing = i % 2 === 1;
		const speed = power * (onInnerRing ? random(0.55, 0.75) : random(0.85, 1));
		sparks.push({
			x: rocket.x,
			y: rocket.y,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed,
			age: 0,
			life: random(1.1, 1.7),
			color: colors[i % 2],
			drag: 2.4,
			gravity: 160,
			size: i % 3 === 0 ? 3 : 2,
			draw: drawStreak
		});
	}
	spawn(sparks);
}

export function fireworks(options = {}) {
	if (prefersReducedMotion()) return Promise.resolve();
	const { shells = 6 } = options;
	const palette = sparkPalette();
	const rocketColor = token('rt-blue');
	ensureCanvas();

	for (let i = 0; i < shells; i++) {
		const delay = i === 0 ? 0 : i * 380 + random(-120, 120);
		const timer = setTimeout(() => {
			timers = timers.filter((t) => t !== timer);
			if (!canvas) ensureCanvas();
			const x = width * (0.15 + 0.7 * ((i * GOLDEN_RATIO_FRACTION) % 1)) + random(-30, 30);
			const peak = height * random(0.18, 0.38);
			const gravity = 900;
			const launchSpeedThatStopsAtPeak = Math.sqrt(2 * gravity * (height - peak));
			const vy = -launchSpeedThatStopsAtPeak;
			const secondsToTopOfArc = launchSpeedThatStopsAtPeak / gravity;
			spawn([
				{
					x,
					y: height + 10,
					vx: random(-40, 40),
					vy,
					age: 0,
					life: secondsToTopOfArc,
					color: rocketColor,
					drag: 0,
					gravity,
					draw: drawRocket,
					onDeath: (p) => explode(p, palette)
				}
			]);
		}, delay);
		timers.push(timer);
	}
	return finished();
}

const BILL_W = 56;
const BILL_H = 28;
const COIN = 22;
const HI_DPI_SPRITE_SCALE = 3;
const spritesByKindAndTheme = {};

function sprite(kind) {
	const up = token('rt-up');
	const paper = token('rt-paper');
	const font = token('rt-font-family') || 'sans-serif';
	const key = `${kind}|${up}|${paper}`;
	if (spritesByKindAndTheme[key]) return spritesByKindAndTheme[key];
	const w = kind === 'bill' ? BILL_W : COIN;
	const h = kind === 'bill' ? BILL_H : COIN;
	const c = document.createElement('canvas');
	c.width = w * HI_DPI_SPRITE_SCALE;
	c.height = h * HI_DPI_SPRITE_SCALE;
	const g = c.getContext('2d');
	g.scale(HI_DPI_SPRITE_SCALE, HI_DPI_SPRITE_SCALE);
	g.textAlign = 'center';
	g.textBaseline = 'middle';

	if (kind === 'bill') {
		g.fillStyle = up;
		g.beginPath();
		g.roundRect(0, 0, w, h, 3);
		g.fill();
		g.strokeStyle = paper;
		g.globalAlpha = 0.55;
		g.lineWidth = 1.2;
		g.beginPath();
		g.roundRect(2.5, 2.5, w - 5, h - 5, 2);
		g.stroke();
		for (const [x, y] of [
			[7, 7],
			[w - 7, 7],
			[7, h - 7],
			[w - 7, h - 7]
		]) {
			g.fillStyle = paper;
			g.beginPath();
			g.arc(x, y, 2, 0, Math.PI * 2);
			g.fill();
		}
		g.globalAlpha = 1;
		g.fillStyle = paper;
		g.beginPath();
		g.ellipse(w / 2, h / 2, 8, 8, 0, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = up;
		g.font = `700 12px ${font}`;
		g.fillText('$', w / 2, h / 2 + 0.5);
	} else {
		g.fillStyle = up;
		g.beginPath();
		g.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = paper;
		g.beginPath();
		g.arc(w / 2, h / 2, w / 2 - 2.5, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = up;
		g.font = `800 12px ${font}`;
		g.fillText('$', w / 2, h / 2 + 0.5);
	}
	spritesByKindAndTheme[key] = c;
	return c;
}

function drawMoney(c, p) {
	const w = p.kind === 'bill' ? BILL_W : COIN;
	const h = p.kind === 'bill' ? BILL_H : COIN;
	c.save();
	c.translate(p.x, p.y);
	c.rotate(p.rotation);
	const flip = Math.cos(p.flip);
	if (p.kind === 'bill') c.scale(1, Math.max(Math.abs(flip), 0.08) * Math.sign(flip || 1));
	else c.scale(Math.max(Math.abs(flip), 0.12), 1);
	c.drawImage(p.sprite, -w / 2, -h / 2, w, h);
	c.restore();
}

function updateMoney(p, dt) {
	p.x += Math.sin(p.age * p.swayRate + p.phase) * p.sway * dt;
	p.rotation = p.baseRotation + Math.sin(p.age * p.rockRate + p.phase) * p.rock;
	p.flip += p.flipSpeed * dt;
}

export function moneyRain(options = {}) {
	if (prefersReducedMotion()) return Promise.resolve();
	const { bills = 34, coins = 16 } = options;
	ensureCanvas();
	const billSprite = sprite('bill');
	const coinSprite = sprite('coin');
	const total = bills + coins;
	const batch = [];
	for (let i = 0; i < total; i++) {
		const kind = i < bills ? 'bill' : 'coin';
		const lane = ((i * GOLDEN_RATIO_FRACTION) % 1) * width;
		batch.push({
			kind,
			sprite: kind === 'bill' ? billSprite : coinSprite,
			x: lane + random(-20, 20),
			y: -40 - random(0, height * 0.9),
			vx: 0,
			vy: random(40, 120),
			age: 0,
			life: 30,
			dieBelow: 60,
			noFade: true,
			drag: kind === 'bill' ? 1.1 : 0.8,
			gravity: kind === 'bill' ? 260 : 320,
			rotation: 0,
			baseRotation: random(-0.6, 0.6),
			rock: kind === 'bill' ? random(0.25, 0.5) : random(0.1, 0.2),
			rockRate: random(1.5, 2.6),
			sway: kind === 'bill' ? random(40, 90) : random(15, 35),
			swayRate: random(1.2, 2.2),
			phase: random(0, Math.PI * 2),
			flip: random(0, Math.PI * 2),
			flipSpeed: kind === 'bill' ? random(2, 4.5) : random(5, 9),
			draw: drawMoney,
			update: updateMoney
		});
	}
	spawn(batch);
	return finished();
}
