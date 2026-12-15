/**
 * Learn › Construction: how a house is put together and how to fix what usually breaks, written
 * for investors walking a property or planning a rehab. Topics run in the order a house is built.
 *
 * Each topic:
 *  - how: short paragraphs on how the system works
 *  - parts: [term, plain-English meaning]
 *  - lifespans: typical useful life, as ranges (climate, install and upkeep move them)
 *  - redFlags: what to look for at a showing or in an inspection report
 *  - repairs: common fixes with who should do them ('diy' | 'handy' | 'pro') and a cost level 1–4
 *  - tips: how it changes the deal
 */

/** Who should do a repair. */
export const WHO = {
	diy: 'DIY-friendly',
	handy: 'Handy owner',
	pro: 'Hire a licensed pro'
};

/** Cost levels, so we never quote a price that's wrong for your market. */
export const COST = {
	1: { mark: '$', note: 'A hardware-store run' },
	2: { mark: '$$', note: 'A service call or a few hundred in parts' },
	3: { mark: '$$$', note: 'A real project: get bids' },
	4: { mark: '$$$$', note: 'A major capital expense' }
};

/** The order a house goes up in, for the Construction page. */
export const BUILD_ORDER = [
	[
		'Site and foundation',
		'Grade the lot, pour footings, then the slab, crawlspace or basement walls.'
	],
	['Framing', 'Floors, walls and roof structure go up. Now it looks like a house.'],
	[
		'Dry-in',
		'Roof sheathing, underlayment, roofing, house wrap, windows and doors keep the weather out.'
	],
	[
		'Rough-ins',
		'Plumbing, electrical and HVAC run through open walls, then the city inspects them.'
	],
	['Insulation and drywall', 'Insulation fills the walls and attic, then drywall closes them up.'],
	['Finishes', 'Paint, flooring, cabinets, counters, tile, fixtures and trim.'],
	[
		'Exterior and landscaping',
		'Siding and paint, driveway, grading for drainage, plants and fencing.'
	]
];

export const TOPICS = [
	{
		id: 'foundation',
		name: 'Foundation',
		icon: 'layers',
		note: 'Slabs, crawlspaces, basements and cracks',
		summary:
			'Everything sits on the foundation. Most foundation problems are really water problems, and they’re the most expensive thing you can miss on a walkthrough.',
		how: [
			'A foundation spreads the weight of the house onto the soil. Footings (wide concrete pads or strips) sit below the frost line, and the foundation walls or slab sit on them.',
			'There are three common types. A slab-on-grade is a concrete pad poured on the ground. A crawlspace raises the house a couple of feet on short walls or piers so you can get under it. A basement is a full-height story below ground.',
			'Soil moves. Clay swells when wet and shrinks when dry; water that pools against the house adds pressure and softens the soil. Gutters, downspouts and grading that sends water away from the house do more to protect a foundation than anything else.'
		],
		parts: [
			['Footing', 'The wide concrete base the walls or slab rest on.'],
			['Slab', 'A concrete floor poured directly on the ground.'],
			[
				'Pier and beam',
				'A crawlspace foundation where posts (piers) hold beams that carry the floor.'
			],
			['Sill plate', 'The wood board bolted on top of the foundation that the walls sit on.'],
			['Sump pump', 'A pump in a pit in the basement floor that pushes groundwater out.'],
			['Efflorescence', 'White, chalky salt left behind on concrete when water moves through it.']
		],
		lifespans: [
			{ label: 'Poured concrete foundation', value: '80–100+ years' },
			{ label: 'Concrete block foundation', value: '80–100 years' },
			{ label: 'Sump pump', value: '7–10 years' },
			{ label: 'Crawlspace vapor barrier', value: '15–20 years' }
		],
		redFlags: [
			'Horizontal cracks in basement walls, or walls bowing inward',
			'Stair-step cracks in brick or block',
			'Cracks wider than about 1/4 inch, or one side higher than the other',
			'Doors that stick or swing on their own, and gaps above doors or windows',
			'Floors you can feel slope, or a marble that rolls',
			'Water marks, efflorescence or a musty smell in the basement or crawlspace',
			'Downspouts dumping water right next to the house'
		],
		repairs: [
			{
				name: 'Seal hairline cracks',
				note: 'Thin vertical shrinkage cracks are normal. Seal them with epoxy or polyurethane crack filler and watch them.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Fix drainage',
				note: 'Clean gutters, add downspout extensions 4–6 feet out, and regrade soil so it slopes away from the house.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Replace a sump pump',
				note: 'Swap the pump in the existing pit. Add a battery backup if the basement has flooded before.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Encapsulate a crawlspace',
				note: 'Heavy plastic on the ground and walls, sealed vents and sometimes a dehumidifier to stop moisture and mold.',
				who: 'pro',
				cost: 3
			},
			{
				name: 'Waterproof a basement',
				note: 'An interior drain along the walls to a sump, or exterior excavation and membrane on the walls.',
				who: 'pro',
				cost: 3
			},
			{
				name: 'Pier or stabilize the foundation',
				note: 'Steel or concrete piers lift and support a settling foundation; wall anchors or braces stop bowing walls. Get a structural engineer’s report first.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'If anything on the red-flag list shows up, get a structural engineer, not just a home inspector. Their report costs little and you can use it to negotiate.',
			'Foundation repair companies sell repairs. An independent engineer tells you what’s actually needed.',
			'Many foundation “problems” are fixed with gutters and grading. Price both before you walk away.'
		]
	},
	{
		id: 'framing',
		name: 'Framing',
		icon: 'grid',
		note: 'Walls, floors, beams and load paths',
		summary:
			'The frame is the skeleton: studs, joists, rafters and beams that carry the weight of the house down to the foundation. Know which walls hold weight before you open a floor plan.',
		how: [
			'Most American houses are stick-framed: wood studs (usually 2×4 or 2×6, 16 inches apart) make the walls, joists make the floors and ceilings, and rafters or trusses hold the roof.',
			'Weight travels down a load path: roof to walls, walls to beams and floor joists, then down to the foundation. A load-bearing wall is part of that path. Remove it without a beam in its place and the house sags.',
			'Wood’s enemies are water, rot and insects. Termites and carpenter ants eat or tunnel through framing, and leaks rot it from the inside where you can’t see.'
		],
		parts: [
			['Stud', 'A vertical board in a wall.'],
			['Joist', 'A horizontal board that holds up a floor or ceiling.'],
			['Header', 'The beam over a door or window opening that carries the weight around it.'],
			[
				'Load-bearing wall',
				'A wall that holds up weight from above. Usually runs across the joists.'
			],
			['Truss', 'A factory-built triangle frame that holds up the roof. Never cut one.'],
			['Sheathing', 'Plywood or OSB panels nailed over the frame to stiffen it.']
		],
		lifespans: [
			{ label: 'Wood framing (kept dry)', value: 'Life of the house' },
			{ label: 'Termite treatment (liquid)', value: '5–10 years' },
			{ label: 'Termite bait system', value: 'Yearly service' }
		],
		redFlags: [
			'A sagging roofline or ridge',
			'Bouncy or sloping floors',
			'Joists notched or cut through by a plumber or electrician',
			'Mud tubes on the foundation (termites), small holes and sawdust (carpenter ants or beetles)',
			'Dark, soft or crumbly wood around toilets, tubs, windows or the sill plate',
			'An open floor plan in an older house with no visible beam where a wall used to be'
		],
		repairs: [
			{
				name: 'Sister a damaged joist',
				note: 'Bolt or nail a new full-length board alongside a cracked or notched joist to restore its strength.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Replace rotted subfloor',
				note: 'Cut out soft plywood around a toilet or tub, fix the leak, and screw in new subfloor.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Treat for termites',
				note: 'A licensed pest company treats the soil or sets bait stations. Fix damaged wood after.',
				who: 'pro',
				cost: 2
			},
			{
				name: 'Remove a load-bearing wall',
				note: 'Needs an engineer to size the beam, temporary supports and usually a permit.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'Ask “is this wall load-bearing?” before you price an open-concept rehab. Moving one adds an engineer, a beam and a permit.',
			'A clean termite (WDO) inspection is cheap and many lenders want one anyway.',
			'Unpermitted additions and garage conversions are common. Check the county record against what you see.'
		]
	},
	{
		id: 'roof',
		name: 'Roof',
		icon: 'home',
		note: 'Shingles, flashing, gutters and attics',
		summary:
			'The roof keeps water out of everything else. It’s one of the biggest capital expenses on a rental, so know its age before you make an offer.',
		how: [
			'A roof is layers: the structure (rafters or trusses), sheathing (plywood or OSB), an underlayment that sheds water, then the roofing you see on top.',
			'Most leaks start at the joints, not the shingles: flashing around chimneys, vents, skylights and where roofs meet walls. Valleys, where two slopes meet, carry the most water.',
			'Attic ventilation lets heat and moisture out. Without it, shingles bake, the attic grows mold, and in cold climates ice dams form at the edges.'
		],
		parts: [
			['Underlayment', 'The water-resistant layer under the shingles.'],
			['Flashing', 'Metal pieces that seal joints around chimneys, vents and walls.'],
			['Drip edge', 'The metal strip at the roof edge that steers water into the gutter.'],
			[
				'Soffit and ridge vents',
				'Intake vents under the eaves and exhaust vents at the peak that move air through the attic.'
			],
			['Square', 'Roofers price by the square: 100 square feet of roof.'],
			['Tear-off', 'Removing the old roofing down to the sheathing before re-roofing.']
		],
		lifespans: [
			{ label: 'Asphalt shingles (3-tab)', value: '15–25 years' },
			{ label: 'Architectural shingles', value: '25–30 years' },
			{ label: 'Metal roof', value: '40–70 years' },
			{ label: 'Clay or concrete tile', value: '50+ years' },
			{ label: 'Flat roof (TPO, modified bitumen)', value: '15–25 years' },
			{ label: 'Gutters', value: '20–30 years' }
		],
		redFlags: [
			'Curling, cracked or missing shingles',
			'Lots of shingle granules in the gutters or at downspouts',
			'Water stains on ceilings or dark spots on the attic sheathing',
			'Daylight through the attic roof boards',
			'A wavy or sagging roof surface',
			'More than one layer of shingles (look at the edge)',
			'Rusted or caulk-patched flashing around the chimney'
		],
		repairs: [
			{
				name: 'Clean gutters and reattach downspouts',
				note: 'Twice a year, more under trees. Clogged gutters back water under the roof edge.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Replace a few shingles',
				note: 'Slide out damaged shingles and nail in matches. Work safely or hire it out.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Reseal flashing and vent boots',
				note: 'Cracked rubber boots around plumbing vents are a very common leak. Cheap to replace.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Add attic ventilation',
				note: 'Ridge and soffit vents, or keep insulation from blocking existing soffit vents.',
				who: 'pro',
				cost: 2
			},
			{
				name: 'Full re-roof',
				note: 'Tear-off, replace damaged sheathing, new underlayment and roofing. Usually needs a permit.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'Ask the seller for the roof’s age and any warranty. Insurers in many states won’t write a policy, or charge more, on an old roof.',
			'A roof with a few years left is a negotiating point. Get a replacement bid during your inspection period.',
			'Roofers will often do a free inspection. Remember they’re also selling roofs.'
		]
	},
	{
		id: 'exterior',
		name: 'Siding, windows and doors',
		icon: 'house-split',
		note: 'The shell that keeps weather out',
		summary:
			'Siding, windows and doors are the house’s raincoat. When they fail, water gets into the framing and you pay for it twice.',
		how: [
			'Behind the siding is a weather-resistant barrier (house wrap or felt paper). Siding sheds most rain; the barrier and flashing handle what gets past it.',
			'Windows and doors are holes in that barrier. They’re sealed with flashing tape and caulk. Failed seals let water into the wall, often with no sign inside until there’s rot.',
			'Double-pane windows have sealed gas between the panes. When the seal fails, they fog between the glass and lose most of their insulating value.'
		],
		parts: [
			['House wrap', 'The fabric barrier under siding that sheds water and lets vapor out.'],
			['Fiber cement', 'Durable siding made of cement and wood fiber (Hardie board is one brand).'],
			['Stucco', 'A cement plaster finish, common in the South and West.'],
			['Double-pane / IGU', 'A window with two sealed panes of glass.'],
			['Sill', 'The bottom of a window or door frame, where water collects.'],
			['Weatherstripping', 'The seal around a door or window that stops drafts.']
		],
		lifespans: [
			{ label: 'Vinyl siding', value: '20–40 years' },
			{ label: 'Fiber cement siding', value: '30–50 years' },
			{ label: 'Wood siding (painted)', value: '20–40 years, repaint every 5–10' },
			{ label: 'Stucco', value: '50+ years' },
			{ label: 'Vinyl windows', value: '20–40 years' },
			{ label: 'Exterior door', value: '20–30 years' }
		],
		redFlags: [
			'Soft or rotted wood at window sills, door thresholds and trim',
			'Fogged windows between the panes',
			'Cracks or stains below windows in stucco',
			'Peeling paint on the sunny side (wood needs paint to last)',
			'Gaps where siding meets trim, or missing caulk',
			'Older single-pane windows (high utility bills and drafts)'
		],
		repairs: [
			{
				name: 'Recaulk and weatherstrip',
				note: 'Fresh exterior caulk at trim joints and new weatherstripping on doors stop leaks and drafts.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Replace rotted trim',
				note: 'Cut out soft wood and replace with PVC or primed wood trim, then caulk and paint.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Replace a fogged glass unit',
				note: 'A glass shop can often replace just the sealed glass, not the whole window.',
				who: 'pro',
				cost: 2
			},
			{
				name: 'Replace windows',
				note: 'Insert windows fit the old frame; full-frame replacement is needed when the frame is rotted.',
				who: 'pro',
				cost: 4
			},
			{
				name: 'Re-side the house',
				note: 'Remove old siding, fix sheathing, new house wrap and siding.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'Paint and caulk are the cheapest insurance on a wood-sided rental.',
			'In houses built before 1978, assume the old paint has lead. Anyone paid to disturb it must follow the EPA’s lead-safe (RRP) rules.',
			'Replacing all the windows rarely pays back in rent. Fix the failed ones and keep the rest sealed.'
		]
	},
	{
		id: 'plumbing',
		name: 'Plumbing',
		icon: 'wrench',
		note: 'Supply pipes, drains, sewer lines and water heaters',
		summary:
			'Plumbing is two systems: pressurized supply pipes bring clean water in, and gravity drains take waste out. Leaks are the number one cause of hidden damage in rentals.',
		how: [
			'Water comes in from the city main or a well through a shutoff valve, then splits into cold lines and a line to the water heater for hot. Supply lines are under pressure, so a leak runs until someone shuts it off.',
			'Drains work by gravity. Every fixture has a trap (the U-bend) that holds water to block sewer gas, and vent pipes through the roof let air in so drains flow. Drains lead to the main sewer line to the street or a septic tank.',
			'The pipe material tells you a lot about a house’s age and risk. Copper and PEX are the standard today. Galvanized steel and polybutylene are older materials known to fail.'
		],
		parts: [
			['Main shutoff', 'The valve that shuts off water to the whole house. Find it on day one.'],
			['PEX', 'Flexible plastic supply pipe, the most common in new work.'],
			['Galvanized pipe', 'Old steel pipe that rusts inside, causing low pressure and leaks.'],
			[
				'Polybutylene',
				'Gray plastic supply pipe from roughly 1978–1995, prone to sudden failure. Many insurers won’t cover it.'
			],
			['P-trap', 'The U-shaped pipe under a sink that blocks sewer gas.'],
			['Cleanout', 'A capped opening on the drain line for snaking clogs.'],
			[
				'Sewer lateral',
				'The pipe from the house to the city sewer. Usually the owner’s responsibility.'
			]
		],
		lifespans: [
			{ label: 'Copper supply pipe', value: '50–70+ years' },
			{ label: 'PEX supply pipe', value: '40–50 years' },
			{ label: 'Galvanized steel pipe', value: '40–60 years' },
			{ label: 'Cast iron drains', value: '50–75 years' },
			{ label: 'Tank water heater', value: '8–12 years' },
			{ label: 'Tankless water heater', value: '15–20 years' }
		],
		redFlags: [
			'Low water pressure at several fixtures at once (often galvanized pipe)',
			'Gray polybutylene supply lines',
			'Water stains on ceilings under bathrooms',
			'Slow drains everywhere, or gurgling (a main line or venting problem)',
			'A water heater over 10 years old, rust at its base, or no pressure-relief discharge pipe',
			'Big trees over the sewer line in an older house (roots get into clay and cast iron pipe)'
		],
		repairs: [
			{
				name: 'Fix a running toilet',
				note: 'Usually a worn flapper or fill valve. Parts are cheap and the job takes minutes.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Clear a clog',
				note: 'Plunger, then a hand snake. Skip harsh chemical drain cleaners on old pipes.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Replace a faucet or shutoff valve',
				note: 'Turn off the water, swap the part, check for drips. Push-to-connect fittings make it easier.',
				who: 'handy',
				cost: 1
			},
			{
				name: 'Replace a water heater',
				note: 'Gas units need proper venting and many places require a permit. Add an expansion tank if code calls for it.',
				who: 'pro',
				cost: 3
			},
			{
				name: 'Repair or replace the sewer line',
				note: 'Snake, spot repair, trenchless lining or dig-and-replace, depending on what the camera shows.',
				who: 'pro',
				cost: 4
			},
			{
				name: 'Repipe the house',
				note: 'Replace galvanized or polybutylene supply lines, usually with PEX.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'On any house over about 40 years old or with big trees, pay for a sewer camera scope during inspection. It’s one of the best-value inspections you can buy.',
			'Check the date on the water heater label. Budget to replace it if it’s near the end of its life.',
			'Leak sensors and a smart shutoff valve are cheap protection on a rental you don’t live near.'
		]
	},
	{
		id: 'electrical',
		name: 'Electrical',
		icon: 'shield',
		note: 'Panels, wiring, outlets and safety',
		summary:
			'Electrical problems are the ones most likely to hurt someone or start a fire. Know the warning signs, and leave the repairs to a licensed electrician.',
		how: [
			'Power comes from the utility into a meter, then into the main panel. The main breaker sets how much the house can use at once (its service, in amps). Older homes may have 60 or 100 amps; newer homes usually have 150 to 200.',
			'From the panel, circuits run to outlets, lights and appliances. Each circuit’s breaker shuts it off if too much current flows. Grounding gives stray current a safe path.',
			'GFCI outlets cut power in a fraction of a second if current leaks, like through a person. Code requires them near water: kitchens, baths, laundry, garages and outdoors.'
		],
		parts: [
			['Service size', 'How much power the house can draw, in amps.'],
			['Breaker', 'A switch in the panel that trips when a circuit is overloaded.'],
			['GFCI', 'An outlet or breaker that shuts off when current leaks, required near water.'],
			[
				'AFCI',
				'A breaker that detects dangerous arcing in wiring, required in bedrooms and more in newer code.'
			],
			['Knob-and-tube', 'Wiring from before about 1950, with no ground and old insulation.'],
			[
				'Aluminum branch wiring',
				'Wiring used in some homes from the mid-1960s to mid-1970s that can overheat at connections.'
			]
		],
		lifespans: [
			{ label: 'Electrical panel', value: '25–40 years' },
			{ label: 'Copper wiring (modern)', value: '50+ years' },
			{ label: 'Outlets and switches', value: '15–25 years' },
			{ label: 'Smoke detectors', value: '10 years' }
		],
		redFlags: [
			'Federal Pacific (Stab-Lok) or Zinsco panels, both known for breakers that fail to trip',
			'Knob-and-tube or aluminum branch wiring',
			'Two-prong outlets throughout (no ground)',
			'No GFCI outlets in kitchens and baths',
			'Outlets or switch plates that are warm, buzz or show scorch marks',
			'Flickering lights, a panel full of double-tapped breakers, or extension cords as permanent wiring',
			'60-amp service in a house with central air or an electric range'
		],
		repairs: [
			{
				name: 'Replace a light fixture or switch',
				note: 'Turn off the breaker and test the wires are dead first. Many places allow owners to do this.',
				who: 'handy',
				cost: 1
			},
			{
				name: 'Add GFCI protection',
				note: 'Swap the first outlet on a circuit near water for a GFCI, which protects the outlets after it.',
				who: 'handy',
				cost: 1
			},
			{
				name: 'Replace smoke and CO detectors',
				note: 'Every bedroom, outside sleeping areas and each level. Many cities require them in rentals.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Replace the panel or upgrade service',
				note: 'Needs a permit and the utility to disconnect and reconnect power.',
				who: 'pro',
				cost: 4
			},
			{
				name: 'Rewire the house',
				note: 'Replaces knob-and-tube or problem wiring. Easiest during a gut rehab with the walls open.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'Insurers often refuse or surcharge houses with knob-and-tube, Federal Pacific or Zinsco panels. Call your insurance agent before you close.',
			'Adding EV chargers, heat pumps or a second kitchen may need a service upgrade. Price it before you plan the rehab.',
			'Most cities require a licensed electrician and a permit for anything beyond swapping fixtures. Unpermitted work can block a sale or an insurance claim.'
		]
	},
	{
		id: 'hvac',
		name: 'Heating and cooling',
		icon: 'sliders',
		note: 'Furnaces, AC, heat pumps and ducts',
		summary:
			'Heating and cooling (HVAC) keeps a rental livable and is one of the most common emergency calls from tenants. Know the age and type of every unit.',
		how: [
			'A furnace burns gas or uses electric heat to warm air, and a blower pushes it through ducts. A central air conditioner has an outdoor condenser and an indoor coil that cools the same air.',
			'A heat pump is an air conditioner that can also run in reverse to heat. Modern heat pumps work in cold climates too. Mini-splits are ductless heat pumps that serve one or a few rooms.',
			'Older homes may have boilers that heat water for radiators, or baseboard electric heat. Filters, clean coils and sealed ducts keep any system efficient.'
		],
		parts: [
			['Condenser', 'The outdoor unit of an air conditioner or heat pump.'],
			['Air handler', 'The indoor unit with the blower that moves air through ducts.'],
			[
				'Heat exchanger',
				'The part of a gas furnace that separates flame from house air. A crack can leak carbon monoxide.'
			],
			['SEER', 'A cooling efficiency rating. Higher is better.'],
			['Tonnage', 'Cooling capacity. A ton is roughly 400–600 square feet in many climates.'],
			['R-22', 'An older refrigerant that’s no longer made. Repairs on R-22 systems get expensive.']
		],
		lifespans: [
			{ label: 'Gas furnace', value: '15–20 years' },
			{ label: 'Central AC', value: '12–15 years' },
			{ label: 'Heat pump', value: '12–15 years' },
			{ label: 'Boiler', value: '20–30 years' },
			{ label: 'Ductwork', value: '20–30 years' }
		],
		redFlags: [
			'A data plate showing the unit is near or past its expected life',
			'An AC system using R-22 refrigerant (common before 2010)',
			'Rust, soot or a yellow (not blue) flame in a gas furnace',
			'Rooms that don’t heat or cool evenly',
			'Loud bangs or squeals at startup, or the system turning on and off quickly',
			'No carbon monoxide detector in a house with gas appliances'
		],
		repairs: [
			{
				name: 'Change the air filter',
				note: 'Every 1–3 months. The cheapest maintenance there is, and tenants forget.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Clean the condenser and clear the drain line',
				note: 'Rinse the outdoor coil and flush the condensate line with vinegar to prevent leaks.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Replace a capacitor or contactor',
				note: 'The most common AC failure. A cheap part, but it stores a dangerous charge.',
				who: 'pro',
				cost: 2
			},
			{
				name: 'Tune-up',
				note: 'A yearly service checks refrigerant, burners, safety controls and the heat exchanger.',
				who: 'pro',
				cost: 2
			},
			{
				name: 'Replace the system',
				note: 'Furnace, AC or heat pump. Get a load calculation, not just a same-size swap.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'Take a photo of every data plate during the walkthrough. Manufacture dates are usually encoded in the serial number.',
			'Budget a reserve for HVAC on every rental. It’s rarely a question of if, only when.',
			'Some utilities and federal programs offer rebates or credits for heat pumps. Check before you replace.'
		]
	},
	{
		id: 'insulation-drywall',
		name: 'Insulation and drywall',
		icon: 'rows',
		note: 'Walls, ceilings, attics and moisture',
		summary:
			'Insulation keeps utility bills down and drywall makes the walls. Water stains and cracks in drywall are clues to what’s happening behind it.',
		how: [
			'Insulation slows heat moving through walls, ceilings and floors. It’s rated by R-value: higher means more resistance. The attic is usually the cheapest and best place to add more.',
			'Drywall (gypsum board) is screwed to the studs, taped at the seams and finished with joint compound. Older houses may have plaster on wood or metal lath instead, which is harder to patch.',
			'Moisture and insulation don’t mix. Wet insulation stops working and grows mold. Vapor barriers and ventilation keep moisture from condensing inside walls.'
		],
		parts: [
			['R-value', 'How well insulation resists heat flow.'],
			['Batts', 'Pre-cut rolls of fiberglass or mineral wool that fit between studs.'],
			['Blown-in', 'Loose cellulose or fiberglass blown into attics or wall cavities.'],
			['Spray foam', 'Insulation sprayed in place that also seals air leaks.'],
			['Joint compound (mud)', 'The paste used to tape and smooth drywall seams.'],
			[
				'Popcorn ceiling',
				'A bumpy sprayed ceiling texture. Pre-1980s versions may contain asbestos.'
			]
		],
		lifespans: [
			{ label: 'Fiberglass or cellulose (kept dry)', value: '80–100 years' },
			{ label: 'Drywall', value: 'Life of the house if kept dry' },
			{ label: 'Interior paint', value: '5–10 years' }
		],
		redFlags: [
			'Water stains, bubbling paint or soft spots on walls and ceilings',
			'Thin or missing attic insulation (you can see the tops of the joists)',
			'Vermiculite insulation (pebbly, gray-brown) in the attic, which may contain asbestos',
			'Popcorn ceilings or 9×9-inch floor tiles in a pre-1980s house',
			'Mold or a musty smell in closets on outside walls',
			'Cracks running diagonally from door and window corners (can mean movement)'
		],
		repairs: [
			{
				name: 'Patch holes and cracks',
				note: 'Spackle small holes; use a patch kit or a new piece of drywall for bigger ones, then tape, mud, sand and paint.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Add attic insulation',
				note: 'Blown-in insulation over the existing layer. Seal air leaks around lights and pipes first.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Replace water-damaged drywall',
				note: 'Fix the leak, cut out wet drywall and insulation, dry the cavity, then replace.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Test and remove asbestos',
				note: 'Test suspect materials before you sand or demo. Removal is regulated and needs a licensed abatement company.',
				who: 'pro',
				cost: 3
			}
		],
		tips: [
			'Paint and drywall repair are where flippers win: low cost, big visual change.',
			'Before demo in an older house, test for asbestos and lead. Finding it mid-project stops the job.',
			'Ask the seller for a year of utility bills. High bills point to poor insulation or old equipment.'
		]
	},
	{
		id: 'flooring',
		name: 'Flooring',
		icon: 'columns-plus-right',
		note: 'Hardwood, LVP, tile and carpet',
		summary:
			'Flooring is one of the biggest line items in a rehab and one of the first things tenants and buyers notice. Pick it for durability as much as looks.',
		how: [
			'Every floor sits on a subfloor (plywood or OSB over the joists, or the concrete slab). The subfloor must be flat, dry and solid, or the new floor will squeak, crack or fail.',
			'Solid hardwood can be sanded and refinished many times. Engineered wood has a real wood top layer over plywood. Luxury vinyl plank (LVP) is waterproof and tough, which is why it’s the rental standard.',
			'Tile is the most durable and water-resistant but costs more to install. Carpet is cheap but wears fast and holds odors and stains.'
		],
		parts: [
			['Subfloor', 'The structural layer under the finished floor.'],
			['Underlayment', 'A thin pad or board between subfloor and flooring.'],
			['LVP', 'Luxury vinyl plank: waterproof plastic flooring that looks like wood.'],
			['Wear layer', 'The protective top layer on vinyl or engineered wood. Thicker lasts longer.'],
			['Grout', 'The material that fills joints between tiles.'],
			['Transition strip', 'The piece that covers the joint where two floor types meet.']
		],
		lifespans: [
			{ label: 'Solid hardwood', value: '50–100 years with refinishing' },
			{ label: 'Engineered wood', value: '20–30 years' },
			{ label: 'Luxury vinyl plank', value: '15–25 years' },
			{ label: 'Laminate', value: '15–25 years' },
			{ label: 'Ceramic or porcelain tile', value: '50+ years' },
			{ label: 'Carpet', value: '5–10 years' }
		],
		redFlags: [
			'Soft spots, especially near toilets, tubs and the dishwasher',
			'Cracked tiles in a line (can mean subfloor or foundation movement)',
			'Buckled or cupped wood floors (moisture underneath)',
			'Carpet over hardwood that could be refinished instead (a bonus, not a problem)',
			'Pet odor that’s soaked into the subfloor, not just the carpet'
		],
		repairs: [
			{
				name: 'Replace a damaged plank',
				note: 'Click-lock LVP and laminate can be unclicked to the damaged piece. Keep spare boxes.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Regrout or replace a cracked tile',
				note: 'Remove old grout with a grout saw, regrout and seal. Replace single tiles if you have matches.',
				who: 'handy',
				cost: 1
			},
			{
				name: 'Refinish hardwood',
				note: 'Sand to bare wood and apply new finish. A screen-and-recoat is cheaper if the wood is only dull.',
				who: 'pro',
				cost: 3
			},
			{
				name: 'Install new flooring',
				note: 'Priced per square foot plus removal and leveling. LVP is a common owner install.',
				who: 'handy',
				cost: 3
			}
		],
		tips: [
			'One durable floor through the whole rental (often LVP) looks bigger, costs less and survives tenants.',
			'Pull up a corner of carpet during the walkthrough. Hardwood underneath can save thousands.',
			'Treat pet-soaked subfloor with an odor-blocking primer before new flooring, or the smell comes back.'
		]
	},
	{
		id: 'kitchen',
		name: 'Kitchen',
		icon: 'perspective',
		note: 'Cabinets, counters, appliances and layout',
		summary:
			'The kitchen sells the house and rents the unit. It’s also where rehab budgets blow up, so know what to keep and what to replace.',
		how: [
			'A kitchen is cabinets and counters, plus three trades: plumbing (sink, dishwasher, fridge water line), electrical (dedicated appliance circuits and GFCI outlets) and often gas (range).',
			'Keeping the layout, with the sink, range and fridge where they are, saves the most money. Moving plumbing or gas means opening walls and floors.',
			'Cabinets are the biggest cost. Solid wood or plywood boxes can be painted and refaced; particleboard swells when it gets wet.'
		],
		parts: [
			[
				'Base and wall cabinets',
				'The lower cabinets that hold the counter and the upper cabinets on the wall.'
			],
			['Backsplash', 'The tile or panel on the wall behind the counter.'],
			[
				'Range hood',
				'The vent over the stove. Ducted hoods vent outside; recirculating ones filter and blow back in.'
			],
			['Work triangle', 'The path between sink, range and fridge. A tight one works better.'],
			['Disposal', 'The grinder under the sink. A common tenant service call.']
		],
		lifespans: [
			{ label: 'Cabinets', value: '20–50 years' },
			{ label: 'Granite or quartz counters', value: 'Life of the house' },
			{ label: 'Laminate counters', value: '15–25 years' },
			{ label: 'Refrigerator', value: '10–15 years' },
			{ label: 'Range', value: '13–15 years' },
			{ label: 'Dishwasher', value: '9–12 years' },
			{ label: 'Garbage disposal', value: '8–15 years' }
		],
		redFlags: [
			'Swollen or water-stained cabinet bottoms under the sink',
			'No GFCI outlets at the counters',
			'A dishwasher with no high loop or air gap on its drain hose',
			'Appliances near the end of their lives',
			'A range hood vented into the attic instead of outside'
		],
		repairs: [
			{
				name: 'Paint cabinets and change hardware',
				note: 'Clean, degloss, prime and paint. New pulls and hinges make old cabinets look new.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Replace a faucet or disposal',
				note: 'Both are common owner jobs with the water and power off.',
				who: 'handy',
				cost: 1
			},
			{
				name: 'New counters and backsplash',
				note: 'Keep the cabinets and swap the tops. Quartz and granite need a fabricator to template and install.',
				who: 'pro',
				cost: 3
			},
			{
				name: 'Full kitchen remodel',
				note: 'Cabinets, counters, appliances, lighting and often permits for electrical and plumbing.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'Match the kitchen to the neighborhood. A luxury kitchen in a starter-home rental doesn’t raise the rent enough to pay for itself.',
			'Paint, hardware, new counters and a matching appliance set get most of the look for much less than a remodel.',
			'Buy rental appliances in common sizes and colors, so a replacement is a same-day swap.'
		]
	},
	{
		id: 'bathrooms',
		name: 'Bathrooms',
		icon: 'sheet',
		note: 'Tubs, showers, toilets, tile and ventilation',
		summary:
			'Bathrooms are small rooms with the most water in the house. Done right they last decades; done wrong they rot the floor and the walls behind the tile.',
		how: [
			'Tile and grout are not waterproof on their own. Behind a tiled shower there should be a waterproof membrane or cement board with a barrier, and the shower pan below has to slope to the drain.',
			'Toilets seal to the drain with a wax ring at the flange. When that seal fails, water leaks into the subfloor with little sign until the floor goes soft.',
			'An exhaust fan vented outside removes moisture. Without one, bathrooms grow mold on ceilings and peel paint.'
		],
		parts: [
			['Shower pan', 'The sloped, waterproof base of a shower.'],
			['Cement board', 'A rigid board behind tile that doesn’t rot when wet.'],
			['Wax ring', 'The seal between the toilet and the drain pipe.'],
			['Flange', 'The fitting on the floor the toilet bolts to.'],
			['Mixing valve', 'The valve in the wall behind the shower handle that blends hot and cold.'],
			['Exhaust fan', 'Pulls moist air out of the bathroom. Must vent outside, not into the attic.']
		],
		lifespans: [
			{ label: 'Toilet', value: '25+ years (parts sooner)' },
			{ label: 'Tile shower (built right)', value: '30+ years' },
			{ label: 'Fiberglass tub or shower', value: '15–20 years' },
			{ label: 'Vanity', value: '20–30 years' },
			{ label: 'Exhaust fan', value: '10 years' }
		],
		redFlags: [
			'A toilet that rocks, or a soft floor around it',
			'Cracked or missing grout and caulk in the shower',
			'Tile that sounds hollow or moves when pressed',
			'Mold on the ceiling or no exhaust fan',
			'Water stains on the ceiling below an upstairs bathroom'
		],
		repairs: [
			{
				name: 'Recaulk the tub and shower',
				note: 'Cut out old caulk, clean, dry and run a new bead of 100% silicone. A small job that prevents big leaks.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Reset a toilet',
				note: 'Pull the toilet, replace the wax ring and bolts, and reset it level.',
				who: 'handy',
				cost: 1
			},
			{
				name: 'Replace a vanity and faucet',
				note: 'Swap the cabinet and top in place. The fastest way to update a dated bathroom.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Add or replace an exhaust fan',
				note: 'Duct it to the outside. Needs wiring, so check your local rules.',
				who: 'pro',
				cost: 2
			},
			{
				name: 'Rebuild a shower',
				note: 'Demo to the studs, fix any rot, new pan, waterproofing and tile or a surround.',
				who: 'pro',
				cost: 3
			}
		],
		tips: [
			'Adding a bathroom (like a second bath in a 3-bed, 1-bath) often raises value and rent more than any finish upgrade.',
			'In rentals, tub-shower combos with a one-piece surround or large tile are easier to keep clean than small tile and lots of grout.',
			'Press on the floor around the toilet and tub during the walkthrough. Soft means rot.'
		]
	},
	{
		id: 'landscaping',
		name: 'Landscaping and drainage',
		icon: 'map',
		note: 'Grading, trees, irrigation, fences and decks',
		summary:
			'The yard does more than look nice. Grading and drainage protect the foundation, and trees, decks and fences are liabilities if they’re neglected.',
		how: [
			'The ground around a house should slope away from it, about 6 inches of drop over the first 10 feet is a common rule. Water that pools against the house finds its way into basements and under slabs.',
			'Big trees too close to the house drop limbs on roofs, clog gutters and send roots toward sewer lines. Dead or leaning trees are a liability.',
			'Decks are structures. They attach to the house with a ledger board that must be bolted and flashed. Many deck collapses start at the ledger.'
		],
		parts: [
			['Grading', 'The slope of the ground around the house.'],
			['French drain', 'A gravel trench with a perforated pipe that carries water away.'],
			['Ledger board', 'The board that attaches a deck to the house.'],
			['Retaining wall', 'A wall that holds back soil on a slope.'],
			['Xeriscaping', 'Landscaping with drought-tolerant plants that need little water.']
		],
		lifespans: [
			{ label: 'Pressure-treated wood deck', value: '10–20 years' },
			{ label: 'Composite deck', value: '25–30 years' },
			{ label: 'Wood fence', value: '15–20 years' },
			{ label: 'Vinyl fence', value: '20–30 years' },
			{ label: 'Asphalt driveway', value: '15–20 years' },
			{ label: 'Concrete driveway', value: '25–30 years' }
		],
		redFlags: [
			'Soil or mulch sloping toward the house, or puddles near the foundation after rain',
			'Large trees within about 10 feet of the house or over the roof',
			'A deck that wobbles, has rusted fasteners or a ledger nailed (not bolted) to the house',
			'A leaning retaining wall or fence',
			'Cracked, heaved sidewalks and driveways (trip hazard and sometimes roots)'
		],
		repairs: [
			{
				name: 'Regrade around the foundation',
				note: 'Add soil so it slopes away from the house. Keep it below siding and away from wood.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Simple, low-water landscaping',
				note: 'Mulch, a few hardy plants and a trimmed lawn are enough for curb appeal and easy upkeep.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Repair fence sections',
				note: 'Replace rotted posts and pickets. Set new posts in concrete.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Install a French drain',
				note: 'For yards where water collects. Needs the right slope and an outlet.',
				who: 'pro',
				cost: 3
			},
			{
				name: 'Remove a large tree',
				note: 'Hire an insured tree service. Near power lines, call the utility.',
				who: 'pro',
				cost: 3
			}
		],
		tips: [
			'Curb appeal is the cheapest rent and resale boost: trim, mulch, paint the front door, new house numbers and a light.',
			'Decide who handles yard care in the lease. Tenants rarely maintain landscaping well, and many cities fine owners for overgrown yards.',
			'In dry markets, low-water landscaping cuts the water bill you might be paying.'
		]
	},
	{
		id: 'planning-a-rehab',
		name: 'Planning a rehab',
		icon: 'sheet',
		note: 'Scope of work, budget and what’s worth doing',
		summary:
			'A rehab is won or lost before the first swing of a hammer. Decide what to do, write it down, and budget for the surprises every old house hides.',
		lifespanTitle: 'How long it takes',
		lifespanNote:
			'Typical ranges once work starts. Permits, crew schedules, materials and what you find behind the walls move them.',
		flagsTitle: 'Red flags when planning',
		repairsTitle: 'Projects that usually pay',
		how: [
			'Start with the end: who will rent or buy this property, and what do they expect? Spend money where it raises the rent or the value, and skip what doesn’t.',
			'Write a scope of work: a room-by-room list of exactly what will be done, with materials and finishes. Contractors bid on the scope, so the clearer it is, the closer the bids will be.',
			'Fix the bones first. Roof, foundation, plumbing, electrical and HVAC come before finishes. A pretty kitchen in a house with a bad roof is money lost.',
			'Add a contingency of 10–20% to the budget. Older homes almost always hide something.'
		],
		parts: [
			['Scope of work (SOW)', 'The written list of every job in the rehab, room by room.'],
			['Contingency', 'Extra money in the budget for surprises.'],
			['ARV', 'After-repair value: what the property is worth once the work is done.'],
			[
				'Holding costs',
				'Mortgage, taxes, insurance and utilities you pay while the work is happening.'
			],
			['Permit', 'City approval for structural, electrical, plumbing and mechanical work.'],
			[
				'Rentable finishes',
				'Durable, easy-to-replace materials chosen for rentals rather than luxury.'
			]
		],
		lifespans: [
			{ label: 'Paint, flooring and fixtures', value: '2–6 weeks' },
			{ label: 'Kitchen or bathroom remodel', value: '4–10 weeks' },
			{ label: 'Full gut renovation', value: '3–6+ months' },
			{ label: 'Permit approval', value: 'Days to months, by city' }
		],
		redFlags: [
			'No written scope, just a list of ideas',
			'A budget with no contingency',
			'Finishes nicer than the neighborhood will pay for',
			'Skipping permits on structural, electrical or plumbing work',
			'Planning finishes before the roof, foundation and systems are checked'
		],
		repairs: [
			{
				name: 'Paint inside and out',
				note: 'The cheapest way to make a property look new. Use one neutral color throughout a rental.',
				who: 'diy',
				cost: 2
			},
			{
				name: 'Durable flooring',
				note: 'Luxury vinyl plank stands up to tenants and pets and looks good in photos.',
				who: 'handy',
				cost: 2
			},
			{
				name: 'Kitchen refresh',
				note: 'Paint or reface cabinets, new counters, hardware, sink and lighting instead of a full remodel.',
				who: 'pro',
				cost: 3
			},
			{
				name: 'Curb appeal',
				note: 'Fresh paint on the front door, clean landscaping, new house numbers and lighting.',
				who: 'diy',
				cost: 1
			},
			{
				name: 'Add a bedroom or bathroom',
				note: 'Often the biggest jump in rent and value, if the layout and local rules allow it.',
				who: 'pro',
				cost: 4
			}
		],
		tips: [
			'Run the numbers with the Rehab calculator before you make an offer, not after you close.',
			'Get the inspection report and at least one contractor walkthrough before your inspection period ends.',
			'Keep finishes the same across your rentals so repairs and replacements are fast and cheap.'
		]
	},
	{
		id: 'hiring-contractors',
		name: 'Hiring and managing contractors',
		icon: 'people',
		note: 'Bids, payments and keeping the job on track',
		summary:
			'A good contractor is one of the most valuable people on your team. Find them carefully, pay them for work that’s done, and keep everything in writing.',
		flagsTitle: 'Red flags with a contractor',
		how: [
			'Find contractors through other investors, property managers, your agent and local investor groups. Ask who they’ve used more than once.',
			'Get at least three bids on the same written scope of work, so you’re comparing the same job. The lowest bid isn’t always the best one.',
			'Check that each contractor is licensed and insured for the work, and call recent references. Ask to see a job in progress.',
			'Sign a written contract with the scope, price, timeline and a payment schedule. Pay in draws as work is finished and inspected, never far ahead of the work.',
			'Collect a lien waiver with each payment, so subcontractors and suppliers can’t put a lien on your property later.'
		],
		parts: [
			['Bid', 'A contractor’s price for the work in your scope.'],
			['Draw', 'A payment released when a stage of the work is done.'],
			[
				'Lien waiver',
				'A signed form saying the contractor or supplier has been paid and won’t file a lien.'
			],
			['Change order', 'A written, signed change to the scope or price after work starts.'],
			['General contractor (GC)', 'Runs the whole job and hires the subcontractors.'],
			['Subcontractor', 'A specialist, like a plumber or electrician, hired for part of the job.']
		],
		redFlags: [
			'Asks for most of the money up front',
			'No license, no insurance or no written contract',
			'Won’t pull permits for work that needs them',
			'Bid far below the others with no explanation',
			'Slow to answer before the job starts. It only gets worse once they have your money',
			'Verbal changes to the price or scope with no change order'
		],
		tips: [
			'Visit the job often, or ask for photos and video at each stage if you invest long-distance.',
			'Keep a running list of good contractors even when you’re not rehabbing. You’ll need them fast when a deal comes.',
			'Read Contractor bids under Negotiating before you sign.'
		]
	}
];

export const topicFor = (id) => TOPICS.find((t) => t.id === id);
