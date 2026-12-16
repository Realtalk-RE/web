import { register } from 'node:module';

const hooks = `
export async function resolve(specifier, context, next) {
	if (specifier === 'svelte-clerk') {
		return { url: 'data:text/javascript,export const getToken = async () => null;', shortCircuit: true };
	}
	return next(specifier, context);
}
`;

register(`data:text/javascript,${encodeURIComponent(hooks)}`);
