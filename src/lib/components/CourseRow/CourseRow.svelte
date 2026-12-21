<script>
	let { name = '', detail = '', href, mark, progress = null, action = 'Start' } = $props();

	const share = $derived(progress === null ? null : Math.min(1, Math.max(0, progress)));
</script>

<li class="rt-course-row">
	<svelte:element this={href ? 'a' : 'div'} {href} class="rt-course-row__link">
		<span class="rt-course-row__mark">{@render mark?.()}</span>
		<span class="rt-course-row__text">
			<span class="rt-course-row__name">{name}</span>
			{#if detail}<span class="rt-course-row__detail">{detail}</span>{/if}
			{#if share !== null}
				<span
					class="rt-course-row__bar"
					role="progressbar"
					aria-label="{name} progress"
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow={Math.round(share * 100)}
				>
					<span class="rt-course-row__fill" style:width="{share * 100}%"></span>
				</span>
			{/if}
		</span>
		{#if href}<span class="rt-course-row__action">{action}</span>{/if}
	</svelte:element>
</li>

<style>
	.rt-course-row {
		display: flex;
	}
	.rt-course-row__link {
		display: flex;
		flex: 1;
		align-items: center;
		gap: var(--rt-space-4);
		box-sizing: border-box;
		min-height: 4.5rem;
		padding: var(--rt-space-3) var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		text-decoration: none;
	}
	@media (hover: hover) {
		a.rt-course-row__link:hover {
			background: var(--rt-motion-tint);
		}
	}
	a.rt-course-row__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-course-row__mark {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 3rem;
	}
	.rt-course-row__text {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.rt-course-row__name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
	}
	.rt-course-row__detail {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-course-row__bar {
		display: block;
		width: 100%;
		max-width: 12.5rem;
		height: var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		overflow: hidden;
	}
	.rt-course-row__fill {
		display: block;
		height: 100%;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
	}
	.rt-course-row__action {
		flex: none;
		display: inline-flex;
		align-items: center;
		box-sizing: border-box;
		min-height: 2.75rem;
		padding: 0 var(--rt-space-4);
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		font-size: var(--rt-body-size);
		font-weight: var(--rt-title-weight);
		transition:
			translate var(--rt-motion-press) ease,
			border-bottom-width var(--rt-motion-press) ease;
	}
	a.rt-course-row__link:active .rt-course-row__action {
		translate: 0 2px;
		border-bottom-width: 2px;
	}
</style>
