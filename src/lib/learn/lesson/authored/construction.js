import { HOUSE_STAGES } from '../house.js';
import { G, L, M, O, Q, S, W } from './dsl.js';

const WHO_BINS = ['DIY-friendly', 'Handy owner', 'Hire a licensed pro'];

const house = (focus) => W('house', { focus, interactive: false });

const buildOrder = (explain) =>
	O('Build the house in order.', 'Then press Check to watch it go up.', HOUSE_STAGES, explain, {
		scene: 'house'
	});

export const CONSTRUCTION_LESSONS = {
	'construction/foundation': [
		L('Foundation', {
			prompt: 'Everything sits on it.',
			body: 'Most foundation problems are water problems. They are also the most costly thing you can miss on a walkthrough.',
			widget: house('foundation')
		}),
		M(
			'Match each part.',
			'Tap a part, then its job.',
			[
				['Footing', 'The wide concrete base under the walls'],
				['Sill plate', 'The wood board bolted on top of the foundation'],
				['Sump pump', 'Pushes groundwater out of a pit in the basement'],
				['Efflorescence', 'White, chalky salt left when water moves through concrete']
			],
			'Knowing the names helps you read an inspection report.'
		),
		S(
			'Normal or a red flag?',
			'Tap a sign, then where it goes.',
			['Normal', 'Call an engineer'],
			[
				['Thin vertical crack in a poured wall', 0],
				['Sump pump runs after a heavy rain', 0],
				['Horizontal crack in a basement wall', 1],
				['Stair-step cracks in block', 1],
				['Basement wall bowing inward', 1],
				['Crack wider than 1/4 inch', 1]
			],
			'Thin vertical cracks come from concrete drying. Sideways cracks and bowing mean the soil is pushing.'
		),
		G(
			'Send the water away.',
			'Water against the wall softens the soil. Slide until the ground drops at least 6 inches over the first 10 feet.',
			W('grade', {}, { drop: -2 }),
			(v) => v.ok,
			{ drop: 6 },
			'Six inches over 10 feet sends rain away from the wall. Gutters and grading do more for a foundation than anything else.',
			'Make the ground lower as it moves away from the house.'
		),
		Q(
			'A basement wall is bowing in.',
			'Who do you call first?',
			[
				'A foundation repair company',
				'An independent structural engineer',
				'The home inspector again'
			],
			1,
			'Repair companies sell repairs. An engineer’s report costs a few hundred dollars and tells you what the house really needs.'
		),
		Q(
			'A sump pump.',
			'About how long does it last?',
			['80–100 years', '15–20 years', '7–10 years'],
			2,
			'Plan on a new one every 7–10 years. Add a battery backup if the basement has flooded.'
		)
	],

	'construction/framing': [
		L('Framing', {
			prompt: 'The skeleton of the house.',
			body: 'Studs, joists, rafters and beams carry the weight down to the foundation. Know which walls hold weight before you open up a floor plan.',
			widget: house('framing')
		}),
		M(
			'Match each part.',
			'Tap a part, then its job.',
			[
				['Stud', 'A vertical board in a wall'],
				['Joist', 'A flat board that holds up a floor'],
				['Header', 'The beam over a door or window'],
				['Truss', 'A factory-built roof triangle. Never cut one']
			],
			'Weight goes roof to walls to joists to the foundation.'
		),
		Q(
			'Which wall most likely holds weight?',
			'',
			[
				'One that runs the same way as the joists',
				'One that runs across the joists',
				'Any closet wall'
			],
			1,
			'A wall across the joists is usually part of the load path. Take it out without a beam and the house sags.'
		),
		S(
			'Who should do it?',
			'Tap a job, then who does it.',
			['Handy owner', 'Hire a licensed pro'],
			[
				['Sister a cracked joist', 0],
				['Replace rotted subfloor by a toilet', 0],
				['Treat for termites', 1],
				['Remove a load-bearing wall', 1]
			],
			'A load-bearing wall needs an engineer, a beam and a permit. Price that in before you plan an open floor.'
		),
		Q(
			'A 1950s house has an open floor plan.',
			'You see no beam where a wall used to be. What do you do?',
			[
				'Nothing. Open plans are popular',
				'Check the permits and have an engineer look',
				'Add a post yourself'
			],
			1,
			'Unpermitted wall removal is common. A sagging ridge or bouncy floor is the clue.'
		),
		buildOrder('Framing is step two. It goes up right after the foundation.')
	],

	'construction/roof': [
		L('Roof', {
			prompt: 'It keeps water out of everything else.',
			body: 'A new roof can cost $12,000 or more. Know its age before you make an offer.',
			widget: house('roof')
		}),
		M(
			'Match each part.',
			'Tap a part, then its job.',
			[
				['Underlayment', 'The water-resistant layer under the shingles'],
				['Flashing', 'Metal that seals joints at chimneys and vents'],
				['Drip edge', 'Metal at the edge that steers water to the gutter'],
				['Square', '100 square feet of roof']
			],
			'Roofers price by the square.'
		),
		S(
			'Fine or a red flag?',
			'Tap a sign, then where it goes.',
			['Looks fine', 'Red flag'],
			[
				['Shingles lie flat and straight', 0],
				['Dry, clean attic boards', 0],
				['Lots of granules in the gutters', 1],
				['Daylight through the attic boards', 1],
				['Two layers of shingles at the edge', 1],
				['Caulk smeared on the chimney flashing', 1]
			],
			'Granules wash off old shingles. Caulk on flashing is a patch over an old leak.'
		),
		Q(
			'Where do most roof leaks start?',
			'',
			['In the middle of the shingles', 'In the gutters', 'At flashing around chimneys and vents'],
			2,
			'Leaks start at the joints. Cracked rubber boots around vent pipes are a cheap, common fix.'
		),
		G(
			'Find the tipping point.',
			'A $12,000 roof lasts 25 years. Slide to the oldest roof that costs under $100 a month to save for.',
			W('lifespan', { name: 'Architectural shingles', life: 25, cost: 12000 }, { age: 5 }),
			(v) => v.age === 14 && v.monthly < 100,
			{ age: 14 },
			'At 14 years old it has 11 years left. $12,000 ÷ 132 months is about $91. At 15 it hits $100.',
			'Watch the monthly number climb as the roof gets older.'
		),
		Q(
			'A metal roof.',
			'About how long does it last?',
			['15–25 years', '40–70 years', '25–30 years'],
			1,
			'Metal lasts two or three times as long as asphalt shingles.'
		)
	],

	'construction/exterior': [
		L('Siding, windows and doors', {
			prompt: 'The house’s raincoat.',
			body: 'When the shell fails, water gets into the framing. Then you pay twice: once for the leak, once for the rot.',
			widget: house('exterior')
		}),
		M(
			'Match each part.',
			'Tap a part, then its job.',
			[
				['House wrap', 'Fabric under the siding that sheds water'],
				['Fiber cement', 'Tough siding made of cement and wood fiber'],
				['Double-pane window', 'Two sealed panes of glass'],
				['Weatherstripping', 'The seal that stops drafts at a door']
			],
			'Siding sheds most rain. The wrap and flashing catch the rest.'
		),
		Q(
			'A window is foggy between the panes.',
			'What failed?',
			['The siding', 'The seal between the panes', 'The house wrap'],
			1,
			'It lost most of its insulating value. A glass shop can often swap just the glass, not the whole window.'
		),
		S(
			'Who should do it?',
			'Tap a job, then who does it.',
			WHO_BINS,
			[
				['Recaulk and weatherstrip', 0],
				['Replace rotted trim', 1],
				['Replace a fogged glass unit', 2],
				['Replace windows', 2],
				['Re-side the house', 2]
			],
			'Paint and caulk are the cheapest insurance on a wood-sided rental.'
		),
		Q(
			'A 1965 rental needs paint.',
			'You pay a crew to scrape it. What rules apply?',
			['EPA lead-safe (RRP) rules', 'No rules for paint', 'Only HOA rules'],
			0,
			'Assume paint before 1978 has lead. Paid crews must follow the lead-safe rules.'
		)
	],

	'construction/plumbing': [
		L('Plumbing', {
			prompt: 'Water in, waste out.',
			body: 'Supply pipes push clean water in under pressure. Drains let waste fall out by gravity. Leaks cause most hidden damage in rentals.',
			widget: house('plumbing')
		}),
		S(
			'Supply or drain?',
			'Tap a part, then its system.',
			['Supply (under pressure)', 'Drain (gravity)'],
			[
				['Main shutoff valve', 0],
				['PEX line to the shower', 0],
				['P-trap under the sink', 1],
				['Cleanout on the drain line', 1],
				['Vent pipe through the roof', 1],
				['Sewer line to the street', 1]
			],
			'A supply leak runs until someone shuts it off. Find the main shutoff on day one.'
		),
		M(
			'Match the pipe.',
			'Tap a pipe, then what it means.',
			[
				['Galvanized', 'Old steel that rusts inside'],
				['Polybutylene', 'Gray pipe from 1978–1995 that can burst'],
				['PEX', 'Flexible plastic used in new work'],
				['Sewer lateral', 'Pipe to the street. Usually yours to fix']
			],
			'Many insurers won’t cover polybutylene. Ask before you close.'
		),
		G(
			'Read the label.',
			'A $1,500 tank heater lasts about 10 years. Find the age where saving for a new one hits $125 a month.',
			W('lifespan', { name: 'Tank water heater', life: 10, cost: 1500 }, { age: 2 }),
			(v) => v.left > 0 && v.monthly >= 125,
			{ age: 9 },
			'At 9 years old it has one year left. $1,500 ÷ 12 months = $125 a month.',
			'Slide it close to the end, but not past it.'
		),
		Q(
			'A 1958 house with big trees over the yard.',
			'Which extra test is worth it?',
			['A radon test only', 'A sewer camera scope', 'Nothing extra'],
			1,
			'Roots break old clay and cast iron lines. A scope costs a few hundred dollars. A new line can cost $10,000 or more.'
		),
		Q(
			'Replace a gas water heater.',
			'Who should do this job?',
			WHO_BINS,
			2,
			'Gas units need proper venting, and many places require a permit.',
			{ keepOrder: true }
		)
	],

	'construction/electrical': [
		L('Electrical', {
			prompt: 'The system most likely to start a fire.',
			body: 'Learn the warning signs. Leave the big repairs to a licensed electrician.',
			widget: house('electrical')
		}),
		M(
			'Match each part.',
			'Tap a part, then its job.',
			[
				['Service size', 'How much power the house can draw, in amps'],
				['Breaker', 'Trips when a circuit is overloaded'],
				['GFCI', 'Shuts off fast when current leaks, near water'],
				['AFCI', 'Catches sparking in the wiring']
			],
			'Newer homes usually have 150 to 200 amps.'
		),
		S(
			'Fine or a red flag?',
			'Tap one, then where it goes.',
			['Usually fine', 'Red flag'],
			[
				['200-amp panel', 0],
				['GFCI outlets at the kitchen counter', 0],
				['Three-prong grounded outlets', 0],
				['Federal Pacific or Zinsco panel', 1],
				['Knob-and-tube wiring', 1],
				['Warm switch plate with scorch marks', 1],
				['60-amp service with central air', 1]
			],
			'Insurers often refuse or charge more for old panels and wiring. Call your agent before you close.'
		),
		S(
			'Who should do it?',
			'Tap a job, then who does it.',
			WHO_BINS,
			[
				['Replace smoke and CO detectors', 0],
				['Replace a light fixture', 1],
				['Add a GFCI outlet', 1],
				['Replace the panel', 2],
				['Rewire the house', 2]
			],
			'Panel and wiring jobs need a permit. Unpermitted work can block a sale or a claim.'
		),
		Q(
			'Smoke detectors.',
			'How often do you replace them?',
			['Every 10 years', 'Every 25–40 years', 'Only when they stop beeping'],
			0,
			'Put one in every bedroom, outside sleeping areas and on each level.'
		)
	],

	'construction/hvac': [
		L('Heating and cooling', {
			prompt: 'The most common emergency call.',
			body: 'Tenants call fast when the heat or AC stops. Know the age and type of every unit.',
			widget: house('hvac')
		}),
		M(
			'Match each part.',
			'Tap a part, then its job.',
			[
				['Condenser', 'The outdoor unit of an AC or heat pump'],
				['Air handler', 'The indoor blower that moves air'],
				['Heat exchanger', 'Keeps furnace flame away from house air'],
				['SEER', 'A cooling efficiency score. Higher is better']
			],
			'A cracked heat exchanger can leak carbon monoxide.'
		),
		Q(
			'What is a heat pump?',
			'',
			[
				'A gas furnace with a bigger fan',
				'A water heater for radiators',
				'An air conditioner that can run in reverse to heat'
			],
			2,
			'Modern heat pumps work in cold climates too. Mini-splits are heat pumps with no ducts.'
		),
		S(
			'Fine or a red flag?',
			'Tap one, then where it goes.',
			['Looks fine', 'Red flag'],
			[
				['Blue flame in the furnace', 0],
				['Filter changed last month', 0],
				['Yellow flame and soot', 1],
				['AC from 2006 that uses R-22', 1],
				['Turns on and off every few minutes', 1],
				['Gas stove, no CO detector', 1]
			],
			'R-22 is no longer made, so repairs get costly. Snap a photo of every data plate.'
		),
		G(
			'Fund the reserves.',
			'HVAC, roof, water heater and appliances all wear out. Find the monthly amount that keeps the account at $0 or above.',
			W('reserves', {}, { monthly: 100 }),
			(v) => v.low >= 0,
			{ monthly: 300 },
			'At $300 a month the account covers every replacement for 15 years, including the $8,000 HVAC in year 5.',
			'Raise it until the line never dips below $0.'
		),
		Q(
			'Central AC.',
			'About how long does it last?',
			['5–7 years', '12–15 years', '30–40 years'],
			1,
			'Budget for it on every rental. It’s not if, only when.'
		)
	],

	'construction/insulation-drywall': [
		L('Insulation and drywall', {
			prompt: 'Lower bills, smooth walls.',
			body: 'Stains and cracks in drywall are clues to what’s happening behind it.',
			widget: house('insulation-drywall')
		}),
		M(
			'Match each part.',
			'Tap a part, then what it is.',
			[
				['R-value', 'How well insulation slows heat'],
				['Batts', 'Pre-cut rolls that fit between studs'],
				['Blown-in', 'Loose fill blown into an attic'],
				['Spray foam', 'Sprayed in place. Also seals air leaks']
			],
			'Higher R-value means less heat gets through.'
		),
		S(
			'Test before you demo?',
			'Tap one, then where it goes.',
			['Test it first', 'Safe to start'],
			[
				['Popcorn ceiling in a 1972 house', 0],
				['Pebbly gray-brown attic insulation', 0],
				['9×9-inch floor tiles in a 1965 house', 0],
				['Drywall in a 2005 house', 1],
				['New fiberglass batts', 1]
			],
			'Old ceilings, tiles and vermiculite may hold asbestos. Finding it mid-project stops the job.'
		),
		O(
			'Fix water-stained drywall.',
			'Put the steps in order.',
			[
				'Fix the leak',
				'Cut out wet drywall and insulation',
				'Dry the wall cavity',
				'Hang new drywall',
				'Tape, mud, sand and paint'
			],
			'Fix the leak first, or the new wall gets wet too.'
		),
		buildOrder(
			'Insulation and drywall come after the rough-ins, so the city can inspect the pipes and wires first.'
		),
		Q(
			'Where is adding insulation cheapest and best?',
			'',
			['Inside finished walls', 'The attic', 'Under the slab'],
			1,
			'Blown-in insulation goes right over the old layer. Seal air leaks around lights and pipes first.'
		)
	],

	'construction/flooring': [
		L('Flooring', {
			prompt: 'The first thing people notice.',
			body: 'Flooring is one of the biggest costs in a rehab. Pick it for toughness as much as looks.',
			widget: house('flooring')
		}),
		M(
			'Match each part.',
			'Tap a part, then what it is.',
			[
				['Subfloor', 'The structural layer under the floor'],
				['LVP', 'Waterproof vinyl that looks like wood'],
				['Wear layer', 'The top coat. Thicker lasts longer'],
				['Transition strip', 'Covers the joint where two floors meet']
			],
			'A flat, dry, solid subfloor keeps any floor from squeaking or cracking.'
		),
		S(
			'Water or no water?',
			'Tap a floor, then where it goes.',
			['Handles water', 'Hates water'],
			[
				['Luxury vinyl plank', 0],
				['Porcelain tile', 0],
				['Solid hardwood', 1],
				['Laminate', 1],
				['Carpet', 1]
			],
			'That’s why LVP is the rental standard. One floor through the whole unit looks bigger and costs less.'
		),
		Q(
			'You pull up a corner of carpet.',
			'There’s oak underneath. What now?',
			['Cover it with LVP', 'Put new carpet on top', 'Refinish the oak'],
			2,
			'Solid hardwood can be sanded many times. Refinishing can save thousands.'
		),
		Q(
			'Cracked tiles run in a straight line.',
			'What could it mean?',
			['Cheap grout', 'Subfloor or foundation movement', 'Too much sun'],
			1,
			'Tile cracks where the floor under it moves. Look below before you retile.'
		),
		Q(
			'Carpet.',
			'About how long does it last?',
			['5–10 years', '20–30 years', '50+ years'],
			0,
			'Carpet wears fast and holds odors. That’s a real cost in a rental.'
		)
	],

	'construction/kitchen': [
		L('Kitchen', {
			prompt: 'It sells the house and rents the unit.',
			body: 'It’s also where rehab budgets blow up. Know what to keep and what to replace.',
			widget: house('kitchen')
		}),
		M(
			'Match each part.',
			'Tap a part, then what it is.',
			[
				['Backsplash', 'Tile on the wall behind the counter'],
				['Range hood', 'The vent over the stove'],
				['Work triangle', 'The path between sink, range and fridge'],
				['Disposal', 'The grinder under the sink']
			],
			'A ducted hood vents outside. A hood that vents into the attic is a red flag.'
		),
		S(
			'Smart spend or budget buster?',
			'Tap a job, then where it goes.',
			['Smart spend', 'Budget buster'],
			[
				['Paint the cabinets', 0],
				['New pulls and hinges', 0],
				['A matching set of appliances', 0],
				['Move the sink to a new wall', 1],
				['Move the gas range', 1],
				['Luxury cabinets in a starter rental', 1]
			],
			'Keep the sink, range and fridge where they are. Moving pipes and gas means opening walls and floors.'
		),
		Q(
			'A $30,000 kitchen raises rent $150 a month.',
			'How long until it pays for itself?',
			['About 6 months', 'About 2 years', 'About 17 years'],
			2,
			'$150 × 12 = $1,800 a year. $30,000 ÷ $1,800 is about 17 years. Match the kitchen to the neighborhood.'
		),
		Q(
			'The cabinet floor under the sink is swollen.',
			'What does it tell you?',
			['Normal wear', 'There was a leak, now or before', 'The cabinets are solid wood'],
			1,
			'Particleboard swells when it gets wet. Look for the drip before you close.'
		),
		Q(
			'A dishwasher.',
			'About how long does it last?',
			['3–5 years', '9–12 years', '25+ years'],
			1,
			'Buy rental appliances in common sizes, so a swap takes one day.'
		)
	],

	'construction/bathrooms': [
		L('Bathrooms', {
			prompt: 'Small rooms, lots of water.',
			body: 'Built right, they last decades. Built wrong, they rot the floor and the walls behind the tile.',
			widget: house('bathrooms')
		}),
		M(
			'Match each part.',
			'Tap a part, then its job.',
			[
				['Shower pan', 'The sloped, waterproof shower base'],
				['Cement board', 'A board behind tile that won’t rot'],
				['Wax ring', 'Seals the toilet to the drain'],
				['Exhaust fan', 'Pulls damp air outside']
			],
			'Tile and grout are not waterproof on their own. The layers behind them are.'
		),
		Q(
			'The floor is soft around the toilet.',
			'What’s going on?',
			[
				'Normal for an older home',
				'The tile is too thin',
				'The wax ring leaked and the subfloor may be rotting'
			],
			2,
			'A failed wax ring leaks with little sign until the floor goes soft. Press near the toilet on every walkthrough.'
		),
		O(
			'Reset a toilet.',
			'Put the steps in order.',
			[
				'Shut off the water and empty the tank',
				'Pull the toilet',
				'Scrape off the old wax ring',
				'Set a new wax ring and bolts',
				'Bolt it down level and turn the water on'
			],
			'A new wax ring is a few dollars. A rotted subfloor is not.'
		),
		S(
			'Who should do it?',
			'Tap a job, then who does it.',
			WHO_BINS,
			[
				['Recaulk the tub', 0],
				['Reset a toilet', 1],
				['Replace a vanity and faucet', 1],
				['Add an exhaust fan', 2],
				['Rebuild a shower', 2]
			],
			'A fan needs wiring and a duct to the outside, so check your local rules.'
		),
		Q(
			'Which upgrade often raises rent the most?',
			'',
			['Gold faucets', 'Adding a second bath to a 3-bed, 1-bath', 'A heated towel bar'],
			1,
			'An extra bathroom often adds more value and rent than any finish upgrade.'
		)
	],

	'construction/landscaping': [
		L('Landscaping and drainage', {
			prompt: 'The yard protects the house.',
			body: 'Grading keeps water off the foundation. Trees, decks and fences become liabilities when no one keeps them up.',
			widget: house('landscaping')
		}),
		M(
			'Match each part.',
			'Tap a part, then what it is.',
			[
				['Grading', 'The slope of the ground around the house'],
				['French drain', 'A gravel trench with a pipe that carries water away'],
				['Ledger board', 'The board that ties a deck to the house'],
				['Retaining wall', 'Holds back soil on a slope']
			],
			'Many deck collapses start at the ledger.'
		),
		Q(
			'How should the ground slope near the house?',
			'',
			[
				'Flat is best',
				'About 6 inches down over the first 10 feet',
				'Toward the house, so plants get water'
			],
			1,
			'Water that pools against the house finds its way into basements and under slabs.'
		),
		S(
			'Fine or fix it?',
			'Tap one, then where it goes.',
			['Looks fine', 'Fix it'],
			[
				['Deck ledger bolted and flashed', 0],
				['Mulch kept below the siding', 0],
				['Ledger nailed, not bolted', 1],
				['Dead tree hanging over the roof', 1],
				['Leaning retaining wall', 1],
				['Heaved, cracked sidewalk', 1]
			],
			'Hire an insured tree service for big trees. Near power lines, call the utility.'
		),
		G(
			'Plan for the deck.',
			'An $8,000 wood deck lasts about 15 years. Find the first age where saving for a new one tops $200 a month.',
			W('lifespan', { name: 'Wood deck', life: 15, cost: 8000 }, { age: 4 }),
			(v) => v.age === 12 && v.monthly >= 200,
			{ age: 12 },
			'At 12 years old it has 3 years left. $8,000 ÷ 36 months is about $222 a month.',
			'Check the monthly number one year at a time.'
		),
		buildOrder('The yard comes last, after the heavy trucks are gone.')
	]
};
