<script>
	import Icon from '#lib/components/Icon/Icon.svelte';

	let {
		icon = 'chat',
		question = '',
		label = '',
		href = '',
		note = '',
		logo = '',
		logoAlt = ''
	} = $props();
</script>

<aside class="help">
	{#if logo}
		<span class="help__logo"><img src={logo} alt={logoAlt} width="244" height="168" /></span>
	{:else}
		<span class="help__icon"><Icon name={icon} size={18} stroke={1.75} /></span>
	{/if}
	<span class="help__words">
		<b>{question}</b>
		{#if note}<span>{note}</span>{/if}
	</span>
	{#if href.startsWith('mailto:') || href.startsWith('/')}
		<a class="help__link" {href}>{label}</a>
	{:else}
		<a class="help__link" {href} target="_blank" rel="noopener">{label}</a>
	{/if}
</aside>

<style>
	.help {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 8%, var(--rt-paper));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rt-blue) 20%, transparent);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink);
	}
	.help__icon {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.help__logo {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 4.5rem;
		height: 3.25rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		overflow: hidden;
	}
	.help__logo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.help__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.help__words span {
		color: var(--rt-ink-2);
	}
	.help__link {
		flex: none;
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}
	.help__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (max-width: 30rem) {
		.help {
			flex-wrap: wrap;
		}
		.help__words {
			flex-basis: 60%;
		}
		.help__link {
			margin-left: var(--rt-space-7);
		}
		.help__logo ~ .help__link {
			margin-left: var(--rt-space-8);
		}
	}
</style>
