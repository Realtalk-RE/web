/**
 * RealTalk info-view ramps — the colors a map info view paints its data with. A documented
 * rule-05 exception (tokens/colors.md, approved by Jason Nov 15, 2026): they live only in this
 * folder, are used only for map info views, and never become tokens or appear in app code.
 * App code picks a ramp by NAME ('heat' | 'teal-red' | 'haze-red'); ImmersiveMap, SearchMap and
 * MapLegendChip turn the name into stops.
 *
 * Info views follow the page theme (white map in light mode, dark map in dark mode); these values
 * read on both, so one set serves both themes.
 */

/** Stops spread evenly over 0..1, low → high. */
export const INFO_RAMPS = {
	// Certain data: green → yellow → orange → red, on buildings and roads.
	heat: ['#1A9850', '#91CF60', '#FEE08B', '#FC8D59', '#D73027'],
	// Certain data (e.g. median price): teal → red, on buildings and roads.
	'teal-red': ['#1FB5C8', '#7FBFA8', '#E3A23B', '#D7302B'],
	// Uncertain data (e.g. crime): a light → red pair for the soft blurred ground field.
	'haze-red': ['#FDE0DC', '#D7302B'],
	growth: ['#D73027', '#FC8D59', '#FEE08B', '#91CF60', '#1A9850'],
	flood: ['#D4E4F5', '#8FBCE8', '#3B82D6', '#0B3C8C'],
	blue: ['#EEF3FB', '#C2D8F5', '#7FB0EE', '#2F7FE0', '#0B3D91']
};

/** Glowing dots for stations shown with an info view. */
export const STATION_COLORS = {
	police: '#8B5CF6'
};

/** A ramp's stops by name, or null when the name is unknown. */
export function infoRamp(name) {
	return (name && INFO_RAMPS[name]) || null;
}

/** A station kind's color, or null when the kind is unknown. */
export function stationColor(kind) {
	return (kind && STATION_COLORS[kind]) || null;
}
