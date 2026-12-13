<script>
	import Logo from '../Logo/Logo.svelte';

	let {
		columns = [],
		tagline = 'Real deals. Real people. Real talk.',
		year = new Date().getFullYear(),
		legal = [],
		homeHref = '/'
	} = $props();
</script>

<footer class="rt-footer">
	<div class="rt-footer__inner">
		<div class="rt-footer__body">
			<div class="rt-footer__brand">
				<a class="rt-footer__home" href={homeHref} aria-label="realtalk home">
					<Logo kind="lockup" tone="ink" size={20} />
				</a>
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
		width: 100%;
		margin: var(--rt-space-8) 0 0;
		padding: var(--rt-space-7) var(--rt-gutter) var(--rt-space-5);
		box-sizing: border-box;
		background: var(--rt-paper);
		border-top: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-footer__inner {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-7);
		width: 100%;
		max-width: var(--rt-width-max);
		margin: 0 auto;
	}

	.rt-footer__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
	}

	.rt-footer__brand {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.rt-footer__home {
		display: inline-flex;
		text-decoration: none;
		color: var(--rt-ink);
		border-radius: var(--rt-radius-squircle-24);
	}
	.rt-footer__home:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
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
		gap: var(--rt-space-6) var(--rt-space-5);
	}
	.rt-footer__heading {
		margin: 0 0 var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink);
	}
	.rt-footer__links {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-footer__link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
		text-decoration: none;
	}
	@media (hover: hover) {
		.rt-footer__link:hover {
			color: var(--rt-ink);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.rt-footer__link:focus-visible,
	.rt-footer__legal-link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-footer__legal {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--rt-space-2) var(--rt-space-5);
		padding-top: var(--rt-space-5);
		border-top: 1px solid var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.rt-footer__legal-links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-1) var(--rt-space-5);
	}
	.rt-footer__legal-link {
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.rt-footer__legal-link:hover {
			color: var(--rt-ink);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	@media (min-width: 768px) {
		.rt-footer {
			padding-top: var(--rt-space-8);
		}
		.rt-footer__inner {
			gap: var(--rt-space-8);
		}
		.rt-footer__body {
			flex-direction: row;
			justify-content: space-between;
			gap: var(--rt-space-8);
		}
		.rt-footer__columns {
			flex: 1;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			max-width: var(--rt-width-read);
		}
		.rt-footer__link {
			min-height: 0;
			padding: var(--rt-space-1) 0;
		}
	}
</style>
