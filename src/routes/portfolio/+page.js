import { redirect } from '@sveltejs/kit';

export function load({ url }) {
	const edit = url.searchParams.get('edit');
	redirect(308, edit ? `/vault?edit=${encodeURIComponent(edit)}` : '/vault');
}
