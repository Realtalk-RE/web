<script>
	import Avatar from '../Avatar/Avatar.svelte';

	let {
		title = '',
		image = '',
		tint = '',
		who = '',
		avatar = '',
		did = '',
		what = '',
		tone = 'ink',
		time = ''
	} = $props();
</script>

<article class="rt-moment">
	<span class="rt-moment__art rt-moment__art--{tint || 'photo'}">
		<img src={image} alt="" loading="lazy" />
	</span>
	<div class="rt-moment__words">
		<p class="rt-moment__title">{title}</p>
		<p class="rt-moment__line">
			<Avatar src={avatar} seed={who} size={20} />
			<span><b>{who}</b> {did} <b class="rt-moment__what--{tone}">{what}</b></span>
		</p>
	</div>
	<span class="rt-moment__time">{time}</span>
</article>

<style>
	.rt-moment {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-3) 0;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-moment__art {
		flex: none;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		overflow: hidden;
		border-radius: var(--rt-space-3);
		background: var(--rt-wash);
	}

	.rt-moment__art--up {
		background: color-mix(in srgb, var(--rt-up) 12%, var(--rt-paper));
	}

	.rt-moment__art--gold {
		background: color-mix(in srgb, var(--rt-gold-3) 22%, var(--rt-paper));
	}

	.rt-moment__art--blue {
		background: color-mix(in srgb, var(--rt-blue) 12%, var(--rt-paper));
	}

	img {
		width: 2rem;
		height: 2rem;
		object-fit: contain;
	}

	.rt-moment__art--photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.rt-moment__words {
		flex: 1;
		min-width: 0;
	}

	p {
		margin: 0;
	}

	.rt-moment__title,
	.rt-moment__time {
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}

	.rt-moment__line {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}

	b {
		font-weight: var(--rt-weight-semibold);
	}

	.rt-moment__what--up {
		color: var(--rt-up);
	}

	.rt-moment__what--down {
		color: var(--rt-error);
	}

	.rt-moment__time {
		flex: none;
		font-variant-numeric: tabular-nums;
	}
</style>
