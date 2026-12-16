export const lowerLabel = (text) =>
	String(text ?? '').replace(/\b[A-Z][a-z]+\b/g, (word) => word.toLowerCase());
