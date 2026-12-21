export const FEATURES = {
	reports: false,
	notifications: false,
	rates: false,
	textletter: false,
	channels: false,
	guideEmails: false,
	newsletter: false,
	ask: false,
	sneakyPreorder: false,
	trending: false
};

export const featureOn = (name) => FEATURES[name] === true;
