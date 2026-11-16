import { redirect } from '@sveltejs/kit';

// Compare lives on the map (canvas artboard 07: the Compare card floats over the same map).
// Old /compare?a=&b= links land there, compared against Phoenix.
export function load({ url }) {
	const other = [url.searchParams.get('b'), url.searchParams.get('a')].find(
		(c) => c && c !== 'PHX'
	);
	redirect(308, `/map?compare=${other ?? 'AUS'}`);
}
