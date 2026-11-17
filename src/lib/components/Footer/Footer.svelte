<script>
	import Logo from '../Logo/Logo.svelte';

	let {
		columns = [],
		tagline = 'Real deals. Real people. Real talk.',
		image = '/design/footer/neighborhood.svg',
		year = new Date().getFullYear(),
		legal = []
	} = $props();
</script>

<footer class="rt-footer">
	<div class="rt-footer__body">
		<div class="rt-footer__brand">
			<Logo kind="lockup" tone="ink" size={24} />
			<p class="rt-footer__tagline">{tagline}</p>
		</div>

		<nav class="rt-footer__columns" aria-label="Site">
			{#each columns as column (column.title)}
				<div class="rt-footer__column">
					<h2 class="rt-footer__heading">{column.title}</h2>
					<ul class="rt-footer__links">
						{#each column.links as link (link.href)}
							<li><a class="rt-footer__link" href={link.href}>{link.label}</a></li>
						{/each}
					</ul>
				</div>
			{/each}
		</nav>
	</div>

	<div class="rt-footer__banner">
		<img class="rt-footer__image" src={image} alt="" loading="lazy" />
		<div class="rt-footer__legal">
			<span>© {year} realtalk. All rights reserved.</span>
			<span class="rt-footer__legal-links">
				{#each legal as item (item.href)}
					<a class="rt-footer__legal-link" href={item.href}>{item.label}</a>
				{/each}
			</span>
		</div>
	</div>
</footer>

<style>
	.rt-footer {
		display: flex;
		flex-direction: column;
		gap: 3rem;
		width: 100%;
		max-width: 100rem;
		margin: 4rem auto 0;
		padding: 3rem var(--rt-footer-inset, 1.25rem) 1.25rem;
		box-sizing: border-box;
		background: var(--rt-paper);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-footer__body {
		display: flex;
		flex-direction: column;
		gap: 2.5rem;
	}

	.rt-footer__brand {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
		min-width: 0;
	}
	.rt-footer__tagline {
		margin: 0;
		max-width: 16rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}

	.rt-footer__columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2rem 1.5rem;
	}
	.rt-footer__heading {
		margin: 0 0 0.75rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink);
	}
	.rt-footer__links {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-footer__link {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
		text-decoration: none;
	}
	.rt-footer__link:hover {
		color: var(--rt-ink);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.rt-footer__link:focus-visible,
	.rt-footer__legal-link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-footer__banner {
		position: relative;
		overflow: hidden;
		height: clamp(11rem, 26vw, 20rem);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-footer__image {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-footer__banner::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to top,
			color-mix(in srgb, var(--rt-ink) 80%, transparent),
			transparent 75%
		);
		pointer-events: none;
	}

	.rt-footer__legal {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem 1.5rem;
		padding: 1.25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-on-cta);
	}
	.rt-footer__legal-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.25rem;
	}
	.rt-footer__legal-link {
		color: inherit;
		text-decoration: none;
	}
	.rt-footer__legal-link:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	@media (min-width: 768px) {
		.rt-footer {
			--rt-footer-inset: 2rem;
			gap: 4rem;
			padding-top: 4rem;
		}
		.rt-footer__body {
			flex-direction: row;
			justify-content: space-between;
			gap: 4rem;
		}
		.rt-footer__columns {
			flex: 1;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			max-width: 44rem;
		}
		.rt-footer__legal {
			padding: 1.5rem 2rem;
		}
	}
</style>
