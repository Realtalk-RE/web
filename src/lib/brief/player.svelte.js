import { listVideos } from '#lib/videos/data.js';
import { videoIdFromLink } from '#lib/podcasts/youtube.js';

const API_SRC = 'https://www.youtube.com/iframe_api';
const UNLOCK_EVENTS = ['pointerdown', 'keydown'];
const GESTURE_CLICK_GRACE_MS = 400;
const AUTOPLAY_CHECK_MS = 1500;
const TICK_MS = 250;
const VIDEOS_TO_SCAN = 10;
const YT_ENDED = 0;
const YT_PLAYING = 1;
const YT_PAUSED = 2;

export const brief = $state({
	title: '',
	description: '',
	live: false,
	dismissed: false,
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
let waitingForGesture = false;
let gesturePlayedAt = 0;
let ticker;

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
	const host = document.createElement('div');
	host.setAttribute('aria-hidden', 'true');
	host.style.cssText =
		'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden';
	const mount = document.createElement('div');
	host.append(mount);
	document.body.append(host);
	return mount;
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
		stopWaitingForGesture();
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

function stopWaitingForGesture() {
	if (!waitingForGesture) return;
	waitingForGesture = false;
	for (const type of UNLOCK_EVENTS) window.removeEventListener(type, playAfterGesture, true);
}

function playAfterGesture() {
	stopWaitingForGesture();
	gesturePlayedAt = Date.now();
	player?.playVideo();
}

function waitForGesture() {
	if (waitingForGesture) return;
	waitingForGesture = true;
	for (const type of UNLOCK_EVENTS) window.addEventListener(type, playAfterGesture, true);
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

export function autoplay() {
	if (!player || !brief.available || brief.started || waitingForGesture) return;
	player.playVideo();
	setTimeout(() => {
		if (!brief.playing && !brief.started) waitForGesture();
	}, AUTOPLAY_CHECK_MS);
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
	brief.dismissed = true;
}

export function pause() {
	if (brief.playing) player?.pauseVideo();
}

export function toggle() {
	if (!player || !brief.available) return;
	if (Date.now() - gesturePlayedAt < GESTURE_CLICK_GRACE_MS) return;
	stopWaitingForGesture();
	if (brief.playing) player.pauseVideo();
	else player.playVideo();
}

export function seek(seconds) {
	if (!player) return;
	player.seekTo(seconds, true);
	brief.time = seconds;
}
