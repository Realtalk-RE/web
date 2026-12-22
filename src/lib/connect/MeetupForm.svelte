<script>
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { resolveCity } from './cities.js';
	import { startMeetup } from './data.js';
	import {
		DEFAULT_TIME,
		MEETUP_LIMITS,
		TIME_OPTIONS,
		dayOptions,
		meetupProblem,
		suggestedTitle
	} from './meetups.js';

	let { open = $bindable(false), city = null, onstarted } = $props();

	const viewport = viewportVariant();

	let title = $state('');
	let cityText = $state('');
	let date = $state('');
	let time = $state(DEFAULT_TIME);
	let spot = $state('');
	let notes = $state('');
	let saving = $state(false);
	let problem = $state(null);
	let failure = $state('');

	const place = $derived(cityText.trim() ? resolveCity(cityText) : city);
	const days = $derived(dayOptions(place?.timeZone));
	const errorFor = (field) => (problem?.field === field ? problem.message : '');
	const trimTo = (limit) => (text) => text.slice(0, limit);

	async function save() {
		const draft = { title, city: place, date, time, spot, notes };
		problem = meetupProblem(draft);
		failure = '';
		if (problem) return;
		saving = true;
		try {
			onstarted?.(await startMeetup(draft));
			title = cityText = date = spot = notes = '';
			time = DEFAULT_TIME;
			open = false;
		} catch (err) {
			failure = err.message;
		} finally {
			saving = false;
		}
	}
</script>

<EditSheet
	{open}
	title="Start a meetup"
	variant={viewport.variant}
	{saving}
	error={failure}
	saveLabel="Post meetup"
	onclose={() => (open = false)}
	onsave={save}
>
	<Field
		label="Name"
		inputmode="text"
		placeholder={suggestedTitle(place)}
		format={trimTo(MEETUP_LIMITS.title)}
		bind:value={title}
	/>
	<Field
		label="City"
		inputmode="text"
		placeholder={city?.label ?? ''}
		error={errorFor('city')}
		bind:value={cityText}
	/>
	<Field label="Day" options={days} error={errorFor('date')} bind:value={date} />
	<Field label="Time" options={TIME_OPTIONS} bind:value={time} />
	<Field
		label="Where to meet"
		inputmode="text"
		hint="Pick a public place, like a coffee shop. Anyone can see this."
		error={errorFor('spot')}
		format={trimTo(MEETUP_LIMITS.spot)}
		bind:value={spot}
	/>
	<Input kind="multiline" rows={3} label="Details (optional)" bind:value={notes} />
</EditSheet>
