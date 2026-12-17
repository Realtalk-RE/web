<script>
	import Button from '#lib/components/Button/Button.svelte';

	let deferred = $state(null);
	let ios = $state(false);
	let installed = $state(false);
	let showSteps = $state(false);

	$effect(() => {
		const standalone =
			window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
		if (standalone) {
			installed = true;
			return;
		}
		ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
		const onPrompt = (event) => {
			event.preventDefault();
			deferred = event;
		};
		const onInstalled = () => (installed = true);
		window.addEventListener('beforeinstallprompt', onPrompt);
		window.addEventListener('appinstalled', onInstalled);
		return () => {
			window.removeEventListener('beforeinstallprompt', onPrompt);
			window.removeEventListener('appinstalled', onInstalled);
		};
	});

	async function install() {
		if (deferred) {
			deferred.prompt();
			await deferred.userChoice;
			deferred = null;
		} else {
			showSteps = true;
		}
	}
</script>

{#if !installed && (deferred || ios)}
	<section class="install" aria-label="Get the app">
		<Button variant="tint" size="compact" onclick={install}>Add RealTalk to your home screen</Button
		>
		{#if showSteps}
			<p class="install__steps">
				In Safari, tap the Share button, then <b>Add to Home Screen</b>.
			</p>
		{/if}
	</section>
{/if}

<style>
	.install {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding: 0 var(--rt-frame-inset) var(--rt-space-5);
		font-family: var(--rt-font-family);
	}
	.install__steps {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
