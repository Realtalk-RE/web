<script>
	import Tag from '../Tag/Tag.svelte';

	let { links = [], title = 'Keep going' } = $props();
</script>

{#if links.length}
	<nav class="rt-related" aria-label={title}>
		<h2 class="rt-related__title">{title}</h2>
		<ul class="rt-related__list">
			{#each links as link (link.href)}
				<li class="rt-related__item">
					{#if link.city}
						<Tag kind="city" label={link.label} href={link.href} />
					{:else}
						<a class="rt-related__link" href={link.href}>{link.label}</a>
					{/if}
				</li>
			{/each}
		</ul>
	</nav>
{/if}

<style>
	.rt-related {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
	}

	.rt-related__title {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}

	.rt-related__list {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.rt-related__item {
		display: flex;
	}

	.rt-related__link {
		position: relative;
		display: inline-flex;
		align-items: center;
		height: 2rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		text-decoration: none;
		white-space: nowrap;
	}

	.rt-related__link::after {
		content: '';
		position: absolute;
		inset: -0.375rem 0;
	}

	.rt-related__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
