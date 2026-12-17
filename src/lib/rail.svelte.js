export const rail = $state({ open: false });

export const openRail = () => (rail.open = true);
export const closeRail = () => (rail.open = false);
export const toggleRail = () => (rail.open = !rail.open);

export const siteMenu = $state({ open: false });

export const toggleSiteMenu = () => (siteMenu.open = !siteMenu.open);
export const closeSiteMenu = () => (siteMenu.open = false);
