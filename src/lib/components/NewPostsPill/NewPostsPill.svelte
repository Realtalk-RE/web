<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	const MOST_AVATARS = 3;

	let { people = [], label, text = 'posted', onclick } = $props();
</script>

<div class="rt-new-posts-pill">
	<Button variant="outline" size="small" shape="pill" aria-label={label} {onclick}>
		<Icon name="chevron-up" size={16} weight="bold" />
		<span class="rt-new-posts-pill__people">
			{#each people.slice(0, MOST_AVATARS) as person (person.handle)}
				<span class="rt-new-posts-pill__person">
					<Avatar src={person.avatarSrc} seed={person.handle} alt="" size={20} />
				</span>
			{/each}
		</span>
		{text}
	</Button>
</div>

<style>
	.rt-new-posts-pill {
		flex: none;
		border-radius: var(--rt-radius-pill);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-new-posts-pill__people {
		display: inline-flex;
	}
	.rt-new-posts-pill__person {
		display: inline-flex;
		border-radius: 50%;
		border: 2px solid var(--rt-paper);
	}
	.rt-new-posts-pill__person + .rt-new-posts-pill__person {
		margin-inline-start: calc(var(--rt-space-2) * -1);
	}
</style>
