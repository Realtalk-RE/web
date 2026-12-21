export const PALETTE = {
	'david-skin': '#F7C6A3',
	'david-skin-shade': '#E8A681',
	'david-beard': '#9E6543',
	'david-moustache': '#845036',
	'david-brow': '#744630',
	'david-eye-white': '#FFFFFF',
	'david-pupil': '#2B1B16',
	'david-mouth': '#5E2321',
	'david-tongue': '#EF7F78',
	'david-teeth': '#FFFFFF',
	'david-blazer': '#2D3B5C',
	'david-sleeve': '#36476D',
	'david-lapel': '#42557D',
	'david-shirt': '#161F35',
	'david-collar': '#232F4D',
	'david-accent': '#0077FF'
};

export const MOODS = ['idle', 'greet', 'thinking', 'happy', 'oops', 'celebrate'];

const ink = (name) => `var(--david-${name}, ${PALETTE[`david-${name}`]})`;
const fill = (name, d) => `<path fill="${ink(name)}" d="${d}"/>`;
const line = (name, width, d) =>
	`<path fill="none" stroke="${ink(name)}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const oval = (name, cx, cy, rx, ry = rx) =>
	`<ellipse fill="${ink(name)}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
const group = (name, content, transform) =>
	`<g class="david-${name}"${transform ? ` transform="${transform}"` : ''}>${content}</g>`;

const arm = (content, transform) => group('arm', group('hand', content), transform);

const BODY = [
	fill('blazer', 'M18 240C18 212 40 200 72 194L120 186L168 194C200 200 222 212 222 240Z'),
	fill('shirt', 'M84 190H156L140 240H100Z'),
	fill('skin-shade', 'M92 160H148V192C146 204 130 216 120 220C110 216 94 204 92 192Z'),
	fill('collar', 'M91 184L120 220L104 231L77 192Z'),
	fill('collar', 'M149 184L120 220L136 231L163 192Z'),
	fill('lapel', 'M77 191L110 240H80L56 216L67 211L60 197Z'),
	fill('lapel', 'M163 191L130 240H160L184 216L173 211L180 197Z'),
	oval('accent', 78, 217, 4.5)
].join('');

const SKULL = [
	oval('skin', 54, 108, 12, 16),
	oval('skin', 186, 108, 12, 16),
	oval('skin-shade', 53, 109, 5.5, 9),
	oval('skin-shade', 187, 109, 5.5, 9),
	fill('skin', 'M120 12C80 12 54 42 54 84V120C54 154 86 184 120 184C154 184 186 154 186 120V84C186 42 160 12 120 12Z')
].join('');

const BEARD = fill(
	'beard',
	'M54 100C58 103 60 110 61 120C63 138 70 152 81 155C88 156 91 150 92 143H148C149 150 152 156 159 155C170 152 177 138 179 120C180 110 182 103 186 100V120C186 158 154 189 120 189C86 189 54 158 54 120Z'
);

const NOSE = fill('skin-shade', 'M120 103C125 103 127 109 131 115C135 122 129 127 120 127C111 127 105 122 109 115C113 109 115 103 120 103Z');

const MOUSTACHE = fill(
	'moustache',
	'M120 132C126 128 138 129 145 134C151 138 154 143 154 148C154 152 150 152 146 150C138 147 129 146 120 146C111 146 102 147 94 150C90 152 86 152 86 148C86 143 89 138 95 134C102 129 114 128 120 132Z'
);

const EYE_CENTERS = [94, 146];

const openEyes = (lookX = 0, lookY = 0, squint = 0) =>
	EYE_CENTERS.map(
		(x) =>
			oval('eye-white', x, 96, 15, 17) +
			oval('pupil', x + lookX, 97 + lookY, 10, 12) +
			oval('eye-white', x + lookX + 4, 92 + lookY, 3.6) +
			fill('skin', `M${x - 17} ${112 - squint}C${x - 8} ${105 - squint} ${x + 8} ${105 - squint} ${x + 17} ${112 - squint}V116H${x - 17}Z`)
	).join('');

const joyEyes = line('pupil', 7, 'M80 101C84 86 104 86 108 101M132 101C136 86 156 86 160 101');

const smile = (depth) =>
	fill('mouth', `M95 145H145C146 ${147 + depth * 0.6} 134 ${150 + depth} 120 ${150 + depth}C106 ${150 + depth} 94 ${147 + depth * 0.6} 95 145Z`) +
	fill('teeth', 'M98 144H142C142 152 139 156 135 156H105C101 156 98 152 98 144Z');

const HALF_SMILE =
	fill('mouth', 'M101 148C112 146 130 145 142 144C143 157 133 166 121 166C111 166 103 159 101 148Z') +
	fill('teeth', 'M104 148C114 146 129 145 139 145C139 153 135 157 129 157H113C108 157 105 153 104 148Z');

const grin = smile(17) + oval('tongue', 120, 162, 10, 3.2);
const cheer = smile(23) + oval('tongue', 120, 166, 12, 5);

const palmOpen = (transform) =>
	arm(
		fill('sleeve', 'M-14 40C-14 34 14 34 14 40L18 120H-26Z') +
			line('collar', 7, 'M-11 36H11') +
			line('skin', 22, 'M0 18V26') +
			line('skin', 11, 'M-11 0L-16 -20M-3 -4L-5 -28M6 -4L8 -27M13 1L20 -18M-10 14L-24 3') +
			fill('skin', 'M-16 0C-16 -10 17 -10 18 0C19 16 14 28 0 28C-14 28 -16 14 -16 0Z'),
		transform
	);

const fist = (transform) =>
	arm(
		fill('sleeve', 'M-14 38C-14 32 14 32 14 38C14 72 18 96 30 110V140H-14Z') +
			line('collar', 7, 'M-11 34H11') +
			line('skin', 20, 'M0 14V24') +
			line('skin', 10.5, 'M-13 -7V4M-4.5 -9V4M4.5 -9V4M13 -7V4') +
			fill('skin', 'M-18 -4H18V6C18 17 11 22 0 22C-11 22 -18 17 -18 6Z') +
			line('skin-shade', 2.2, 'M-8.7 -9V-1M0 -11V-1M8.7 -9V-1') +
			line('skin-shade', 2.4, 'M-14 2H6C13 2 13 12 6 12H-4'),
		transform
	);

const CHIN_HAND = arm(
	fill('sleeve', 'M140 220C146 211 168 206 175 212L212 240H142Z') +
		line('collar', 7, 'M145 216L170 209') +
		line('skin', 24, 'M152 192L156 200') +
		line('skin-shade', 16, 'M158 178L175 146') +
		fill('skin-shade', 'M130 171C141 164 160 167 168 178L150 190L126 184Z') +
		line('skin', 12, 'M160 182L176 146') +
		fill('skin', 'M132 174C142 167 164 170 170 182C174 194 166 206 152 206C140 207 130 203 127 197C125 192 126 178 132 173Z') +
		line('skin-shade', 2.4, 'M127 184H144M128 194.5H145')
);

const POSES = {
	idle: {
		head: 'rotate(0 120 180)',
		eyes: openEyes(0, 0, 3),
		brows: 'M79 71C86 63 100 63 107 69M133 69C140 63 154 63 161 71',
		mouth: smile(11)
	},
	greet: {
		head: 'translate(-12 0) rotate(-4 120 180)',
		eyes: openEyes(1, 0, 3),
		brows: 'M79 66C86 56 100 56 107 63M133 63C140 56 154 56 161 66',
		mouth: grin,
		hand: palmOpen('translate(208 138) rotate(10)')
	},
	thinking: {
		head: 'rotate(4 120 180)',
		eyes: openEyes(3, -4),
		brows: 'M79 71C86 66 100 67 107 71M133 62C140 54 154 54 161 63',
		mouth: line('mouth', 6.5, 'M103 157C109 160 117 159 124 154'),
		hand: CHIN_HAND
	},
	happy: {
		head: 'rotate(3 120 180)',
		eyes: joyEyes,
		brows: 'M79 71C86 61 100 61 107 68M133 68C140 61 154 61 161 71',
		mouth: grin
	},
	oops: {
		head: 'rotate(-5 120 180)',
		eyes: openEyes(),
		brows: 'M79 74C85 67 97 61 107 62M133 59C141 56 154 59 161 67',
		mouth: HALF_SMILE
	},
	celebrate: {
		head: 'rotate(0 120 180)',
		eyes: joyEyes,
		brows: 'M79 67C86 56 100 56 107 64M133 64C140 56 154 56 161 67',
		mouth: cheer,
		hand: fist('translate(20 112) rotate(-5)') + fist('translate(220 112) scale(-1 1) rotate(-5)')
	}
};

export function davidSvg(mood = 'idle') {
	const pose = POSES[mood];
	if (!pose) throw new RangeError(`Unknown mood: ${mood}`);
	const head = group(
		'head',
		SKULL +
			BEARD +
			group('eyes', pose.eyes) +
			NOSE +
			group('mouth', pose.mouth) +
			MOUSTACHE +
			group('brows', line('brow', 8, pose.brows))
	);
	return `<svg class="david david--${mood}" viewBox="0 0 240 240" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${group('body', BODY)}${group('tilt', head, pose.head)}${pose.hand ?? ''}</svg>`;
}
