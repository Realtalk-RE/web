const PLACE_KEY = 'rt-last-place';
const VISIT_KEY = 'rt-visit';
const EXPLORED_KEY = 'rt-recent';
const EXPLORED = '[]';
const RESUMED = 'resumed';
const ONGOING = 'ongoing';
const SETTLE_MS = 8000;
const TAKES_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
const ONE_OFF = /^\/(auth|share|start|welcome|billing)(\/|$)/;

let detail = null;

export function isKept(pathname) {
	return /^\/(?!\/)/.test(pathname) && !ONE_OFF.test(pathname);
}

function readPlace() {
	try {
		return JSON.parse(sessionStorage.getItem(PLACE_KEY) ?? localStorage.getItem(PLACE_KEY));
	} catch {
		return null;
	}
}

function currentHref() {
	const { pathname, search } = window.location;
	return detail?.pathname === pathname ? detail.href : `${pathname}${search}`;
}

export function savePlace() {
	const { pathname } = window.location;
	if (!isKept(pathname)) return;
	const place = JSON.stringify({ href: currentHref(), y: Math.round(window.scrollY) });
	try {
		sessionStorage.setItem(PLACE_KEY, place);
		localStorage.setItem(PLACE_KEY, place);
		if (pathname !== '/') markExplored();
	} catch {
		return;
	}
}

export function forgetPlace() {
	try {
		sessionStorage.removeItem(PLACE_KEY);
		localStorage.removeItem(PLACE_KEY);
	} catch {
		return;
	}
}

export function describePlace(pathname, href) {
	detail = { pathname, href };
}

export function isNewVisitor() {
	try {
		return localStorage.getItem(EXPLORED_KEY) === null;
	} catch {
		return false;
	}
}

export function markExplored() {
	try {
		localStorage.setItem(EXPLORED_KEY, EXPLORED);
	} catch {
		return;
	}
}

function isReturning() {
	try {
		const resumed = sessionStorage.getItem(VISIT_KEY) === RESUMED;
		sessionStorage.setItem(VISIT_KEY, ONGOING);
		return resumed || performance.getEntriesByType('navigation')[0]?.type === 'reload';
	} catch {
		return false;
	}
}

function scrollOnceTallEnough(y) {
	const giveUpAt = performance.now() + SETTLE_MS;
	const controller = new AbortController();
	const stop = () => controller.abort();
	for (const type of TAKES_OVER) {
		window.addEventListener(type, stop, { passive: true, signal: controller.signal });
	}
	const attempt = () => {
		if (controller.signal.aborted) return;
		const reachable = document.documentElement.scrollHeight - window.innerHeight;
		if (reachable >= y || performance.now() > giveUpAt) {
			window.scrollTo({ top: y, behavior: 'instant' });
			stop();
			return;
		}
		requestAnimationFrame(attempt);
	};
	attempt();
	return stop;
}

export function returnToPlace() {
	const place = readPlace();
	const { pathname, search, hash } = window.location;
	if (!isReturning() || hash || !(place?.y > 0)) return () => {};
	if (place.href !== `${pathname}${search}`) return () => {};
	return scrollOnceTallEnough(place.y);
}
