export const FEATURES = {
	reports: false,
	notifications: true,
	rates: false,
	priceBar: false,
	textletter: false,
	channels: false,
	guideEmails: false,
	newsletter: false,
	ask: false,
	sneakyPreorder: false,
	trending: false,
	optimize: true,
	consult: false,
	doorDetails: false
};

export const featureOn = (name) => FEATURES[name] === true;
