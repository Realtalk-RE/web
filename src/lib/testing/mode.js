import { PUBLIC_TESTING } from '$app/env/public';
import { switchedOn } from './switch.js';

export const TESTING = switchedOn(PUBLIC_TESTING);
