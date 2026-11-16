<script>
	/** Canvas artboard N7 — Live rooms · speakers, chat, clips. Same data as the canvas. */
	import SpacesRoom from '#lib/components/SpacesRoom/SpacesRoom.svelte';
	import SpacesClip from '#lib/components/SpacesRoom/SpacesClip.svelte';
	import SpacesClipSheet from '#lib/components/SpacesRoom/SpacesClipSheet.svelte';
	import SpacesNowPlaying from '#lib/components/SpacesRoom/SpacesNowPlaying.svelte';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import TabBar from '#lib/components/TabBar/TabBar.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;
	const face = {
		dana: person('dana_flips'),
		ravi: person('ravi_fourplex'),
		marcus: person('marcus_brrrr'),
		tasha: person('tasha_6doors'),
		lena: person('person_5'),
		jason: person('person_6')
	};

	const room = {
		title: 'Is Phoenix overbuilt? Rents vs. new supply',
		listenerCount: 1284,
		topic: 'Markets · PHX',
		speakers: [
			{ id: 'david', name: 'David', role: 'host', initials: 'DG', speaking: true },
			{ id: 'dana', name: 'Dana', role: 'speaker', src: face.dana },
			{ id: 'marcus', name: 'Marcus', role: 'speaker', src: face.marcus, speaking: true },
			{ id: 'ravi', name: 'Ravi', role: 'speaker', src: face.ravi }
		],
		listeners: [
			{ id: 'tasha', name: 'Tasha', src: face.tasha, requested: true },
			{ id: 'lena', name: 'Lena', src: face.lena },
			{ id: 'jason', name: 'Jason', src: face.jason },
			{ id: 'rigby', name: 'Rigby', src: face.ravi },
			{ id: 'maria', name: 'Maria', src: face.lena },
			{ id: 'cleve', name: 'Cleve', src: face.marcus },
			{ id: 'jess', name: 'Jess', src: face.dana },
			{ id: 'kian', name: 'Kian', src: face.tasha }
		]
	};

	let messages = $state([
		{
			id: 1,
			handle: 'tasha_6doors',
			time: '2m',
			src: face.tasha,
			text: 'Mesa permits are up 30%. That supply lands next summer.'
		},
		{
			id: 2,
			handle: 'ravi_fourplex',
			time: '2m',
			src: face.ravi,
			text: 'Rents up 3.1% says demand is still there though.'
		},
		{
			id: 3,
			handle: 'lena_landlord',
			time: '1m',
			src: face.lena,
			text: 'Same story in Austin two years ago. Then the price cuts.'
		},
		{
			id: 4,
			handle: 'marcus_brrrr',
			time: '1m',
			src: face.marcus,
			text: 'Clipping this. The supply chart part is gold.'
		}
	]);

	const clip = {
		speaker: 'dana_flips',
		speakerSrc: face.dana,
		length: '0:23',
		quote: '“Rents are up, but 4,000 units open in the east valley by June.”',
		room: room.title
	};

	const tabs = [
		{ id: 'today', icon: 'home', label: 'Today' },
		{ id: 'podcasts', icon: 'podcasts', label: 'Podcasts' },
		{ id: 'analyze', icon: 'analyze', label: 'Analyze' },
		{ id: 'map', icon: 'pin', label: 'Map' },
		{ id: 'you', icon: 'account', label: 'You' }
	];

	let roomPanel = $state('people');
	let chatPanel = $state('chat');
	let sent = 0;

	function send(text) {
		sent += 1;
		messages = [
			...messages,
			{ id: `mine-${sent}`, handle: 'jasoncoawette', time: 'now', src: face.jason, text }
		].slice(-6);
	}
</script>

<section class="board">
	<p class="board__no">N7 · Live rooms · speakers, chat, clips</p>

	<div class="phones">
		<section class="phone phone--bar" aria-label="Room">
			<SpacesRoom {...room} bind:panel={roomPanel} {messages} onsend={send} />
		</section>

		<section class="phone phone--bar" aria-label="Room chat">
			<SpacesRoom {...room} bind:panel={chatPanel} {messages} onsend={send} />
		</section>

		<section class="phone" aria-label="Create clip">
			<div class="phone__behind phone--bar" inert>
				<SpacesRoom {...room} canRequestToSpeak={false} />
			</div>
			<div class="phone__sheet"><SpacesClipSheet {clip} /></div>
		</section>

		<section class="phone phone--bar" aria-label="Today with a clip">
			<Masthead variant="mobile" />
			<div class="phone__feed">
				<PostCard
					avatarSrc={face.marcus}
					handle="marcus_brrrr"
					time="12m"
					body="This is the whole debate in 23 seconds."
					likes={41}
					comments={12}
					divider={false}
				>
					{#snippet embed()}
						<SpacesClip {...clip} />
					{/snippet}
				</PostCard>
			</div>
			<div class="phone__playing">
				<SpacesNowPlaying initials="DG" who="David Greene + 1,283 others" title={room.title} />
			</div>
			<div class="phone__nav"><TabBar size="full" {tabs} active="today" /></div>
		</section>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.phones {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem;
	}

	/* A 390 × 844 phone screen, as drawn on the canvas. */
	.phone {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 24.375rem;
		max-width: 100%;
		height: 52.75rem;
		overflow: hidden;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	/* Room for the status bar over the app's own top bar. */
	.phone--bar {
		padding-top: 2.75rem;
	}

	/* Create clip: the room dims to 35% behind a sheet that starts 200px down. */
	.phone__behind {
		position: absolute;
		inset: 0;
		opacity: 0.35;
	}
	.phone__sheet {
		position: absolute;
		inset: 12.5rem 0 0;
	}

	.phone__feed {
		padding: 0.25rem 0 0;
	}
	.phone__playing {
		position: absolute;
		left: 0.75rem;
		right: 0.75rem;
		bottom: 6.25rem;
	}
	.phone__nav {
		position: absolute;
		z-index: 1;
		left: 0.75rem;
		right: 0.75rem;
		bottom: 1.25rem;
	}
</style>
