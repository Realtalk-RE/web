<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';

	/** Every show in the network as a card, plus the network's other places. */
	let { shows = [], onpick } = $props();

	const more = [
		{
			icon: 'mail',
			name: 'Behind the Shine',
			note: 'David’s free weekly textletter',
			href: '/behind-the-shine'
		},
		{
			icon: 'mic',
			name: 'The Greene Room',
			note: 'Live rooms with David and guests',
			href: '/spaces'
		},
		{ icon: 'book', name: 'Free guides', note: 'PDFs from David’s books', href: '/guides' },
		{ icon: 'people', name: 'Mentorship', note: 'Coaching with David', href: '/mentorship' }
	];
</script>

<div class="network">
	{#if shows.length}
		<section aria-label="Shows">
			<SectionHead title="Shows" level={2} size="title" />
			<ul class="network__grid">
				{#each shows as show (show.id)}
					<li>
						<button type="button" class="network__card" onclick={() => onpick?.(show.id)}>
							<span class="network__icon"><Icon name="podcasts" size={22} /></span>
							<b>{show.name}</b>
							{#if show.note}<span>{show.note}</span>{/if}
						</button>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
	<section aria-label="More from the network">
		<SectionHead title="More from the network" level={2} size="title" />
		<ul class="network__grid">
			{#each more as item (item.href)}
				<li>
					<a class="network__card" href={item.href}>
						<span class="network__icon"><Icon name={item.icon} size={22} /></span>
						<b>{item.name}</b>
						<span>{item.note}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
</div>

<style>
	.network {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 1.5rem 2rem 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	@media (max-width: 767px) {
		.network {
			padding: 1.25rem 1rem 0;
		}
	}
	.network__grid {
		list-style: none;
		margin: 0.5rem 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
		gap: 0.75rem;
	}
	.network__card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
		width: 100%;
		height: 100%;
		box-sizing: border-box;
		padding: 1rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		text-decoration: none;
		cursor: pointer;
	}
	.network__card:hover {
		box-shadow: var(--rt-shadow-raise);
	}
	.network__card:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.network__card b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.network__card span:not(.network__icon) {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.network__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
		margin-bottom: 0.25rem;
	}
</style>
