<script>
	import Icon from '../Icon/Icon.svelte';
	import Logo from '../Logo/Logo.svelte';

	let { kind = 'standard', label = '', note = '', icon = 'today', action } = $props();

	const headlineWidths = ['92%', '64%'];
	const postWidths = ['38%', '92%', '70%'];
</script>

<div class="rt-news-placeholder rt-news-placeholder--{kind}">
	{#if kind === 'posts'}
		<div class="rt-news-placeholder__rows" aria-hidden="true">
			{#each [0, 1, 2] as row (row)}
				<div class="rt-news-placeholder__post">
					<span class="rt-news-placeholder__bar rt-news-placeholder__bar--avatar"></span>
					<span class="rt-news-placeholder__stack">
						{#each postWidths as width (width)}
							<span class="rt-news-placeholder__bar" style:width></span>
						{/each}
					</span>
				</div>
			{/each}
		</div>
	{:else}
		<span class="rt-news-placeholder__frame" aria-hidden="true">
			{#if kind === 'video'}
				<span class="rt-news-placeholder__play"><Icon name="play" size={24} /></span>
			{:else}
				<Logo kind="mark" tone="ink" size={kind === 'lead' ? 56 : 40} />
			{/if}
		</span>
		{#if kind !== 'video'}
			<span class="rt-news-placeholder__words" aria-hidden="true">
				<span class="rt-news-placeholder__bar rt-news-placeholder__bar--kicker"></span>
				{#each headlineWidths as width (width)}
					<span
						class="rt-news-placeholder__bar rt-news-placeholder__bar--headline"
						style:width
					></span>
				{/each}
				<span class="rt-news-placeholder__bar rt-news-placeholder__bar--byline"></span>
			</span>
		{/if}
	{/if}

	{#if label || note || action}
		<div class="rt-news-placeholder__caption">
			{#if label}
				<p class="rt-news-placeholder__label">
					<Icon name={icon} size={18} />{label}
				</p>
			{/if}
			{#if note}<p class="rt-news-placeholder__note">{note}</p>{/if}
			{#if action}<div class="rt-news-placeholder__action">{@render action()}</div>{/if}
		</div>
	{/if}
</div>

<style>
	.rt-news-placeholder {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-news-placeholder__frame {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}

	.rt-news-placeholder__play {
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}

	.rt-news-placeholder__words,
	.rt-news-placeholder__stack,
	.rt-news-placeholder__rows {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.rt-news-placeholder__words {
		gap: 0.75rem;
	}

	.rt-news-placeholder__stack {
		flex: 1;
		gap: 0.5rem;
	}

	.rt-news-placeholder__rows {
		gap: 1.5rem;
	}

	.rt-news-placeholder__bar {
		display: block;
		height: var(--rt-meta-size);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}

	.rt-news-placeholder__bar--kicker {
		width: 28%;
	}

	.rt-news-placeholder__bar--headline {
		height: var(--rt-title-size);
	}

	.rt-news-placeholder--lead .rt-news-placeholder__bar--headline {
		height: var(--rt-display-size);
	}

	.rt-news-placeholder__bar--byline {
		width: 44%;
	}

	.rt-news-placeholder__bar--avatar {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
	}

	.rt-news-placeholder__post {
		display: flex;
		gap: 0.75rem;
		align-items: flex-start;
	}

	.rt-news-placeholder__caption {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}

	.rt-news-placeholder__label,
	.rt-news-placeholder__note {
		margin: 0;
	}

	.rt-news-placeholder__label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 600;
	}

	.rt-news-placeholder__note {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
		text-wrap: pretty;
	}

	.rt-news-placeholder__action {
		margin-top: 0.5rem;
	}

	@media (max-width: 767px) {
		.rt-news-placeholder__frame {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>
