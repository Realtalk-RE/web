const files = import.meta.glob('./guides/*.json', { eager: true, import: 'default' });

const guides = Object.values(files).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const findGuide = (id) => guides.find((guide) => guide.id === id) ?? null;

export const listGuides = () =>
	guides.map(({ id, title, dek, publishedAt, image }) => ({ id, title, dek, publishedAt, image }));
