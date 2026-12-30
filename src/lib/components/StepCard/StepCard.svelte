<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		id,
		num = 1,
		total = 0,
		title = '',
		state = 'later',
		status = '',
		about = '',
		todo = '',
		fine = '',
		factsTitle = 'On this deal',
		facts = [],
		level = 3,
		tools,
		action,
		help,
		children
	} = $props();

	const outside = (href) => /^https?:/.test(href);
</script>

<section {id} class="rt-step-card rt-step-card--{state}" aria-label={title}>
	<header class="rt-step-card__head">
		<span class="rt-step-card__num" aria-hidden="true">
			{#if state === 'done'}<Icon name="check" size={18} weight="bold" />{:else}{num}{/if}
		</span>
		<div class="rt-step-card__names">
			<span class="rt-step-card__count">Step {num}{total ? ` of ${total}` : ''}</span>
			<svelte:element this={`h${level}`} class="rt-step-card__title">{title}</svelte:element>
		</div>
		{#if status}<span class="rt-step-card__status">{status}</span>{/if}
	</header>

	{#if about || todo || facts.length || children}
		<div class="rt-step-card__body" class:rt-step-card__body--split={facts.length || children}>
			{#if about || todo}
				<div class="rt-step-card__words">
					{#if about}
						<div>
							<span class="rt-step-card__label">What happens</span>
							<p>{about}</p>
						</div>
					{/if}
					{#if todo}
						<div>
							<span class="rt-step-card__label">What to do</span>
							<p>{todo}</p>
						</div>
					{/if}
					{#if fine}<p class="rt-step-card__fine">{fine}</p>{/if}
				</div>
			{/if}
			{#if facts.length || children}
				<div class="rt-step-card__deal">
					<span class="rt-step-card__label">{factsTitle}</span>
					{#if facts.length}
						<dl>
							{#each facts as fact (fact.label)}
								<div>
									<dt>{fact.label}</dt>
									<dd
										class:rt-step-card__up={fact.up}
										class:rt-step-card__empty={fact.empty}
									>
										{#if fact.href}
											<a
												href={fact.href}
												target={outside(fact.href) ? '_blank' : undefined}
												rel={outside(fact.href) ? 'noopener noreferrer' : undefined}>{fact.value}</a
											>
										{:else}{fact.value}{/if}
									</dd>
								</div>
							{/each}
						</dl>
					{/if}
					{@render children?.()}
				</div>
			{/if}
		</div>
	{/if}

	{@render help?.()}

	{#if tools || action}
		<footer class="rt-step-card__foot">
			<div class="rt-step-card__tools">{@render tools?.()}</div>
			{@render action?.()}
		</footer>
	{/if}
</section>

<style>
	.rt-step-card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		scroll-margin-top: 6rem;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		color: var(--rt-ink);
	}
	.rt-step-card--now {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-step-card__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.rt-step-card__num {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-size: var(--rt-title-size);
		line-height: 1;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.rt-step-card--now .rt-step-card__num,
	.rt-step-card--done .rt-step-card__num {
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.rt-step-card__names {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.rt-step-card__count,
	.rt-step-card__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-step-card__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		overflow-wrap: anywhere;
	}
	.rt-step-card__status {
		flex: none;
		padding: var(--rt-space-1) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.rt-step-card--now .rt-step-card__status,
	.rt-step-card--done .rt-step-card__status {
		background: color-mix(in srgb, var(--rt-blue) 12%, transparent);
		color: var(--rt-blue-text);
	}
	.rt-step-card__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--rt-space-4) var(--rt-space-5);
	}
	.rt-step-card__words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		max-width: var(--rt-width-read);
	}
	.rt-step-card__label {
		display: block;
		font-weight: var(--rt-weight-semibold);
	}
	.rt-step-card p {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.rt-step-card__deal {
		--rt-body-size: var(--rt-paragraph-small-size);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-step-card dl {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
	}
	.rt-step-card dl > div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
	}
	.rt-step-card dt {
		color: var(--rt-ink-2);
	}
	.rt-step-card dd {
		min-width: 0;
		margin: 0;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
		text-align: end;
		overflow-wrap: anywhere;
	}
	.rt-step-card dd.rt-step-card__up {
		color: var(--rt-up);
	}
	.rt-step-card dd.rt-step-card__empty {
		font-weight: var(--rt-weight-regular, 400);
		color: var(--rt-ink-2);
	}
	.rt-step-card dd a {
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.rt-step-card dd a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-step-card__foot {
		--rt-body-size: var(--rt-paragraph-small-size);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
	}
	.rt-step-card__tools {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	@media (min-width: 52rem) {
		.rt-step-card__body--split {
			grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
		}
	}
	@media (max-width: 40rem) {
		.rt-step-card {
			padding: var(--rt-space-4);
		}
	}
</style>
