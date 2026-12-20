export const INFO_RAMPS = {
	heat: ['#1A9850', '#91CF60', '#FEE08B', '#FC8D59', '#D73027'],
	'teal-red': ['#1FB5C8', '#7FBFA8', '#E3A23B', '#D7302B'],
	'haze-red': ['#FDE0DC', '#D7302B'],
	growth: ['#D73027', '#FC8D59', '#FEE08B', '#91CF60', '#1A9850'],
	flood: ['#D4E4F5', '#8FBCE8', '#3B82D6', '#0B3C8C'],
	blue: ['#EEF3FB', '#C2D8F5', '#7FB0EE', '#2F7FE0', '#0B3D91']
};

export const STATION_COLORS = {
	police: '#8B5CF6'
};

export function infoRamp(name) {
	return (name && INFO_RAMPS[name]) || null;
}

export function stationColor(kind) {
	return (kind && STATION_COLORS[kind]) || null;
}
