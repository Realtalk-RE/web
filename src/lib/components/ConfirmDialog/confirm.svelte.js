export function createConfirm() {
	let open = $state(false);
	let options = $state({});
	let settle = null;

	function finish(answer) {
		settle?.(answer);
		settle = null;
	}

	return {
		get open() {
			return open;
		},
		set open(value) {
			open = value;
		},
		get options() {
			return options;
		},
		ask(next) {
			finish(false);
			options = next;
			open = true;
			return new Promise((resolve) => (settle = resolve));
		},
		confirm: () => finish(true),
		cancel: () => finish(false)
	};
}
