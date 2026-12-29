const LONGEST_SIDE = 720;
const QUALITY = 0.72;
const LARGEST_FILE = 20_000_000;

export function pickFile(accept) {
	return new Promise((resolve) => {
		const picker = Object.assign(document.createElement('input'), { type: 'file', accept });
		picker.onchange = () => resolve(picker.files[0] ?? null);
		picker.oncancel = () => resolve(null);
		picker.click();
	});
}

export async function shrinkPhoto(file) {
	if (!/^image\/(jpeg|png|webp)$/.test(file.type))
		throw new Error('Choose a JPG, PNG or WebP photo.');
	if (file.size > LARGEST_FILE) throw new Error('That photo is too big. Choose one under 20 MB.');
	const picture = await createImageBitmap(file).catch(() => null);
	if (!picture) throw new Error('We couldn’t open that photo. Try another one.');
	const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
	const canvas = Object.assign(document.createElement('canvas'), {
		width: Math.round(picture.width * scale),
		height: Math.round(picture.height * scale)
	});
	canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
	picture.close();
	return canvas.toDataURL('image/jpeg', QUALITY);
}
