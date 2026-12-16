<script>
	/**
	 * RealTalk SettingsList — canvas board "13 Settings · desktop and mobile".
	 *
	 * desktop: one Squircle-40 card with Lift, split 320px nav | detail. Nav rows are 56px,
	 *   icon + label (+ optional sub), the selected row sits on Wash with a 600 label. The
	 *   detail pane shows the selected section: Title heading, 64px rows (icon, label + sub,
	 *   then a Toggle or a value + chevron), danger rows in 600 underlined (never red — rule
	 *   02 keeps red for errors), and an optional note under the rows.
	 * mobile: title, the profile card, grouped rows — each row its own Paper card (radius
	 *   40 − 8). Pass `section` (with onback) to show a section's own screen: back, centered
	 *   title, rows as Paper cards with an optional Blue chip above the label and the value in
	 *   Blue Text, toggles at the row's end.
	 *
	 * Icons are names from the Icon set — never emoji.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Toggle from '../Toggle/Toggle.svelte';
	import Badge from '../Badge/Badge.svelte';

	let {
		variant = 'mobile', // 'desktop' | 'mobile'
		title = 'Settings',
		profile = null, // mobile only: { name, handle, avatarSrc, verified? }
		onback, // mobile section screen
		groups = [], // [{ label?, items: [{ id, icon, label, sub?, value?, onclick }] }]
		selectedId = '',
		// desktop only: the selected section's rows
		// { label, note?, rows: [{ id, icon, label, sub?, value?, chip?, kind: 'link' | 'toggle',
		//   checked?, danger?, onclick?, onchange? }] }
		section = null,
		detail // desktop only: custom detail pane, used when `section` isn't given
	} = $props();
</script>

{#if variant === 'desktop'}
	<div class="rt-settings rt-settings--desktop">
		<h1 class="rt-settings__title">{title}</h1>
		<div class="rt-settings__card">
			<nav class="rt-settings__nav" aria-label="{title} sections">
				{#each groups as group, gi (group.label ?? gi)}
					{#each group.items as item (item.id)}
						<button
							type="button"
							class="rt-settings__nav-item"
							class:rt-settings__nav-item--selected={item.id === selectedId}
							aria-current={item.id === selectedId ? 'page' : undefined}
							onclick={item.onclick}
						>
							<Icon name={item.icon} stroke={1.75} />
							<span class="rt-settings__text">
								<span class="rt-settings__label">{item.label}</span>
								{#if item.sub}<span class="rt-settings__sub">{item.sub}</span>{/if}
							</span>
						</button>
					{/each}
				{/each}
			</nav>

			<div class="rt-settings__detail">
				{#if section}
					<h2 class="rt-settings__heading">{section.label}</h2>
					{#each section.rows as row (row.id)}
						<div class="rt-settings__row">
							<Icon name={row.icon} stroke={1.75} />
							{#if row.kind === 'toggle'}
								<div class="rt-settings__toggle">
									<Toggle
										trailing
										title={row.label}
										subtitle={row.sub ?? ''}
										checked={row.checked}
										onchange={row.onchange}
									/>
								</div>
							{:else}
								<span class="rt-settings__text rt-settings__text--row">
									<span class="rt-settings__label" class:rt-settings__label--danger={row.danger}>
										{row.label}
										{#if row.chip}<span class="rt-settings__chip">{row.chip}</span>{/if}
									</span>
									{#if row.sub}<span class="rt-settings__sub">{row.sub}</span>{/if}
								</span>
								<button
									type="button"
									class="rt-settings__value"
									aria-label={row.label}
									onclick={row.onclick}
								>
									{#if row.value}{row.value}{/if}
									<Icon name="chevron-right" size={18} />
								</button>
							{/if}
						</div>
					{/each}
					{#if section.note}<p class="rt-settings__note">{section.note}</p>{/if}
				{:else if detail}
					{@render detail()}
				{/if}
			</div>
		</div>
	</div>
{:else if section}
	<div class="rt-settings rt-settings--mobile">
		<div class="rt-settings__bar">
			<button
				type="button"
				class="rt-settings__back"
				aria-label="Back to settings"
				onclick={onback}
			>
				<Icon name="arrow-left" size={22} />
			</button>
			<h2 class="rt-settings__bar-title">{section.label}</h2>
		</div>
		<div class="rt-settings__cards">
			{#each section.rows as row (row.id)}
				<svelte:element
					this={row.kind === 'toggle' ? 'div' : 'button'}
					class="rt-settings__card-row"
					class:rt-settings__card-row--action={row.kind !== 'toggle'}
					type={row.kind === 'toggle' ? undefined : 'button'}
					onclick={row.kind === 'toggle' ? undefined : row.onclick}
				>
					{#if row.kind === 'toggle'}
						<span class="rt-settings__text rt-settings__text--card">
							{#if row.chip}<span class="rt-settings__mobile-chip">{row.chip}</span>{/if}
							<Toggle
								trailing
								title={row.label}
								subtitle={row.sub ?? ''}
								checked={row.checked}
								onchange={row.onchange}
							/>
						</span>
					{:else}
						<span class="rt-settings__text rt-settings__text--card">
							{#if row.chip}<span class="rt-settings__mobile-chip">{row.chip}</span>{/if}
							<span class="rt-settings__label" class:rt-settings__label--danger={row.danger}
								>{row.label}</span
							>
							{#if row.sub}<span class="rt-settings__sub rt-settings__sub--body">{row.sub}</span
								>{/if}
						</span>
						{#if row.value}
							<span class="rt-settings__mobile-value">{row.value}</span>
						{:else if !row.danger}
							<span class="rt-settings__chevron"><Icon name="chevron-right" size={18} /></span>
						{/if}
					{/if}
				</svelte:element>
			{/each}
		</div>
		{#if section.note}<p class="rt-settings__note rt-settings__note--mobile">{section.note}</p>{/if}
	</div>
{:else}
	<div class="rt-settings rt-settings--mobile">
		<h1 class="rt-settings__title">{title}</h1>
		{#if profile}
			{#snippet profileCard()}
				<Avatar src={profile.avatarSrc} seed={profile.handle || profile.name} alt={profile.name} size={48} />
				<span class="rt-settings__text">
					<span class="rt-settings__label rt-settings__label--strong rt-settings__name">
						{profile.name}
						{#if profile.verified}<Badge kind="verified-owner" />{/if}
					</span>
					<span class="rt-settings__sub">{profile.handle}</span>
				</span>
			{/snippet}
			{#if profile.onclick}
				<button
					type="button"
					class="rt-settings__profile rt-settings__profile--button"
					onclick={profile.onclick}
				>
					{@render profileCard()}
					<Icon name="chevron-right" size={18} />
				</button>
			{:else}
				<div class="rt-settings__profile">{@render profileCard()}</div>
			{/if}
		{/if}
		{#each groups as group, gi (group.label ?? gi)}
			{#if group.label}<p class="rt-settings__group-label">{group.label}</p>{/if}
			<div class="rt-settings__group">
				{#each group.items as item (item.id)}
					<button type="button" class="rt-settings__item" onclick={item.onclick}>
						<Icon name={item.icon} size={22} stroke={1.75} />
						<span class="rt-settings__text">
							<span class="rt-settings__label">{item.label}</span>
							{#if item.value}<span class="rt-settings__sub">{item.value}</span>{/if}
						</span>
						<span class="rt-settings__chevron"><Icon name="chevron-right" size={18} /></span>
					</button>
				{/each}
			</div>
		{/each}
	</div>
{/if}

<style>
	.rt-settings {
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	.rt-settings__title {
		margin: 0 0 1.5rem;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-settings__text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		text-align: left;
	}

	.rt-settings__text--row {
		flex: 1;
		padding: var(--rt-space-3) 0;
	}

	.rt-settings__label--strong,
	.rt-settings__label--danger {
		font-weight: 600;
	}

	.rt-settings__label--danger {
		text-decoration: underline;
	}

	.rt-settings__sub {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* Desktop — one card, 320 nav | detail */
	.rt-settings__card {
		display: grid;
		grid-template-columns: 20rem minmax(0, 1fr);
		align-items: start;
	}

	.rt-settings__nav {
		position: sticky;
		top: 1rem;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 0 1rem 0 0;
	}

	.rt-settings__nav-item {
		display: flex;
		align-items: center;
		gap: 1rem;
		width: 100%;
		min-height: 3.5rem;
		padding: var(--rt-space-3) 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: var(--rt-ink);
		font: inherit;
		cursor: pointer;
	}

	.rt-settings__nav-item--selected {
		background: var(--rt-wash);
	}

	.rt-settings__nav-item--selected .rt-settings__label {
		font-weight: 600;
	}

	.rt-settings__detail {
		display: flex;
		flex-direction: column;
		padding: 1.5rem 2rem;
	}

	.rt-settings__heading {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}

	.rt-settings__row {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-height: 4rem;
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-settings__toggle {
		flex: 1;
		min-width: 0;
	}

	.rt-settings__chip {
		display: inline-block;
		margin-left: 0.5rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		vertical-align: middle;
	}

	.rt-settings__value {
		flex: none;
		display: flex;
		align-items: center;
		gap: 0.5rem;
		height: 2.75rem;
		padding: 0 0 0 0.5rem;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		cursor: pointer;
	}

	.rt-settings__note {
		margin: 1rem 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* Mobile — every row its own Paper card (radius 40 − 8), 8px apart. */
	.rt-settings--mobile {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.rt-settings--mobile .rt-settings__title {
		margin: 0 0.5rem 0.25rem;
	}
	.rt-settings__profile {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.rt-settings__profile--button {
		width: 100%;
		border: 0;
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-settings__profile--button .rt-settings__text {
		flex: 1;
	}
	.rt-settings__profile--button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-settings__name {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
	}

	.rt-settings__group-label {
		margin: 0;
		padding: 0.5rem 1.5rem 0.25rem;
		color: var(--rt-ink-2);
	}

	.rt-settings__group,
	.rt-settings__cards {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.rt-settings__item,
	.rt-settings__card-row {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-height: 4.25rem;
		box-sizing: border-box;
		padding: 0 1.5rem;
		border: 0;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-settings__card-row {
		width: 100%;
		padding: 1rem var(--rt-space-5) 1rem 1.5rem;
		cursor: default;
	}
	.rt-settings__card-row--action {
		cursor: pointer;
	}
	.rt-settings__card-row--action:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-settings__card-row :global(.rt-toggle) {
		flex: 1;
	}
	.rt-settings__item:focus-visible,
	.rt-settings__back:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-settings__item .rt-settings__text,
	.rt-settings__text--card {
		flex: 1;
		gap: 0.25rem;
	}
	.rt-settings__sub--body {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-settings__mobile-chip {
		align-self: flex-start;
		height: 1.625rem;
		margin-bottom: 0.25rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
	}
	.rt-settings__mobile-value {
		color: var(--rt-blue-text);
		font-weight: 600;
		text-align: right;
	}

	.rt-settings__chevron {
		display: flex;
		color: var(--rt-ink-2);
	}

	.rt-settings__bar {
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr) 2.75rem;
		align-items: center;
		margin-bottom: 0.5rem;
	}
	.rt-settings__back {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.rt-settings__bar-title {
		margin: 0;
		text-align: center;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-settings__note--mobile {
		margin: 0 0.5rem;
	}

	@media (max-width: 767px) {
		.rt-settings__card {
			grid-template-columns: 1fr;
		}

		.rt-settings__nav {
			border-right: 0;
			border-bottom: 1px solid var(--rt-line);
		}
	}
</style>
