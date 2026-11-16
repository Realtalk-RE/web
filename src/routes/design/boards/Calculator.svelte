<script>
	/**
	 * Canvas artboards N4a "Calculator · one question at a time" and N4b "Calculator · result,
	 * post, next steps on top". Same data as the canvas: the Mesa ranch from dana_flips' post.
	 */
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import Calculator from '#lib/components/Calculator/Calculator.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;

	const sections = [
		{ id: 'menu', label: 'Menu', menu: true },
		{ id: 'news', label: 'News' },
		{ id: 'map', label: 'Map' },
		{ id: 'analyze', label: 'Analyze' },
		{ id: 'forums', label: 'Forums' },
		{ id: 'videos', label: 'Videos' },
		{ id: 'podcasts', label: 'Podcasts' }
	];
	const live = {
		host: 'David Greene',
		initials: 'DG',
		avatars: [person('dana_flips'), person('marcus_brrrr')],
		count: '+1.2k',
		title: 'Is Phoenix overbuilt?',
		href: '#'
	};
	const tickers = [
		{ name: '30-yr fixed', value: '6.75%', change: '0.06', up: false },
		{ name: 'PHX rent', value: '$2,140', change: '3.1%', up: true },
		{ name: 'Case-Shiller', value: '331.2', change: '0.4%', up: true },
		{ name: 'AUS rent', value: '$2,050', change: '1.2%', up: false },
		{ name: '10-yr Treasury', value: '4.21%', change: '0.02', up: true },
		{ name: 'IND rent', value: '$1,650', change: '4.0%', up: true },
		{ name: 'REITs', value: '1,284', change: '0.9%', up: true }
	];

	/** The home being run, shared by both artboards. */
	const home = {
		image: '/design/homes/mesa-ranch.svg',
		title: '3/2 ranch in Mesa',
		source: 'From dana_flips’ post · listed $412,500',
		avatarSrc: person('person_6'),
		cityLabel: 'PHX',
		forumName: 'Phoenix',
		sourcesLabel: 'Sources · Nov 5, 2026'
	};

	// N4a — mid-way through: price, down payment and rate in, on to rent.
	let stepValues = $state({
		price: '412500',
		down: '25',
		rate: '6.75',
		rent: '',
		tax: '',
		ins: ''
	});
	let step = $state(3);
	let stepping = $state(true);
	let stepRuns = $state(2);

	// N4b — the result, with next steps two answers in (insurance left to our estimate).
	let resultValues = $state({
		price: '412500',
		down: '25',
		rate: '6.75',
		rent: '2450',
		tax: '150',
		ins: ''
	});
	let answers = $state([
		{ answer: 'Yes', estimated: false },
		{ answer: 'I don’t know', estimated: true }
	]);
	let resultStepping = $state(false);
	let resultRuns = $state(2);
	let helping = $state(true);

	// A specimen: Post, Copy plan and Send just show their states.
	const specimen = { onpost: () => true, oncopy: () => {}, onsend: () => {} };
</script>

<section class="board">
	<p class="board__no">N4a · Calculator · one question at a time</p>
	<div class="page">
		<Masthead {sections} active="analyze" market="Phoenix" {live} {tickers} />
		<div class="page__body">
			<Calculator
				{...home}
				{...specimen}
				bind:stepping
				bind:step
				bind:values={stepValues}
				bind:runs={stepRuns}
			/>
		</div>
	</div>

	<p class="board__no">N4b · Calculator · result, post, next steps on top</p>
	<div class="page">
		<Masthead {sections} active="analyze" market="Phoenix" {live} {tickers} />
		<div class="page__body">
			<Calculator
				{...home}
				{...specimen}
				bind:stepping={resultStepping}
				bind:values={resultValues}
				bind:runs={resultRuns}
				bind:helping
				bind:answers
			/>
		</div>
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
	.board__no:not(:first-child) {
		margin-top: 3rem;
	}

	/* A full page, framed: the masthead over the 760px calculator column. */
	.page {
		overflow: hidden;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.page__body {
		padding: 0 2rem 4rem;
	}
</style>
