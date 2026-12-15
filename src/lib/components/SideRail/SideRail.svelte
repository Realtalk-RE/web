<script>
	import Icon from '../Icon/Icon.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';

	let {
		variant = 'rail',
		sections = [],
		active = '',
		resources = [],
		markets = [],
		member = null,
		footer = [],
		onnavigate,
		onsignin
	} = $props();

	const percent = (value) => `${value >= 0 ? '+' : '−'}${Math.abs(value).toFixed(1)}%`;
</script>

<nav class="rt-side-rail rt-side-rail--{variant}" aria-label="Main">
	{#if variant === 'drawer'}
		<div class="rt-side-rail__member">
			{#if member}
				<a class="rt-side-rail__who" href={member.href} onclick={() => onnavigate?.()}>
					<Avatar src={member.avatar} seed={member.seed} size={48} />
					<span class="rt-side-rail__name">{member.name}</span>
					{#if member.handle}<span class="rt-side-rail__handle">@{member.handle}</span>{/if}
				</a>
				{#if member.following !== undefined}
					<p class="rt-side-rail__counts">
						<b>{member.following}</b> Following <b>{member.followers}</b> Followers
					</p>
				{/if}
			{:else}
				<Button variant="primary" onclick={() => onsignin?.()}>Log in</Button>
			{/if}
		</div>
	{/if}

	<ul class="rt-side-rail__list">
		{#each sections as s (s.id)}
			<li>
				<a
					class="rt-side-rail__row"
					href={s.href}
					aria-current={s.id === active ? 'page' : undefined}
					onclick={() => onnavigate?.()}
				>
					<Icon name={s.icon} size={20} weight={s.id === active ? 'fill' : 'regular'} />
					<span>{s.label}</span>
				</a>
			</li>
		{/each}
	</ul>

	{#if markets.length}
		<section class="rt-side-rail__block" aria-label="Markets">
			<h3 class="rt-side-rail__title">Markets</h3>
			<ul class="rt-side-rail__list">
				{#each markets as m (m.code)}
					<li>
						<a class="rt-side-rail__market" href={m.href} onclick={() => onnavigate?.()}>
							<span class="rt-side-rail__market-name">{m.name}</span>
							{#if m.rent}<span class="rt-side-rail__rent">{m.rent}</span>{/if}
							{#if m.change !== null && m.change !== undefined}
								<span class="rt-side-rail__change" class:rt-side-rail__change--down={m.change < 0}>
									{percent(m.change)}
								</span>
							{/if}
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if resources.length}
		<section class="rt-side-rail__block" aria-label="Resources">
			<h3 class="rt-side-rail__title">Resources</h3>
			<ul class="rt-side-rail__list">
				{#each resources as r (r.href)}
					<li>
						<a class="rt-side-rail__row rt-side-rail__row--quiet" href={r.href} onclick={() => onnavigate?.()}>
							<span>{r.label}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if footer.length}
		<ul class="rt-side-rail__footer">
			{#each footer as f (f.href)}
				<li><a href={f.href} onclick={() => onnavigate?.()}>{f.label}</a></li>
			{/each}
		</ul>
	{/if}
</nav>

<style>
	.rt-side-rail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		box-sizing: border-box;
		height: 100%;
		overflow-y: auto;
		padding: var(--rt-space-3) var(--rt-space-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	.rt-side-rail__list,
	.rt-side-rail__footer {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.rt-side-rail__row,
	.rt-side-rail__market {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		box-sizing: border-box;
		min-height: 2.25rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		color: var(--rt-ink-2);
		text-decoration: none;
		font-weight: 500;
		transition: background-color 120ms ease-out;
	}

	.rt-side-rail__row:hover,
	.rt-side-rail__market:hover {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}

	.rt-side-rail__row[aria-current='page'] {
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-weight: 600;
	}

	.rt-side-rail__row:focus-visible,
	.rt-side-rail__market:focus-visible,
	.rt-side-rail__who:focus-visible {
		outline: 2px solid var(--rt-blue);
		outline-offset: -2px;
	}

	.rt-side-rail__row--quiet {
		min-height: 2rem;
		font-weight: 400;
	}

	.rt-side-rail__block {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}

	.rt-side-rail__title {
		margin: 0;
		padding: var(--rt-space-2) var(--rt-space-3) 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 500;
		color: var(--rt-ink-2);
	}

	.rt-side-rail__market {
		justify-content: space-between;
		gap: var(--rt-space-2);
		font-variant-numeric: tabular-nums;
	}

	.rt-side-rail__market-name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--rt-ink);
	}

	.rt-side-rail__rent {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-side-rail__change {
		min-width: 3.25rem;
		text-align: right;
		font-size: var(--rt-meta-size);
		font-weight: 600;
		color: var(--rt-up);
	}

	.rt-side-rail__change--down {
		color: var(--rt-ink);
	}

	.rt-side-rail__footer {
		margin-top: auto;
		padding: var(--rt-space-2) var(--rt-space-3) 0;
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--rt-space-1) var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-side-rail__footer a {
		color: var(--rt-ink-2);
		text-decoration: none;
	}

	.rt-side-rail__footer a:hover {
		color: var(--rt-ink);
	}

	.rt-side-rail--drawer {
		padding: var(--rt-space-5) var(--rt-space-4);
	}

	.rt-side-rail--drawer .rt-side-rail__row {
		min-height: 2.75rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-side-rail--drawer .rt-side-rail__row--quiet {
		min-height: 2.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 500;
		color: var(--rt-ink-2);
	}

	.rt-side-rail__member {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: 0 var(--rt-space-3);
	}

	.rt-side-rail__who {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		color: inherit;
		text-decoration: none;
	}

	.rt-side-rail__name {
		margin-top: var(--rt-space-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
	}

	.rt-side-rail__handle,
	.rt-side-rail__counts {
		margin: 0;
		color: var(--rt-ink-2);
	}

	.rt-side-rail__counts b {
		color: var(--rt-ink);
		font-weight: 600;
	}
</style>
