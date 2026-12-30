<script>
	import BeforeAfter from '#lib/components/BeforeAfter/BeforeAfter.svelte';

	let { photos } = $props();

	function keepPostClosed(node) {
		const stop = (event) => event.stopPropagation();
		node.addEventListener('click', stop);
		return () => node.removeEventListener('click', stop);
	}
</script>

<div {@attach keepPostClosed}>
	<BeforeAfter before={photos.before} after={photos.after} />
</div>
