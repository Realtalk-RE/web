import { listVideos } from '#lib/videos/data.js';
import { videoIdFromLink } from '#lib/podcasts/youtube.js';

const API_SRC = 'https://www.youtube.com/iframe_api';
const TICK_MS = 250;
const VIDEOS_TO_SCAN = 10;
const PREVIEW_WIDTH = 320;
const PREVIEW_HEIGHT = 180;
const PREVIEW_GAP = 12;
const VIEWPORT_MARGIN = 8;
const HIDDEN_HOST_STYLE =
	'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
const YT_ENDED = 0;
const YT_PLAYING = 1;
const YT_PAUSED = 2;
const YT_BUFFERING = 3;
const MOBILE_QUERY = '(max-width: 767px)';
const GESTURE_EVENTS = ['pointerdown', 'touchend', 'keydown'];

export const brief = $state({
	title: '',
	description: '',
	live: false,
	dismissed: false,
	preview: false,
	hasNext: false,
	available: false,
	started: false,
	playing: false,
	loading: false,
	time: 0,
	duration: 0
});

let player;
let items = [];
let index = 0;
let liveItem = null;
let loading = false;
let failures = 0;
let ready;
let resolveReady;
let stageNode = null;
let stageFrame;
let ticker;
let host;

function loadYouTubeApi() {
	if (window.YT?.Player) return Promise.resolve(window.YT);
	return new Promise((resolve, reject) => {
		const previous = window.onYouTubeIframeAPIReady;
		window.onYouTubeIframeAPIReady = () => {
			previous?.();
			resolve(window.YT);
		};
		const script = document.createElement('script');
		script.src = API_SRC;
		script.onerror = reject;
		document.head.append(script);
	});
}

function createHost() {
	host = document.createElement('div');
	host.style.cssText = HIDDEN_HOST_STYLE;
	host.setAttribute('aria-hidden', 'true');
	const mount = document.createElement('div');
	host.append(mount);
	document.body.append(host);
	return mount;
}

export function placePreview(anchor) {
	if (!host || stageNode) return;
	if (!anchor || !brief.preview) {
		host.style.cssText = HIDDEN_HOST_STYLE;
		host.setAttribute('aria-hidden', 'true');
		return;
	}
	const maxLeft = window.innerWidth - PREVIEW_WIDTH - VIEWPORT_MARGIN;
	const left = Math.max(VIEWPORT_MARGIN, Math.min(anchor.left, maxLeft));
	const fitsAbove = anchor.top >= PREVIEW_HEIGHT + PREVIEW_GAP + VIEWPORT_MARGIN;
	const top = fitsAbove ? anchor.top - PREVIEW_HEIGHT - PREVIEW_GAP : anchor.bottom + PREVIEW_GAP;
	host.removeAttribute('aria-hidden');
	host.style.cssText = `position:fixed;left:${left}px;top:${top}px;width:${PREVIEW_WIDTH}px;height:${PREVIEW_HEIGHT}px;z-index:44;overflow:hidden;border-radius:1rem;background:#000;box-shadow:0 0.5rem 2rem rgba(0,0,0,0.3)`;
}

const STAGE_HOST_STYLE = (rect) =>
	`position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;z-index:5;overflow:hidden;border-radius:var(--rt-radius-squircle-40, 2rem);background:#000`;

function trackStage() {
	if (!stageNode || !host) return;
	host.removeAttribute('aria-hidden');
	host.style.cssText = STAGE_HOST_STYLE(stageNode.getBoundingClientRect());
	stageFrame = requestAnimationFrame(trackStage);
}

export async function playItem(item) {
	if (typeof window === 'undefined' || !item?.id) return;
	await load();
	await ready;
	if (!player) return;
	brief.dismissed = false;
	items = [item, ...items.filter((existing) => existing.id !== item.id)];
	select(0, { play: true });
}

export function stage(node, item) {
	stageNode = node;
	brief.preview = false;
	playItem(item);
	trackStage();
	return {
		update(next) {
			if (next?.id !== item?.id) playItem(next);
			item = next;
		},
		destroy() {
			cancelAnimationFrame(stageFrame);
			if (stageNode === node) stageNode = null;
			placePreview(null);
		}
	};
}

export function togglePreview() {
	brief.preview = !brief.preview;
}

function startTicker() {
	stopTicker();
	ticker = setInterval(() => {
		brief.time = player.getCurrentTime();
		brief.duration = player.getDuration();
	}, TICK_MS);
}

function stopTicker() {
	clearInterval(ticker);
	ticker = undefined;
}

function onStateChange({ data }) {
	if (data === YT_PLAYING) {
		failures = 0;
		brief.playing = true;
		brief.loading = false;
		brief.started = true;
		brief.duration = player.getDuration();
		startTicker();
		return;
	}
	if (data === YT_BUFFERING) {
		brief.loading = true;
		return;
	}
	if (data === YT_PAUSED || data === YT_ENDED) {
		brief.playing = false;
		brief.loading = false;
		stopTicker();
	}
	if (data === YT_ENDED) {
		brief.time = 0;
		if (items.length > 1) next();
	}
}

function onError() {
	brief.playing = false;
	brief.loading = false;
	stopTicker();
	failures += 1;
	if (items.length > 1 && failures < items.length) {
		next();
		return;
	}
	brief.available = false;
}

function autoplayOnMobile() {
	if (stageNode || !window.matchMedia(MOBILE_QUERY).matches || brief.dismissed) return;
	const stop = () => GESTURE_EVENTS.forEach((type) => window.removeEventListener(type, start, true));
	const start = () => {
		stop();
		if (!brief.started && !brief.dismissed) player.playVideo();
	};
	GESTURE_EVENTS.forEach((type) => window.addEventListener(type, start, { capture: true, once: true }));
	player.playVideo();
}

function show(item) {
	brief.title = item.title;
	brief.description = item.description ?? '';
	brief.live = Boolean(item.live);
	brief.hasNext = items.length > 1;
	brief.time = 0;
	brief.duration = 0;
}

function select(position, { play }) {
	index = (position + items.length) % items.length;
	const item = items[index];
	show(item);
	if (play) {
		brief.loading = true;
		player.loadVideoById(item.id);
	} else {
		brief.loading = false;
		player.cueVideoById(item.id);
	}
}

async function pickVideos() {
	const videos = await listVideos(VIDEOS_TO_SCAN);
	return videos
		.filter((v) => v.embed)
		.map((v) => ({ id: videoIdFromLink(v.href), title: v.title, description: v.description }))
		.filter((v) => v.id);
}

export async function load() {
	if (typeof window === 'undefined') return;
	if (player || loading) return ready;
	loading = true;
	ready ??= new Promise((resolve) => (resolveReady = resolve));
	try {
		const [videos, YT] = await Promise.all([pickVideos(), loadYouTubeApi()]);
		items = liveItem ? [liveItem, ...videos] : videos;
		if (!items.length) {
			resolveReady();
			return;
		}
		show(items[0]);
		player = new YT.Player(createHost(), {
			videoId: items[0].id,
			width: 1,
			height: 1,
			playerVars: { controls: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0 },
			events: {
				onReady: () => {
					const frame = player.getIframe();
					frame.style.width = '100%';
					frame.style.height = '100%';
					brief.available = true;
					brief.duration = player.getDuration();
					resolveReady();
					autoplayOnMobile();
				},
				onStateChange,
				onError
			}
		});
	} catch {
		brief.available = false;
		resolveReady();
	} finally {
		loading = false;
	}
}

export function next() {
	if (!player || items.length < 2) return;
	select(index + 1, { play: true });
}

export function setLive(status) {
	const id = status?.live ? videoIdFromLink(status.url ?? '') : '';
	if (!id) {
		if (!liveItem) return;
		items = items.filter((item) => !item.live);
		liveItem = null;
		if (!player) return;
		if (brief.live) select(0, { play: false });
		else brief.hasNext = items.length > 1;
		return;
	}
	if (liveItem?.id === id) return;
	liveItem = { id, title: status.title || 'RealTalk live', description: '', live: true };
	if (!player) return;
	items = [liveItem, ...items.filter((item) => !item.live)];
	if (brief.playing) {
		index = Math.min(index + 1, items.length - 1);
		brief.hasNext = true;
		return;
	}
	select(0, { play: brief.started });
}

export function dismiss() {
	pause();
	brief.preview = false;
	placePreview(null);
	brief.dismissed = true;
}

export function pause() {
	if (brief.playing || brief.loading) player?.pauseVideo();
}

export function toggle() {
	if (!player || !brief.available) return;
	if (brief.playing || brief.loading) player.pauseVideo();
	else player.playVideo();
}

export function seek(seconds) {
	if (!player) return;
	player.seekTo(seconds, true);
	brief.time = seconds;
}
