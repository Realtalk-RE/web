<script>
	import Icon from '../Icon/Icon.svelte';

	let { kind = 'standard', label = '', note = '', icon = 'today', action } = $props();

	const POST_ROWS = [0, 1, 2];
	const LIST_ROWS = [0, 1, 2, 3, 4];
	const message = $derived(!!(label || note || action));
</script>

{#if message}
	<div class="rt-news-placeholder rt-news-placeholder--message">
		{#if label}
			<p class="rt-news-placeholder__label"><Icon name={icon} size={20} />{label}</p>
		{/if}
		{#if note}<p class="rt-news-placeholder__note">{note}</p>{/if}
		{#if action}<div class="rt-news-placeholder__action">{@render action()}</div>{/if}
	</div>
{:else}
	<div
		class="rt-news-placeholder rt-news-placeholder--{kind}"
		role="status"
		aria-label="Loading"
		aria-busy="true"
	>
		{#if kind === 'posts'}
			{#each POST_ROWS as row (row)}
				<span class="rt-news-placeholder__post">
					<span class="rt-news-placeholder__shape rt-news-placeholder__shape--avatar"></span>
					<span class="rt-news-placeholder__stack">
						<span class="rt-news-placeholder__shape" style:width="38%"></span>
						<span class="rt-news-placeholder__shape" style:width="92%"></span>
						<span class="rt-news-placeholder__shape" style:width="64%"></span>
					</span>
				</span>
			{/each}
		{:else if kind === 'list'}
			{#each LIST_ROWS as row (row)}
				<span class="rt-news-placeholder__stack">
					<span class="rt-news-placeholder__shape" style:width="24%"></span>
					<span class="rt-news-placeholder__shape" style:width="94%"></span>
				</span>
			{/each}
		{:else if kind === 'chart'}
			<span class="rt-news-placeholder__shape" style:width="44%"></span>
			<span class="rt-news-placeholder__shape" style:width="28%"></span>
			<span class="rt-news-placeholder__shape rt-news-placeholder__shape--plot"></span>
		{:else}
			<span class="rt-news-placeholder__shape rt-news-placeholder__shape--picture"></span>
			{#if kind !== 'video'}
				<span class="rt-news-placeholder__shape" style:width="24%"></span>
				<span
					class="rt-news-placeholder__shape rt-news-placeholder__shape--headline"
					style:width="92%"
				></span>
				<span
					class="rt-news-placeholder__shape rt-news-placeholder__shape--headline"
					style:width="64%"
				></span>
				<span class="rt-news-placeholder__shape" style:width="40%"></span>
			{/if}
		{/if}
	</div>
{/if}

<style>
	.rt-news-placeholder {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-news-placeholder--posts,
	.rt-news-placeholder--list {
		gap: 1.5rem;
	}
	.rt-news-placeholder--message {
		align-items: center;
		gap: var(--rt-space-2);
		margin-block: auto;
		text-align: center;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}

	.rt-news-placeholder__post {
		display: flex;
		gap: 0.75rem;
	}
	.rt-news-placeholder__stack {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		min-width: 0;
	}

	.rt-news-placeholder__shape {
		display: block;
		flex: none;
		height: var(--rt-meta-size);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-news-placeholder__shape--headline {
		height: var(--rt-title-size);
	}
	.rt-news-placeholder--lead .rt-news-placeholder__shape--headline {
		height: var(--rt-display-size);
	}
	.rt-news-placeholder__shape--avatar {
		width: 2.5rem;
		height: 2.5rem;
	}
	.rt-news-placeholder__shape--picture,
	.rt-news-placeholder__shape--plot {
		width: 100%;
		height: auto;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-news-placeholder__shape--picture {
		aspect-ratio: 16 / 9;
	}
	.rt-news-placeholder__shape--plot {
		height: 13.75rem;
	}

	.rt-news-placeholder__label,
	.rt-news-placeholder__note {
		margin: 0;
	}
	.rt-news-placeholder__label {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		font-weight: 600;
	}
	.rt-news-placeholder__note {
		color: var(--rt-ink-2);
		text-wrap: pretty;
	}
	.rt-news-placeholder__action {
		margin-top: var(--rt-space-3);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-news-placeholder__shape {
			background: linear-gradient(
					90deg,
					var(--rt-wash) 25%,
					var(--rt-line) 50%,
					var(--rt-wash) 75%
				)
				0 0 / 200% 100%;
			animation: rt-news-shimmer var(--rt-motion-slow) ease-in-out infinite;
		}
	}
	@keyframes rt-news-shimmer {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: -100% 0;
		}
	}

	@media (max-width: 767px) {
		.rt-news-placeholder--message,
		.rt-news-placeholder__shape--picture,
		.rt-news-placeholder__shape--plot {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>
