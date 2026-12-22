<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { timeLabel } from './meetups.js';

	let { meetup = null, loading = false, oninterested } = $props();

	const day = $derived(meetup ? new Date(`${meetup.date}T00:00:00Z`) : null);
	const part = (options) => day?.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' }) ?? '';
	const href = $derived(meetup ? `/forums/${meetup.id}` : undefined);
	const interest = $derived(
		meetup?.interested
			? `${meetup.interested} ${meetup.interested === 1 ? 'person' : 'people'} interested`
			: ''
	);
</script>

<article class="meetup">
	<div class="meetup__day">
		{#if loading}
			<Skeleton kind="block" width="2rem" height="2.75rem" />
		{:else}
			<span class="meetup__month">{part({ month: 'short' })}</span>
			<span class="meetup__date">{part({ day: 'numeric' })}</span>
		{/if}
	</div>
	<div class="meetup__words">
		<h3 class="meetup__title">
			{#if loading}<Skeleton width="80%" />{:else}<a {href}>{meetup.title}</a>{/if}
		</h3>
		<p class="meetup__line">
			{#if loading}<Skeleton width="60%" />{:else}{part({ weekday: 'long' })} at {timeLabel(
					meetup.time
				)} · {meetup.city.label}{/if}
		</p>
		<p class="meetup__line">
			{#if loading}<Skeleton width="50%" />{:else}{meetup.spot}{/if}
		</p>
		{#if !loading && meetup.notes}<p class="meetup__notes">{meetup.notes}</p>{/if}
		{#if !loading}
			<p class="meetup__line">
				Hosted by {meetup.mine ? 'you' : `@${meetup.host}`}{interest ? ` · ${interest}` : ''}
			</p>
		{/if}
		<div class="meetup__actions">
			{#if loading}
				<Skeleton kind="block" width="8rem" height="2.25rem" />
			{:else}
				{#if !meetup.mine}
					<Button
						variant={meetup.amInterested ? 'tint' : 'primary'}
						size="compact"
						aria-pressed={meetup.amInterested}
						onclick={oninterested}>{meetup.amInterested ? 'Interested' : 'I’m interested'}</Button
					>
				{/if}
				<Button variant="outline" size="compact" {href}
					>{meetup.mine ? 'See replies' : 'Ask the host'}</Button
				>
			{/if}
		</div>
	</div>
</article>

<style>
	.meetup {
		display: flex;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4) 0;
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.meetup:last-child {
		border-bottom: 0;
	}
	.meetup__day {
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 3rem;
	}
	.meetup__month {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-blue-text);
	}
	.meetup__date {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.meetup__words {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.meetup__title {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.meetup__title a {
		color: inherit;
		text-decoration: none;
	}
	.meetup__title a:hover {
		text-decoration: underline;
	}
	.meetup__line,
	.meetup__notes {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.meetup__notes {
		margin: var(--rt-space-2) 0;
		color: var(--rt-ink);
		white-space: pre-line;
	}
	.meetup__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		margin-top: var(--rt-space-3);
	}
</style>
