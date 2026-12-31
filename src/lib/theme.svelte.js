const STORE = 'rt-theme';

const shown = () =>
	typeof document === 'undefined' ? 'light' : (document.documentElement.dataset.theme ?? 'light');

export const theme = $state({ name: shown() });

export function setTheme(name) {
	theme.name = name === 'dark' ? 'dark' : 'light';
	document.documentElement.dataset.theme = theme.name;
	try {
		localStorage.setItem(STORE, theme.name);
	} catch {
		return;
	}
}
