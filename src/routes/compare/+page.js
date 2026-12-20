import { redirect } from '@sveltejs/kit';

export function load({ url }) {
	const comparedWithPhoenix = [url.searchParams.get('b'), url.searchParams.get('a')].find(
		(c) => c && c !== 'PHX'
	);
	redirect(308, `/map?compare=${comparedWithPhoenix ?? 'AUS'}`);
}
