<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { MESSAGING, chatWith } from './messages.svelte.js';
	import { helloHref, messagesHref } from './model.js';

	let { person, small = false, hello = false } = $props();

	const greet = $derived(hello && !chatWith(person.handle)?.last);
	const label = $derived(
		`${greet ? 'Say hello to' : 'Message'} ${person.displayName || person.handle}`
	);
</script>

{#if MESSAGING}
	{#if small}
		<Button
			variant="tertiary"
			size="compact"
			shape="circle"
			aria-label={label}
			href={messagesHref(person.handle)}><Icon name="chat" size={18} /></Button
		>
	{:else}
		<Button
			variant="tertiary"
			size="compact"
			aria-label={label}
			href={greet ? helloHref(person.handle) : messagesHref(person.handle)}
			>{greet ? 'Say hello' : 'Message'}</Button
		>
	{/if}
{/if}
