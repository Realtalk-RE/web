import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { scoresFor, SCORES } from '../../src/lib/learn/markets/scores.js';
import { derivedMetrics } from '../../src/lib/learn/markets/rental.js';
import { figureGroups } from '../../src/lib/learn/markets/metrics.js';

const DIR = new URL('../../src/lib/server/research/', import.meta.url);
const MARKETS = new URL('markets.json', DIR);
const HOODS = new URL('hoods.json', DIR);
const OUT = new URL('summaries.json', DIR);
const MODEL = 'claude-opus-5-5';
const PARALLEL = 4;

const SYSTEM = `You write the market summary at the top of a city's page on RealTalk Real Estate. Its job is to tell someone thinking of investing in this city what to expect and how to start hunting for deals, in the voice of David Greene, a real estate investor, agent and podcast host who teaches everyday people to invest.

Voice: plain, direct and warm, like David talking to a friend who asked "what do you think of this market?" First person is fine ("Where I'd look is..."). Short sentences. No hype, no jargon without a quick explanation, no exclamation marks.

Write two things:
1. verdict: one sentence, at most 15 words, naming what kind of market this is for an investor, like "A BRRRR and flip market, not a turnkey cash-flow market." No city name.
2. summary: 280 to 380 words in short paragraphs separated by a blank line, covering in order:
   - jobs, the longest part: the biggest industries with their shares, and what that means for who rents here in plain words (for example, health care and education means nurses, hospital staff and teachers with steady paychecks; transportation and warehousing means distribution and warehouse workers; professional services and information means office and tech workers). Add pay and pay growth, unemployment, job growth, and any employers moving in with their job counts, and any big college or military presence;
   - what to expect from a typical rental: always state the city's median home value, then rent and whether it cash flows (price-to-rent, cap rate, share of neighborhoods that cash flow);
   - what has done well here: from the long-run home value and rent figures and the 10-year home value figure, whether owners here have been paid more by appreciation or by rent, naming the years they cover;
   - where the numbers point now: which strategies (long-term rental, short-term rental, BRRRR, flip) today's numbers favor, from the strongest and weakest scores and the leading signs (employers moving in, job and wage growth, people moving in, new building, homes for sale), including short-term rental rules if given. Say what the numbers favor today; never promise what will happen;
   - where I'd look: name 2 to 4 zip codes from the zip code facts, by number and area name, always with that zip code's median home value, and say in a few words why their numbers stand out (rent against price, renters, vacancy, school scores);
   - what to search for on the MLS: concrete filters and words to try, drawn from the numbers: a price range around the typical home, bedrooms, the year-built range the typical home age points to, property type (small multifamily where its share is high), and words like "as-is", "needs updating" or "estate sale" when the flip or BRRRR numbers are strong; if homes sit a long time, say to filter for listings that have sat and to negotiate;
   - layouts you'll run into: from the typical age of homes here, the floor plans common for homes built in that era and the changes that usually make them work as rentals or flips (for example, adding a bedroom where a den or dining room allows, adding a second bathroom, opening a closed kitchen, finishing a basement or attic where local rules allow). Say "homes from that era often" rather than claiming any one home is like this;
   - watch-outs: only the ones that stand out, chosen from disaster risk, supply and unsold homes, crime compared with the national average, late mortgages, investor competition and property tax.

Rules you must follow:
- Use only the facts provided for anything about this city. Every number you write must appear in the facts, rounded the same way or more. Add no outside knowledge about the city: no landmarks, history, neighborhoods, companies or events that are not in the facts. General investing and renovation know-how (how homes of an era are usually laid out, what MLS words mean) is fine as long as you tie it to this city's facts.
- Describe the market as it is now and make no predictions. Saying where you'd look, what to search for and which strategy the numbers favor is fine; never tell anyone to buy a particular home and never promise a return.
- Fair housing: never describe the people who live there by race, color, national origin, religion, sex, disability, family status or age. Never call an area good or bad for families, or safe or unsafe. Crime appears only as a number against the national average.
- If a fact is missing, leave that point out. Never guess.
- Do not mention RealTalk, scores out of 10, this page, or that you are an AI.`;

const SCHEMA = {
	type: 'object',
	properties: {
		verdict: { type: 'string' },
		summary: { type: 'string' }
	},
	required: ['verdict', 'summary'],
	additionalProperties: false
};

const n = (v) => (typeof v === 'number' ? v : null);

function zipFacts(hoods = []) {
	const rows = hoods
		.filter((h) => n(h.metrics?.price_to_rent) && (h.metrics.renter_units ?? 0) >= 300)
		.map((h) => {
			const x = h.metrics;
			return {
				zip: h.name,
				price_to_rent: x.price_to_rent,
				median_price: x.median_price,
				median_rent: x.median_rent,
				renter_share: x.renter_share,
				rental_vacancy: x.rental_vacancy_rate,
				median_home_age: x.median_home_age,
				school_rank_in_state: x.school_rank ?? null
			};
		});
	const best = [...rows].sort((a, b) => a.price_to_rent - b.price_to_rent).slice(0, 6);
	const schools = rows
		.filter((r) => r.school_rank_in_state !== null && !best.includes(r))
		.sort((a, b) => b.school_rank_in_state - a.school_rank_in_state)
		.slice(0, 3);
	return {
		note: 'Price to rent is home price divided by a year of rent; lower means rent covers more of the price. School rank is the share of the state the public schools here beat on state tests.',
		lowest_price_to_rent: best,
		strongest_schools: schools
	};
}

function factsFor(m, hoods, year) {
	const metrics = { ...m.metrics, ...derivedMetrics(m.metrics) };
	const scores = scoresFor(metrics);
	return {
		market: `${m.name}, ${m.state}`,
		area: m.full_name,
		size:
			m.tier === 'primary'
				? 'major metro'
				: m.tier === 'secondary'
					? 'mid-size market'
					: 'small market',
		scores: Object.entries(scores)
			.filter(([, s]) => s && typeof s.score === 'number')
			.map(([k, s]) => ({
				score: SCORES[k]?.title ?? k,
				out_of_10: s.score,
				rating: s.label,
				factors: (s.factors ?? []).map((f) => `${f.label}: ${f.points}/10`)
			})),
		numbers: Object.fromEntries(
			figureGroups(metrics).map((g) => [g.title, g.figures.map((f) => `${f.label}: ${f.value}`)])
		),
		industries: (m.industries ?? []).map((i) => `${i.name} (${i.share}% of jobs)`),
		typical_year_built: n(m.metrics.median_home_age) ? year - m.metrics.median_home_age : null,
		zip_codes: zipFacts(hoods),
		employers_moving_in: (m.projects ?? [])
			.slice(0, 4)
			.map((p) => [p.name, p.city, p.jobs ? `${p.jobs} jobs` : ''].filter(Boolean).join(', '))
	};
}

const hashOf = (facts) =>
	createHash('sha1').update(JSON.stringify(facts)).digest('hex').slice(0, 16);

async function write(client, facts) {
	const response = await client.beta.messages.create({
		model: MODEL,
		max_tokens: 16000,
		betas: ['server-side-fallback-2026-07-01'],
		fallbacks: 'default',
		output_config: { effort: 'medium', format: { type: 'json_schema', schema: SCHEMA } },
		system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
		messages: [{ role: 'user', content: `Facts:\n${JSON.stringify(facts, null, 1)}` }]
	});
	if (response.stop_reason === 'refusal') throw new Error('declined');
	if (response.stop_reason === 'max_tokens') throw new Error('ran out of room');
	const text = response.content.find((b) => b.type === 'text')?.text;
	const out = JSON.parse(text);
	return { verdict: out.verdict.trim(), text: out.summary.trim(), model: response.model };
}

async function main() {
	const args = process.argv.slice(2);
	const flag = (name) => {
		const i = args.indexOf(name);
		return i === -1 ? null : (args[i + 1] ?? '');
	};
	const data = JSON.parse(await readFile(MARKETS, 'utf8'));
	const hoodData = JSON.parse(await readFile(HOODS, 'utf8')).hoods ?? {};
	const year = Number(String(data.as_of).slice(0, 4));
	const saved = existsSync(OUT) ? JSON.parse(await readFile(OUT, 'utf8')) : { markets: {} };

	const approve = flag('--approve');
	if (approve !== null) {
		const ids =
			approve === 'all' ? Object.keys(saved.markets) : approve.split(',').map((s) => s.trim());
		for (const id of ids) if (saved.markets[id]) saved.markets[id].approved = true;
		await writeFile(OUT, `${JSON.stringify(saved, null, '\t')}\n`);
		console.log(`Approved ${ids.filter((id) => saved.markets[id]).length}`);
		return;
	}

	const show = flag('--facts');
	if (show !== null) {
		const m = data.markets.find((x) => x.id === show);
		return console.log(
			m ? JSON.stringify(factsFor(m, hoodData[m.id], year), null, 1) : `No market ${show}`
		);
	}

	const only = flag('--only')
		?.split(',')
		.map((s) => s.trim());
	const limit = Number(flag('--limit')) || Infinity;
	const force = args.includes('--force');
	const todo = data.markets
		.filter((m) => !only || only.includes(m.id))
		.map((m) => ({ m, facts: factsFor(m, hoodData[m.id], year) }))
		.filter(({ m, facts }) => force || saved.markets[m.id]?.hash !== hashOf(facts))
		.slice(0, limit);

	if (!todo.length) return console.log('Every summary is up to date.');
	console.log(`Writing ${todo.length} summaries with ${MODEL}…`);
	const client = new Anthropic();
	let done = 0;
	let failed = 0;
	const queue = [...todo];
	const save = () => writeFile(OUT, `${JSON.stringify(saved, null, '\t')}\n`);
	await Promise.all(
		Array.from({ length: PARALLEL }, async () => {
			while (queue.length) {
				const { m, facts } = queue.shift();
				try {
					const out = await write(client, facts);
					saved.markets[m.id] = {
						...out,
						as_of: data.as_of,
						hash: hashOf(facts),
						approved: m.tier !== 'primary'
					};
					done += 1;
					if (done % 10 === 0) await save();
				} catch (e) {
					failed += 1;
					console.warn(`${m.id}: ${e.message}`);
				}
			}
		})
	);
	saved.as_of = data.as_of;
	await save();
	const waiting = Object.values(saved.markets).filter((s) => !s.approved).length;
	console.log(
		`Wrote ${done}, failed ${failed}. ${waiting} major-metro summaries wait for approval.`
	);
}

main().catch((e) => {
	console.error(e.message);
	process.exit(1);
});
