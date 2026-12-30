const KEY = 'rt-ticker';
const OFF = 'off';

export function tickerHidden(storage = localStorage) {
	try {
		return storage.getItem(KEY) === OFF;
	} catch {
		return false;
	}
}

export function hideTicker(storage = localStorage) {
	try {
		storage.setItem(KEY, OFF);
		return true;
	} catch {
		return false;
	}
}
