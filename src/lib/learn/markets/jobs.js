const WHO = {
	'Education and health care': 'health care workers and teachers',
	Manufacturing: 'factory workers',
	'Professional and business services': 'office and tech workers',
	Retail: 'store workers',
	'Leisure and hospitality': 'restaurant and hotel workers',
	'Finance, insurance and real estate': 'bank and insurance workers',
	Construction: 'builders and tradespeople',
	'Transportation, warehousing and utilities': 'warehouse and delivery workers',
	'Other services': 'repair and personal care workers',
	Government: 'public employees',
	'Wholesale trade': 'distribution workers',
	Information: 'tech and media workers',
	'Farming, forestry and mining': 'farm and energy workers'
};

const STEADY = new Set(['Education and health care', 'Government']);
const SWINGY = new Set(['Leisure and hospitality', 'Construction', 'Farming, forestry and mining']);

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
const pct = (n) => `${Math.round(n)}%`;
const signed = (n) => `${n > 0 ? '+' : ''}${n.toFixed(1)}%`;
const list = (items) =>
	items.length < 3 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

export function jobMarket({ name = '', industries = [], metrics = {}, employers = [] } = {}) {
	const top = [...industries]
		.filter((i) => isNum(i.share))
		.sort((a, b) => b.share - a.share)
		.slice(0, 3);
	const out = [];
	if (top.length) {
		out.push(
			`The biggest industries in ${name} are ${list(top.map((i, n) => `${i.name.toLowerCase()} (${pct(i.share)}${n ? '' : ' of jobs'})`))}. So many renters here are ${list(top.map((i) => WHO[i.name] ?? i.name.toLowerCase()))}.`
		);
		const steady = top.filter((i) => STEADY.has(i.name));
		const swingy = top.filter((i) => SWINGY.has(i.name));
		if (steady.length)
			out.push(
				`${steady.map((i) => i.name).join(' and ')} jobs tend to hold up when the economy slows, which helps rent get paid.`
			);
		else if (swingy.length)
			out.push(
				`${swingy.map((i) => i.name).join(' and ')} jobs rise and fall with the economy, so plan for more turnover in a downturn.`
			);
	}
	const pay = [
		isNum(metrics.hourly_earnings) &&
			`average pay is $${metrics.hourly_earnings.toFixed(2)} an hour`,
		isNum(metrics.wage_growth_1y) && `pay is ${signed(metrics.wage_growth_1y)} over the last year`,
		isNum(metrics.job_growth_1y) && `jobs are ${signed(metrics.job_growth_1y)}`,
		isNum(metrics.unemployment_rate) && `unemployment is ${metrics.unemployment_rate}%`
	].filter(Boolean);
	if (pay.length) {
		const s = list(pay);
		out.push(`${s.charAt(0).toUpperCase()}${s.slice(1)}.`);
	}
	const coming = employers.filter((e) => isNum(e.jobs));
	if (coming.length) {
		const jobs = coming.reduce((t, e) => t + e.jobs, 0);
		out.push(
			`${coming.length === 1 ? 'One big employer is' : `${coming.length} big employers are`} moving in or expanding, with about ${jobs.toLocaleString('en-US')} jobs announced.`
		);
	}
	return out;
}
