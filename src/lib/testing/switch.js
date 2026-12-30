export const switchedOn = (value) => /^(on|true|yes|1)$/i.test(String(value ?? '').trim());
