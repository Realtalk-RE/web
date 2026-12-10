// Features whose website side is built but whose server side isn't yet. Each stays off until
// the endpoints in docs/server-todo.md exist; turn it on here (one line) once they do.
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
