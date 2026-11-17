export const BANNER_WIDTH = 1500;
export const BANNER_HEIGHT = 500;
export const MAX_BANNER_SOURCE_BYTES = 15 * 1024 * 1024;
const BANNER_QUALITIES = [0.85, 0.7, 0.55, 0.4];
const MAX_BANNER_BYTES = 1024 * 1024;

export function coverCrop(sourceWidth, sourceHeight, width = BANNER_WIDTH, height = BANNER_HEIGHT) {
	const scale = Math.max(width / sourceWidth, height / sourceHeight);
	const cropWidth = width / scale;
	const cropHeight = height / scale;
	return {
		x: (sourceWidth - cropWidth) / 2,
		y: (sourceHeight - cropHeight) / 2,
		width: cropWidth,
		height: cropHeight
	};
}

function toBlob(canvas, quality) {
	return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

export async function resizeBanner(file) {
	const bitmap = await createImageBitmap(file);
	const canvas = document.createElement('canvas');
	canvas.width = BANNER_WIDTH;
	canvas.height = BANNER_HEIGHT;
	const crop = coverCrop(bitmap.width, bitmap.height);
	canvas
		.getContext('2d')
		.drawImage(bitmap, crop.x, crop.y, crop.width, crop.height, 0, 0, BANNER_WIDTH, BANNER_HEIGHT);
	bitmap.close();
	for (const quality of BANNER_QUALITIES) {
		const blob = await toBlob(canvas, quality);
		if (blob && blob.size <= MAX_BANNER_BYTES) return blob;
	}
	throw new Error('That image is too detailed to use as a banner. Try another.');
}
