export const rail = $state({ open: false });

export const openRail = () => (rail.open = true);
export const closeRail = () => (rail.open = false);
export const toggleRail = () => (rail.open = !rail.open);
