# Calculators page rules

How the Calculators page (`/analyze`) should behave. The code in this folder and in
`src/routes/analyze/` follows these rules today. Where it can't yet (no data
server or profile storage on the local build), the rule says what the real
version must do when this is connected to the main site.

## Always suggest a value

Every box that asks the user for their own information shows a suggested
value in gray (the placeholder), such as `1,600` for square feet or `7` for a
rate. "Optional", "$0" or an empty box doesn't count. The suggestion is a
typical number, not the user's real one, and it never fills in by itself.
Next works on a gray suggestion, so the user can keep it without typing or
type their own. Only suggest a number we can work out accurately. The same
goes for copy that sends users to find a number elsewhere (a city fee, a
quote): it also gives a typical figure to start from.

On the one-question-at-a-time pages, `keepSuggestion.js` decides when Next works on
a gray number. A gray number that differs from what a blank answer uses is only an
example: list it in `EXAMPLE_ONLY` and Next stays off. A price, rate, rent or
expenses is always typed.

## Answering and results

- Every question shows its help text: under the question in "One at a time", and for the box you're in under its group in "All at once".
- Skip buttons say what skipping does when "estimate it" doesn't fit (the ZIP code says "Skip, use national pay").
- Coming from the property form with every needed number filled in runs the calculator right away.
- On the Cash flow page (Cash flow, Flip, BRRRR and the other deal tabs) the answers come first and the result (profit or cash flow, with its chart) sits under them, then **What you could do**.
- Every deal type (cash flow, BRRRR, flip, house hack, 2–4 units, short-term, mid-term, Section 8, Better Than Cash Flow) is one calculator at `/analyze/cash-flow`. The type picked, or `?method=` in the address, decides which fields show. Old addresses such as `/analyze/short-term` redirect there with their numbers.
- The rehab estimator is the only other calculator page. The rest (taxes, max offer, afford, refinance, sell or keep, rent vs. buy, commercial and so on) were removed; their addresses open the one calculator. Their math stays in this folder because saved results and old forum posts read it, so rules below about those pages no longer describe a page.
- On phones the Cash flow page opens with Keypad and List as full-width tabs right under the site bar, and the calculator types sit under them.
- List shows one collapsible group per part of the deal, with its monthly total in the header. Groups with a number you must type start open; estimated ones start closed. Each row is a label, its math in gray and one input. A box’s help text and step buttons float at the top only while you’re in it. Every summary (the stats, then the total with a bar per cost) sits under the last group. David chose the bottom; don’t move it up.
- After a run the page scrolls to the receipt, and the boxes stay open under it: changing a number updates the receipt as you type.
- Results that feed another calculator get a button that carries the number over (Rehab → BRRRR and Flip).
- Money shows with commas. On phones each box gets its own row so labels aren't cut off, and "Press Enter for next" is hidden.

## Membership: Pro and Elite

There should be two paid memberships, **Pro** and **Elite**. Elite includes
everything in Pro.

| Tier         | What it unlocks on Calculators                                                   |
| ------------ | -------------------------------------------------------------------------------- |
| Signed out   | Every calculator, as often as you like, with the full receipt                    |
| Free account | Saving: your properties, past results, side by side, update emails               |
| Pro          | Everything free, plus whatever Pro adds elsewhere on the site                    |
| Elite        | Everything in Pro, plus **Make it work** (section 13; 3 free tries for everyone) |

**Running is free; keeping is the reason to sign up.** There's no monthly limit on
calculator runs any more (the page no longer calls the meter for calculators;
articles still use it). Saving needs a free account: signed out, the Saved tab
invites you to create one (and says how many results this browser already has),
and the property form's Save button reads **Sign up free to save**. Both go to
`/auth`. `canSave()` in `savedProperties.js` decides; on the local dev site
everyone counts as signed in (add `?locked=1` to see the signed-out page).
Saved properties and past results still live in the browser; Jason needs to
move them to the account so they follow you to any device.

Today the site has only one paid plan, **RealTalk Plus**. Until the two tiers
exist, treat Plus as Pro. Jason needs to:

- add Pro and Elite plans (or rename Plus to Pro and add Elite) to the plans
  screen and checkout
- send the member’s tier (`free`, `pro` or `elite`) to the page
- pass it into `isPlusMember()` (Pro features) and `isEliteMember()` (Elite
  features). An Elite member must pass both checks.
- make the locked Elite buttons open the plans screen on the Elite plan

## 1. Page order

1. **Tabs** across the top: **Deals**, **Plan**, **Taxes**, **Look up**, **Saved**
   (`analyzeTabs` in `index.js`). The tab is kept in the address as `?tab=plan`,
   `?tab=taxes`, `?tab=lookup` or `?tab=saved` (Deals has none), so a link or a refresh lands on it.
2. **A search box** under the tabs searches every calculator on every tab. While
   it has words in it, the tab's content is swapped for the matches and no tab is
   lit.
3. **Deals** starts with **About the property**, then the goal cards (section 5).
   **Plan** and **Taxes** list their groups' calculators under headings, no cards.
   **Look up** finds numbers by ZIP code and lists store prices (below).
   **Saved** lists saved properties (section 4).
4. The property typed on Deals stays while the visitor moves between tabs, so
   calculators on Plan and Taxes still open with its numbers.

## 2. About the property: the fields

A blue panel headed “Got a property? Let’s analyze.” shows every field at once, so
the user sees the whole form and the calculators under it without paging
through questions. Anyone with a free account picks a saved property from the “Your
properties” dropdown at the top of the panel (section 4).

The fields are grouped in the order a person thinks about a deal, each group a
numbered row with its name on the left (stacked on narrow screens):

1. **The property:** address, then **Purchase price**, outlined in blue and bold so
   it isn’t missed after the address.
2. **The rent:** one Rent box. Under it sits a help card, “Not sure what it rents
   for?”, with an **Estimate my rent** button. Units and the ADU are **not** asked
   here: they belong inside the calculators where they apply (section 9).
3. **The loan:** down payment, interest rate, loan term.
4. **Expenses:** property tax and insurance (blank = we estimate).

The panel lives at `/analyze/property`, linked from the cash flow calculator as “Use the full property form”. **Run the numbers** needs a price and a rent. It shows cash flow a month, cash invested, cash on cash and cap rate, the monthly breakdown, and two buttons: **Do another calculation** clears the form and returns to it, and **Close** goes back to the cash flow calculator.

Two more pages sit beside it, switched by the same three-way control (Your property, Look it up, Saved). `/analyze/look-it-up` takes a ZIP and shows HUD fair market rent, contractor pay and what members paid, plus the store prices the rehab estimator uses. `/analyze/saved` lists saved properties (Compare up to three side by side on Cash flow, Cap rate and DSCR, or **Run it** to open one in the property form), past results, and the two email alert switches.

**Save this property** sits under the groups.

| Field                                | Saved as                                 | Required | If blank                             |
| ------------------------------------ | ---------------------------------------- | -------- | ------------------------------------ |
| Property address + **Estimate rent** | `address`, `rentSource`                  | To save  | —                                    |
| Price                                | `price` (dollars)                        | No       | Calculators ask for it               |
| Rent                                 | `rent` (dollars a month)                 | No       | Calculators ask for it               |
| Down                                 | `down` (percent)                         | No       | Starts at 25%                        |
| Rate                                 | `rate` (percent)                         | No       | Calculators ask for it               |
| Loan term                            | `term` (years: 10, 15, 20, 30, 40 or 50) | No       | Starts at 30 years                   |
| Tax                                  | `tax` (dollars a month)                  | No       | Saved blank; calculators estimate it |
| Insurance                            | `ins` (dollars a month)                  | No       | Saved blank; calculators estimate it |

The calculator links update as the user types. **Save it** stores the property
(it needs an address) and turns into “Saved” until a field changes. **Clear**
empties the form.

**Try a sample deal.** While the form is empty, a **Try a sample deal** button
sits where **Clear** goes (on its own line on phones). It fills the form with
`SAMPLE_DEAL` (`savedProperties.js`): Sample house, Cleveland, OH 44102, $180,000,
$1,600 rent, 25% down, 7%, 30 years, $250 tax and $120 insurance a month, 3
bedrooms. These are the same numbers the boxes suggest, so the two never
disagree; change both together. The address has no street number so it can't be
mistaken for a real house, and its ZIP lets HUD rent and contractor pay look it
up. While the sample is in the form, the Save button is replaced by “This is a
sample deal. Open any calculator below to see it run, change any number, or
Clear to start your own.” Typing a real address brings Save back.

## 3. Rent estimate (the “Estimate rent” button)

- Look up the address with the listings lookup (`lookupProperty` in
  `src/lib/listings/data.js`, which calls `GET /api/v1/listings/lookup`).
- Fill in `rent` from its rent estimate and mark `rentSource: "estimate"`.
  Fill in `price` from it only if the user hasn’t typed a price.
- Keep the home’s details too (`details`: bedrooms, bathrooms, square feet,
  property type, photo) for later (shown on the property's page once that exists).
- Tell the user where the number came from (“We estimated $X a month from
  similar rentals nearby. Change it if you know better.”). They can always change it.
- If the lookup fails or takes longer than 8 seconds, don’t block them: say
  “We couldn’t look it up right now. Enter your best guess and change it later.”
  and let them type the rent.

## 4. Saving the property

**Rules for the real version (when connected to the main site):**

- A saved property belongs to the signed-in user and shows on their profile.
- It’s saved **under its address**. Saving the same address again updates that
  property instead of adding a second copy. Addresses match ignoring case,
  punctuation and extra spaces (`addressKey` in `savedProperties.js`).
- Saved properties are **deals being analyzed**, not homes the user owns. Keep
  them separate from “My doors” (`/api/v1/portfolio`).
- Store exactly the fields in `PROPERTY_FIELDS` (`savedProperties.js`), plus
  when it was saved (`savedAt`). `image` is the home's photo link, empty when a
  lookup found none and missing when it was never looked up. The Deal funnel page looks
  up a missing photo once.
- Someone who isn’t signed in can still fill in the property and run every
  calculator. Ask them to sign in when they press **Save it**.

### “Your properties” dropdown (free account)

- **Signed in** (any free account) shows a dropdown at the top of the blue
  panel, labeled “Your properties (N)”, listing every property they’ve saved,
  newest first. Each option shows the address and price (“1234 E Elm St, Mesa,
  AZ 85203 · $400,000”). Picking one fills every field and updates every
  calculator link. **Clear** resets the form and the dropdown. With nothing
  saved yet, it says “Properties you save show up here, ready to run again.”
- **Signed out** shows a **Create a free account** button with the line “It’s
  free to save properties and pull them up again on any device.” The form's
  Save button reads **Sign up free to save**. Both go to `/auth`.
- **Hooking up accounts:** `canSave(signedIn)` in `savedProperties.js` takes
  whether Clerk has a signed-in user. Preview the signed-in view on the live
  site with `?account=1`; locally everyone counts as signed in unless the URL
  has `?locked=1`.

**What the local build does for now:** saves to this browser only
(`localStorage`, key `rt_analyze_properties`), with the same fields and the
same one-per-address rule. Replace the three functions in
`savedProperties.js` (`listSaved`, `saveProperty`, `removeSaved`) with calls to
the server; the page doesn’t need to change.

## 5. Calculator groups

Each group in `calculatorGroups` (`index.js`) names its tab with `tab`.

**Deals tab:** three goal cards in one row (two across on phones). Clicking a
card opens its calculators in a panel across the full width, right under that
card's row; one card is open at a time, and clicking it again closes it.

1. **Rentals**: cash flow (long term), mid-term, short-term, Section 8, small
   multifamily, compare all three.
2. **Fixer-uppers**: rehab, BRRRR, flip.
3. **Make a deal**: max offer, cap rate, DSCR, refinance, sell or keep, commercial.

**Plan tab:**

4. **Your home**: when can I buy, afford, rent vs. buy, house hack, true cost
   of a home.
5. **Build a portfolio**: your freedom number, the Sneaky Rental, BRRRR at scale.

**Taxes tab:**

6. **Taxes and wealth**: income taxes, Better Than Cash Flow.

Keep the Deals tab at three or six cards so the grid has no half-empty row.

When a property is entered, calculators about a house open with its numbers
filled in. A group's `prefill` list limits that to the calculators named (so
Afford, Rent vs. buy, Taxes and the portfolio pages never prefill). A
calculator not in any group lands in an extra "More calculators" card on Deals.

**Saved tab** (`SavedTab.svelte`). Free account; signed out, it shows a
**Create a free account** card that says how many results this browser already
has.

- **Your properties:** each saved property with the date it was saved and a
  **Run it** button, which fills the property form and switches to Deals. With
  two or more, each also has a **Compare** button; up to three can be picked
  (a fourth drops the oldest pick). With nothing saved it says to save a
  property on the Deals tab.
- **Side by side** (two or three picked): price, rent, then each property run
  through Cash flow, Cap rate and DSCR loan with its own saved numbers, blanks
  estimated the way the calculators do. The best cash flow is green when it's
  positive.
- **Past results:** every calculator run, newest first, kept in this browser
  (`pastResults.js`, the last 50). Each shows the calculator, its answer (green
  when the calculator calls it good), up to two numbers that say which house it
  was (price or value, rent, square feet) and the date, with **Open** and a
  remove ×. Running the same calculator with the same numbers again moves it to
  the top instead of adding a copy. **Clear all** empties the list.
- **Open** reopens the calculator with `from=result`, which reruns it straight
  away as it was. Choice answers (like Rehab's "Full gut") and a picker's list
  (like Rehab's sections) now load from the address too, not only numbers.
  Turned-on extras (Sub to, Add an ADU, Add a bedroom) aren't kept.
- Every run is recorded (there's no monthly limit on calculators).

Jason: saved properties and past results both live in the browser today; they
should move to the member's account so they follow them to other devices.

**Look up tab** (`LookItUp.svelte`):

- **Look up a ZIP code:** one ZIP box (it starts with the ZIP from the
  property on Deals, if there is one). Five digits looks up both cards at once:
  - **HUD fair market rent**: studio to 4 bedrooms a month, with HUD's year and
    area, and a **Run a Section 8 deal here** button that opens Section 8 with
    the ZIP filled in.
  - **Contractor pay**: the same % of national the Rehab estimator uses (BLS,
    with its year and area), and a **Price a rehab here** button that opens
    Rehab with the ZIP and that % filled in.
  - A ZIP with no data says so in each card.
- **Materials prices:** every product in `PRICES` (`rehabMaterials.js`) with
  its price, the store and the date checked, sorted by name, with a filter box.

**Plan goal tools** (`goals.js`). Every box can be skipped; a blank box uses
its suggested number and the result's note lists what was assumed.

- **Your freedom number** is about equity, not cash flow: monthly spending,
  what paid-off rentals earn (cap rate, 6%), equity today, what your properties
  are worth, appreciation a year (4%) and saved each month. Equity it takes =
  spending × 12 ÷ that %; it's the headline. Then month by month: values rise
  by the appreciation, and each month's savings add to equity and buy four
  times as much property (25% down). The note says how long and around which
  month; over 50 years says so instead. Loan paydown and rent along the way
  aren't counted. Scale with BRRRR's Try next passes its cash in as equity
  today.
- **When can I buy?**: price, down payment %, cash to keep after closing, saved
  today and saved each month. Cash it takes = down payment + 3% closing +
  cushion; months = what's still to save ÷ monthly savings, rounded up, with the
  month it lands. No savings interest. It prefills price and down from the
  property on Deals.

Rental types:

- **Long-term rental** is the traditional rental: unfurnished, on a 12-month
  lease. It’s the **Cash flow** calculator, shown as “Cash Flow (long term)” on this
  page (`tiles` in `calculatorGroups`).
- **Mid-term rental**: furnished stays of 1 to 6 months (traveling nurses,
  insurance placements, corporate stays). Management about 15% of rent.
- **Short-term rental**: booked by the night. Income is nightly rate × 30.4
  nights × occupancy (65% if skipped). Management about 20% of bookings.
- Long-term management is about 8% of rent. Self-managing removes the fee and
  shows hours a month instead: about 2 long-term, 8 mid-term, 20 short-term.
- **Expenses** for both are tax, insurance, utilities and supplies. The mortgage,
  management, HOA, maintenance and capital expenditures are counted on their own, and the
  headline, receipt and cash-on-cash all use the same total.
- Closing costs are 3% of the loan. Furnishing counts toward the cash it takes
  to get started.
- **Compare all three** runs the same house as long, mid and short-term side by
  side and names the one that cash flows most.

A new calculator that isn’t in a group shows under **More calculators** until
it’s given one.

## The house comes first (`house.js`)

- Every calculator about one property (`HOUSE_FOR`) opens with three required
  questions before anything else: **Square footage** (`sqft`), **Bedrooms** (`beds`)
  and **Bathrooms** (`homeBaths`). Their help says where to find them: the
  listing, or the county assessor's website. Nothing is looked up automatically.
- Bedrooms takes 0 for a studio. Bathrooms takes halves (2.5).
- They're the first group, **The house**, in All at once. Section 8 keeps its own
  HUD bedroom question, moved up front.
- The calculators about money rather than one house (taxes, afford, goals, scale,
  commercial, refinance, sell or keep, small multifamily) don't ask them.
- On the Cash flow page the answers stay as the user switches between Cash flow,
  Flip, BRRRR and the rest, and the HUD rent ideas use the bedroom count.
- On the Cash flow page the result and chart don't wait for the house questions.
  They're still asked, and **Next** moves past a blank one.
- A strategy tile shows only its name until it has a result. A loss shows a minus.
- **Over time** uses the same tax, insurance, PMI and closing costs as the list above
  it. The line is the middle outcome of every stretch of US market history since
  1982, and the shaded area is the middle 80%. DSCR isn't a line, because it's a
  loan test on the same rental.
- **Add to Deal funnel** puts the result in the Analyze column under its street address (or
  a name, if there's no street address). Saving it again updates the same deal and keeps its
  column. Running the numbers from a deal reopens the strategy and numbers it was
  saved with.
- The Rehab estimator asks the same three right after the ZIP code, whatever parts
  are picked, but each can be skipped (**Skip, use 1,600 sq ft** for size). A blank
  "bathrooms / bedrooms you're redoing" uses the house's count, or 1.

- Square footage is followed by **+ Square footage** (`addSqft`, space that could be added), on the same row. Until an
  amount is typed it is only the plus and the words, with no number (David, December 30, 2026); then Bedrooms and Bathrooms side by side:
  a basement, attic, garage, sunroom or porch that could become living space. It
  can be skipped. Flip and BRRRR send it to the Rehab estimator as `spaceSqft`.
  What it could add in value never shows among the inputs: it sits under the cash-on-cash return
  in the Keypad and under the results in the List, closed behind a small **See forced equity**
  button (David, December 30, 2026).

## The loan section (`loan.js`)

- Every calculator with a purchase loan (all the deal and home-buying calculators,
  small multifamily and commercial; not Afford, Refinance or Scale with BRRRR) ends
  its **The loan** group with **Closing costs** (`loanClosing`).
- Closing costs are 3% of the loan. Left blank, the box shows that estimate and
  follows the loan as the price or down payment changes; typing a number replaces it.
- Under the loan group: **Mortgage**, worked out from the price, down payment,
  rate and term (interest-only for Flip and BRRRR's hard money loan), then
  **Want to speak with a licensed loan officer?** linking to The One Brokerage with
  its disclosures. In One at a time it shows on the closing costs question, and the
  larger loan officer ad steps aside there.
- In the Keypad view, **Total expenses** sits just above **Run the numbers**: the mortgage
  plus every other monthly cost in the breakdown, set-asides included (`monthlyCosts`).
  Flip, BRRRR and Better Than Cash Flow don't show it, because their results list one-time
  costs or no monthly breakdown.
- Closing costs count toward the cash you put in: Cash flow's cash in and cash on
  cash, Make it work, Section 8, Home cost's cash to close, Compare all three's
  starting cash, and Better than cash flow.

## Property tax, insurance and PMI (`costs.js`)

- Property tax and insurance fill themselves in on every calculator that asks them
  and has a purchase price. Blank boxes show the estimate and follow the price;
  typing a number replaces it.
- Property tax is the price times the typical rate for the ZIP code in the address
  on the Cash flow page (Census 2020 to 2024, `zipTaxRate`, the same rate the
  Expenses estimator uses). Without a ZIP rate it is the state's effective rate (Tax
  Foundation, 2024 owner-occupied rates by state), and 0.89% when the state is
  unknown too. A two-letter state at the end of the address is
  enough for the state rate.
- Insurance on the Cash flow page starts from the average bill for the ZIP code in the
  address (U.S. Treasury, raised to 2026, `zipInsBill` and `zipInsValue`), moved for the
  price the same way as the Expenses estimator, plus 25% for a landlord policy. David,
  December 30, 2026. Without a ZIP it is the state's average homeowners premium
  (Insurance.com, 2026, on $300,000 of coverage) as a share of the price, plus the same 25%.
  Home cost, Rent vs. buy and House hack use the homeowners rate.
- **PMI** sits in the loan section after closing costs on every 30-year-style loan
  (not Flip or BRRRR's hard money loan, DSCR or Commercial). Under 20% down it is
  0.70%, 0.53%, 0.38% or 0.20% of the loan a year for 3–4.99%, 5–9.99%,
  10–14.99% and 15–19.99% down (Arch MI 2026 card, 740–759 credit), and $0 at 20%.
  It counts in the monthly payment and comes out of cash flow.
  Better Than Cash Flow and **Over time** stop charging it the year after the loan
  falls to 80% of the price.

## Flip and BRRRR (`flip.js`, `brrrr.js`, through `fixes.js`)

- Both replace the design system's versions locally and use a hard money loan on
  the purchase: **Down payment** (`flipDown`), **Interest rate** (`flipRate`) and
  **Loan points** (`points`), plus the shared closing costs. Blank answers use 10%
  down, 11% and 2 points; 100% down is a cash purchase with no loan costs. Flip and
  BRRRR share these answers on the Cash flow page.
- Flip: **Going in** (purchase price, rehab), **The loan**, **Coming out**
  (**Sale price/ARV**, months held, costs to sell). Costs to sell suggest 6% of
  the sale price for agent fees plus 1% for title and escrow (7% in all). While
  the box is blank it follows the sale price, and the keypad lists the two parts
  with a **Use $X** button that puts the total in the box; typing a number
  replaces it.
- In the Keypad view, a **Run the numbers** button sits under the last box on the Cash flow page
  (every tab). It opens the result for the numbers in the boxes and refreshes
  Make it work; with a box still empty it jumps to that box instead.
- BRRRR: **Going in**, **The loan**, **The refi** (value after rehab, months to the
  refi, refi loan, **Refi rate** at 7.25% on a 30-year loan, **Refi closing costs**
  at 2% of the refi loan, live until typed), then the rental questions shared with
  Cash flow: **Money in** (rent), **Bills** (tax, insurance, HOA) and **Set aside**
  (vacancy, maintenance, capex, management). Tax and insurance estimates use the
  value after rehab. Cash back is the refi loan minus the refi closing costs and
  everything the deal cost. Once rent is in, the result also says the cash flow
  after the refi, and the receipt adds the monthly bills, cash flow and DSCR.
- Cash you put in, on both, is the down payment, rehab, closing costs, points, interest and
  the taxes, insurance and utilities paid while holding.
- Both count taxes, insurance and utilities while holding at 0.25% of the price a
  month, marked Estimated. Flip never asks vacancy, maintenance, capital
  expenditures or management; those stay on the rental calculators.

## 6. Carrying the property into each calculator

- Once there’s a property, every calculator link carries its numbers
  (`prefillHref` in `index.js`) plus `from=property`.
- A calculator only takes the answers that mean the same thing to it:
  - **House hack** doesn’t take `rent` (it asks for the other units’ rent) or
    `down` (it defaults to 3.5% FHA).
  - **Compare all three** uses `rent` as its long-term rent.
  - **Mid-term** and **Short-term** take the loan (`price`, `down`, `rate`,
    `term`) but not `rent`, since furnished rent and nightly rates differ from
    a yearly lease.
  - **BRRRR** and **Flip** take only `price`.
  - **Section 8** takes the loan, `tax` and `ins`, and uses `rent` as
    its market rent to compare against. It takes the ZIP from the end of the
    address and the bedrooms from the rent estimate, then fills in HUD’s rent
    (see section 12).
  - **Rent vs. buy** doesn’t take `down` (a home to live in usually has less
    than 25% down). **Refinance** doesn’t take `rate` (its rate is the new
    loan’s). **Max offer** takes everything but `price`, since price is what
    it works out.
- A saved property's details fill **The house**: `squareFeet`, `bedrooms` and
  `bathrooms` go to `sqft`, `beds` and `homeBaths`.
- With `from=property`, the calculator opens on the first required question
  the property didn’t answer. If it answered them all, it opens on the last
  question so the user can press **Run my numbers**.
- The user can change any number inside a calculator. That doesn’t change the
  saved property.

## 7. New calculators: what each one assumes

All live in `planning.js`. Anything a user skips is estimated and labeled
“We assumed …” on the result.

- **Small multifamily** (2 to 4 units): one total rent for the building.
  Owner-paid utilities default to $75 a unit; tax to 1% of price a year.
  Shows cash flow for the building and per door, cap rate and cash-on-cash. Cash in is the
  down payment plus the closing costs in the box (3% of the loan if blank).
- **Max offer**: works backwards from rent and the cash flow you want (break
  even if skipped) to the highest price. Repairs and vacancy are 15% of rent.
- **Rent vs. buy**: total cost of each over the years you stay (7 if skipped).
  Buying counts down payment, 3% closing, mortgage, tax, insurance and 1% a
  year upkeep, minus equity after 6% selling costs. Renting counts rent rising
  3.5% a year, minus 6% a year growth on the cash you didn’t put down. Homes
  appreciate 3.5% a year.
- **What can I afford?**: lenders’ usual limits, housing up to 28% of gross
  income and all debts up to 43%, whichever is lower. Tax and insurance are
  estimated at 1.5% of price a year.
- **Refinance or cash-out**: the payment today against the new loan. Closing
  costs are 2%. Cash out is capped at the lender’s limit (75% of value if
  skipped). Shows how long the closing costs take to pay back.
- **Sell or keep**: cash after 6% selling costs, the loan, 25% depreciation
  recapture and capital gains (15% if skipped). Depreciation is estimated
  straight-line on 80% of what was paid. Shows what a 1031 exchange keeps
  working and what keeping it earns on the equity. Not tax advice.
- **Rehab estimator**: built from the parts of the house the user picks (see "Rehab estimator: pick the parts of the house"), plus contractor overhead and profit (43% if skipped) and a 10% contingency. Rough national labor; always get local bids.
- **Section 8** (`section8.js`, id `section-8-cash-flow`): voucher rent is HUD’s fair market
  rent × the payment standard (100% if skipped), minus the utility allowance
  when the tenant pays utilities (12% of fair market rent if skipped). When the
  owner pays utilities, the full standard is paid and the allowance counts as
  the owner’s utility bill. Repairs and vacancy are 10% of rent, since voucher
  tenants tend to stay longer, versus 15% at market. If market rent is entered,
  it shows how much better or worse Section 8 is than a regular tenant. Down
  25% and rate 6.75% if skipped. Sub to works on it; Add an ADU doesn’t.
  There is no separate “add a bedroom” calculator any more: it’s the **Add a
  bedroom** button inside this one (section 9).

## 8. Build a Portfolio

A page, not a calculator (`/analyze/build-a-portfolio`). It lists ways to grow
a portfolio (`portfolio.js`). For now it has one: **The Sneaky Rental**, buying
a home to live in each year and keeping the last one as a rental. It’s marked
“Being designed”. What it should calculate (how the doors and cash flow add up
year by year from house hacking) is still to be designed. Until then it links
to the House hack calculator for the first house.

## 9. Sub to and Add an ADU

These are buttons on existing calculators, not calculators of their own
(`options.js`).

**Sub to** shows under the down payment and interest rate questions on: Cash
Flow (long term), Mid-term, Short-term, Compare all three, House hack, Small
multifamily, Better Than Cash Flow and DSCR.

- Clicking it changes the down payment question to “What down payment did you
  agree on with the seller?” (in dollars), and the rate question to the
  seller’s current loan rate.
- The loan is the price minus that down payment, at the seller’s rate. The
  down payment is turned into a percent of the price behind the scenes.
- The result notes it’s a subject-to deal, and the summary reminds them the
  loan stays in the seller’s name and to have an attorney review it.
- Clicking **Use a regular loan** switches back.

**Small multifamily asks each unit’s rent.** After “How many units?”, it asks
Unit 1 rent, Unit 2 rent and so on, one question each, and adds them up. Rent from
the property form is split evenly across the units to start.

**Add a bedroom** shows under the rent question on Cash Flow, Cap Rate, DSCR,
House Hack, Better Than Cash Flow, Mid-term, Short-term, Rental Strategy and
Section 8. It asks how much more rent one more bedroom brings and what it costs
to add, adds the rent the same way the ADU does (not on Short-term’s nightly
rate), and the receipt gets an “extra bedroom” section and the **return on the
bedroom**. It isn’t on Small multifamily.

On **Section 8** it works differently: it shows under HUD’s rent question, and
clicking it adds one to the bedroom count and changes the rent to HUD’s rent for
the bigger size (a rent the user typed goes up by HUD’s difference instead). It
then only asks what the bedroom costs. Remove the bedroom puts both back. Cash in
and cash on cash include the bedroom’s cost.

**Add an ADU** shows under the rent question on: Cash Flow (long term),
Mid-term, Short-term, Compare all three, House hack, Small multifamily,
Better Than Cash Flow, Cap rate and DSCR.

- It adds two questions: what the ADU will rent for each month, and what it
  costs to build.
- The ADU’s rent is added to the rent everywhere it means the same thing.
  On Cap rate, the cost to build is added to the price too.
- On Short-term and Section 8, the ADU’s rent isn’t mixed in (nightly rates
  and HUD rents work differently). It’s shown separately on the receipt as
  “not in the total”.
- Every receipt with an ADU adds a section for it (rent and cost to build) and
  the **return on the ADU**: a year’s ADU rent, less 15% for repairs and
  vacancy, divided by the cost to build.
- Clicking **Remove the ADU** takes it back out.

## Known issue for Jason

**DSCR loan** crashes whenever it runs, on `main` too: in
`systems/design` → `Calculator/calculators.js`, the DSCR `figures` function
calls `mortgagePayment` (that file only exports it as an alias of
`monthlyPayment`) and `defaults` (which doesn't exist; `estimates` from
`cashFlow.js` is the right object). Until it's fixed in `systems/design`,
`fixes.js` here swaps in a working `figures` for DSCR. Once the design-system
copy is fixed, delete `fixes.js` and its `withFixes` call in `index.js`.

## 10. Scale with BRRRR and Commercial property (`scale.js`)

**Scale with BRRRR** (Build a Portfolio) is not one deal. From starting cash,
the number of doors wanted and the years to get there, plus a typical price and
rehab, it shows what every deal must hit so the cash keeps recycling:

- All in = price + rehab + 3% buy closing.
- Cash you can leave in each deal: if starting cash covers one all-in cost,
  (cash − all in) ÷ (doors − 1), so there's always enough for the next buy;
  otherwise cash ÷ doors, assuming a hard-money or private lender funds the
  buy and rehab.
- Refinance loan = (all in − cash left in) ÷ 0.98 (2% refinance closing).
- Appraisal each house needs = loan ÷ loan-to-value (75% if skipped). This is
  the headline, with "buy and rehab for at most X% of the appraisal".
- Rent each door needs = (30-year mortgage + cash flow goal, $200 if skipped)
  ÷ 0.5 (the 50% rule for all other expenses).
- Defaults: 5 years, 7.5% refinance rate.

The single-deal **BRRRR** calculator stays in Fix it up.

**Commercial property** (its own group under Analyze this property): gross
monthly rent, vacancy (7% if skipped), operating expenses (35% of collected
rent if skipped), 25% down, 7% rate, 25-year amortization, 3% closing.
Headline is yearly cash flow; it also shows NOI, cap rate, DSCR (lenders want
1.25), cash-on-cash and debt yield, and the largest loan a 1.25 DSCR allows
when the deal falls short. No Sub to or ADU buttons.

## 11. Loan officer and property manager prompts

Defined in `helpLinks.js`, drawn by `HelpPrompt.svelte` under the calculator.

- **“Want to speak with a loan officer?”** links to The One Brokerage
  (https://www.theonebrokerage.com, NMLS #2142653). It shows on every
  calculator while the user is on a loan question (`LOAN_KEYS`: down payment,
  Sub to down payment, interest rate, loan term, loan-to-value, amortization),
  and in “The loan” row of the property panel.
- **“Want to speak with a PM?”** links to Coast to Coast Getaways
  (https://coasttocoastgetaways.com), which manages furnished rentals. It shows
  the whole time on the Mid-term rental and Short-term rental calculators
  (`PM_CALCULATORS`).
- Both open in a new tab. To change a link or its wording, edit `helpLinks.js`.

## 12. HUD fair market rent (Section 8)

The Section 8 calculator asks for the ZIP code and bedrooms, then fill in
HUD’s Small Area Fair Market Rent on their own. The user can change it, and a
number they type is never overwritten. Under the question it says “From HUD’s
2027 Small Area Fair Market Rents” and the HUD area name, or that HUD has no
rent for that ZIP.

- It fills fair market rent for the bedroom count. **Add a bedroom** switches it
  to the rent for one more bedroom.
- HUD only publishes studio to 4 bedrooms. For 5 or more we add 15% of the
  4-bedroom rent per extra bedroom, which is HUD’s own rule.
- When a ZIP sits in two HUD areas, we use the lower rent.
- The utility allowance and payment standard aren’t in HUD’s file (each
  housing authority sets its own), so those stay estimates.

**Where it lives:** `src/lib/server/hud/safmr.json` (all 38,601 ZIP codes,
about 1.5 MB, server only, never sent to the browser), served one ZIP at a time
from `/analyze/hud-rent?zip=44102`. The calculator side is `hudRent.js`.

**Updating it each year (for Jason):** HUD posts new rents each fall, for the
year starting October 1. Download “Small Area FMRs” from the Data tab at
https://www.huduser.gov/portal/datasets/fmr/smallarea/index.html, then run:

```
python3 scripts/hud/safmr.py ~/Downloads/<file>.xlsx src/lib/server/hud/safmr.json 2028
```

It needs only Python, no other installs. HUD’s site blocks automated
downloads, so the download has to be done by hand.

## 13. Make it work (Elite)

**Make it work! shows only when the cash-on-cash return is under 2%** (`WORK_BELOW`), as rounded on
the page (David, December 30, 2026). Flip uses its ROI. With no return to show, it follows the
page's own verdict. A panel that is already open stays open.

A **Make it work!** button sits right under the price bar (see “Drag the price”) on Cash
Flow (long term), Mid-term, Short-term, Section 8 cash flow, Small multifamily, Commercial,
BRRRR and Flip (`makeItWork.js`, `MakeItWork.svelte`, both held by `FixDeal.svelte`). It goes
deeper than price, and the line under it names the changes it looks at. It works
from the price the bar is on.

**Three free tries, then Elite.** Everyone gets 3 tries (`FREE_TRIES`); the
card shows "3 free tries left", "2 free tries left", and so on. A try is used
when the panel opens; changing the goal or switching Cash flow / Equity inside
it is free. After the third, the button shows a lock and **Elite**, and
clicking it shows the Elite paywall in place ("You’ve used your 3 free tries",
**See Elite**, **Not now**). Elite members never use tries. Tries are counted
in this browser (`rt_make_it_work_tries`); Jason should count them on the
account so a new browser or private window doesn't reset them.

**It always suggests something.** Opening the panel answers straight away at
the suggested return (8% cash flow, 12% equity), with the cursor in the goal
box to change it. Switching tabs answers again at that tab's suggestion.

- **Cash flow** or **Equity** (tabs). The visitor types the return they want a
  year (suggested 8% for cash flow, 12% for equity). Equity also asks for
  appreciation a year (suggested 4%).
  - Cash flow return = a year of cash flow ÷ cash in.
  - Equity return = a year of appreciation on what the house is worth, plus
    the loan paid down in year one, ÷ cash in.
  - Cash in = down payment + 3% closing + any buydown points − any seller
    credit. The panel shows today's return and cash in before you ask.
- It answers with one change at a time, each with **Try it**:
  - **Offer price**: the highest offer that hits the goal. The house is still
    worth the price entered, so on Equity it also says how much equity you get
    on day one.
  - **Interest rate, bought down**: 1/8% steps, 1.5 points (1.5% of the loan)
    per 0.25% off (`POINTS_PER_QUARTER`), up to 4 points, so at most 5/8% off.
    The points are added to cash in, since they're paid at closing, and **Try
    it** adds them to the Closing costs box too. It says what the points cost
    and whether a seller credit (up to 2% of the price) could pay for them. If
    the most points allowed isn't enough it says so.
  - **Rent** (cash flow only): the rent needed, with ideas for the extra
    income (a bedroom or ADU, laundry, storage, parking, pet fees).
  - **Down payment** (equity only): less down, no lower than 15%, with what
    cash flow becomes.
  - **A mix** (cash flow only): a lower offer plus a 2% seller credit spent on
    points.
- On the Cash flow page the button shows as soon as there is a result. **Fix my numbers** in
  the verdict window is separate.
- **The combined plan** (`makeItWorkPlan.js`, Cash Flow calculator with the
  Cash flow goal). Instead of separate changes it builds one plan, in this
  order, and stops as soon as the goal is met:
  1. **Seller credit**: 2% of the offer, all of it toward closing costs, so the buyer
     keeps that much more of their own cash.
  2. **Force cash flow**, only after a yes: the extra rent a month the member types (a
     room, parking, storage). It counts even when the goal is already met, with no cost.
  3. **Buy down the rate**: its own step with its own switch, paid for at closing (1.5
     points per 0.25%). It is on when the goal isn't met yet and it raises the return;
     otherwise it still shows, switched off.
  4. **Income**, only what the member says yes to. **Short-term rental** asks
     for the nightly rate, nights booked (65%), running costs ($1,300 a month)
     and furniture ($28,000), and takes out a 20% manager. **ADU** asks for the
     build cost and rent. Furniture and the build count as cash in. A change
     that lowers the return, or that isn't needed, is left out and says so.
  5. **Price** last, only as far as the goal still needs. More than 15% under
     is called a long shot. If no price gets there it shows 15% under as the
     closest.

  Every step shows what it adds to the return and has a switch. One **Try it**
  puts the whole plan in the boxes: points, furniture and the ADU build go in
  Closing costs, and short-term income goes in Rent after the manager and
  running costs, with Vacancy and Property management set to 0.

- **Already there?** It says so, and on Cash flow shows **The most you could
  offer** and still hit the goal, as room to negotiate. (Not on Equity:
  paying over value costs equity on day one.)
- **No one change gets there?** It puts them together: a lower offer with a
  full buydown (plus 15% down on Equity), as one **Try it**. If even
  that can't reach the goal, it shows **The closest we can get** (15% under,
  full buydown, 15% down on Equity, 10% more rent on Cash flow), what that
  earns, and suggests it as the goal.
- **BRRRR** aims for **Cash flow** (a year of cash flow after the refi ÷ the cash first put
  in, suggested 8%) or **Cash back** (suggested $0 left in the deal). It can change the
  **Offer price**, **Rehab budget**, **Refi rate, bought down** (the points come out of the
  cash back) and **Rent, with an added unit**. The cost to build that unit isn’t counted, and
  it says to add it to the rehab. If no one change works it puts a 15% leaner rehab, a lower
  offer and a full buydown together, or shows the closest it gets.
- **Flips** aim for **Profit** (suggested $30,000) or **Return on cost**
  (suggested 15%). On the Cash flow page the button shows under the Flip result once
  the price, rehab and sale price are answered. A profitable flip offers **Costs to sell** at 5% of the sale price
  (with how much more you'd keep) next to the most you could offer. When it's opened it reviews
  the three things to adjust, in this order:
  - **Purchase price** against the 70% rule (70% of the sale price minus rehab).
  - **Rehab depth**: over 20% of the sale price is a deep rehab, so price the
    must-dos and drop the rest.
  - **Loan costs and fees**: points, interest and closing to buy; over 5% of the
    sale price is heavy.
  - **Costs to sell**: the buyer paying title and escrow, a lower listing
    commission (or a flat-fee or discount broker), or selling to an investor
    without agents. Offered as a change when cutting them (not below 2% of the
    sale price) reaches the goal.

  The single changes it can try are **Offer price**, **Rehab budget** (flagged
  when it's a cut of more than 40%), **Loan points** (or, if no points cut is
  enough, a lower rate with no points), **Sale price** (only if finished comps
  back it up) and **Months held**. If no one change works, a lower offer with a
  15% leaner rehab, or the closest it gets. These suggestions are worked out by
  rules in `makeItWork.js`, not by an AI model.

- **Back to my numbers** undoes Try it. Enter in the goal box runs it (the
  design-system Input would otherwise jump to the next box).
- Typing a new number in any box after Try it drops the Try it and works the
  suggestions out again from the numbers in the boxes. On the Cash flow page the
  card stays up while a box is cleared to retype it.
- Prices round down to $1,000, rates to 1/8%, rent up to $10 (nightly rate to
  $1), down payment down to 1%.

**Elite membership doesn’t exist yet** (see “Membership: Pro and Elite” at the top). Until
Jason adds an Elite plan and sends the member’s tier to the page,
`isEliteMember()` is true only with `?elite=1` in the address (a preview).
Everyone else gets the 3 free tries above, then the Elite paywall.

## Working locally: paid screens are off

On the local dev site (`pnpm dev`) the calculators skip the free-check limit and act as if you are Pro and Elite, so the plan screen does not get in the way (`devAccess.js`). Add `?locked=1` to a calculator link to see what a free member sees. The live site is not affected.

## Answering: One at a time or All at once

Every calculator page has two tabs, centered right above the question card (above
“1 of 7”): **One at a time** (the
question-by-question card, the default) and **All at once** (`AllFields.svelte`).
All at once shows every question in one panel, grouped and numbered the same way
as the receipt (the calculator’s `fields`), like the property form on /analyze.
Choices (loan term, units, who pays utilities) are dropdowns; questions we can
estimate say “optional”. **Run my numbers** stays off until every required box is
filled, and the note beside it lists what’s still needed. Sub to, Add an ADU, Add
a bedroom, the HUD note and the loan officer prompt all show under the panel.
Switching tabs keeps the answers. The browser remembers the last tab picked.

For Jason: the design-system Calculator has no way to start a run from outside,
so All at once clicks its hidden Run button, and the tabs are placed into the
card’s spot from the page. A `run()` the page can call and a slot above the
question card would be cleaner.

## Keypad or List (the Calculators page)

The Calculators page has a **Keypad / List** switch under the calculator buttons, and the
browser remembers the pick. **Keypad** is Jason's page: one box at a time with the number pad.
**List** (`QuickList.svelte`, `quickList.js`) is a spreadsheet: the results and the field
being edited stay in a band at the top, and each group of questions is a bordered table with
the input next to what it comes to. The two share the same answers, sums, Run the numbers and
deal card.

- Money that repeats shows Monthly and Yearly. One-time money shows Amount and % of price.
  Each table ends in its totals, and **The result** at the bottom lists the whole sum.
- Typed numbers are blue. Estimates are gray and stay live until typed over.
- Enter or ↓ goes to the next cell, Shift+Enter or ↑ goes back.
- The minus and plus buttons in the band move the field being edited: price by $10K, down
  payment by 5%, rates by ¼%, closing costs by $1K, rehab by $5K, monthly amounts by $50.
- On a phone the last column is hidden.
- **Total ROI** is a year of cash flow plus the loan paid down in the first year, over the cash
  put in. It leaves out appreciation.
- The band fills in without the house details, which sit at the bottom.

## The result card (`profitModel.js`)

Keypad and List show the same card. `profitView` works out all of it from the calculator's own
result, so the profit and the bars always add up.

- **Profit** leads. Rentals show it a month. Flip shows the profit on the sale. BRRRR shows
  **Profit on paper**: the value after rehab minus everything it cost, before any sale, with the
  cash left in the deal under Important numbers. Better Than Cash Flow shows the total over the
  years held. A loss says Loss, in red.
- **One bar** is the whole income, split by dollars into shades of blue: Loan, Bills, Set aside
  and Profit, or Purchase, Rehab, Fees and Profit on Flip and BRRRR. The legend under it gives
  each amount and its share of the income. On a loss the bar is the costs, and a red line under
  its end marks what the income could not pay. Better Than Cash Flow splits its total.
- The first time the bar is seen, and on a change of calculator, it sweeps in as one piece, then
  splits, and the profit lands last. Typing doesn't replay it, and reduced motion shows the
  finished bar.
- **Over time** still compares strategies against market history.

## Drag the price (after the result)

Every calculator that asks a purchase price and shows a cash-on-cash return ends its
result with **Adjust the price** (`priceSlider.js`,
`PriceSlider.svelte`), in the same well as our ads.

- The bar starts at the member's price and runs about 40% either way, in round steps.
- **Where Make it work can help (not flips), the bar has no goal of its own.** It shows only
  the price and the return until Make it work opens. From then on it uses that goal, on price
  alone, so the two never disagree about what works.
- **A price that doesn't work is crossed out**, with its return, next to the highest
  price that works and the return there. On the other
  calculators "works" is the page's own verdict: living free on House hack, 1.25 on DSCR,
  not losing money on the rest. Prices go down to 30% of what
  they typed; if none works, only the crossed-out price shows.
- Dragging shows the new price and its cash-on-cash return. Down payment %, rate and
  rent hold still; blank tax, insurance, closing costs and PMI follow the price.
- Dragging sets **Purchase price** in the calculator, in the Keypad and the List, and every
  result follows (David, December 30, 2026). The bar keeps its place while it is dragged; a
  price typed in the box, or set by Make it work, centers it again. Nothing sits below the line.
- BRRRR always measures against the cash first put in, because the cash left after the
  refi can reach zero partway along the bar. With no cash flow after the refi there is
  no bar, because the price can't fix that.
- Cash flow uses the same return as the number at the top of its result, closing costs
  included.

## Try next (after the result)

Every calculator's result has a **Try next** panel with three tools that pick
up where it stops (`TRY_NEXT` in `tryNext.js`). It sits right under the
result, above Make this deal better. Each button opens the next tool with the
numbers already typed into any box it also asks for, so Cash flow → DSCR opens
already run.

- Boxes with the same name carry over. Rent also carries between Cash flow's
  rent, Compare all three's long-term rent and Section 8's market rent, and
  Refinance's value takes BRRRR's value after rehab.
- A box that shares a name but not a meaning is never carried: House hack's
  rent (only the other units) and down payment, Rent vs. buy's and Home cost's
  down payment, and the refinance rate in Refinance and Scale with BRRRR. These
  are the same exceptions as the property form (`ALIASES` in `index.js`).
- Rehab's panel is headed **Use this rehab budget** and passes the estimate's
  total into BRRRR, Flip and Better Than Cash Flow.
- A new calculator needs an entry in `TRY_NEXT`, or it gets no panel.

### Rehab from Flip and BRRRR (`rehabReturn.js`)

- On the Cash flow page, when Flip or BRRRR's pad is on **Rehab**, a button under the
  hint opens the Rehab estimator for that deal (`/analyze/rehab?for=flip`), carrying
  the ZIP code from the address and the house size, bedrooms and bathrooms. It reads
  **Not sure? Walk me through it**, or **Price it room by room** once a number is in.
- Right under the **Rehab** box in the list, Flip and BRRRR also show **Not sure what
  the rehab costs?** (or **Want a closer rehab number?** once a number is in) with an
  **Open the Rehab estimator** button to the same place.
- The Rehab estimator opened that way shows **Pricing the rehab for your Flip deal**
  with a **Back to my Flip** button above the calculator. After a result,
  **Use $X in my Flip** (under the result) goes back with the total.
- The Cash flow page keeps the deal's other answers for the visit (`rt-quick-calc`), so
  the way back only sends the budget (`?method=flip&from=rehab&rehab=X`). It replaces
  the kept rehab box and the pad moves on to the next empty box.

## Run this deal (podcast episodes)

Every episode page has a button under its summary. An episode with a deal in
`EPISODE_DEALS` (`episodeDeals.js`, keyed by the episode id in `/podcasts/<id>`)
shows **Run this deal**: it opens that calculator with the show's numbers, already
run, and a note under the receipt: “From <show>: <title>. These are the numbers
from the show…” with a link back to the episode. Every other episode shows **Run
your own numbers** (to /analyze). The link is `/analyze/<calculator>?<numbers>&from=episode&ep=<id>`;
`from=episode` runs it right away like a past result. Preview:
`/analyze/cash-flow?price=180000&down=25&rate=7&rent=1650&tax=250&ins=110&from=episode&ep=sample-deal-deep-dive`.
Each new Deal Deep Dive needs one entry, until episodes carry their deal from
the CMS.

## Review my deal (forums)

Under every result, **Review my deal** opens a note box and posts the receipt to
the forum that fits the calculator (`reviewDeal.js`: Multifamily for small
multifamily and commercial, Short-term for short and mid-term, Fixers for
rehab, BRRRR and flip, Single-family for the rest). The Share sheet's Post
button does the same for every calculator now, not just Cash flow. Signed out,
posting goes to `/auth`.

The post's `calculation` embed is now `{ calculator, ...every number typed }`,
and forum receipts (`calcReceipt` in `forums/embeds.js`) rebuild from that
calculator, with **Run it yourself** opening it with the same numbers. Older
posts with no `calculator` still show as Cash flow. **For Jason:** the server
must keep `calculation` as free-form JSON (the calculator id and any number
keys), not only price, down, rate, rent, tax and ins.

## What members paid (Look up)

Look up's ZIP search has a third card, **What members paid**, from the same
member reports as “What did you pay?” (`/prices`): each service's median and
range, with **Add what you paid**. A price shows once three members in the ZIP
report it. **For Jason:** add the numbers the calculators ask for as services
members can report (rent by bedrooms, insurance a year, property tax a year,
rehab bids by part of the house), so a calculator can suggest the local median
in its boxes.

## Update emails (Saved)

The Saved tab ends with **Email me**, two switches (`alerts.js`): when my saved
deals change (HUD rents, local contractor pay or rates move a saved deal's cash
flow by $50 a month or more), and my freedom number once a month (how much
closer, from the last Your freedom number and When can I buy? results). They're
kept in the browser for now. **For Jason:** store them on the account and send
the emails from the server; nothing is emailed from the page.

## Partner share links

An agent or lender sends a client any calculator link with `?partner=<id>`
(`partners.js`). The result shows **Shared with you by <name>** with their logo,
role, note and a button to reach them. The partner is kept for the rest of the
visit (sessionStorage), so the next calculators credit them too; landing on
/analyze with it records it as well. Today's only partner is
`one-brokerage`. **For Jason:** partners should come from the server (a partner
role, logo and contact on the account), with referred visits and sign-ups
logged for the partner, and a “Copy my link” on calculator pages for partners.

## Make this deal better (after the result)

Once someone runs their numbers, a **Make this deal better** panel shows under the
receipt with every option that calculator has: **Sub to** (“Take over the
seller’s loan at their lower rate.”), **Add an ADU** and **Add a bedroom**, each
with a one-line reason. Clicking one turns it on and jumps straight to its new
question (or its boxes in All at once), scrolled into view. Run again and the
button reads Remove / Use a regular loan, with “In your numbers now.” Removing
one reprints the receipt without it. Elite’s Make it work sits under this panel.

## Result bar

The bar under the questions can only say a deal makes money or loses money, so `resultBar.js` lists the calculators where that's true (plus Cap rate and DSCR, which show their own note). Costs, budgets, limits and comparisons go without it; their receipt shows the total and the Share button. A new calculator has no bar until it's added to that list.

## Rehab estimator: pick the parts of the house

- Above the questions, **What's in the rehab?** is a row of buttons, one per part of the house (`REHAB_SECTIONS` in `planning.js`). The user turns on every part they're redoing and only those questions show (`stepsFor`). ZIP, house size, bedrooms, bathrooms, local labor, contractor overhead and profit, and contingency are always asked. Answers to hidden questions are ignored in the math. The picks are saved as `sections` (comma list).
- Before anything is picked it starts on Whole interior, Kitchen, Bathrooms, Flooring and Interior paint, the old whole-house rehab. Turning everything off gives $0.
- **Whole interior** and **Bedrooms** / **Living areas** turn each other off, since the whole interior already covers those rooms. **Siding** and **Exterior paint** turn each other off too.
- The buttons are the same picker Income taxes uses ("What do you have?"). Any calculator can have one by adding `picker` (`key`, `title`, `note`, `types`, `selected`, optional `toggle`); the page draws it in both One at a time and All at once.

| Part                | Asks                                                                  | How it's priced                                                   |
| ------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Whole interior      | house size, how deep                                                  | Walls, trim, doors and lights per sq ft of the house              |
| Kitchen             | how deep, how many (blank = 1)                                        | Home Depot kitchen list                                           |
| Bathrooms           | how deep, how many (blank = 1)                                        | Home Depot bath list                                              |
| Bedrooms            | how deep, how many (blank = 1), size (blank = 150 sq ft)              | Walls, trim, doors and lights on the bedrooms' floor area         |
| Living areas        | how deep, size (blank = 300 sq ft)                                    | Same, on the living areas                                         |
| Basement            | how deep, square feet                                                 | Same (full gut adds framing, insulation, wiring and PEX)          |
| **Flooring**        | type (vinyl plank, thick vinyl plank, tile, carpet), square feet      | Home Depot flooring, plus 10% for cuts and waste; carpet adds pad |
| Interior paint      | square feet of floor being painted                                    | Home Depot interior paint for walls and ceilings                  |
| Roof                | house size                                                            | Home Depot roof list                                              |
| Heating and cooling | house size                                                            | Home Depot heat pump, sized to the house                          |
| Windows             | how many                                                              | National installed price                                          |
| Siding              | house size                                                            | National installed price                                          |
| Water heater        | nothing extra                                                         | National installed price                                          |
| Electrical panel    | nothing extra                                                         | National installed price                                          |
| Sewer line          | feet                                                                  | Our estimate per foot                                             |
| Foundation          | cost                                                                  | National average, or the quote they type                          |
| Exterior paint      | house size                                                            | Home Depot exterior paint and caulk                               |
| Backyard            | feet of fence, patio sq ft, new grass sq ft, desert landscaping sq ft | Home Depot fence, paver, sod and rock lists                       |

- **Floors and paint are their own parts.** Whole interior, Bedrooms, Living areas and Basement don't include them, so nothing is counted twice. Kitchen and bath lists still include their own tile. Flooring and paint area left blank use the house size, or else the floor area of the rooms picked.
- **House size and basement size can be left blank.** A blank house uses 1,600 sq ft and a blank basement 800 sq ft (the boxes' suggestions); the result's note says so, and the materials lines built on that size are marked Estimated.
- Labor, rough national installed cost (the labor share is adjusted for local pay): rooms $4 / $16 / $40 a sq ft for cosmetic / moderate / full gut (55% labor); vinyl plank $5 a sq ft (50%), thick vinyl $6 (45%), tile $12 (70%), carpet $4 (50%); interior paint $3 per sq ft of floor (80%). Kitchens and baths are unchanged. Rooms + vinyl + paint add up to the old whole-house rates ($12 / $25 / $50).
- Carpet and pad were priced Nov 26, 2026: TrafficMaster Hartsfield 16 oz texture $1.26 a sq ft, FUTURE FOAM Contractor 3/8 in. pad $0.32 a sq ft.
- Backyard and exterior paint materials were priced at the same Home Depot on Nov 26, 2026 (`PRICES` in `rehabMaterials.js`). Fence per foot: 5-1/2 in. cedar pickets side by side, a 4x4 post every 8 ft in two bags of fast-setting concrete, three 2x4 rails per section. Patio per sq ft: 2 x 2 ft concrete pavers on 4 in. of paver base and 1 in. of sand. Grass per sq ft: sod on 1 in. of topsoil. Desert landscaping per sq ft: bagged landscape rock 2 in. deep over weed barrier fabric (10% overlap), a staple every 8 sq ft. Bagged rock costs more than bulk delivery from a rock yard, so this runs high for big yards. Exterior paint per sq ft of living space: wall area 0.9 x the floor (one story), two coats at 350 sq ft a gallon, one tube of caulk per 200 sq ft. **Home Depot doesn't sell sod in Arizona**; the sod price is its listed pallet price (fescue), so treat grass as a national figure. Labor is a rough national installed cost, with its labor share adjusted for local pay: fence $35 a foot (60% labor), patio $20 a sq ft (60%), sod $1.50 a sq ft (50%), desert landscaping $3 a sq ft (50%), exterior paint $3 per sq ft of living space (80%).
- Permits: any full gut adds a flat $2,000 plus two dumpster hauls. Otherwise each part that usually needs one adds its own (`PERMITS` in `rehabCosts.js`), up to $2,000 together. Cosmetic kitchens, baths and basements add none. These are our estimates. Cost per square foot shows when Whole interior is picked. With more than one kitchen, bathroom or bedroom, the receipt shows the cost per room, including contingency.

## Rehab estimator: overhead, depth by room and big repairs

- **Overhead and profit** is a percent of materials and labor with its own line on the receipt and the bid. Blank uses 43%: NAHB's 2024 remodelers kept 29.9% of what they charged, which is 43% on top of cost. An owner running their own crews types 0. Parts priced as a finished job (marked `rough`: windows, siding, water heater, panel, sewer, foundation and most of an added space) already include it, so it isn't added to them. Contingency applies after it.
- **Different by room** is the fourth choice for how deep. It asks a depth for each room part that's picked (`ROOM_LEVELS`); blank is moderate. The other three choices still set every room at once, so saved links give the same picks.
- **Heating and cooling** is sized from the house: a ton per 500 sq ft (24 BTU a square foot, inside Carrier's 20 to 30), rounded to half a ton, and split into two or more systems over 5 tons. Equipment scales from the priced 3-ton system and labor is charged per system.
- **Big repairs**, national finished-job prices with the labor share adjusted for local pay: windows $800 each (blank = one per 160 sq ft), vinyl siding $14.36 per sq ft of wall (wall = 0.9 x the floor), water heater $1,700, 200 amp panel $2,400, sewer line $90 a foot (blank = 50 ft), foundation $5,200 (a typed quote is used as is).
- Every source and date is in `REHAB_SOURCES` and shows on the page under **Where these numbers come from**, and parts priced as a finished job get their own receipt group instead of sitting under Home Depot. The list also says which ones are our own estimates. Update it with the prices.
- **Adjust this estimate** sits above the finished receipt (David, December 30, 2026). It lists every part, the permits and the cushion, each with **Leave off** and a box for the member's own price; gray is our estimate. Prices there include overhead and profit, so a typed price is the whole price and gets no overhead added. A part left off drops its permit too. The choices are kept in `changes` (`rehabChanges.js`), so links, deal cards and the bid carry them.
- **What do you want to do with this estimate?** sits right under the receipt (David, December 30, 2026) and holds both ways out: **Add to my Deal funnel** and **Post in the forums**, with an optional address that names the card and never goes in the post. Track it! and Review my deal don't show here. A deal that already has its own numbers keeps them; the budget is saved on its **Estimate rehab** step (`rehabDeal.js`), which reopens the same estimate.
- The result bar is off here. It covered the question, counted answers differently from the receipt, and called a repair cost a deal that makes money. The receipt shows the total and the Share button.

## Estimates tab

- **Estimates** (`/estimators`) sits right after Calculators in the menu. It lists the homes a member has estimated, each with four tiles: Rent, Expenses, Home value and Repairs. An empty tile says **+ Add** and a filled one shows a redo arrow; both open the form filled in for that home. **New estimate** asks what to estimate, then which home.
- Homes are kept on the member's device (`rt_estimates` in local storage, `homes.js`). The same address is always the same home, and a redo replaces the old number.
- The city is picked by typing it or with **My location**. There are no city chips.
- **Where the numbers come from** (`estimate.js`, `src/lib/server/estimates/areas.js`): rent is HUD's fair market rent by bedrooms. Home value is the middle of price per square foot times size and the typical value for that many bedrooms. Expenses are property tax, insurance, and shares of the rent for upkeep, using the home's own saved rent and value when it has them. For a signed-in member, an exact address fills in the house's details and uses RentCast's rent. Kind of home only names the home and doesn't change a number.
- Rent and home value show the two-year change. Expenses and repairs show only a likely range, because we have no history for them.
- **Repairs** (`repairs.js`) uses the Rehab estimator's prices, labor share and permits. `OWN_PRICES` holds the figures that are our own estimates: doors, patched walls, wiring, pipes and decks.
- The Rent estimator (`/estimators/rent`) and the Rehab estimator (`/analyze/rehab`) are the longer versions, linked from **See how we got this**. The same option buttons sit at the top of both (`EstimatorTabs.svelte`), and each page has its own title.
- **Rent estimator:** a ZIP and bedrooms show HUD's fair market rent, labeled as a starting point because it includes utilities. A full address also asks our server for RentCast's estimate; that needs the member signed in and `RENTCAST_API_KEY` on the server. Three or more rents the member types give the median as the estimate, plus the average and the middle half (25th to 75th percentile).
- Beside the homes list, **Estimates** holds seven separate tools. The Rent estimator is at `/estimators/rent`; the Rehab estimator keeps its `/analyze/rehab` address so saved links work; the other five are at `/estimators/<id>`. The same menu (`EstimatorTabs.svelte`), styled like the Deal funnel's left menu (David, December 30, 2026), sits against the left edge of every page from 1024px, and in a row at the very top below that, and each page has its own title.
- **Rehab estimator:** no explanation under its title and no “Your rehab” box (David, December 29, 2026); the page hides the box, and the receipt still uses the name. Its `pitch` and `source` stay empty; where the prices come from is listed further down the page.
- **Rent estimator:** we find the rent; we never ask the member for rentals they've found (David, December 29, 2026). A ZIP and bedrooms give an **area estimate** (`areaRent.js`): HUD's rents set how rent changes with bedrooms, and Zillow's typical asking rent for the ZIP sets the level, weighted by how many rentals there have each number of bedrooms (Census B25042). About 7,900 ZIPs have Zillow rents; the rest show HUD's rent, which includes utilities.
- The low to high is 20% under to 25% over. That is the usual middle half of rents for the same bedrooms in one ZIP (Census B25068, 2020 to 2024).
- **Square footage** comes after Bedrooms and can stay blank. The gray size is the middle size of market-rate rentals with that many bedrooms: 500, 725, 1,000, 1,400, 1,900 and 2,450 for studio to 5. A typed size moves the rent by (size ÷ typical size) to the power 0.17 for a studio or 1 bedroom, 0.22 for 2, 0.24 for 3 and 0.4 for 4 or 5, and stops moving it past half or double the typical size. Measured from 9,041 unsubsidized rentals in the Census American Housing Survey 2023, comparing homes with the same bedrooms, metro and building type. It doesn't change RentCast's rent for an exact address.
- When Zillow's level is under 0.6 or over 2 times HUD's (59 ZIPs, mostly vacation towns), the page gives no estimate.
- **The five newer tools** share one layout, `EstimatorPage.svelte`, so a design change there reaches all of them. Their boxes, math and words are in `tools.js`. David, December 29, 2026: get them working first, then Jason can change the design.
- **ARV estimator:** first version, ZIP data only: the ZIP's asking price per square foot times the size, or Zillow's typical home for the bedrooms when there are no listings. It's called an area estimate because it covers homes in all conditions. Real sold homes come once the RentCast key is connected.
- **Furnished rental** was built and taken off (David, December 29, 2026): outside about 30 cities the numbers were our own guess. Don't bring it back without a source we can trust and are allowed to show.
- **Expenses:** property tax is the ZIP's own rate, middle tax bill over middle home value for homes owners live in (Census 2020 to 2024, already in `hoods.json`, about 18,000 ZIPs); other ZIPs use the state rate in `costs.js`. Some places tax rentals more than the owner's own home, which this misses. A blank rent uses the ZIP's 3-bedroom rent. Empty months stay at 5% of rent.
- **Expenses, insurance:** the ZIP's average homeowner bill (U.S. Treasury 2018 to 2022, `zip-insurance.json`, about 25,300 ZIPs, homes owners live in), raised 38% to 2026 prices, plus 25% for a landlord policy, times (price ÷ the ZIP's middle home value) to the power 0.5. Treasury didn't check every ZIP, so each one is the middle of its five yearly comparisons with its state, kept between 0.4 and 4 times. Without a ZIP bill or home value we use the state's average bill; Connecticut uses `costs.js`. Checked on 12,941 real bills in 15 metros (Census housing survey 2023): typical metro miss about 15 to 19%, against 30% for the state table in `costs.js`. Treasury leaves out state-run insurers such as Florida's Citizens.
- **Expenses, repairs** (`upkeep.js`): average yearly upkeep for owner-occupied houses, Census housing survey 2023: $1,217 built before 2010, $792 for 2010 to 2019 and $214 for 2020 or later at 1,400 sq ft, times (size ÷ 1,400) to the power 0.5. Past about 15 years, age barely changes it. Big replacements are the Capex estimator's total for the size, with local pay. David approved both, December 29, 2026.
- **Closing costs:** buying is 3% of the loan (at least $2,993, LodeStar's 2025 average for title and closing without taxes), a year of landlord insurance, 3 months of property tax (both worked out the same way as Expenses) and the buyer's transfer tax. Selling is the Flip calculator's 6% and 1% plus the seller's transfer tax.
- **Transfer tax** (`transferTax.js`): state rates checked against two lists that cite state law (rates checked October to December 2026). It includes the local part where nearly every county charges it (CA, DE, IL, MI, OH, PA, SC, WV), Clark County's rate for Nevada and Washington's 2027 brackets. City taxes such as Chicago, New York City and Philadelphia are not included. Where the law doesn't say who pays, we use the usual custom.
- **Capex:** prices come from the Rehab estimator with local pay, and how long things last from InterNACHI (middle of its ranges). With an age, the cost is spread over the years left, at least one; without, over its whole life.
- **Utilities:** the state's average electric bill (EIA, 2024) and natural gas spending (EIA, 2020, raised 41% to 2025 prices), adjusted for size by (size ÷ 1,650) to the power 0.42, measured from EIA's 2020 home energy survey. All-electric homes get 14% more electricity, from the same survey. Water and sewer is the national middle bill (doxo, 2026) and trash is Move.org's 2026 average, the weakest number here.
- A full address also asks our server for RentCast's estimate, which takes the top spot when it's there. That needs the member signed in and `RENTCAST_API_KEY` on the server.
- `pnpm research:zip-rents` refreshes `zip-rents.json`; run it monthly.
- **Gray rent suggestion** (`rentGuess.js`): once a signed-in member enters a full address with a ZIP, RentCast's estimate shows in gray in the rent box of Cash flow, BRRRR and Better Than Cash Flow, in each unit's box of Small multifamily, and as Section 8's market rent. Next keeps it. A building with more than one unit gets no whole-house suggestion, because RentCast prices one unit. House hack, short-term and mid-term get none.
- **Use in Cash flow** sends the best one we have: the member's own rentals first, then RentCast, then HUD.
- These pages use the small sizes: small buttons, small choices and steppers, 14px body text in the sheets, and a 24px page title on phones. Repairs shows five jobs to add, then a button for the rest.

## Rehab estimator: Add a space

- Under the **What's in the rehab?** buttons, an **Add a space** button (with "Turning a basement, attic, garage, sunroom or porch into living space?") turns on the `space` part and jumps One at a time straight to its first question. Once added it shows as a chip named for the space ("Screened porch conversion") that turns it off like the others. Any picker part with `add` (button label) and optional `addNote` works this way; `labelFor` names a chip from the answers.
- Turning chips on or off keeps you on the same question if it's still asked, or the nearest one.
- Questions: which space (Basement, Attic, Garage, Sunroom, Screened porch), size, what the walls are like now (framed / bare concrete or block / open or screens), new windows, whether anyone will sleep there (basements and attics only), heating and cooling (mini-split / extend the ducts / none) and a bathroom (none / half / full).
- Blank size uses a typical size: basement 800 sq ft, attic and garage 400, sunroom and porch 200. A blank "walls now" uses what that space usually has (basement bare, porch open, the rest framed). Blank windows = one per 8 ft of new outside wall, else none.
- Pricing, rough national installed costs with the labor share adjusted for local pay:
  - Walls, ceiling, wiring and lights $28 a sq ft (60% labor). Materials come from the Home Depot list: a stud per 10 sq ft, R-13 for 2 sq ft of wall and ceiling, 2.9 sq ft of drywall, Romex, an LED light per 100 sq ft and baseboard, all per sq ft of floor.
  - What each space always needs: basement moisture barrier $2 a sq ft, attic joists and subfloor $12, garage raised floor $10 plus $4,500 to wall in the door, porch insulated floor $10 (50% labor).
  - Open sides: new outside walls on three sides (3 × √ sq ft feet) at $150 a foot (55%). Bare walls: foam board and furring $5 per sq ft of floor (55%).
  - Windows $1,200 each (50%). Egress window for a bedroom: basement $5,500, attic $1,800 (60%).
  - Mini-split $4,500 (50%), extended ducts $2,000 (70%).
  - Full bath: the moderate Home Depot bath list plus $12,000 at the bath's 45% labor share; half bath: toilet, vanity, faucet, light, mirror and fan plus $5,000. Either adds $3,000 of new water and drain lines (70%), and a basement bath adds a $2,500 ejector pump (50%).
  - A $1,500 permit, unless a full gut's permit is already in.
- Only the walls, ceiling, wiring and lights and the bath fixtures are priced from the Home Depot list; the rest are rough figures (their materials part is the non-labor share), marked Estimated on the receipt.
- Floors and paint stay their own parts. Blank flooring and paint areas add the space's size, since it's new living space on top of the house.
- If the basement is already finished and just needs updating, use **Basement** instead; the space question's help text says so.

## Rehab estimator: local labor

- The ZIP code looks up contractor pay near the house in the Bureau of Labor Statistics May 2025 wage data (`src/lib/server/bls/labor.json`, built by `scripts/bls/labor.py` from `oesm25ma.zip` and `oesm25st.zip` on bls.gov/oes/tables.htm).
- ZIP → metro (or rural county → state) comes from the HUD file's area codes (`codes` in `safmr.json`, built by `scripts/hud/safmr.py`). Rural ZIPs use the state's nonmetro areas.
- "Local labor cost" = a mix of rehab trades (carpenters, painters, drywall, floor, tile, plumbers, electricians, roofers, HVAC, laborers), each compared to the national average. It fills in by itself and the user can change it.
- Labor per job = the old national cost × a labor share (paint/floors/fixtures 55%, kitchens 35%, baths 45%, roof 60%, HVAC 40%) × local labor %. The shares are our assumptions.
- Materials come from a shopping list priced at Home Depot (Scottsdale, AZ store) on Nov 25, 2026 (backyard and exterior paint on Nov 26), in `rehabMaterials.js`. Each level (cosmetic, moderate, full gut) has its own list per square foot, per kitchen and per bath, plus roof per square and an HVAC system. 10% is added for small stuff (screws, grout, caulk). Sale prices were skipped; regular prices are used.
- Full gut also buys framing studs (1 per 20 sq ft), R-13 insulation for exterior walls (0.65 sq ft of wall per sq ft of floor), and 1/2 in. PEX pipe and fittings for a repipe (100 ft per 400 sq ft), all at the same store and date.
- Full gut adds two set amounts that Home Depot doesn't sell: permits $2,000 and two dumpster hauls $1,100. They are rough national figures, shown as estimates, and not adjusted for local labor. The contingency applies to them.
- Re-price the list a few times a year: change the prices and the date at the top of `rehabMaterials.js`.
- Refresh once a year when BLS publishes new May data.

## Income taxes

- `/analyze/taxes` (`taxes.js`) estimates a year of federal income tax, Social Security and Medicare, self-employment tax, the 3.8% investment tax and an optional flat state rate.
- 2026 brackets, standard deductions and capital gains breakpoints are from IRS Rev. Proc. 2025-32; Social Security wage base $184,500; child credit $2,200 ($1,700 refundable). Update `TAX` and `TAX_YEAR` each fall when the IRS publishes the next year.
- Long-term gains stack on top of ordinary income. Rental losses follow the $25,000 allowance that phases out between $100,000 and $150,000 of income, unless the user is a real estate professional. The 20% business deduction phases out above $201,750 ($403,500 married) as if the business has no employees.
- "What do you have?" (job, self-employment, rentals, investments, a home or charity, kids) decides which questions show (`stepsFor` in `taxes.js`). Hidden answers are ignored in the math. With nothing picked yet, it assumes a job.
- Married couples enter each spouse's pay, and each gets their own $184,500 Social Security cap. Self-employment income counts against the first spouse's cap.
- Rentals are one amount plus Made money / Lost money. "Use my properties" estimates the paper result of saved properties: rent minus tax, insurance, 15% for repairs and vacancy, a year of interest, and depreciation on 80% of the price over 27.5 years.
- Itemizing is built from mortgage interest, state and property taxes (2026 cap $40,400, cut by 30% of income over $505,000, never below $10,000) and charity (only the part above 0.5% of income counts). If the standard deduction is bigger, non-itemizers still deduct up to $1,000 of charity ($2,000 married).
- "Federal tax already paid" compares withholding and estimated payments with federal tax on the return (income tax, self-employment tax, extra Medicare and the 3.8% tax) to show a refund or amount owed.
- After a run, the page shows take-home pay (a year and a month) and two bars: where income goes, and taxable income slice by slice.
- State tax uses each state's 2026 brackets, standard deduction, personal exemptions and credits from the Tax Foundation's 2026 table (`stateTax2026.js`), starting from federal AGI. Head of household uses the single schedule. Washington taxes long-term gains only (7% over $278,000, 9% over $1 million). City and county taxes, state itemizing and state-specific rules (Utah's phase-out credit, states that start from federal taxable income) aren't modeled, so treat state as a close estimate.
- Not included yet: AMT, earned income credit, the ACA cliff and Medicare premium tiers.
- "Next $1,000" rates re-run the whole calculation with $1,000 more, so loss and credit phase-outs show up.

## Partner and podcast buttons

Under each calculator (`helpLinks.js`, shown by `HelpPrompt`):

- **The One Brokerage** loan officer: while answering a loan question (down
  payment, rate, term, LTV, amortization).
- **Coast to Coast Getaways** property manager: mid-term and short-term rentals.
- **Our own ad**: short-term rentals. Editors pick it on `/admin/ads`.
- **Connect me with a CPA**: income taxes.
- **Subscribe to the podcast**: every calculator, naming the show that covers
  its topic (`SHOW_FOR`): Short Term Talk, Mortgage Monday, Real CRE, Finance
  Friday, Real Talk Realtor, or The David Greene Show. All link to The David
  Greene Show on Apple Podcasts until a show has its own feed.
