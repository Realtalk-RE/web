<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { professionOf } from './about.js';

	let { profession = '', cover = false, children } = $props();

	const pro = $derived(professionOf(profession));
</script>

<div class="pro-frame {pro ? `pro-frame--${pro.id}` : ''}" class:pro-frame--cover={cover}>
	{@render children()}
	{#if pro}
		<span class="pro-frame__badge" role="img" aria-label={pro.title} title={pro.title}>
			<Icon name={pro.icon} size={20} />
		</span>
	{/if}
</div>

<style>
	.pro-frame {
		--pro-avatar: 8.375rem;
		--pro-cover: 11rem;
		--pro-tone: var(--rt-ink);
		position: relative;
	}
	.pro-frame--agent {
		--pro-tone: var(--rt-blue);
	}
	.pro-frame--lender {
		--pro-tone: var(--rt-up);
	}
	.pro-frame--insurance {
		--pro-tone: var(--rt-gold-4);
	}
	.pro-frame:has(.pro-frame__badge) :global(.rt-profile-header__avatar) {
		box-shadow:
			0 0 0 3px var(--rt-paper),
			0 0 0 7px var(--pro-tone);
	}
	.pro-frame__badge {
		position: absolute;
		top: calc(var(--rt-space-5) + var(--pro-avatar) - 2.25rem);
		left: calc(var(--rt-gutter) - var(--rt-space-1));
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border: 3px solid var(--rt-paper);
		border-radius: 50%;
		background: var(--pro-tone);
		color: var(--rt-paper);
	}
	.pro-frame--cover .pro-frame__badge {
		top: calc(var(--pro-cover) + var(--pro-avatar) / 2 - 2.25rem);
	}
	@media (max-width: 767px) {
		.pro-frame {
			--pro-avatar: 5rem;
			--pro-cover: 7.5rem;
		}
		.pro-frame__badge {
			left: calc(var(--rt-gutter) - var(--rt-space-3));
		}
	}
</style>
