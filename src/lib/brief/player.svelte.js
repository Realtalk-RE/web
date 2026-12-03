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
	time: 0,
	duration: 0
});

let player;
let items = [];
let index = 0;
let liveItem = null;
let loading = false;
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
	if (!host) return;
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
	host.style.cssText = `position:fixed;left:${left}px;top:${top}px;width:${PREVIEW_WIDTH}px;height:${PREVIEW_HEIGHT}px;z-index:45;overflow:hidden;border-radius:1rem;background:#000;box-shadow:0 0.5rem 2rem rgba(0,0,0,0.3)`;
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
		brief.playing = true;
		brief.started = true;
		brief.duration = player.getDuration();
		startTicker();
		return;
	}
	if (data === YT_PAUSED || data === YT_ENDED) {
		brief.playing = false;
		stopTicker();
	}
	if (data === YT_ENDED) {
		brief.time = 0;
		if (items.length > 1) next();
	}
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
	if (play) player.loadVideoById(item.id);
	else player.cueVideoById(item.id);
}

async function pickVideos() {
	const videos = await listVideos(VIDEOS_TO_SCAN);
	return videos
		.filter((v) => v.embed)
		.map((v) => ({ id: videoIdFromLink(v.href), title: v.title, description: v.description }))
		.filter((v) => v.id);
}

export async function load() {
	if (player || loading || typeof window === 'undefined') return;
	loading = true;
	try {
		const [videos, YT] = await Promise.all([pickVideos(), loadYouTubeApi()]);
		items = liveItem ? [liveItem, ...videos] : videos;
		if (!items.length) return;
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
				},
				onStateChange,
				onError: () => {
					brief.available = false;
					brief.playing = false;
				}
			}
		});
	} catch {
		brief.available = false;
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
	if (brief.playing) player?.pauseVideo();
}

export function toggle() {
	if (!player || !brief.available) return;
	if (brief.playing) player.pauseVideo();
	else player.playVideo();
}

export function seek(seconds) {
	if (!player) return;
	player.seekTo(seconds, true);
	brief.time = seconds;
}
