import { error } from '@sveltejs/kit';
import { propertyTypeFor } from '#lib/properties/types.js';

export function load({ params }) {
	const type = propertyTypeFor(params.type);
	if (!type) error(404, 'We don’t have a page for that kind of property');
	return { typeId: type.id };
}
