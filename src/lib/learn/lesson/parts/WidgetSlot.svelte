<script>
	import { WIDGETS } from '../widgets/index.js';

	let { widget, value = $bindable({}), locked = false } = $props();

	const Widget = $derived(WIDGETS[widget?.name]);
</script>

{#if Widget}
	<Widget bind:value {locked} {...widget.props ?? {}} />
{/if}
