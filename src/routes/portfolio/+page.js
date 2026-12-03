import { redirect } from '@sveltejs/kit';

export function load({ url }) {
	const edit = url.searchParams.get('edit');
	redirect(308, edit ? `/vault?tab=doors&edit=${encodeURIComponent(edit)}` : '/vault?tab=doors');
}
