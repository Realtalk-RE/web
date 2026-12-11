<script>
	import WidgetSlot from './WidgetSlot.svelte';

	let { step, status, onready } = $props();

	const startValue = () => structuredClone(step.widget.start ?? {});
	let value = $state(startValue());
	const settled = $derived(status === 'right' || status === 'shown');

	$effect(() => {
		onready(true);
	});

	export function check() {
		return Boolean(step.test(value));
	}

	export function reveal() {
		Object.assign(value, step.solution);
	}
</script>

<WidgetSlot widget={step.widget} bind:value locked={settled} />
