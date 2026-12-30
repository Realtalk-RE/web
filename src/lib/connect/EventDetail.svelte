<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { attendanceLabel, cityName, cityPhoto, dayParts } from './events.js';
	import { isUpcoming, timeLabel } from './meetups.js';

	let { event = null, saving = false, onclose, ongoing } = $props();

	const upcoming = $derived(!!event && isUpcoming(event));
	const day = $derived(event ? dayParts(event.date) : null);
	const photo = $derived(event ? cityPhoto(event.city) : null);
	const attendance = $derived(event ? attendanceLabel(event, upcoming ? 'upcoming' : 'past') : '');
</script>

<Sheet open={!!event} label={event?.title ?? ''} {onclose}>
	{#if event}
		<div class="event-detail">
			<SheetHeader title={event.title} {onclose} />
			<p class="event-detail__line">
				<Icon name="calendar" size={20} />
				<span>{day.weekday}, {day.date} at {timeLabel(event.time)}</span>
			</p>
			<p class="event-detail__line">
				<Icon name="pin" size={20} />
				<span>{event.spot ? `${event.spot}, ` : ''}{cityName(event.city)}</span>
			</p>
			<p class="event-detail__line">
				<Avatar src={event.hostAvatar} seed={event.host} alt="" size={20} />
				<span>
					{#if event.mine}Hosted by you{:else}Hosted by
						<a href="/profile/{encodeURIComponent(event.host)}">@{event.host}</a>{/if}
				</span>
			</p>
			{#if attendance}
				<p class="event-detail__line">
					<Icon name="people" size={20} />
					<span>{attendance}</span>
				</p>
			{/if}
			{#if event.notes}<p class="event-detail__notes">{event.notes}</p>{/if}
			<div class="event-detail__actions">
				{#if upcoming && !event.mine}
					<Button
						variant={event.amInterested ? 'outline' : 'primary'}
						aria-pressed={event.amInterested}
						disabled={saving}
						onclick={ongoing}>{event.amInterested ? 'Can’t make it' : 'I’m going'}</Button
					>
				{/if}
				<Button variant="outline" href="/forums/{event.id}"
					>{event.mine ? 'See replies' : 'Ask the host'}</Button
				>
			</div>
			{#if photo}
				<p class="event-detail__credit">
					City photo by <a href={photo.sourceUrl} target="_blank" rel="noopener">{photo.credit}</a
					>{photo.license ? `, ${photo.license}` : ''}
				</p>
			{/if}
		</div>
	{/if}
</Sheet>

<style>
	.event-detail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-5);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		overflow-wrap: anywhere;
	}
	.event-detail__line {
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-3);
		margin: 0;
	}
	.event-detail__line :global(svg) {
		flex: none;
		color: var(--rt-ink-2);
	}
	.event-detail a {
		color: inherit;
	}
	.event-detail__notes {
		margin: 0;
		white-space: pre-line;
	}
	.event-detail__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-2);
	}
	.event-detail__actions :global(a) {
		text-decoration: none;
	}
	.event-detail__credit {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
