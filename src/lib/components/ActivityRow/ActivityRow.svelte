<script>
	/**
	 * RealTalk ActivityRow — canvas artboard 09, a post or reply in someone's history. A 40px
	 * avatar, then either the handle · time · market chip (a post) or "Replying to @who"
	 * (a reply), the words, and an optional meta line ("41 likes · 14 replies"). Line under.
	 * Trust marks (artboard 11): `verified` (owner seal), `proLabel` ("Agent" disclosure),
	 * `closeProof` (a Verified close chip with when it was recorded). `cityStyle` 'tinted'
	 * uses the market's own tag; 'chip' (default) is the quiet Wash chip of artboard 09.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';
	import Tag from '../Tag/Tag.svelte';

	let {
		avatarSrc = '',
		handle = '',
		time = '',
		cityLabel = '',
		cityHref = '#',
		cityStyle = 'chip', // 'chip' | 'tinted'
		verified = false,
		proLabel = '',
		closeProof = '', // e.g. 'recorded Nov 3, 2026'
		replyTo = '', // '@marcus_brrrr' makes it a reply
		replyHref = '#',
		text = '',
		meta = ''
	} = $props();
</script>

<article class="rt-activity">
	<Avatar src={avatarSrc} seed={handle} alt="" size={40} />
	<div class="rt-activity__main">
		{#if replyTo}
			<span class="rt-activity__soft">Replying to <a href={replyHref}>{replyTo}</a></span>
		{:else}
			<span class="rt-activity__head">
				<b>{handle}</b>
				{#if verified}<Badge kind="verified-owner" size={18} />{/if}
				{#if proLabel}<Badge kind="agent" label={proLabel} />{/if}
				{#if time}<span class="rt-activity__soft">{time}</span>{/if}
				{#if cityLabel && cityStyle === 'tinted'}
					<Tag kind="city" size="plain" label={cityLabel} href={cityHref} />
				{:else if cityLabel}
					<a class="rt-activity__chip" href={cityHref}>{cityLabel}</a>
				{/if}
			</span>
		{/if}
		<p>{text}</p>
		{#if closeProof}
			<span class="rt-activity__proof">
				<Badge kind="verified-close" variant="chip" label="Verified close · {closeProof}" />
			</span>
		{/if}
		{#if meta}<span class="rt-activity__soft">{meta}</span>{/if}
	</div>
</article>

<style>
	.rt-activity {
		display: flex;
		gap: 0.75rem;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-activity__main {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.rt-activity__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2) 0.5rem;
	}
	.rt-activity__proof {
		align-self: flex-start;
	}
	.rt-activity__head b {
		font-weight: 600;
	}
	.rt-activity__soft {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-activity__soft a {
		color: var(--rt-blue-text);
		font-weight: 600;
		text-decoration: none;
	}
	.rt-activity__chip {
		height: 1.5rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		text-decoration: none;
	}
	p {
		margin: 0;
	}
</style>
