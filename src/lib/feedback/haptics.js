const PATTERNS = {
	tap: [8],
	select: [12],
	success: [12, 40, 12],
	warning: [30, 40, 30, 40, 30]
};

let switchLabel;

function reducedMotion() {
	return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;
}

function canVibrate() {
	return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function ensureSwitch() {
	if (switchLabel?.isConnected) return switchLabel;
	if (!document.body) return null;
	const label = document.createElement('label');
	const input = document.createElement('input');
	input.type = 'checkbox';
	input.setAttribute('switch', '');
	input.tabIndex = -1;
	label.setAttribute('aria-hidden', 'true');
	const hidden = {
		position: 'fixed',
		width: '1px',
		height: '1px',
		overflow: 'hidden',
		clip: 'rect(0 0 0 0)',
		opacity: '0',
		pointerEvents: 'none',
		top: '0',
		left: '0'
	};
	Object.assign(label.style, hidden);
	Object.assign(input.style, hidden);
	label.appendChild(input);
	document.body.appendChild(label);
	switchLabel = label;
	return label;
}

function canSwitchHaptic() {
	return (
		typeof document !== 'undefined' &&
		/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent) &&
		'ontouchend' in document
	);
}

function toggleSwitch() {
	ensureSwitch()?.click();
}

function pulseGamepad(weak, strong, duration) {
	const pads = navigator.getGamepads?.() ?? [];
	for (const pad of pads) {
		const actuator = pad?.vibrationActuator;
		if (!actuator?.playEffect) continue;
		actuator
			.playEffect('dual-rumble', {
				duration,
				weakMagnitude: weak,
				strongMagnitude: strong
			})
			.catch(() => {});
	}
}

function hasGamepadActuator() {
	const pads = navigator.getGamepads?.() ?? [];
	return Array.from(pads).some((pad) => pad?.vibrationActuator?.playEffect);
}

function play(name) {
	try {
		if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
		if (reducedMotion() || localStorage.getItem('rt-haptics-off') === '1') return;
		const pattern = PATTERNS[name];
		if (canVibrate()) {
			navigator.vibrate(pattern);
			return;
		}
		if (canSwitchHaptic()) {
			let at = 0;
			pattern.forEach((step, index) => {
				if (index % 2 === 1) {
					at += step;
					return;
				}
				if (at === 0) toggleSwitch();
				else setTimeout(toggleSwitch, at);
				at += step;
			});
			return;
		}
		if (hasGamepadActuator()) {
			const strong = name === 'warning' ? 0.8 : name === 'success' ? 0.4 : 0.2;
			pulseGamepad(
				strong / 2,
				strong,
				pattern.reduce((sum, step) => sum + step, 0)
			);
		}
	} catch {
		return;
	}
}

export function tap() {
	play('tap');
}

export function select() {
	play('select');
}

export function success() {
	play('success');
}

export function warning() {
	play('warning');
}

export function hapticsSupported() {
	try {
		if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
		return canVibrate() || canSwitchHaptic() || hasGamepadActuator();
	} catch {
		return false;
	}
}
