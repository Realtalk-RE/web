<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { socialLinks } from './socials.js';

	let { profile } = $props();

	const links = $derived(socialLinks(profile));
</script>

{#if links.length}
	<nav class="social-links" aria-label="Social links">
		<ul>
			{#each links as link (link.id)}
				<li>
					<a href={link.href} target="_blank" rel="noopener noreferrer nofollow">
						<Icon name="link" size={16} />
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
{/if}

<style>
	.social-links {
		padding: var(--rt-space-3) var(--rt-gutter) 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2) var(--rt-space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	a:hover {
		text-decoration: underline;
	}
	a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
