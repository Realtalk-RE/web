import { AUGMENT } from './augment.js';
import { BOOKS } from './books.js';
import { CONSTRUCTION_LESSONS } from './construction.js';
import { ECONOMICS } from './economics.js';
import { ESCROW } from './escrow.js';
import { EXITS } from './exits.js';
import { FED } from './fed.js';
import { FINANCING, NEGOTIATING } from './financing.js';
import { INSPECTIONS, TERMS } from './inspections.js';
import { INSURANCE } from './insurance.js';
import { LEGAL } from './legal.js';
import { MANAGEMENT } from './management.js';
import { PORTFOLIO } from './portfolio.js';
import { STRATEGIES } from './strategies.js';
import { TAXES } from './taxes.js';

export const AUTHORED = {
	...STRATEGIES,
	...FINANCING,
	...NEGOTIATING,
	...TAXES,
	...INSURANCE,
	...ECONOMICS,
	...FED,
	...BOOKS,
	...EXITS,
	...MANAGEMENT,
	...ESCROW,
	...LEGAL,
	...INSPECTIONS,
	...TERMS,
	...PORTFOLIO,
	...CONSTRUCTION_LESSONS
};

export { AUGMENT };
