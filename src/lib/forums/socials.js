export const SOCIAL_LINK_LIMIT = 200;

export const SOCIAL_NETWORKS = [
	{
		id: 'instagram',
		label: 'Instagram',
		placeholder: 'instagram.com/yourname',
		hosts: ['instagram.com']
	},
	{
		id: 'linkedin',
		label: 'LinkedIn',
		placeholder: 'linkedin.com/in/yourname',
		hosts: ['linkedin.com']
	},
	{ id: 'x', label: 'X', placeholder: 'x.com/yourname', hosts: ['x.com', 'twitter.com'] },
	{
		id: 'youtube',
		label: 'YouTube',
		placeholder: 'youtube.com/@yourname',
		hosts: ['youtube.com', 'youtu.be']
	},
	{ id: 'website', label: 'Website', placeholder: 'yoursite.com', hosts: null }
];

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

export function normaliseSocialLink(raw) {
	const value = String(raw ?? '').trim();
	if (!value) return '';
	if (/^http:\/\//i.test(value)) return `https://${value.slice('http://'.length)}`;
	if (HAS_SCHEME.test(value) && !/^[^/?#]*:\d+(?:[/?#]|$)/.test(value)) return value;
	return `https://${value}`;
}

export function isValidSocialLink(networkId, value) {
	if (!value) return true;
	const network = SOCIAL_NETWORKS.find((entry) => entry.id === networkId);
	if (!network || [...value].length > SOCIAL_LINK_LIMIT || /\s/.test(value)) return false;
	let url;
	try {
		url = new URL(value);
	} catch {
		return false;
	}
	if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
	const host = url.hostname.toLowerCase();
	if (!network.hosts) return host.includes('.') && !host.endsWith('.');
	return network.hosts.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function socialLinkProblem(networkId, value) {
	if (isValidSocialLink(networkId, value)) return '';
	const network = SOCIAL_NETWORKS.find((entry) => entry.id === networkId);
	if (!network.hosts) return `${network.label} must be a full https web address.`;
	return `${network.label} must be a link on ${network.hosts.join(' or ')}.`;
}

export function socialLinks(profile) {
	return SOCIAL_NETWORKS.flatMap(({ id, label }) => {
		const href = profile?.[id];
		return href && isValidSocialLink(id, href) ? [{ id, label, href }] : [];
	});
}
