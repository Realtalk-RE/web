const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LONGEST = { name: 100, email: 254, phone: 40, about: 200, message: 2000 };

export function readRequest(body) {
	const request = Object.fromEntries(
		Object.keys(LONGEST).map((key) => [key, String(body?.[key] ?? '').trim()])
	);
	const long = Object.keys(LONGEST).find((key) => request[key].length > LONGEST[key]);
	if (long) return { error: 'That is too long. Shorten it and try again.', field: long };
	if (!request.name) return { error: 'Enter your name.', field: 'name' };
	if (!EMAIL.test(request.email)) return { error: 'Enter a valid email.', field: 'email' };
	return { request };
}
