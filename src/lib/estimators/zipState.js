import { stateFrom } from '#lib/calculators/costs.js';
import { zipFrom } from '#lib/calculators/hudRent.js';

const RANGES =
	'005NY 010-027MA 028-029RI 030-038NH 039-049ME 050-059VT 060-069CT 070-089NJ 100-149NY 150-196PA 197-199DE 200DC 201VA 202-205DC 206-219MD 220-246VA 247-268WV 270-289NC 290-299SC 300-319GA 320-349FL 350-369AL 370-385TN 386-397MS 398-399GA 400-427KY 430-459OH 460-479IN 480-499MI 500-528IA 530-549WI 550-567MN 570-577SD 580-588ND 590-599MT 600-629IL 630-658MO 660-679KS 680-693NE 700-714LA 716-729AR 730-732OK 733TX 734-749OK 750-799TX 800-816CO 820-831WY 832-838ID 840-847UT 850-865AZ 870-884NM 885TX 889-898NV 900-961CA 967-968HI 970-979OR 980-994WA 995-999AK'
		.split(' ')
		.map((entry) => {
			const [first, last = first] = entry.slice(0, -2).split('-').map(Number);
			return { first, last, state: entry.slice(-2) };
		});

export function stateOfZip(zip) {
	if (!/^\d{5}$/.test(zip ?? '')) return '';
	const start = Number(zip.slice(0, 3));
	return RANGES.find(({ first, last }) => start >= first && start <= last)?.state ?? '';
}

export function placeOf(text) {
	const zip = zipFrom(text);
	return { zip, state: stateOfZip(zip) || stateFrom(text) };
}
