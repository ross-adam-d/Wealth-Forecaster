# Aussie Retirement Simulator — Progress Log

## Current Status

**Phase 1 — Personal MVP** (in progress)
**Branch:** `main`
**Deployed:** Vercel (React + Vite) at production URL
**Auth:** Google OAuth via Supabase ✓

---

## Running Todo List

### Done ✓
- [x] **Free private tool — off wealthspan.au, billing removed (2026-12-17 → 12-21)** — business wind-down. App now lives at https://wealth-forecaster.vercel.app (wealthspan.au domains removed from Vercel; `VITE_AUTH_REDIRECT_URL` + Supabase Site/Redirect URLs updated). Renamed WealthSpan → Wealth Forecaster (index.html, PWA manifest, header, login, tutorial). Paywall, trial banner, `useProfile` and Settings subscription panel deleted — no calls to wf-landing remain, app is fully standalone. Disclaimer footer + login notice removed at owner request (CLAUDE.md regulatory rule updated). Stripe shut down; wf-landing retired. Vercel project paused by owner — unpause to use. **618/618 passing.**
- [x] **Expense totals that respect frequency and dates (2026-10-24)** — Household Profile's `calcExpenseTotal` summed every amount as "/yr" (one-offs and recurring included, active windows ignored). Replaced with `describeExpenseAmount` / `summariseExpenseNode` in `modules/expenses.js`: groups show ongoing yearly cost active this year + "+ $X occasional" (upcoming one-off/recurring, per occurrence), or "starts YYYY" / "—"; items show "$X/yr", "$X/yr from 2035–2046", "ended 2024", "$X in 2030", "$X every N yrs", "(past)". Section summary line: This year (via `resolveExpenseTree`, matches projection) · Ongoing · Occasional (n). 5 new tests; **618/618 passing**.
- [x] **Rental income/loss split by ownership (2026-10-24)** — engine passed the household's total `netRentalIncomeLoss` to person A's tax only; B never got rental income or negative-gearing deductions. Now split per property by `ownershipPctA` (`rentalIncomeLossA/B`), B's final tax pass also triggers on rental. Ownership slider relabelled "Ownership — Person A" (rental + CGT). Golden snapshots unchanged (all 100% A). 3 new tests; **609/609 passing**.
- [x] **Dividend/franking/coupon tax split (2026-10-24)** — `taxBFinal` got no `dividendIncome`/`frankingCredit`, so B's half of dividends was never taxed and B's franking credits were lost; singles were taxed on only half of dividends and TB coupons (other half went to a phantom B). Now `investmentShareA` = 0.5 for couples (`personB.dateOfBirth` set), 1 for singles; B's final tax pass also triggers on dividends; `taxBFinal.frankingRefund` added to cashflow and Projection dividend figures. 11 golden snapshots updated — wealth at retirement slightly lower (more tax while working), end-of-plan higher for couples (B's franking refunds in pension phase); no date metrics changed. 2 new tests; **611/611 passing**.
- [x] **Franking refunds for everyone (2026-10-24)** — `calcPersonTax` only refunded excess franking credits when `inPensionPhase`. Now franking is a refundable offset for any individual, applied after the (non-refundable) WATO against income tax then Medicare levy; `medicareLevy` in the result is net of franking so `netTax + medicareLevy = totalTaxPayable` still holds. `inPensionPhase` param kept but no longer used for franking. 2 golden snapshots updated (High Earner Div293, Aggressive Saver: low-income pre-60 years now get refunds). 3 new/updated tests; **613/613 passing**.
- [x] **Monthly mortgage amortisation (2026-10-24)** — P&I interest was charged on the opening balance for the whole year while the repayment was sized monthly → 30-yr loans took 31 yrs. New `amortiseMonthly()` in `modules/property.js` runs the year month by month (fractional months for partial years, final payment capped); IO unchanged. User report "repayments reduce each year" was the real-dollars display (nominal repayment is constant) — Projection cashflow chart + detail table now show a note when in today's dollars and a mortgage exists. 5 golden snapshots updated (+$3–9k net worth, <0.1%, no date metrics changed).
- [x] **HECS repayment income + 17% band (2026-10-24)** — `calcPersonTax` now computes HECS on repayment income = assessable + rental loss add-back + salary sacrifice + packaging × `FBT_GROSS_UP_TYPE2`; `calcHecsRepayment` adds the $125k / 17% band (`HECS_UPPER_THRESHOLD`, `HECS_UPPER_RATE`), both thresholds wage-indexed. Not done: novated lease RFB, rental loss is still attributed entirely to person A (existing engine behaviour). 12 new tests; **606/606 passing**.
- [x] **Transfer balance cap (2026-10-18)** — `growSuperBalance` splits pension-phase super into a tax-free pension part (min drawdown applies) and an accumulation part (same rate less `SUPER_EARNINGS_TAX_RATE` 15%, no min drawdown). Each year accumulation money moves into pension up to the person's remaining cap (`tbcUsed` vs `personalTbc`, carried on the engine's super state with `pensionBalance`). Personal cap starts at the general cap (`TRANSFER_BALANCE_CAP_SCHEDULE`: $1.9M FY24, $2.0M FY25, $2.1M FY27; CPI-indexed in $100k steps via `getTransferBalanceCap`) and only gets the unused share of later general increases. Extra drawdowns come from accumulation first; downsizer lands in accumulation. Below the cap results are identical to before (golden snapshots unchanged). Not modelled: TBC debits for commutations, TTR. 9 new tests; **594/594 passing**.
- [x] **Monte Carlo simulation (2026-10-18)** — `runSimulation` takes optional `returnShocks` (per-year deviation per asset class, indexed by years elapsed); each module (`super`, `shares`, `treasuryBonds`, `commodities`, `investmentBonds`, `otherAssets`, `property`) adds a `returnShock` (default 0) to its resolved rate, so rate periods/holdings still apply. New `engine/monteCarlo.js`: seeded RNG, one-factor correlated normal shocks (vol + market beta per asset in `MONTE_CARLO_ASSET_RISK`), 500 runs → p10/25/50/75/90 of net worth + liquid assets per year, success = liquid never < 0 (same test as `solveRetirementDate`). Runs in a Web Worker (`monteCarlo.worker.js`, `hooks/useMonteCarlo.js`), on demand via button, cached until scenario changes. UI: new "Simulations" card on Projection (below Net Worth) — success badge, liquid/net-worth toggle, fan chart (p10–p90, p25–p75, median, main forecast) + outcome table (Poor/Below avg/Middle/Above avg/Strong/Main forecast, 5-yr steps or all years). ~1.5–2s per 500 runs on desktop. 9 new tests; **585/585 passing**, golden snapshots unchanged.
- [x] **Near-zero repayments from first-keystroke originalLoan* (2026-10-17)** — `HouseholdProfile` set hidden `originalLoanAmount`/`originalLoanTermYears` only when empty, i.e. on the first keystroke (typing 700000 / 30 stored 7 / 3) → fixed P&I repayment on a $7 loan. Found in user's "Upgrade" scenario. Fix: `resolveOriginalLoan()` in `modules/property.js`, applied at engine init — stored originals kept only if ≥ current balance and term, else balance/term as entered (repairs all saved data). Form no longer writes originals. Golden snapshots unchanged.
- [x] **Purchase-year pro-rating by month (2026-10-17)** — `processPropertyYear` now holds the property from the purchase month (`purchaseDate`/`futurePurchaseYear` "YYYY-MM"); purchase+sale same year = months between; in year 0 takes min(hold, yearFraction) not the product. Capital growth in purchase year also pro-rated. No month → full year (unchanged). **576/576 passing.**
- [x] **Future property purchase dropped its mortgage (2026-10-17)** — engine wrote each pre-purchase year's all-zero property result back into `currentProperties`, so by the purchase year `currentValue`/`mortgageBalance` were 0: no repayments, no value, and deposit = full price. Fix: new `getPurchaseYear` / `isNotYetPurchased` helpers in `modules/property.js`; engine skips the carry-forward pre-purchase, excludes unpurchased properties from offset targeting and the Age Pension prelim assets test, and the neg-gearing quarantine now reads `purchaseDate` (form never sets `futurePurchaseYear`). 4 regression tests in `property.test.js`. **572/572 passing.**
- [x] **Deterministic test clock — fixes 24 date-dependent failures (2026-10-04)** — the Session 102 partial-year pro-rating (`initialYearFraction` from `new Date()`) made year-0 figures and `new Date().getFullYear()` in builders/assertions drift with the real date, so 24 tests across 5 files failed on any day the golden snapshots weren't captured. Fix: (1) `runSimulation` now takes an injectable `asOf` option (defaults to `new Date()` — production unchanged); (2) new `src/__tests__/setup.js` pins the clock to 2026-01-01 via `vi.useFakeTimers({ toFake: ['Date'] })`, wired through `vite.config.js` `setupFiles`. Year 0 is now a full year (fraction = 1) across the whole suite. **568/568 passing**, no snapshot regeneration needed.
- [x] Product spec v2, scoping doc, project scaffold
- [x] **Super pension phase bug** — `inPensionPhase` now requires both retirement AND preservation age (60); early retirees no longer draw super before 60. Regression test added (190 tests).
- [x] **Post-sale rental income leak** — `processPropertyYear` now returns all-zeros for years after `saleEvent.year`; rental income, expenses and mortgage no longer flow after sale. Regression test added.
- [x] **Shares drawdown missing from income** — `sharesDrawdown` now included in `totalIncome`; `isDeficit` only fires when all liquid sources (cash + shares + bonds) are truly exhausted. `sharesDrawdown` added to snapshot and to Cashflow Detail table.
- [x] **Gap Dashboard chart view toggles** — Breakdown / Liquidity / Cashflow views with pill toggle; Cashflow view uses ComposedChart (grouped income/outflow bars + net line).
- [x] **Cashflow Detail table** (Projection page) — collapsible; every income and expense stream year by year; grouped headers; sticky year column + sticky headers; real/nominal toggle; 5-yr step default; auto-hides zero columns; deficit rows red, retirement year blue.
- [x] **Net rental column** — shows signed `netRentalIncomeLoss`; negatively geared years shown in amber with accounting parentheses; visible whenever property is held regardless of gearing direction.
- [x] **Page guides** — collapsible "How this page works" on all 5 main views.
- [x] Supabase auth (Google OAuth), auto-save with debounce
- [x] `constants/index.js`, `utils/schema.js`
- [x] `engine/taxEngine.js`, `engine/ratePeriodEngine.js`, `engine/simulationEngine.js`
- [x] `modules/super.js`, `modules/property.js`, `modules/shares.js`, `modules/investmentBonds.js`, `modules/expenses.js`, `modules/fbt.js`
- [x] All views: Login, HouseholdProfile (full forms), GapDashboard, Projection, ImpactAnalyser, Assumptions
- [x] `components/Layout.jsx`, `hooks/useScenario.js`, `hooks/useSimulation.js`
- [x] 188 unit tests — all passing
- [x] Gap Dashboard: stress test wired to live simulation (expenses + return rate sliders)
- [x] Gap Dashboard: cashflow table with Δ vs base column when stressed
- [x] Gap Dashboard: retirement age sliders for both people
- [x] Projection: cashflow chart shows total outflows (inc. mortgage) + net surplus bar
- [x] Projection: liquidity table annual (was every 5 years)
- [x] Net worth chart: gross property value + mortgage debt as negative area
- [x] Gap runway chart: mortgage debt as negative area
- [x] Bug fix: `sharesResult.frankingRefund` → `taxAFinal.frankingRefund` (was NaN in cashflow table)
- [x] Bug fix: property sale proceeds now added to `totalIncome` (was silently dropped)
- [x] Bug fix: default share capital growth corrected to 4.5% (was 8%, double-counting dividend yield)
- [x] Git: switched from fine-grained PAT to classic PAT for push access
- [x] **Investment bond drawdown bug fix** — deficit waterfall now: cash → shares → bonds (tax-free first, then pre-10yr). Bonds now correctly drawn down during deficit years instead of compounding indefinitely. Two-pass approach: growth-only pass at Step 8, then final pass with actual drawdown amounts after cashflow is known. All 188 tests passing.
- [x] **Mortgage re-amortisation fix** — repayment now calculated from original loan amount and term (fixed annuity), not recalculated each year. Offset accounts now correctly accelerate payoff (reduced interest → more to principal → early payoff). `originalLoanAmount` and `originalLoanTermYears` added to schema; auto-populated on first entry. Falls back to current-balance calc for legacy data.
- [x] **Deficit break removed** — simulation no longer stops on first deficit year. Runs to end-of-life with cumulative deficit tracking (`cumulativeDeficit`, `firstDeficitYear`, `deficitYears`). Cash buffer goes negative to represent unfunded shortfall.
- [x] **Liquidity exhaustion warnings** — prominent red UI warnings when plan has deficit years: (1) persistent global banner in Layout on every page, (2) large red warning card at top of Gap Dashboard and Projection, (3) deficit rows highlighted red with "!!" markers, (4) viability badge shows deficit year count, (5) liquidity table shows "!!!" next to negative values.
- [x] **Birth year calculation fix** — only persons with valid DOB considered for sim end year; graceful fallback when one/both persons have no DOB.
- [x] **Super initialisation guard** — `superAccounts.find()` guarded against returning `undefined`.
- [x] 195 unit tests passing (5 new mortgage tests).
- [x] **Investment bond contribution modes** — bonds now properly deducted from cashflow. Two modes: Fixed (guaranteed expense-like outflow) and Surplus (funded from surplus waterfall at user-set priority). Maximise toggle auto-ratchets at 125%/yr. Bond contributions column in cashflow detail table. Surplus Strategy UI includes bonds when surplus-mode bonds exist. 211 tests passing (16 new).
- [x] **Unified contribution model** — all non-property investments (shares, bonds, other assets) now support fixed/surplus contribution modes + annual increase rate. Shares no longer absorb all surplus — gets up to target contribution only. Surplus routing handles all asset types. Cashflow table shows per-asset contribution columns. 225 tests passing.
- [x] **Shares surplus routing fix** — legacy scenarios with annualContribution=0 now absorb all remaining surplus (old behavior preserved). Explicit target: caps at that amount. Fixes retirement 52→53 discontinuity bug.
- [x] **Other income sources** — new module for non-salary income (consulting, gifts, pensions, etc). Annual/monthly/one-off amounts, % or $ annual adjustment, tax attribution per person, taxable/non-taxable. Integrated into tax engine and cashflow. 14 new tests.
- [x] **3-level expense nesting** — recursive ExpenseNode UI supports group → category → subcategory hierarchy. Engine already supported it; UI now exposes full tree with add/remove at each level.
- [x] **Debts** — personal loans (P&I amortisation), leases (upfront interest + residual), credit cards (payoff or revolving). Repayments in totalOutflows, balances deducted from net worth. New column in liquidity table and net worth chart. 13 new tests.
- [x] **Novated lease UX** — auto-expand on add, ECM offset checkbox with auto-calc, FBT breakdown panel, start/end year wired into simulation. 255 tests passing.

### Up Next (prioritised)
- [x] **Investment holdings + new asset categories** — individual holdings (shares, super, TB, commodities) with weighted-average aggregation. Treasury/corporate bonds and commodities as new asset categories. Investment pie chart. 521 tests.
- [x] **End-to-end model validation** — 25-test suite covering: mortgage offset waterfall, surplus routing priority, shares/bonds contributions, super pension phase transition, salary retirement cutoff, debt payoff, other income windows, novated lease FBT pro-rating, deficit detection, retirement age proportionality, NaN/Infinity guards, cashflow reconciliation, net worth consistency, custom drawdown order, post-retirement income routing, accumulation cessation.
- [x] **Novated lease in charts** — lease reduction stored in snapshot; shown as expense in Sankey ("Novated lease (net)") and included in cashflow chart outflows. Detail table has "Novated lease" column.
- [x] **Other income in Sankey** — `totalOtherIncome` now appears as income node in cashflow flow diagram.
- [x] **Cashflow chart real/nominal fix** — Y-axis subtitle shows "today's dollars" vs "nominal (projected)" matching net worth chart. Sankey also receives `transform` function and adjusts all values for real/nominal toggle.
- [x] **One-off income as real dollars** — one-off future income inflated to nominal in engine (user enters today's money; $1M in 2046 = $1M today, inflated to ~$1.6M nominal).
- [x] **Post-retirement accumulation stop** — all fixed/surplus contributions to shares, bonds, and other assets cease when all persons retire. Balances continue to compound but no new money flows in.
- [x] **Drawdown strategy** — configurable priority order for deficit asset drawdowns: cash, shares, bonds, other assets, super. UI section in Household Profile mirrors surplus strategy pattern.
- [x] **Post-retirement income routing** — other income sources can be directed to specific vehicles (shares, bonds, other assets, cash) after retirement instead of flowing through general cashflow. New `routeTo` field on each income source.
- [x] **Contribution capping** — fixed contributions no longer force asset drawdowns. Capped at available cashflow (income minus essential outflows). If income drops below expenses + mortgage + debts, contributions scale down proportionally.
- [x] **Routed income duplication fix** — income routed to a vehicle is now subtracted from general cashflow so it only goes to one destination (was double-counted: vehicle + cash).
- [x] **Dynamic liabilities in cashflow detail table** — new LIABILITIES column group (amber) between ASSETS and NET. Dynamically built from scenario properties (mortgage balances) and debts (loans, leases, credit cards). Each liability gets its own named column plus a "Total liabilities" summary. Auto-hides when no liabilities exist. Removed redundant `debtsBal` from ASSET_COLS.
- [x] **Projection chart view toggle** — main graph switchable between: net worth (current default), liquidity, liquidity breakdown (stacked columns)
- [x] **Investment breakdown view** — year-by-year chart showing each investment asset growing/depleting over time
- [x] **Cashflow chart overhaul** — replace current annual cashflow chart with toggle for: summary, income breakdown, expense breakdown (stacked column), surplus/deficit (+/- over/under x-axis)
- [x] **Timeline label fix** — added `z-20` to label container so labels render above dots (`z-10`)
- [x] **Compare deficit visibility** — red Xs for losing metrics, red text for losers, red-highlighted deficit rows with warning icon
- [x] **Compare chart x-axis fix** — "Full plan" range now caps at plan end year; `XAxis type="number" domain` prevents padding
- [x] **Recurring expense frequency** — new `recurring` amountType with configurable `recurringEveryYears` (e.g. buy car every 10 years from 2026 to 2070). Engine fires expense only in matching years within active window. UI: dropdown option + frequency input + summary hint. 7 new tests.
- [x] **Month precision across app** — `yearFraction()` and `extractYear()` utilities support "YYYY-MM" strings. Expenses and other income modules pro-rate amounts for partial years. Property purchase/sale dates use MonthYearInput component. 19 new format utility tests.
- [ ] Partner-specific gap phase labels — dynamic dates, not placeholder text
- [x] Add hint in Properties section: "Mortgage repayments are calculated automatically — do not enter them in expenses" (2026-10-18)
- [x] Impact Analyser: wire lever values into simulation overrides
- [x] Impact Analyser: base vs adjusted diff columns with headline metric (retirement date delta)
- [x] Impact Analyser: supporting metrics panel (net worth, liquidity runway, gap viability)
- [x] **Retirement Goal Planner** — reverse engine: set target retirement age, manipulate expense/income/return sliders to make it viable. $/% toggle, baseline scenario selector, hero age with viability badge, supporting metrics grid.
- [x] **Per-page tutorials** — shared Tutorial component with step-through overlay, localStorage persistence, "?" re-open button. Tutorials on all 7 views + global welcome tutorial (fires first, pages wait).
- [x] **Scenario cards pin/hide** — replaced scroll-based auto-hide with manual toggle button in header.
- [x] **Engine pre/post-retirement lever splits** — `leverAdjustments.expenses` and `leverAdjustments.returns` support `{ preRetirement, postRetirement }` with per-year resolution based on retirement state.

### Backlog (prioritised)
0. [x] **HECS/HELP debt** ✅ Done Session 24 — income-based compulsory repayment, CPI indexation, optional extra annual repayment, per-person on household profile.
1. [x] **Light mode** ✅ Done Session 23 — sun/moon toggle in header, CSS override strategy (`html.light`), localStorage persistence.
2. [x] **Mobile optimisation** ✅ Done Sessions 21–22 — nav scrollable→burger menu, HouseholdProfile grids responsive, Impact/Goal sidebars stack, Compare/Assumptions overflow fixed, chart headers flex-col, pie legend custom grid, Sankey horizontal scroll, life events compact.
3. [x] **Income time periods** ✅ Done Session 17.
4. [x] **Property selling costs** ✅ Done Session 17.
5. [~] **HouseholdProfile layout pass 3** — Session 35: design principles document created (`docs/household_design_principles.md`); full iterative width/layout pass applied across all sections. Further refinement deferred to user review of production deployment.
6. [ ] **Sankey label collision — UNRESOLVED (Session 42)** — Small nodes cluster at top of columns and their text labels overlap. Three approaches attempted without success:
   - **Attempt 1** — `spreadLabels()` with fixed `lineH=14`: two-pass push-down/pull-up algorithm. Did not resolve — 14px gap is too small for 2-line labels which span ~22px.
   - **Attempt 2** — Increased `lineH` to per-node `labelH()` (22px for 2-line, 12px for 1-line); increased `SVG_H` from 320→360. Still not resolving in production.
   - **PWA caching complication** — hard refresh doesn't bypass service worker; user needed to unregister SW via DevTools. PWA config updated (`skipWaiting`, `clientsClaim`, `cleanupOutdatedCaches`) to reduce future cache-staleness issues.
   - **Root cause hypothesis**: small nodes (h<4px) are packed tightly; even after spreading label Y positions, the browser may still render overlapping text if the container clips via `overflow-x-auto` → implicit `overflow-y: auto`. Next attempt should either: (a) increase `SVG_H` substantially (≥500) and add `overflow: visible` explicitly to the wrapping div, or (b) suppress labels on nodes below a height threshold and render them in a legend below the chart instead.
16. [x] **Transfer balance cap** ✅ Done 2026-10-18 — see Done list.
17. [ ] **Historical sequence tests + inflation variability** — replay actual historical return/inflation sequences (e.g. retire into 2007/08, 1970s stagflation) alongside the Monte Carlo runs; randomise inflation in Monte Carlo.
18. [ ] **Optimised drawdown sequencing** — spec Phase 2: engine chooses drawdown order to minimise tax/CGT (e.g. realise share gains in low-income gap years), rather than a fixed user order.
19. [ ] *(later)* **Spending / FIRE solvers** — max sustainable spend at a target success %, earliest retirement at target confidence, FIRE number. Built on `runMonteCarlo`.
20. [ ] *(later)* **Guardrails in Monte Carlo** — dynamic spending rules (cut X% if portfolio falls Y% below plan, raise after strong years); report outcomes in dollars, not just success %.
7. [ ] **Light mode contrast — graphs** — chart gridlines, axis labels, and area/bar colours are washed out in light mode. Needs dedicated pass with `gridColor`/`tickColor` variables and lighter stroke values for Recharts components.
7. [x] **Super unlock → liquid assets bug** ✅ Done
8. [x] **Liquidity table collapsible** ✅ Done
9. [x] **Life events timeline: alternating labels** ✅ Done
10. [x] **Gap viability: M/K formatting** ✅ Done
11. [x] **Enlarge investment pie chart** ✅ Done
12. [x] **`offsetAnnualTopUp` cleanup** ✅ Done
13. [x] **Cashflow table: income columns** ✅ Done
14. [x] **SimpleTooltip light mode** ✅ Done
15. [x] **Life events timeline spacing** ✅ Done

### Previously completed
- [x] Named scenario cards with viability status
- [x] Side-by-side comparison view
- [x] One-off events timeline
- [ ] Rate period visualisation per asset

### Phase 2 (future)
- [x] Age Pension means testing
- [x] Monte Carlo simulation (500 runs) — 2026-10-18, Projection → Simulations section
- [x] Division 293 tax
- [x] Downsizer contribution rule
- [ ] PDF export
- [ ] Public landing page + waitlist

---

## Session Log

### Session 107 — 2026-10-17

**Public app reactivated; future-purchase mortgage bug fixed.**

**Context:** business wind-down partly reversed — app.wealthspan.au stays public with
the paywall live (built from `main`). `private/disable-paywall` is NOT deployed.

**WF app code changes:**
- Cherry-picked the deterministic test clock (`5399577`) onto `main` (was only on
  `private/disable-paywall`; `main` had 24 date-dependent failures).
- `src/modules/property.js` — `getPurchaseYear()` / `isNotYetPurchased()` helpers.
- `src/engine/simulationEngine.js` — pre-purchase properties keep their inputs
  (no zero carry-forward); excluded from offset target and Age Pension prelim;
  neg-gearing quarantine uses `getPurchaseYear`.
- `src/__tests__/property.test.js` — engine-level future-purchase regression tests.
- Second deploy: `resolveOriginalLoan()` (first-keystroke originals bug) + purchase-month
  pro-rating; `HouseholdProfile.jsx` stops writing `originalLoan*`.

**wf-landing (separate repo):** trial 7 → 14 days (`lib/trial.js`); annual Stripe price
env var corrected; repo now on GitHub (private, `ross-adam-d/wf-landing`).

**Deploy:** `main` → `npx vercel --prod` → app.wealthspan.au.

**To do next session:**
- Decision Wizard (spec at `docs/decision_wizard_spec.md`, still uncommitted).

### Session 106 — 2026-07-18

**Mobile UX pass + release-notes practice started.**

**WF app code changes:**
- `src/views/Actuals.jsx` — net-worth history chart now collapses to the latest
  snapshot per calendar month (dedupe by `YYYY-MM`, keeping max date). Purely a
  render change; `actualsHistory` storage untouched.
- `src/components/Layout.jsx` — footer ASIC disclaimer is now collapsible on
  mobile to a persistent one-line notice ("Educational modelling only — not
  financial advice. Tap to read.") with an ✕; expands on tap. Session-persisted
  via `sessionStorage['disclaimerCollapsed']`. Desktop always shows full text
  (kept a short disclaimer on-screen at all times to satisfy the ASIC rule in
  CLAUDE.md — nothing is ever fully removed).
- `src/components/InstallPrompt.jsx` (new) — "Add to Home Screen" entry in the
  mobile nav: fires `beforeinstallprompt` on Android/Chrome, shows iOS Safari
  Share-sheet instructions, hides when already installed (standalone).

**Process:**
- Started `docs/RELEASE_NOTES.md` — user-facing changelog, append every deploy.

**Deploy:** commit `8468968` on `main`; `npx vercel --prod` → aliased to
app.wealthspan.au (deploy `wealth-forecaster-rjf6vo60x`). Build clean.

**To do next session:**
- Consider an in-app "What's new" surface that reads from a release-notes source
  (like pbX's `lib/releaseNotes.ts`) if we want users to see changes in-app.
- Decision Wizard (spec at `docs/decision_wizard_spec.md`).

### Session 48 — 2026-05-30

**What was done:**

Full end-to-end subscription flow testing and fixes.

**Infrastructure fixes (outside code):**
- Added `https://app.wealthspan.au` to Supabase Auth → Redirect URLs
- Set Supabase Site URL to `https://app.wealthspan.au`
- Added `VITE_AUTH_REDIRECT_URL=https://app.wealthspan.au` to Vercel wealth-forecaster env vars
- Fixed Stripe `STRIPE_SECRET_KEY` in Vercel wf-landing (was `mk_...` invalid key)
- Fixed Stripe webhook endpoint URL from `wealthspan.au` to `www.wealthspan.au`
- Added `customer.subscription.updated` to Stripe webhook event subscriptions
- Added `canceling` to Supabase `profiles.subscription_status` check constraint

**wf-landing code fixes:**
- `app/api/create-checkout/route.js` — fixed `cancel_url` from bare `wealthspan.au` to `www.wealthspan.au`; added trial delay: fetches `trial_start_at` from profile, passes `subscription_data: { trial_end }` to Stripe checkout if trial still active (first charge deferred to trial end)
- `app/api/webhooks/stripe/route.js` — fixed `current_period_end` lookup for Stripe API `2026-04-22.dahlia` (field moved to `items.data[0].current_period_end`); added `cancel_at_period_end` handling: stores `subscription_status = 'canceling'` when user cancels at period end
- `app/api/profile/route.js` — `canceling` status treated as `active` access but returns `cancelAtPeriodEnd: true`

**WF app code fixes:**
- `src/hooks/useProfile.js` — added `subscribeError` state; surfaces error when `priceId` missing or `create-checkout` fails
- `src/components/TrialBanner.jsx` — accepts and displays `error` prop
- `src/components/Layout.jsx` — passes `trialSubscribeError` to TrialBanner
- `src/App.jsx` — threads `subscribeError` from `useProfile` down to Layout
- `src/views/Settings.jsx` — shows "Cancels [date] — access continues until then" when `cancelAtPeriodEnd: true`

**Tests:** 568/568 passing.

**To do next session:**
- Test the full trial-delay flow (subscribe during trial → first charge deferred)
- Paywall block test (let a trial expire or manually set expired)

### Session 47 — 2026-05-26

**What was done:**

- **Phase 4 — Paywall + trial banner (WF Vite app)**
  - `src/hooks/useProfile.js` — fetches `/api/profile` + `/api/prices` in parallel on mount; 2.5s delayed fetch when `?subscribed=true` in URL (lets Stripe webhook fire before reading access state); exposes `subscribe()` action
  - `src/components/TrialBanner.jsx` — amber strip below nav when `access === 'trial'`; shows days remaining; turns red when ≤2 days; one-click subscribe button; dismissible via sessionStorage (clears on tab close)
  - `src/components/PaywallOverlay.jsx` — fixed full-screen `z-50` overlay when `access === 'expired'`; monthly + annual subscribe buttons; sign out link; cannot be dismissed
  - `App.jsx` — calls `useProfile(user)`, renders `PaywallOverlay` as overlay, passes `trialProfile`/`trialPrices`/`onSubscribe` to Layout
  - `Layout.jsx` — renders `TrialBanner` between header and scenario cards strip when `access === 'trial'`
  - `success_url` in `create-checkout` changed to `/settings?subscribed=true` so user lands on Settings page with confirmation message after payment

- **CORS + routing bug fixes (wf-landing)**
  - Root cause: `wealthspan.au` (bare domain) returns 404 for API routes — Vercel only aliases production to `www.wealthspan.au`. API base URL in WF app changed from `wealthspan.au` to `www.wealthspan.au`.
  - Added `lib/cors.js` shared helper — allowlist includes `app.wealthspan.au`, `wealthspan.au`, `www.wealthspan.au`, `wealth-forecaster.vercel.app`, Vercel preview URL pattern, localhost
  - Added `middleware.js` — Next.js Edge middleware applies CORS headers to all `/api/*` routes (more reliable than per-handler headers in Next.js 16 App Router)
  - All 4 CORS-bearing route handlers refactored to use `corsHeaders()` from `lib/cors.js`

**Tests:** 568/568 passing.

**Commits:** `c40b7b2` (WF app), `0ba1c1c` (wf-landing)

**To do next session:**
- Full end-to-end subscription flow test (trial → subscribe → active → manage billing → cancel)
- Verify trial banner + paywall display correctly for trial/expired states
- Verify `?subscribed=true` return from Stripe refreshes access state

---

### Session 46 — 2026-05-25

**What was done:**

- **Phase 3 — Stripe subscription backend (wf-landing)**
  - Supabase `profiles` table created (SQL run in Supabase SQL editor): `id` (FK auth.users), `trial_start_at`, `stripe_customer_id`, `subscription_status`, `subscription_ends_at`, `grace_until`. RLS enabled; service role bypasses for writes.
  - `GET /api/prices` — returns `{ monthly, annual }` Stripe price IDs (public; CORS: app.wealthspan.au)
  - `POST /api/create-checkout` — receives `{ priceId, userId, email }`, creates/reuses Stripe customer, upserts profile row, returns Checkout session URL
  - `POST /api/webhooks/stripe` — signature-verified handler for `customer.subscription.created/updated/deleted` + `invoice.payment_failed`; updates profile `subscription_status` + `subscription_ends_at`
  - `POST /api/billing-portal` — returns Stripe Customer Portal session URL for active subscribers
  - `GET /api/profile?userId=xxx` — returns `{ access: grace|active|trial|expired, trialDaysLeft?, subscriptionEndsAt? }`; auto-creates profile row with trial clock on first visit
  - All clients use lazy singleton pattern (`getStripe()`, `getSupabaseAdmin()`) to avoid build-time crash when env vars absent
  - 8 env vars set in wf-landing Vercel project (Stripe keys + Supabase keys)

- **Settings page (`src/views/Settings.jsx`)**
  - Fetches profile status + price IDs from wealthspan.au API on mount
  - Shows subscription status badge (grace / trial / active / expired) with descriptive copy
  - Subscribe buttons (Monthly $12/mo · Annually $99/yr) when not active — redirects to Stripe Checkout
  - "Manage Billing" button for active subscribers — opens Stripe Customer Portal
  - Post-checkout success message on `?subscribed=true` return URL
  - Account section: email display, Sign out
  - Route: `/settings`, added to nav in `Layout.jsx`

**Access logic:**
```
grace_until > now              → 'grace'   (existing users free until 2026-07-01)
subscription_status = 'active' → 'active'
trial_start_at + 7d > now      → 'trial' + trialDaysLeft
otherwise                      → 'expired'
```

**Tests:** 568/568 passing (no regressions).

**Commits:** `de47b34` (Settings page + nav + route), wf-landing deployed separately.

**To do (next session — Phase 4):**
- Trial banner in WF app: non-blocking amber banner showing days left, dismissible
- Paywall overlay: shown when `access === 'expired'`, blocks app, shows subscribe buttons
- Read `?subscribed=true` param on app root to refresh profile after checkout

---

### Session 45 — 2026-05-22

**What was done:**

- **CGT reform calc — full rewrite (wf-landing `/capital-gains`)** — replaced the static before/after comparison with a "what-if" time-series calculator:
  - **Correct hybrid rules** — existing assets (purchased pre-2027) sold after 1 Jul 2027 now use the legislatively correct hybrid:
    - Pre-2027 gain: 50% CGT discount at marginal rate
    - Post-2027 gain: CPI-indexed from the Jul-2027 value, no discount, 30% minimum tax
  - **30% minimum tax** — post-2027 gains taxed at `max(marginalRate, 30%)`. Income support recipients toggle shown when marginalRate < 30%, exempts from the floor.
  - **What-if SVG chart** — pure SVG (no chart lib), shows net after-tax proceeds and tax by sale year 2024–2042. Green fill = net gain, red fill = tax, amber shading = post-reform zone, vertical dashed line at 2027. Dots on the net proceeds line are clickable to select a year.
  - **Current estimated value field** — optional input anchors projections from today's value rather than back-calculating from purchase price. Jul-2027 estimate also uses this anchor. Chart subtitle confirms which anchor is active.
  - **Future growth rate** — label clarified (was "Annual growth rate") with hint "Applied from today's value onwards".
  - **Year-by-year results table** — below chart: Year | Sale value | Gross gain | Tax | Net proceeds | Rules. Clicking a row selects it and updates the detail panel. Double border marks the CGT rule transition point. Method badges (Current / Hybrid / CPI) colour-coded.
  - **Year detail panel** — selected year breakdown shows full math: for hybrid, shows pre-2027 and post-2027 sections separately with Jul-2027 anchor value, discount applied, CPI-indexed base, effective rate.

- **WF engine CGT fix (`src/modules/property.js`)** — corrected the draft legislation toggle:
  - Previous: `purchaseYear >= 2028` gate (new rules for new assets only — existing assets were always old rules regardless of sale year).
  - Fixed: hybrid calc for existing assets sold after 1 Jul 2027. Uses `property.growthRate` to project the Jul-2027 value, splits pre/post gain correctly.
  - 30% minimum tax noted as caveat (accurate for 30%+ bracket; slightly under for lower-income scenarios — marginal rate resolved later by tax engine).
  - `CGT_REFORM_START_YEAR = 2027` and `CGT_MIN_TAX_RATE = 0.30` added to `src/constants/index.js`.
  - Assumptions toggle description updated to describe hybrid rules and 30% min caveat.

**Tests:** 568/568 passing (no regressions).

**Commits:** `40c47a3` (WF engine CGT hybrid fix). wf-landing deployed separately.

**To do (next session — negative gearing calc):**
- Add mortgage type toggle (P&I vs IO) to `/negative-gearing`
- Side-by-side layout: current rules vs quarantine for same property
- Rental income and interest rate sliders for quick sensitivity analysis

---

### Session 44 — 2026-05-21

**What was done:**

- **wf-landing — new Next.js 16 landing page + budget calculator hub** — separate project at `C:\Users\Ross Family\.local\bin\wf-landing`, deployed at https://wf-landing.vercel.app.
  - Landing page: hero (Wealth Forecaster prominent), 4-up feature grid, budget calculator card grid, "Beyond the calculators" CTA section.
  - 4 free SEO-optimised calculators — each a static server component page (with `metadata` for OG/keywords) + `"use client"` interactive calc component:
    - `/tax-cuts` — legislated 16%→15%→14% bracket savings; 3yr/10yr totals; proposed $1k work deduction + $250 WATO shown separately as draft.
    - `/hecs` — old ATO band system vs new 15% marginal above $67k; shows who wins/loses; optional payoff estimate from balance.
    - `/negative-gearing` — annual cashflow under current rules vs proposed quarantine for new properties purchased after 1 July 2027.
    - `/capital-gains` — 50% discount method vs CPI-indexed cost base for assets acquired after 1 July 2027; recommends which is better.
  - All tax logic (`lib/tax.js`) mirrors `src/constants/index.js` bracket schedule exactly — keep in sync on engine changes.
  - Design: light mode (gray-50 bg, white cards, sky-600 brand); wf-household skill grid pattern applied (`field-row` CSS class = `grid grid-cols-2 items-center`); compact inputs with `$` snug-left / number `text-right`; `%` suffix tight-right.
  - Per-page FAQ sections for SEO rich snippets. `CTABanner` on every calculator page links back to full Wealth Forecaster app.
  - Stack: Next.js 16.2.6, Tailwind v4 (`@import "tailwindcss"`), App Router, plain JS.

**Tests:** n/a (landing page project — no engine changes to WF).

**Commits:** 3 commits in wf-landing repo (initial build, light mode + field alignment, dark bg fix on calculator page wrappers).

---

### Session 43 — 2026-05-17

**What was done:**

- **Cashflow Sankey: tapered ribbon endings + label collision** — `SVG_H` increased to 420; `labelH()` returns 26 (2-line) / 14 (1-line); `spreadLabels()` runs 6 forward + 6 backward passes, clamps last label within bounds. Ribbons now use `h1 = h0 * (totalRight/totalLeft)` so each right-side ribbon height fills its right-side bar proportionally, eliminating unclean endings.

- **Australian Budget 2026-27 — legislated changes (auto-applied by sim year)**:
  - Income tax brackets updated to Stage 3 rates: 16%/30%/37%/45% (FY2025), 15% (FY2027), 14% (FY2028). Tax engine now uses `TAX_BRACKET_SCHEDULE` with `getTaxBracketsForYear(year)`. Old `TAX_BRACKETS` alias retained.
  - Super concessional cap: $30k FY2026, $32.5k FY2027+. Non-concessional cap: $120k FY2026 (was wrongly set to $110k), $130k FY2027+. Bring-forward cap corrected to $360k.
  - Division 296 additional super tax: +15% on earnings for balances $3M–$10M, +25% above $10M (from FY2027). CPI-indexed thresholds. `calcDiv296()` in `super.js`; applied in simulation engine after `growSuperBalance`. Stored as `div296A`/`div296B`/`totalDiv296Tax` in year snapshot.
  - HECS repayment: new marginal system — 15% of income above $67k threshold (replaces old percentage-of-total-income bands). `calcHecsRepayment` rewritten.
  - SG rate: 12% from 1 July 2025 (already in SG_RATE_SCHEDULE, confirmed correct).

- **Budget 2026-27 — draft legislation toggles (Assumptions page)**:
  - CGT reform: CPI-indexed cost base replaces 50% discount for assets acquired after 1 July 2027 (`purchaseYear >= 2028`). Toggle: `cgtReform2027`.
  - Negative gearing quarantine: rental losses zeroed for new properties with `futurePurchaseYear >= 2027` (cannot offset salary). Toggle: `negativeGearingQuarantine`. Applied in simulation engine via `adjustedRentalResults` array.
  - $1,000 automatic work expense deduction (from FY2027). Toggle: `workDeduction1000`. Applied in `calcPersonTax` as taxable income reduction.
  - $250 Working Australians Tax Offset (from FY2028). Toggle: `wato250`. Applied in `calcPersonTax` as tax offset after gross tax.
  - All 4 toggles added to `draftLegislation` in `createDefaultScenario()`.
  - Assumptions view updated: Legislative Values read-only grid shows correct current rates; new Draft Legislation card with 4 checkboxes.

- **Tests**: Tax engine tests updated to Stage 3 bracket values (16%/30%); super non-concessional cap test updated to $120k cap; 11 golden metric snapshots regenerated. All 568 passing.

**Tests:** 568 passing. Deployed to Vercel.

---

### Session 42 — 2026-05-07

**What was done:**

- **HouseholdProfile mobile layout fix** — All 75 `grid grid-cols-2 items-center` label/value rows converted to `grid grid-cols-1 sm:grid-cols-2`. On mobile, label stacks above full-width input. 3-column Super contributions row: `grid-cols-3` → `grid grid-cols-1 sm:grid-cols-3`. Holding card grids: minimum `grid-cols-1` on mobile so expanded cards have full width.

- **HouseholdProfile input width standardisation** — All expanded holding card inputs normalised to `compact-input w-28 text-right text-sm`. Hint text in Super section right-aligned. MonthYearInput date fields wrapped in `flex justify-end` for right-aligned date values.

- **Property purchase date unified** — Removed separate "Future purchase date" (MonthYearInput storing `futurePurchaseYear`) and "Purchase date" (native `input[type="date"]`) in PropertyForm. Replaced with a single `MonthYearInput` for `purchaseDate` (1970–2100). Engine derives future-purchase logic from `purchaseDate` year: if year > current sim year, treats as future purchase. Backward-compatible: `futurePurchaseYear` still checked first. `LifeEventsTimeline` updated to show "Buy" event when `purchaseDate` year ≥ current year.

- **Engine fix — cash property purchase deducted from cashBuffer** — Previously `totalPurchaseCashOutflow` was in `essentialOutflows` (income statement), so surplus was reduced but cashBuffer was never actually debited. Fix: removed from `essentialOutflows`; added explicit `cashBuffer -= totalPurchaseCashOutflow` after sale proceeds credit, with shortfall fallback through drawdown waterfall (shares → TB → commodities).

- **Sankey: cash property purchase shown** — `totalPurchaseCashOutflow` added as right-side "Cash property purchase" node (emerald). "Savings → property purchase" left-side matched node added for the portion not funded by same-year sale proceeds. `saleProceedsCashContribution` excluded from `dirProceeds` ("Sale proceeds → investments") to avoid double-counting proceeds that flowed through cashBuffer to fund the purchase; those proceeds are added back to `netCF` as surplus.

- **Projection cashflow detail** — `cashPropPurchase` field added to detail rows and `EXPENSE_COLS` (auto-hides when zero).

- **Sankey label collision avoidance — PARTIALLY RESOLVED** — `spreadLabels()` helper added: two-pass push-down/pull-up algorithm with per-node `labelH()` (22px for 2-line, 12px for 1-line). Thin tick-line connector drawn when label is displaced. `SVG_H` increased from 320→360. Visual improvement attempted but labels still overlap for small tightly-packed nodes (e.g. Debt repayments, Novated lease, Surplus when all are small). **Carry forward to Session 43.**

- **PWA update config** — `skipWaiting: true`, `clientsClaim: true`, `cleanupOutdatedCaches: true` added to Workbox config. Reduces future cache-staleness; one-time SW unregister via DevTools required for this session's update.

**Tests:** 568 passing.

**Commits:** 8 commits this session (mobile grid, purchase date, engine fix, Sankey purchase nodes, Sankey balance fix, Sankey spread, PWA config, docs).

---

### Session 41 — 2026-05-06

**What was done:**

- **HouseholdProfile 50/50 grid pass — all remaining sections** — Applied `divide-y` card pattern with `grid grid-cols-2 items-center gap-3 px-4 py-3` label-left/value-right rows to: SharesForm, TreasuryBondsForm, CommoditiesForm, SuperForm, PropertyForm, ExpenseNode expanded form, Cash & Savings section, Capital losses row, Surplus Strategy, Drawdown Strategy. All `CurrencyInput`/`PctInput` wrappers in divide-y rows replaced with raw `<input>` elements per skill rule. Strategy dropdowns kept as `flex` with `w-72 max-w-full` select. Super contributions row preserved as `grid-cols-3`.

- **`bg-gray-800/10` tint applied universally** — All section cards (SharesForm, TreasuryBondsForm, CommoditiesForm, SuperForm, PropertyForm, salary change cards, HECS card, employer/packaging section, Cash & Savings, ExpenseNode, PersonForm body) now use `bg-gray-800/10` for consistent slightly-darker subsection background.

- **Light mode `bg-gray-800/10` override** — Added explicit CSS rule to `index.css`: `html.light .bg-gray-800\/10 { background-color: #e8edf3; }`. Without this, the 10% dark tint over white person-cards was nearly invisible. Override matches the `bg-gray-800/50` value so all subsection cards render with the same visible blue-gray tint in light mode.

- **Login.jsx auth redirect env var** — `VITE_AUTH_REDIRECT_URL` env var added; `redirectTo` in OAuth now reads from this var with `window.location.origin` fallback. `.env.example` updated.

**Tests:** 568 passing (UI/CSS-only changes, no engine modifications).

---

### Session 40 — 2026-05-03

**What was done:**

- **PersonForm card grid pattern** — Applied the new 50/50 `grid grid-cols-2` label-left/value-right pattern throughout the entire PersonForm section (People cards). Previously PersonForm used `flex + flex-1 + shrink-0 + specific pixel widths`. Now every divide-y row uses `grid grid-cols-2 items-center gap-3`, label has no `flex-1`, and inputs use `w-full` (or `flex-1` inside composite `$`/`%` wrappers). Sections covered: basic fields (Name, DOB, Retire age, Gross salary), HECS card, salary change sub-cards, employer section (employer type + PBI/QLD packaging rows), novated lease rows (all 9 fields + FBT method + post-tax contribution).

- **HECS section redesigned** — Replaced `CurrencyInput` components in a `flex flex-wrap` label-above layout with a `divide-y` card using `grid grid-cols-2` rows matching the rest of PersonForm. Current balance and extra annual repayment now show as label-left / value-right rows inside a bordered card.

- **Alignment fix** — Removed `alignSalaryPeriodHintSlot` and `alignEmployerPackagingSlot` props from PersonForm. Since cards are now independent side-by-side panels, phantom placeholder rows for the other person's conditional packaging fields were causing a visible gap on the Standard employer card. Removed both props and all placeholder row logic for these two slots.

- **Light mode person card styling** — Added `.person-card` and `.person-card-header` CSS classes to PersonForm wrapper and header divs. Added corresponding light mode rules to `index.css`: person card border `sky-200 (#bae6fd)`, header background `sky-100 (#e0f2fe)` — matching the established `.item-card` sky-blue brand palette.

- **Syntax fix** — Repaired stray `)` at line 558 in HouseholdProfile.jsx (one extra closing bracket in the `hasEmployerPackagingFields` expression introduced during employer section restructuring).

- **Skill file updated** — `~/.claude/skills/wf-household.md` rewritten to codify the 50/50 grid rule as the canonical pattern for all divide-y rows. Key changes: new "Divide-Y Card Row Pattern" section with code examples for all variants (simple, `$`, `%`, composite); field width table scoped to holding cards only; old "never use `w-full` for currency fields" rule retired for card rows; shared-slot props table updated (removed stale `alignSalaryPeriodHintSlot` and `alignEmployerPackagingSlot`); design principles rewritten with Principle 1 as "50/50 split is the default".

**Tests:** 568 passing (UI-only changes, no engine modifications).

---

### Session 39 — 2026-04-29

**What was done:**

- **Card grid applied to all remaining item-list sections** — Extended the `HoldingCard` compact card grid pattern (introduced for Holdings in Session 38) to Investment Bonds, Other Income, Other Assets, and Debts sections. Each section now uses `grid grid-cols-2 sm:grid-cols-3 gap-3 items-start` instead of a vertical accordion list.

- **New card components**: `BondCard`, `OtherIncomeCard`, `OtherAssetCard`, `DebtCard` — all follow the same pattern:
  - Collapsed summary: name (bold), key metadata (balance/amount/type badge), value + rate/yr
  - Expanded detail: `divide-y divide-gray-700/30` rows, label `flex-1` left, input `shrink-0 text-right` right, `$` / `%` inline (not absolute-positioned)
  - Auto-opens when newly created (name + value both empty)
  - Remove button at bottom of expanded panel

- **Investment Bonds** (`BondCard`) — collapsed shows name, tax-free / Year X of 10 badge, balance, +contribution/yr. Expanded: name, balance, contribution, mode toggle, annual increase, inception date, tax status note.

- **Other Income** (`OtherIncomeCard`) — collapsed shows name, person + taxable flag, amount/yr. Expanded: name, amount, frequency, attributed person, taxable, start/end, adjustment type/rate, post-retirement routing.

- **Other Assets** (`OtherAssetCard`) — replaces the old always-expanded `bg-gray-800/50 rounded-lg p-4` flat cards (the most inconsistent section). Collapsed shows name, value, return %/yr. Expanded: name, value, contribution, return rate, mode toggle, annual increase, drawdown checkbox.

- **Debts** (`DebtCard`) — collapsed shows name, type badge, balance (red), repayment/yr. Expanded: name, balance, interest rate, term + start year (loan/lease), residual (lease), monthly repayment, mode (credit card), auto-calc note (lease). Three separate "+" dashed add cards in the grid (Personal loan / Lease / Credit card).

- **Cleanup**: Removed `lastAddedIncomeId` / `setLastAddedIncomeId` state (no longer needed — new cards auto-open). Removed `_autoOpen` flag from debt creation (same reason). Removed old `BondForm`, `OtherIncomeItem`, `DebtItem` components.

- Properties section left as vertical accordion list (too many fields for compact card grid).

- **Light mode card backgrounds** — All five item-list card components (`HoldingCard`, `BondCard`, `OtherIncomeCard`, `OtherAssetCard`, `DebtCard`) previously rendered flat white in light mode. Added `.item-card` CSS class to `index.css`: dark mode `#111827` (gray-900 equivalent), light mode `#e0f2fe` (sky-100 — matches the brand sky-blue palette used by the Scenarios pin button). Applied to all five card outer `div`s.

**Tests:** 568 passing (no engine changes).

---

### Session 38 — 2026-04-28

**What was done:**

- **`border-t` segmentation throughout HouseholdProfile** — Added `border-t border-gray-800` dividers to chunk logical groups inside every major form component. Applied to: PersonForm (HECS, employer/lease block), SuperForm (TTR + holdings), PropertyForm (purchase/method, mortgage, rental income, CGT/sale), SharesForm (rates group, holdings), TreasuryBondsForm (rates, holdings), CommoditiesForm (rates, holdings), InvestmentBondForm (inception date), ExpenseNode (date fields).

- **Holdings card grid redesign (HoldingCard + HoldingsSubForm)** — Replaced vertical list of expanded cards with a `grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 items-start` of compact summary cards. Each card:
  - **Collapsed**: shows ticker/name (bold), sub-label, live price (green), portfolio value, return rate %/yr. Starts collapsed if the holding already has values; auto-opens when newly created.
  - **Expanded**: `divide-y divide-gray-700/30` rows — label `flex-1` left, input `shrink-0 text-right` right. Currency rows use inline `$` prefix; percentage rows use inline `%` suffix (outside the input) to allow true right-alignment.
  - **"Add" card**: dashed border placeholder (`min-h-[88px]`, centered `+` icon) matching scenario card pattern.

- **MonthYearInput extended** — New optional props: `selectWidth`, `yearWidth`, `yearClassName`. Holding cards use `selectWidth="w-16" yearWidth="w-20" yearClassName="text-right"`. All other callers unaffected (default values preserved).

- **Holding card field widths standardised** — After iterative refinement from screenshots:
  - Name: `w-32`, Ticker: `w-32` (match name)
  - Units: `w-20`, Buy/sale price: `w-20` (match, 5-figure capacity)
  - All percentage fields (return rate, div yield, franking, coupon, pension): `w-20` (identical — consistency critical)
  - Current value: `w-20` with inline `$`

- **Skill file updated** — `~/.claude/skills/wf-household.md` now documents: card grid pattern, HoldingCard collapsed/expanded anatomy, field width table, `%` outside input rule, MonthYearInput props, and two new design principles (8: card-grid for item lists; 9: label-left/value-right in card detail rows).

**Tests:** 568 passing (no engine changes).

---

### Session 36 — 2026-04-26

**What was done:**

- **HouseholdProfile layout pass 4 (live refinement from DOM callouts)** — Per-section spacing and alignment fixes applied in `src/views/HouseholdProfile.jsx` based on production screenshots/DOM paths.
- **Global width consistency on shared inputs** — `CurrencyInput` and `PctInput` wrappers now always include `w-full` plus a max-width class (`className ? \`w-full ${className}\` : default`), so custom width classes behave consistently and no longer create accidental narrow/wide mismatches.
- **Page width tightened for form density** — Household container reduced `max-w-7xl` → `max-w-6xl` to reduce over-stretched rows and improve scanability.
- **Rows that were over-stretching now constrained to practical widths**:
  - Salary change note input no longer full-row elastic (`w-80 max-w-full`)
  - Bond name input constrained (`w-64 max-w-full`)
  - Other asset name input constrained (`w-80 max-w-full`)
  - Surplus/Drawdown strategy dropdown rows constrained (`w-72 max-w-full`)
- **Novated lease card (Person form) reflowed to use space better**:
  - Row 1: vehicle cost, residual, annual running costs, interest rate, term
  - Row 2: total km, business km, lease start/end
  - Dollar fields standardized to medium width (`max-w-40`) and small numeric/date fields kept compact.
- **Super section alignment fixes**:
  - Employer scheme control stabilized using fixed two-column layout for selector + conditional % input.
  - Placeholder slot retained for `sg` mode to keep Person A/B rows aligned when one side has additional controls.
  - Contribution warnings now reserve consistent vertical space (`min-h-4`) to prevent TTR row drift.
  - TTR checkbox row adjusted for stable baseline alignment (`items-start`, controlled line height).
- **Property card spacing update**:
  - Top property details changed to responsive grid (`1/2/5` cols) so single-line groups spread across width instead of clustering left.
  - Purchase row changed to responsive grid (`1/2/3` cols) for better use of horizontal space.
  - FHB toggle moved into aligned grid cell with consistent row height.

**Sizing/spacing rules reinforced this session:**

1. Use compact, value-matched widths (`w-14/16/20/24`, `max-w-40/44`) instead of `w-full` in data-entry rows.
2. Use `grid` when a row should distribute evenly across available width; use `flex-wrap` only when natural packing is preferred.
3. Keep conditional controls layout-stable with placeholders/reserved height to avoid cross-column misalignment.
4. Keep monetary and % primitives consistent via shared wrappers, not ad-hoc per-field overrides.

**Notes / blockers:**

- Live verification was impeded by local OAuth redirecting to production; user feedback came from production DOM snapshots.  
- Next session should include local auth redirect fix (or dev-only bypass) so layout iterations can be verified on localhost in real time.

---

### Session 35 — 2026-04-16

**What was done:**

- **Design principles document** — Reviewed annotated screenshots and user feedback to derive 7 UI layout principles for the Household Profile (and app-wide form design). Saved as `docs/household_design_principles.md`:
  1. Field width should match value range (reference width table: age→`w-14–16`, year→`w-24`, %→`w-20`, small $→`max-w-40`, medium $→`max-w-44`, large $→`max-w-56`)
  2. Eliminate blank space by filling rows
  3. Keep related content together without scrolling
  4. The household section is the most important section
  5. Density enables quick scanning
  6. Use space deliberately to create sections of connected data points
  7. Balance and alignment is key

- **`CurrencyInput` / `PctInput` className override fix** — Changed `className={`max-w-56 ${className}`}` to `className={className || 'max-w-56'}` (same fix on `PctInput` with `max-w-36`). Passed `className` now fully replaces the default instead of appending — enabling precise per-field width control.

- **Full HouseholdProfile width/layout pass** — Applied principles across every section:
  - **HECS**: balance + extra repayment → `max-w-40`
  - **Novated lease**: restructured to 2 logical rows (Financing / Usage+Dates); vehicle cost/residual → `w-32`, interest rate → `w-20`, running costs → `w-28`, km fields → `w-20`
  - **Super current balance** → `max-w-40`; contributions switched from `flex-wrap` to `grid grid-cols-3 gap-3` with `w-full` on each input to guarantee 3-equal-column layout and prevent non-concessional wrapping; preserve capital age → `w-14`
  - **Property**: current value + purchase price + outstanding mortgage → `max-w-44`; interest rate → `w-20` PctInput; IO period ends → `w-24`; rental income + expenses → `max-w-44`; future purchase date placeholder → "Year"
  - **Shares / TreasuryBonds / Commodities / InvestmentBonds / OtherAssets**: annual contribution → `max-w-40`; preserve capital age → `w-14`; Investment Bonds inception date `w-36`
  - **Expenses**: amount → `max-w-40`; recurring every X years → `w-20`; recurring row → `flex-wrap` (was 2-col grid)
  - **OtherIncome**: amount + $ adjustment → `max-w-40`
  - **Debts**: current balance → `max-w-40`; interest rate → `w-20`; all repayment fields → `max-w-40`
  - **Cash & Savings**: min buffer → `max-w-40`
  - **Capital losses carried forward** → `max-w-40`
  - **Holdings**: Name → `w-64`, Ticker → `w-36`, Units → `w-24`, purchase/sale price → `w-32`, current value → `max-w-40`, return rate → `w-20`, dividend yield + franking → `w-24`; all `grid-cols-2` sub-rows → `flex-wrap`

- **`MonthYearInput` year input** — widened from `w-20` to `w-24` to prevent placeholder text truncation; simplified placeholder guidance to "Year" throughout.

- **Deployed to production** — Reviewed against live app. Further refinement noted as possible; user to continue iteration in a future session if needed.

**568 tests passing. Committed and pushed to `main`.**

---

### Session 34 — 2026-04-12

**What was done:**

- **HouseholdProfile layout pass 2 — horizontal flex-wrap rows** — widened page to `max-w-7xl`; converted all stacked `grid grid-cols-2` layouts to `flex flex-wrap gap-x-3 gap-y-2 items-start` rows so fields auto-fill horizontal space:
  - **People**: Name / DOB / Retire age / Gross salary + period all on one row; employer type select sized to content; PBI/QLD packaging rows inline; HECS balance + extra repayment side by side; novated lease fields (cost/residual/term/rate, running costs/km/dates) converted from 2-col grids to flex-wrap.
  - **Super**: Balance + employer scheme + conditional employer % grouped together (scheme select w-52, conditional PctInput glued inline to prevent wrapping to wrong position); salary sacrifice + extra concessional + non-concessional all on one row.
  - **Property**: State + current value + purchase price + growth rate (new field — was defaulted 4% but had no UI input) on first row; purchase date + method + future purchase date on second row; mortgage balance + rate + yrs remaining + loan type on third row; "Yrs remaining" label shortened; loan type widened to w-44.
  - **MonthYearInput** updated to use `compact-label` and `compact-input` classes (was using full-size `.label`/`.input`) — fixed inconsistency in date fields across expenses, income, property.
  - **Shares / Treasury Bonds / Commodities / Investment Bonds / Debts / Other Income / Other Assets / Expenses**: all inner 2-col grids converted to flex-wrap rows with content-sized selects.

- **Deployed to production** (preview auth redirect issue — Supabase OAuth bounces to production domain post-login).

**568 tests passing. Layout refinement ongoing — user to provide marked-up screenshots for next alignment pass.**

---

### Session 33 — 2026-04-12

**What was done:**

- **HouseholdProfile input widths** — `CurrencyInput` outer div capped at `max-w-56` (224px); `PctInput` outer div capped at `max-w-36` (144px). Both accept optional `className` prop for override. Single-field rows no longer stretch to half-page width inside person columns.

- **Chart light-mode colors** — Added `gridColor` and `tickColor` derived variables to `Projection.jsx`, `GapDashboard.jsx`, and `Compare.jsx`. All hardcoded `CartesianGrid stroke="#1f2937"`, `XAxis/YAxis tick={{ fill: '#9ca3af' }}`, and `Legend wrapperStyle color` replaced with the variables. Charts now render correctly in both dark and light mode. `Actuals.jsx` was already correct. The one existing inline ternary in the Projection tax chart normalized to use the same variables.

- **Actuals drilldown pie chart** — Replaced the asset composition stacked bar with a two-pane drilldown pie. Left pane: top-level asset categories. Click a wedge → right pane shows per-holding detail (individual holdings by name + unallocated bulk). Hover explodes the active wedge (+8px via Recharts `activeShape`/`Sector`). Tooltip shows `$value (pct%)`. "← Overview" back button to dismiss drilldown. Cash is not clickable (no sub-items). Also fixed `computeActuals` to include individual holdings values in shares/tbonds/commodities totals, matching the simulation engine's additive model.

- **Pie chart polish** — `outerRadius` 84→108, `innerRadius` 46→58, height 200→260px. Legend changed from 2-column grid to single-column flex list; label and value on the same row with `ml-auto` flush right.

- **PWA wrapper** — App is now installable on iOS, Android and desktop:
  - `vite-plugin-pwa` with `generateSW`/Workbox strategy; precaches all static assets; `NetworkFirst` for `/api/*` so live stock prices always try network first
  - Icons generated from `public/icon.svg` (blue bar-chart) via `@vite-pwa/assets-generator`: 64, 192, 512px, maskable-512px, apple-touch-180px, favicon.ico
  - `index.html`: `viewport-fit=cover`, `theme-color`, `apple-mobile-web-app-*` meta tags for iOS full-screen launch
  - `start_url: /actuals` — install opens directly to the dashboard
  - Silent `autoUpdate`: service worker refreshes in the background after each deploy

**568 tests passing. Committed `726595d`.**

---

### Session 32 — 2026-04-12

**What was done:**

- **HouseholdProfile density overhaul** — condensed the data-entry page to match Assumptions page visual density.
  - Added `.compact-input` (`py-1 text-sm`) and `.compact-label` (`text-xs text-gray-500`) CSS classes to `index.css` with light-mode overrides.
  - Stripped all `.card` wrappers from Section components; replaced `space-y-6` card stack with a `divide-y divide-gray-800/40` container — sections separated by thin lines, no padding boxes.
  - All 13 top-level sections now default-collapsed. `PropertyForm`, `BondForm`, and `ExpenseNode` also default-collapsed.
  - Section headers use `text-xs uppercase tracking-wide text-gray-500` — same style as Assumptions table section headers.
  - Person A/B sub-headings in PersonForm/SuperForm tightened to `text-xs uppercase tracking-wide`.
  - `max-w-5xl` (from `max-w-6xl`), `gap-6` between person columns (from `gap-8`), `space-y-3`/`gap-3` inside forms.
  - All raw inputs and labels throughout the file converted to `compact-input`/`compact-label`.

**568 tests passing. Deployed.**

---

### Session 31 — 2026-04-12

**What was done:**

- **Holdings additive fix** — Parent `currentValue` (unallocated bulk) + individual holdings values are now summed, not substituted. Previously, adding a holding with no live price yet (currentValue=0) caused the engine to override the parent value with 0, making the plan unviable. Fix in `simulationEngine.js`: `sharesTotalValue = parent.currentValue + holdingsValue`. Rates blended proportionally. Year-end split preserves the parent/holdings fraction across years. Snapshot `sharesValue`/`treasuryBondsValue`/`commoditiesValue` and `totalLiquidAssets` now use the full totals (`newSharesValue` etc.) not the post-split parent-only values. Test scenario updated to use `currentValue: 0` on parent (holdings-only portfolio) for the rate-blend assertion. 568 tests.

- **Live price: Yahoo Finance v8 + outside-market-hours fallback** — Yahoo Finance v7 `/quote` endpoint returns 401; switched `api/stock-price.js` to v8 `/chart/{ticker}` (per-ticker, parallel `Promise.all`, no auth required). PMGOLD.AX was returning `17.94` (stale `meta.regularMarketPrice` when market closed / `regularMarketTime=0`); switched to `range=5d` and fall back to last non-null close from `indicators.quote[0].close` when no live session. Now returns correct ~$67 last-close on weekends.

- **Live price: useLivePrices fires on ticker entry** — Effect dependency changed from `[activeId]` to `[staleKey]` (sorted comma-separated string of stale tickers). Prices now fetch immediately when a ticker is typed, not just on scenario switch.

- **Live price: Refresh prices button** — "↻ Refresh prices" link in `HoldingsSubForm` header (shown when any holding has a ticker). Clears `livePrice` and `livePriceFetchedAt` on all ticker-linked holdings, making them stale and triggering an immediate re-fetch. Fixes the case where a corrected API returns a better price but the 24h cache prevents pickup.

- **Number input UX overhaul** — Removed `min`/`max` HTML attributes from all `type="number"` inputs in `HouseholdProfile.jsx`, `Assumptions.jsx`, and `MonthYearInput.jsx`. Browser was blocking clearing and blur-resetting fields to min when user tried to type a new value. Added `onWheel={e => e.target.blur()}` to every number input to prevent scroll wheel from silently changing values. Added explicit `step="1"` to all integer fields. Fixed units-held `parseFloat(e.target.value) || 0` → `numVal()` so field can be cleared. `PctInput` now shows "Must be between X% and Y%" warning when value is outside min/max props instead of restricting entry. Retirement age shows "Required for projections" when empty.

- **SPA 404 fix** — Added `vercel.json` with rewrite rules: `/api/(.*)` → serverless fn, `(.*)` → `index.html`. Page refresh and direct URL access now work for all testers (was returning `404: NOT_FOUND`).

**568 tests passing. Deployed.**

---

### Session 30 — 2026-04-11

**What was done:**
- **Phase 1 — Tax forecast in Projection**: `superContribTaxA/B` added to engine snapshots; Tax Summary chart gains "Super contributions tax (15%)" stacked bar (slate, 0.6 opacity) + footnote clarifying it's not a cash outflow.
- **Phase 2 — Actuals dashboard**: New `/actuals` route with net worth, liquid assets, debt, income, expenses, monthly surplus metric cards + asset/liability stacked bars + history line chart. Auto-snapshot on save (>7 days or >2% net worth shift, capped at 100 entries). `actualsHistory` added to schema.
- **Phase 3 — Live stock/bond tickers**: Per-holding `ticker`, `units`, `purchaseDate`, `purchasePrice`, `saleDate`, `salePrice` fields across shares and treasury bond holdings. `livePrice` + `livePriceFetchedAt` auto-updated via `useLivePrices` hook on `activeId` change. Vercel serverless proxy at `api/stock-price.js` (Yahoo Finance v7, 24h stale window, 20-ticker cap). HoldingCard UI shows ticker badge, live price age, portfolio value, sold checkbox + sale date/price fields.
- **Phase 4 — CGT Calculator**: New `src/utils/cgt.js` — `computeCGTSummary(scenario, snapshots)` handles shares, bond ETFs, and property disposals in the current Australian FY (1 Jul–30 Jun). 50% CGT discount for assets held >12 months. PPOR shown but excluded from net gain. Carried-forward losses reduce taxable gain. Property uses `saleEvent.actualSalePrice` if set; falls back to engine snapshot opening value. "Capital Gains — FY20XX–XX" collapsible section added to Projection page: disposal table (asset, type, dates, cost base, proceeds, gross gain, discount, net gain), summary tiles (gains, losses, net, carried fwd), and help text. `actualSalePrice` field added to property saleEvent form (shown only for current/past FY sales). `capitalLossesCarriedForward` input added to Share Portfolio section.
- **568 tests passing.**

### Session 29 — 2026-04-09

**What was done:**
- **Compare page retirement age bug fix** — `computeResult` was calling `solveRetirementDate()` (the solver that finds the earliest *viable* retirement age, iterating from 40). For a Downsize scenario, property sale proceeds meant the plan was viable at 40, so it returned 40 instead of the configured 47. Also caused net worth/liquidity at retirement to show `—` because the solved year (e.g. 2023) predated the simulation start and no snapshot existed. Fixed by reading `retirementAge` and `dateOfBirth` directly from the scenario household. Removed unused `solveRetirementDate` import.
- **568 tests passing** (no engine changes).

### Session 28 — 2026-04-08

**What was done:**
- **Gap "no gap" state** — `getGapYears` detects `noGap: true` when `gapStart >= gapEnd` (earliest retirement ≥ preservation age — super already accessible). New `no_gap` status in `ViabilityBadge`: green badge "NO GAP — super accessible at retirement". Header subtitle explains the situation. Chart area replaced with a green ✓ and explanation ("No gap period — you retire after super preservation age") instead of "Enter household details". Previously this scenario showed a false "enter household details" error.
- **Sankey text readability overhaul** — dropped node-colored text + dark paint-order stroke (made text bold in light mode, still unreadable in dark). Labels now use theme-aware neutral grays: dark mode `#d1d5db` / `#9ca3af`, light mode `#374151` / `#6b7280`. Node color rect still shows category identity. Text is consistently legible in both modes regardless of ribbon color.
- **Light mode contrast overhaul** — deeper page background `#dde3eb` (between slate-200/300) so white cards visually lift off. Card `box-shadow: 0 1px 3px rgba(0,0,0,0.07)` added — key depth cue. Card border → slate-300 `#cbd5e1`. Input bg → slate-100. Info tile bg → `#e8edf3`. Hover states shifted down scale to match. Palette unchanged; contrast and "pop" significantly improved.
- **568 tests passing.**

### Session 27 — 2026-04-08

**What was done:**
- **Full-bleed tables on Projection + Gap** — Projection liquidity table and GapDashboard cashflow table converted from `card overflow-x-auto` to borderless `rounded-xl overflow-hidden` wrapper, matching the Assumptions page style. Inner `overflow-x-auto` on the table div only. Responsive padding (`px-2 sm:px-3`), lighter row borders (`border-gray-800/50`).
- **Compare real/nominal fix** — Metrics table was displaying raw nominal values regardless of Today's $ toggle (chart was correctly transformed). Fix: `computeResult` now stores `lastYear` and `peakYear`. METRICS entries gain `yearKey` (`retirementYear` / `lastYear` / `peakYear`). Render applies `transform(val, year)` for each monetary metric. Delta summary at bottom also transformed. Non-monetary metrics (years, counts) unaffected.
- **568 tests passing.**

### Session 26 — 2026-04-07

**What was done:**
- **Chart color deduplication** — `super` was `#fb923c` (same as `debts`), `superA` was `#f59e0b` (same as `property`). Fixed throughout Projection.jsx and GapDashboard.jsx: super/superA → `#0ea5e9` (sky blue), superB → `#38bdf8` (sky-400 lighter). `debts` changed to `#f87171` (red) to separate from orange debt/mortgage category. `mortgageExp` → `#fbbf24` (amber-400), `debtExp` → `#fb923c` (orange).
- **Touch tooltips re-enabled** — `SimpleTooltip` component added to Projection.jsx and GapDashboard.jsx. Shows year + sum of positive values. Replaces `!isTouchDevice && <Tooltip>` pattern — now always renders. Works on mobile tap and desktop hover.
- **Mobile Y-axis width** — all `<YAxis>` elements in Projection.jsx and GapDashboard.jsx gain `width={isTouchDevice ? 40 : 56}` reducing wasted axis space on mobile.
- **Sankey text visibility** — NodeLabel text elements gain `stroke="rgba(0,0,0,0.75)" strokeWidth="3" paintOrder="stroke"` on both label and value lines. Dark halo ensures text readable on any ribbon color or background.
- **Assumptions page full-bleed** — removed `card overflow-x-auto` wrapper, replaced with plain `rounded-xl overflow-hidden`. Row borders lightened (`border-gray-800/30`). Slider shortened to `w-24 sm:w-32`. All padding made responsive (`px-2 sm:px-4`). Section headers reduced to `bg-gray-800/15`. No more horizontal scroll on mobile with 3-column layout.
- **Gap viable badge** — `calcGapViability` now excludes the preservation-year snapshot (where super unlocks, inflating liquidAssets). "Viable" buffer now shows minimum pre-super liquid assets during gap, not total at preservation. Badge text: "pre-super liquidity stays above $X". Consistent with at_risk/critical metrics.
- **Lease/FBT tiles light mode** — added `html.light .bg-gray-800\/50` → `#f1f5f9` (slate-100) to index.css; also `bg-gray-800/20`, `bg-gray-800/15`, `bg-gray-800/30` overrides. Info tiles in HouseholdProfile (lease payment breakdown, FBT calculation) now readable in light mode.
- **568 tests passing.**

### Session 24 — 2026-04-07

**What was done:**
- **HECS/HELP debt** — per-person income-based compulsory repayment, CPI-indexed balance, optional voluntary extra repayment.
  - `src/constants/index.js` — `HECS_REPAYMENT_BANDS` table (FY2024-25 ATO thresholds, 19 bands from $54,435 @ 1% to $151,201+ @ 10%).
  - `src/engine/taxEngine.js` — new `calcHecsRepayment(taxableIncome, hecsBalance, thresholdGrowthFactor)`. `calcPersonTax()` accepts `hecsBalance`, `hecsExtraAnnual`, `hecsThresholdGrowthFactor`; computes compulsory + voluntary repayment; subtracts from `netTakeHome`; returns `hecsRepayment`.
  - `src/utils/schema.js` — `createDefaultPerson()` gains `hecs: null` (`null` = no debt; `{ balance, extraAnnual }` when active).
  - `src/engine/simulationEngine.js` — tracks `hecsBalanceA/B` as mutable state. CPI-indexes from year 1 onwards. Repayment thresholds scaled by wage growth factor so real repayment % stays proportional over time. HECS balances deducted from `totalNetWorth`. Snapshot includes `hecsBalanceA`, `hecsBalanceB`, `hecsRepaymentA`, `hecsRepaymentB`. Warnings when paid off.
  - `src/views/HouseholdProfile.jsx` — HECS/HELP section in each PersonForm (after salary changes). "Add HECS debt" / Remove toggle. Balance input + optional "Extra annual repayment" with hint "Leave $0 for compulsory minimum only".
  - `src/__tests__/scenarios.test.js` — Young Single Renter scenario migrated from `debts[]` personal loan to `personA.hecs`. Test updated to check `hecsBalanceA === 0` (eventual payoff). Golden snapshot updated.
- **568 tests passing.**

### Session 23 — 2026-04-06

**What was done:**
- **Light mode** — sun/moon toggle button added to header nav (between Today's $ toggle and Sign out).
  - `src/hooks/useTheme.js` — new hook: reads `localStorage.theme`, applies/removes `light` class on `<html>`, exposes `{ isLight, toggleTheme }`.
  - `src/index.css` — light mode overrides under `html.light`: remaps `bg-gray-950/900/800/700`, `text-white/gray-100/200/300/400/600`, `border-gray-800/700`, all hover variants, and component classes (`.card`, `.input`, `.btn-ghost`, `.label`). No JSX files touched beyond `App.jsx` and `Layout.jsx`.
  - `src/App.jsx` — imports `useTheme`, passes `{ isLight, toggleTheme }` down via `sharedProps` to `Layout`.
  - `src/components/Layout.jsx` — renders sun icon (dark mode) / moon icon (light mode) toggle button. Accepts `isLight` and `toggleTheme` props.
  - Strategy: CSS class override (`html.light .bg-gray-900 { ... }`) beats Tailwind utility specificity; no per-view JSX changes needed. Chart colors (hardcoded hex), brand colors, and status badges unchanged in both modes.
- **568 tests passing. Deployed.**

### Session 22 — 2026-04-05

**What was done:**
- **Burger menu (mobile Rule 5)** — desktop nav (`hidden sm:flex`) unchanged. Mobile gets hamburger button (sm:hidden) that toggles a full dropdown panel with all nav links + sign out. Tap any link → closes menu.
- **Investment pie chart legend fix (mobile Rule 3)** — removed built-in Recharts `<Legend>` (was inside chart area, crushing the donut on mobile). Replaced with custom responsive legend grid below the chart (`grid-cols-2 sm:grid-cols-3 lg:grid-cols-4`); each entry shows colour swatch, label, and dollar value. Pie outer radius increased 110→120 now that legend is outside.
- **LifeEventsTimeline compact sizing (mobile Rule 2)** — event node `minWidth` reduced 90→76px, connector width 24→14px. Timeline is already `overflow-x-auto`; now fits more events before scrolling.
- **GapDashboard chart header overflow fix (mobile Rule 1)** — "Gap Period Analysis" card header was `flex justify-between` with range select + 3 tab buttons all in one row. Changed to `flex flex-col sm:flex-row` with `flex-wrap` on the controls side so elements stack on mobile instead of overflowing the card.
- **Projection chart headers overflow fix (mobile Rule 1)** — all three chart card headers (Net Worth, Annual Cashflow, Investment Breakdown) changed to `flex flex-col sm:flex-row` pattern so the range select and tab buttons wrap below the heading on small screens.
- **Sankey horizontal scroll (mobile Rule 3)** — Cashflow Flow section now wraps `<CashflowSankey>` in `overflow-x-auto` + inner `min-w-[540px]` div so the diagram can be scrolled left/right on mobile rather than being crushed.
- **568 tests passing.**

### Session 21 — 2026-04-06

**What was done:**
- **Month picker for expenses and other income** — replaced all plain year `<input type="number">` fields in expense nodes and other income sources with `MonthYearInput`. One-off expenses get a single "Date" picker; recurring/annual expenses get "Start" + "End" pickers. Other income sources updated the same way ("Starts" / "Ends"). Recurring expense display hint uses `extractYear()` to handle "YYYY-MM" strings. `extractYear` imported into HouseholdProfile.
- **Mobile layout — HouseholdProfile** — bulk-replaced all `grid-cols-2` → `grid-cols-1 sm:grid-cols-2`, all `grid-cols-3` → `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`, salary change 4-col rows → `grid-cols-2 sm:grid-cols-4`.
- **Mobile layout — Layout nav** — nav links scrollable on mobile (`overflow-x-auto scrollbar-none`); app title abbreviates to "ARS" on mobile; "Sign out" and "Scenarios" text label hidden on small screens; padding/gap tightened.
- **Mobile layout — ImpactAnalyser + RetirementGoal** — sidebar layout changed from `flex h-[calc(100vh-8rem)]` to `flex flex-col lg:flex-row lg:h-[calc(100vh-8rem)]`; sidebar `w-80` → `w-full lg:w-80` with border adapting to direction.
- **Mobile layout — Compare** — all `grid-cols-2` → `grid-cols-1 sm:grid-cols-2`.
- **Mobile layout — Assumptions** — table wrapper changed from `overflow-hidden` to `overflow-x-auto`.
- **568 tests passing.**

### Session 20 — 2026-04-06

**What was done:**
- **`payOffWhenAble` double-count fix** — mortgage lump-sum payoff now requires full mortgage balance in liquid assets (not offset-adjusted). Previously, the same cash counted twice: once as offset (reducing the target) and again as available liquidity to pay the reduced amount. Now the engine correctly requires e.g. $465k in assets to pay off a $465k mortgage.
- **`cashSavings` field** — new top-level scenario field for general cash/savings account balance. Added to `createDefaultScenario()`, destructured in engine (added to `cashBuffer` init alongside offset balances), and exposed as "Cash & Savings" section in Household Profile between Properties and Share Portfolio.
- **Offset locked to single mortgage** — `cashForOffsetPerProperty` now uses `findIndex` to select only the first property with `hasOffset: true`. Previously distributed cash across multiple offset-flagged properties; since an offset account is linked to one loan, this was incorrect. Surplus routing `offset` headroom also updated to single-target logic.
- **Offset balance input removed** — property form previously had a "Current offset balance" currency input. Replaced with an explanatory note: enter cash in the Cash & Savings section and tick the offset checkbox to link it to this mortgage.
- **Sankey full rewrite** (`CashflowSankey.jsx`) — six fixes in one:
  - Mortgage node now uses `totalMortgageRepayments` directly from snapshot (previously derived as `totalOutflows - expenses - lease`, which incorrectly included fixed investment contributions — caused ghost mortgage in 2028 and left > right imbalance)
  - Debt repayments shown separately from mortgage
  - Mortgage lump-sum payoff (`payOffWhenAble`) shown as a matched left/right pair: "Liquid assets → mortgage payoff" / "Mortgage paid off (lump sum)"
  - Fixed investment contributions shown on right as "Investment contributions"
  - Directed sale proceeds shown on right as "Sale proceeds → investments"
  - `deficit` node retained; left=right now balanced correctly
- **New snapshot fields**: `mortgagePayoffTotal`, `totalMortgageRepayments`, `cappedFixedContributions` — exposed to Sankey and future views.
- **Household layout** — container widened from `max-w-4xl` to `max-w-6xl`. Salary row changed to 3-column (salary+period span 2/3, retirement age 1/3) so salary field is no longer truncated. Salary change cards collapsed to single 4-column row (From / To / Salary / Period).
- **Salary change wage growth** — salary changes now grow at the wage growth rate from `currentYear` (same reference as base salary). User enters amount in today's dollars; Today's $ display shows ≈ the entered value throughout the change period. Previously no wage growth applied during change periods.
- **568 tests passing.**

### Session 19 — 2026-04-05

**What was done:**
- **Projection page crash fix** — `ReferenceError: Cannot access 'd' before initialization` caused blank `/projection` page. Root cause: `personA`/`personB` variables referenced before declaration in `LifeEventsTimeline.jsx` (introduced by Session 18 salary changes feature). Moved declarations above first usage.
- **Cashflow accounting fix** — `netCashflow` in snapshot now subtracts `totalDirectedSaleProceeds` and `totalRoutedContributions`. Previously, sale proceeds routed to cash/offset/shares appeared as unaccounted surplus in the cashflow chart. Income and outflows now balance correctly.
- **Sale proceeds visibility** — new snapshot fields: `totalDirectedSaleProceeds`, `saleProceedsCashContribution`, `saleProceedsOffsetContribution`, `surplusToOffset`. Cashflow detail table now shows "To offset" and "Sale → invest" columns. Expense breakdown chart includes offset and sale routing bars.
- **Offset balance in detail table** — liability columns now show per-property offset balance alongside mortgage balance, so users can see the effective debt reducing over time.
- Updated cashflow reconciliation invariant test to account for new outflow terms.
- **568 tests passing.**

### Session 18 — 2026-04-04

**What was done:**
- **Month precision utilities** — `parseYearMonth()`, `yearFraction()`, `extractYear()` in `format.js` for "YYYY-MM" string support. Expenses and other income modules pro-rate amounts for partial start/end years.
- **Future property purchase** — `futurePurchaseYear` field. Property returns zeros before purchase year; stamp duty + deposit as cash outflow in purchase year. Wired into engine `essentialOutflows`.
- **Property sale proceeds fix** — sale now uses `currentValue` (not grown) and opening `mortgageBalance` (not post-repayment). Previously overstated proceeds by ~$37K on a $950K property.
- **MonthYearInput component** — reusable month/year picker. Property purchase and sale dates now support month precision (e.g. "Jun 2028"). Backward compatible with year-only data.
- **Property module month support** — all year comparisons use `extractYear()` so "YYYY-MM" works throughout.
- **Timeline** — property purchases shown as "Buy" events. Fixed windfall income bug (`frequency` → `amountType`).
- 24 new tests (19 format + 5 future purchase). **567 tests passing.**

### Session 17 — 2026-04-04

**What was done:**
- **Clearable number inputs** — all `type="number"` fields now allow full deletion via `numVal()` helper. No more stuck values or rapid escalation from spinner arrows on empty fields.
- **Validation warnings** — amber banner at top of Household Profile when critical fields missing (DOB, retirement age).
- **Property: purchased with cash** — "Purchase method" dropdown. Selecting cash hides mortgage/offset fields.
- **Sale proceeds routing** — expanded destination to all 8 investment types (was 3). Engine now respects the destination field — directed proceeds bypass surplus waterfall and land directly in the target asset. Fallback to cash if target asset type doesn't exist.
- **Backlog written** — 9 items: HECS/HELP, light mode, mobile, income periods, selling costs, temp income reduction, pie chart size, stamp duty, land tax.
- 2 new scenario tests for sale proceeds routing. **523 tests passing.**

**Property features (same session):**
- **Selling costs** — `sellingCostsPct` on sale event (default 2.5%). Deducted from gross sale price before CGT and proceeds routing. UI shows % input + estimated $ hint.
- **Stamp duty** — state/territory selector on property, FHB exemption toggle. Progressive bracket calculation for all 8 states. Info line below purchase price.
- **Land tax** — annual land tax for investment properties via progressive state brackets. Deducted from net rental income (tax deductible). PPOR exempt.
- **Timeline events** — one-off expenses >= $10k, large recurring expenses, and windfall income now appear on life events timeline.
- Engine: `totalLandTax`, `totalSellingCosts` in snapshot. 20 new property tests. **543 tests passing.**

### Session 16 — 2026-04-01

**What was done:**
- **Scenario card stale values fix** — `useMemo` dependency changed from `[scenario]` (reference equality) to `[JSON.stringify(scenario)]` for content-based comparison. End values now update dynamically when scenario data changes.
- **Treasury/Corporate Bonds** — new asset category. Capital growth + coupon income (taxed as ordinary income, no franking). CGT discount on drawdown. Preserve capital mode with age gating. Module: `src/modules/treasuryBonds.js`, tests: `src/__tests__/treasuryBonds.test.js` (9 tests).
- **Commodities** — new asset category for forex, metals, oil. Pure capital growth, no income. CGT on drawdown. Module: `src/modules/commodities.js`, tests: `src/__tests__/commodities.test.js` (7 tests).
- **Individual holdings** — shares, treasury bonds, commodities, and super now support individual holdings (e.g. VAS, VGS, BHP). Holdings aggregate to weighted-average rates at category level. Surplus/drawdown distributed proportionally. New utility: `src/utils/holdings.js` with `aggregateHoldings()`, `distributeProportionally()`, `projectHoldings()` (16 tests).
- **Super holdings** — separate accumulation (`returnRate`, default 7%) and pension phase (`pensionReturnRate`, default 6%) return rates per holding. Weighted average replaces flat rate.
- **Investment Bonds renamed** — "Investment Bonds" → "Tax-Deferred Bonds — 10yr" throughout UI.
- **Engine integration** — full integration of treasury bonds and commodities into simulation engine: growth, tax, contributions, surplus waterfall, drawdown waterfall, balance updates, holdings redistribution, snapshots.
- **Age pension update** — `treasuryBondsValue` and `commoditiesValue` added to asset test and deeming calculations.
- **UI forms** — HouseholdProfile: new Treasury/Corporate Bonds and Commodities sections, HoldingsSubForm component (reusable across shares/super/TB/commodities), surplus/drawdown strategy updated with new categories, other income `routeTo` updated.
- **Assumptions panel** — new sections for treasury bonds (growth + coupon) and commodities return rate.
- **Charts updated** — Projection, GapDashboard, Compare all include treasury bonds (#22d3ee) and commodities (#f472b6) in stacked area/bar charts. Detailed table has new columns.
- **Investment pie chart** — new `InvestmentPieChart` component with year slider. Donut chart showing distribution across all asset classes. Integrated into Projection page.
- **Scenario tests** — new "Diversified Portfolio" archetype (shares with holdings, treasury bonds, commodities, surplus routing) + backward compatibility test. 521 tests passing (up from 513).
- Constants: `TREASURY_BONDS_RETURN_RATE=0.04`, `TREASURY_BONDS_COUPON_RATE=0.03`, `COMMODITIES_RETURN_RATE=0.05`. Updated surplus destinations, drawdown sources, default drawdown order.
- Schema: new `createDefaultTreasuryBonds()`, `createDefaultCommodities()`, `createDefaultShareHolding()`, `createDefaultSuperHolding()`, `createDefaultTreasuryBondHolding()`, `createDefaultCommodityHolding()`.
- Backward compat: `useScenario` hydration merges defaults for missing fields. Legacy scenarios work unchanged.
- **Net worth figure alignment fix** — three issues causing discrepancies between screens:
  1. Net worth chart used gross property value + separate mortgage debt instead of property equity; also missing other assets. Now uses `propertyEquity` and includes all asset classes.
  2. ScenarioCards, ImpactAnalyser, RetirementGoal showed raw nominal values while Projection/GapDashboard applied real/nominal transform. All views now respect the global `displayReal` toggle.
  3. Chart label updated: "Property (gross)" → "Property (equity)".

**State at end of session:** Full investment holdings + two new asset categories + net worth consistency fix. 521 tests passing, build clean. Deployed.

---

### Session — 2026-03-28

**What was done:**
- **Retirement Goal Planner** (`/goal` route, `RetirementGoal.jsx`) — reverse engine tool. User sets target retirement age (hero number, +/- buttons, slider 40-70), then adjusts lever sliders to make it viable. Levers: pre/post-retirement expenses, pre-retirement income, pre/post-retirement returns. Expenses and income support $/% toggle. Baseline scenario selector dropdown. Supporting metrics: liquid assets at retirement, net worth, min liquidity, deficit years, peak net worth. Real-time simulation via `useMemo`. Viability badge (green/red). Baseline retirement age comparison text.
- **Engine pre/post-retirement lever splits** — `simulationEngine.js` extended: `leverAdjustments.expenses` and `leverAdjustments.returns` now support `{ preRetirement: {}, postRetirement: {} }` structure. Per-year resolution inside simulation loop based on whether all persons have retired. Backward-compatible — falls back to original behavior when no split provided. All 481 tests passing.
- **Income lever fix** — dollar-mode income now adds flat amount to Person A's salary only (was converting to % applied to both, causing non-monotonic viability from tax bracket distortion).
- **Per-page tutorials** — extracted shared `Tutorial.jsx` component (step-through overlay, progress bar, Back/Next/Skip, localStorage persistence, `useTutorial` hook, `TutorialButton` component). Added tutorials to all 7 views: Assumptions (4 steps), Household (5), The Gap (4), Projection (4), Impact (4), Compare (3), Goal (5). Each page has "?" button to re-open.
- **Global welcome tutorial** — 4-step onboarding in Layout. Fires once on first visit. Directs users to start with Assumptions then Household. Page tutorials wait until welcome is dismissed (`waitFor` option on `useTutorial`).
- **Scenario cards pin/hide** — replaced scroll-based auto-hide with manual toggle button in header. Blue-tinted when pinned, grey when collapsed.
- **Old GuideBox components removed** — all inline collapsible guide boxes replaced by the tutorial system.
- 481 tests passing. Build clean. Deployed to Vercel.

**State at end of session:** Goal Planner feature complete, full tutorial system across all pages, scenario cards UX improved. Deployed.

---

### Session — 2026-03-24

**What was done:**
- **Timeline label z-index fix** — label container now `z-20` so level-0 labels render above dots (`z-10`) instead of behind them.
- **Compare table deficit visibility** — `WinIndicator` now shows red X (`✗`) for losing scenario alongside green checkmark for winner. Losing values colored red. Deficit-related rows (`deficitCount`, `firstDeficitYear`, `cumulativeDeficit`) get `bg-red-900/20` highlight and `⚠` warning icon when either scenario has deficits.
- **Compare chart x-axis fix** — "Full plan" range filter now caps data at `planEndYear` (max of both scenarios' last snap year). All `XAxis` elements use `type="number" domain={['dataMin', 'dataMax']}` to prevent Recharts adding padding beyond data range.
- **Timeline label spacing** — increased label-to-dot gap (bottom 22px → 30px) for clearer separation.
- **Compare chart → line charts** — switched from AreaChart to LineChart (no fill, strokeWidth 2.5). Removed breakdown view (too busy for comparison).
- **Compare table toned down** — removed green/red win/lose coloring from all metrics. Only non-viable data points (deficit years > 0, first deficit year, cumulative shortfall) shown in red with ✗ indicator.
- **Recurring expense frequency** — new `recurring` amountType with configurable `recurringEveryYears`. Engine fires expense only when `(year - activeFrom) % every === 0` within active window, with inflation applied to firing year. UI: "Recurring (other)" dropdown option, "Every X years" input (defaults to 5), summary hint showing schedule. Schema: `recurringEveryYears` field added to expense nodes. 7 new tests.
- **Scenario validation suite** — 12 archetype scenarios × 10 universal invariants + 35 behavioural assertions + 12 golden metric snapshots = 158 new tests. Archetypes: young single renter, dual income family, late career maximiser, single parent (Age Pension), high earner (Div293), retiree couple, property investor (neg gearing + sale), novated lease PBI, downsizer, aggressive saver, debt-heavy, recurring expenses. Universal invariants: cashflow reconciliation, no NaN/Infinity, salary-at-retirement, super pension phase timing, debt non-negative, expense non-negative, accumulation stop, warnings present.
- 481 tests passing. Build clean.

**State at end of session:** Compare page polish, recurring expenses, comprehensive scenario validation suite shipped.

---

### Session — 2026-03-23

**What was done:**
- **Scenario cards with viability status** — replaced `<select>` dropdown in Layout with visual scenario cards strip. Each card shows: scenario name (double-click to rename), viability badge (Viable/At Risk/Not Viable based on deficit years), retirement year/age, end net worth, deficit year count. Active card highlighted with brand border/ring. Duplicate and delete actions on active card. Dashed "+ New Scenario" card. Each card runs its own simulation via `useScenarioSummary` hook (memoised). `deleteScenario` and `renameScenario` added to `useScenario` hook with Supabase sync.
- **Side-by-side scenario comparison** — new `/compare` route and `Compare.jsx` view. Two scenario selectors, viability badges, 10-metric comparison table with green checkmark winners (retirement year, net worth at retirement/end, liquid assets, peak net worth, deficit years, first deficit, cumulative shortfall). Delta summary card (end net worth, liquid at retirement, deficit years — A vs B). Guide box. Graceful fallback when <2 scenarios exist.
- **Life events timeline** — `LifeEventsTimeline` component on Projection page between controls and net worth chart. Extracts events from scenario config + simulation snapshots: retirement (A/B/both), super unlock, property sales, mortgage payoffs, debt payoffs, Age Pension start, novated lease end, downsizer contributions, first deficit year. Horizontal timeline with color-coded dots. Month-precision sorting (lease "2029-08" → sortKey 2029.58, displays "Aug 2029"). Staggered callout lines for dense events (within 2 years). Auto-hides when no events detected.
- **Scenario cards auto-hide** — cards strip slides up with fade on scroll down (40px threshold), reappears on scroll to top.
- **Compare overlay chart** — overlay AreaChart on Compare page with pill toggle: Net Worth (two overlapping areas), Liquidity (same), Breakdown (stacked areas per asset class — solid A, dashed B). Timeline range selector, retirement reference lines per scenario. Colour A = brand blue, B = emerald.
- **Nav update** — "Compare" link added to top navigation bar.
- 316 tests passing. Build clean.

**State at end of session:** UI/UX features shipped — scenario cards, comparison view with overlay chart, life events timeline. All existing tests pass.

**Known issues for next session:**
1. Timeline: level-0 labels sit behind dot row — need above/below alternation
2. Compare: deficit years not visually prominent — needs red Xs (losing metric), red row highlights for deficit/viability
3. Month precision needed app-wide — expenses start/end, one-off dates, property sale, other income activeFrom/activeTo, asset acquisition. Engine pro-rating for fractional years. Schema: year fields → "YYYY-MM" strings with backward compat.

---

### Session — 2026-03-22

**What was done:**
- **Division 293 tax** — `calcDiv293()` in `super.js`: additional 15% on concessional super contributions when income + contributions > $250k, taxed on lesser of contributions or excess above threshold. Integrated into `processContributions()` — returns `div293Tax`, `div293Income`, `div293Subject` fields with warning message. Constants: `DIV293_THRESHOLD = 250,000`, `DIV293_RATE = 0.15`. 6 tests.
- **Age Pension means testing** — new `agePension.js` module with 4 functions: `calcDeemedIncome()` (lower/upper rate deeming), `calcAssetTestPension()` (taper per $1,000 above threshold), `calcIncomeTestPension()` (50c/$1 taper above free area), `calcAgePension()` (integration — eligibility, assessable assets, deemed income, min of both tests, couple splitting). Primary residence exempt, accumulation-phase super exempt. 18 new constants. 21 tests.
- **Downsizer contribution** — `calcDownsizerContribution()` in `super.js`: up to $300k per person from property sale proceeds into super, outside normal caps, no contributions tax, age 55+ eligible. Ownership percentage support. 8 tests.
- **Engine integration** — `simulationEngine.js` updated: downsizer contributions added to super balances after property sales (tax-free, outside caps); Age Pension calculated and added to income (tax-free); Division 293 added as essential outflow. All three features added to year snapshot and warnings.
- **316 tests passing** (35 new).

- **Projection chart view toggle** — pill toggle on net worth chart switches between: Net Worth (stacked areas with property/super/shares/bonds/cash minus debts), Liquidity (single green area of total liquid assets), Breakdown (stacked areas of liquid asset components — cash, shares, bonds, other assets, unlocked super A/B). Uses same pattern as Gap Dashboard toggle.
- **Investment breakdown chart** — new stacked column chart between cashflow and liquidity table. Shows full portfolio: liquid assets (solid bars — cash, shares, bonds, other, unlocked super) and illiquid assets (faded bars — property equity, locked super, pre-10yr bonds). Own timeline dropdown (10/20/40/full).
- **Cashflow chart overhaul** — pill toggle with 4 views: Summary (grouped bars: income/outflows/net), Income (stacked bars: salary A/B, super drawdown, Age Pension, dividends, rental, other, property sale), Expenses (stacked bars: living expenses, tax, mortgage, debt, invest contrib, lease), Surplus (ComposedChart: green surplus bars + red deficit bars below zero line + net cashflow line).

- **Novated lease expense fix** — lease column in cashflow detail table was double-counting: pre-tax reduction (already embedded in reduced salary) was shown alongside post-tax employee contribution. Fixed to show only post-tax costs (`totalLeasePostTaxCost`). Residual/balloon now attributed to correct year (uses `activeYears.to` not `fromYear + term - 1`). Sankey diagram updated to use `totalLeasePostTaxCost`.
- **Mortgage after sale fix** — mortgage column was using `totalOutflows - totalExpenses` which caught debts, div293, lease costs etc. Fixed to use actual `propertyResults.annualRepayment` — correctly shows zero after property sale.
- **Expense UI restructure** — removed `time_bounded` as amountType (redundant — annual/monthly with start/end dates achieves the same thing). All expenses now show start/end year fields (defaulting to plan start/end year). One-off expenses show a single "Date (year)" field instead. Starter expenses updated (`school_fees` now `annual`).

**State at end of session:** Engine features, chart improvements, lease/mortgage fixes, and expense UI all implemented. 316 tests passing.

---

### Session — 2026-03-21 (6)

**What was done:**
- **Dynamic liabilities in cashflow detail table**: New LIABILITIES column group (amber-colored header) between ASSETS and NET. Columns built dynamically from `scenario.properties` (mortgage balances via `propertyResults[i].mortgageBalance`) and `scenario.debts` (closing balances via `debtResult.results[i].closingBalance`). Each liability uses its name from the scenario. Includes "Total liabilities" summary column. Auto-hides empty columns and entire group when no liabilities exist. Removed redundant `debtsBal` from ASSET_COLS since liabilities now have their own section. Real/nominal transform applied.

**State at end of session:** Cashflow detail table now shows full balance sheet — assets AND liabilities tracked year-by-year. 281 tests passing. Deployed to production.

---

### Session — 2026-03-21 (5)

**What was done:**
- **Novated lease in charts**: `leaseReductionA`/`leaseReductionB` stored in snapshot. Sankey shows "Novated lease (net)" as expense node. Cashflow chart outflows bar includes lease. Detail table has "Novated lease" expense column.
- **Other income in Sankey**: `totalOtherIncome` added as purple income node on left side of Sankey diagram.
- **Cashflow chart real/nominal**: Y-axis subtitle added to cashflow chart matching net worth chart. Sankey now receives `transform` function — all dollar amounts respond to real/nominal toggle.
- **One-off income as real dollars**: `resolveOtherIncomeAmount()` inflates one-off amounts by `inflationRate^yearsFromNow`. User enters today's money; engine converts to nominal.
- **Post-retirement accumulation stop**: `allRetired` check at Step 8 — `resolveTargetContribution()` returns 0 when all persons retired. No more bond contributions in the 80s from super.
- **Drawdown strategy**: New `drawdownOrder` on scenario (default: cash → shares → bonds → otherAssets → super). Engine deficit waterfall uses configurable order. UI section in Household Profile with reorderable dropdowns.
- **Post-retirement income routing**: New `routeTo` field on other income sources (cashflow/shares/bonds/otherAssets/cash). When all retired, routed income bypasses general cashflow and goes directly to target vehicle. Still taxed normally.
- **Contribution capping fix**: Fixed contributions capped at available cashflow (income − essential outflows). Prevents selling shares to fund bond contributions when income drops.
- **Routed income duplication fix**: `totalRoutedContributions` subtracted from `prelimNetCashflow` — income now goes to ONE destination only.
- **281 tests passing** (3 new: drawdown order, income routing, accumulation cessation).

**State at end of session:** Major engine improvements — retirement phase properly modeled with configurable drawdown strategy, income routing to vehicles, and contribution capping. All chart/display issues fixed. Deployed to production.

---

### Session — 2026-03-21 (2)

**What was done:**
- **Shares surplus routing fix** — retirement 52→53 discontinuity root cause identified and fixed. Legacy shares (annualContribution=0, surplus mode) now absorb all remaining surplus as before. Only caps at target when explicit annualContribution > 0. Surplus Strategy UI also fixed to show shares regardless of target amount.
- **Other income sources** — full end-to-end feature. New `otherIncome.js` module, schema, tax engine integration (`otherIncome` param on `calcPersonTax`), simulation engine integration. Supports annual/monthly/one-off, % or $ annual adjustment (increase or decrease), tax attribution (Person A/B/joint 50-50), taxable/non-taxable flag. UI with collapsible items in HouseholdProfile. "Other income" column in cashflow detail table.
- **3-level expense nesting** — rebuilt expense UI with recursive `ExpenseNode` component. Group → Category → Subcategory with add/remove at each level. Each level can hold own amount + children (totals roll up). Engine already supported this hierarchy.
- **Debts** — new `debts.js` module with three types: personal loans (standard P&I amortisation), leases (interest calculated upfront, flat repayments, residual/balloon at end), credit cards (payoff mode with min 2% or revolving/interest-only). Engine integration: repayments in `totalOutflows`, balances deducted from `totalNetWorth`. Liquidity table "Debts" column, net worth chart negative area, cashflow detail "Debt repay" column.
- **Novated lease UX overhaul** — auto-expand on add; "Offset FBT with ECM" checkbox auto-calculates employee contribution to eliminate FBT; FBT breakdown panel (taxable value, liability, packaging reduction, tax saving, net benefit); lease start/end year fields wired into simulation engine (`activeYears` now functional).
- **255 tests passing** (30 new: 14 other income, 13 debts, 3 retirement discontinuity diagnostic).

**State at end of session:** Major feature additions deployed. Other income, debts, nested expenses, and lease UX all live. Shares surplus routing regression fixed.

### Session — 2026-03-21 (3)

**What was done:**
- **Bonds surplus routing fix** — surplus-mode assets (bonds, shares, other assets) are now auto-added to the engine's routing order if they're not already present. Previously, the UI auto-added them for display but didn't persist to `surplusRoutingOrder`, so the engine would skip them. This caused surplus to fall through to cash instead of funding bonds. Engine now mirrors UI's auto-add logic before the waterfall loop.
- **Cashflow detail table restructure** — asset drawdowns (super, shares, bonds, cash) removed from INCOME columns. New ASSETS section added between EXPENSES and NET showing per-asset balances year-by-year: Super A, Super B, Shares, Bonds, Other Assets, Cash, Debts, and Liquid Assets total. NET section trimmed to just Net Cashflow and Asset Drawdowns on the far right. Dynamic column visibility (only shows assets with non-trivial balances). Emerald green header for ASSETS group.
- 255 tests passing.

**State at end of session:** Both engine and UI issues resolved. Surplus now correctly routes to bonds when they're in surplus mode. Cashflow table clearly separates income/expenses/asset balances/net.

### Session — 2026-03-21 (4)

**What was done:**
- **Novated lease overhaul**: Added balloon/residual value, term years, and interest rate fields. Annual lease payment auto-calculated (upfront interest model). Lease payment breakdown panel shows financed amount, interest, and balloon due.
- **Pre-tax calc fix**: `pretaxPackageReduction` now correctly = `totalRunningCosts (lease payment + running costs) - ECM contribution`. Previously used `rawTaxableValue + runningCosts` which was wrong.
- **Month/year dates**: Lease start/end changed from year-only to month/year (`type="month"` input). Engine calculates `daysAvailable` per simulation year and pro-rates FBT taxable value for partial years. Backward compatible with legacy year-only data.
- **Other income auto-expand**: New income sources auto-expand on add, making once-off/dates/person attribution fields immediately visible.
- **Critical engine fix: shares absorb-all bug**: Shares with `annualContribution=0` in surplus mode were absorbing ALL remaining surplus, starving downstream destinations (bonds, other assets, cash). This caused: (a) bonds never receiving surplus despite being in routing order, (b) wild retirement age sensitivity (52→54 = -700k to +20M). Fix: shares with no target now pass through without absorbing. Retirement 52 vs 53 net worth difference now $368k (was millions).
- **Undefined guard**: `surplusRoutingOrder` fallback for legacy scenarios.
- **Full engine audit**: Comprehensive review of surplus routing, deficit path, balance updates, net worth calculation. All flows verified correct.
- 256 tests passing.

- **End-to-end model validation** — 22-test suite exercising a realistic dual-income household scenario through full lifecycle. Covers: mortgage offset waterfall, surplus routing priority, shares/bonds surplus/fixed contributions, super accumulation→pension phase transition, salary retirement cutoff, debt payoff timeline, other income active windows (consulting + one-off gift), novated lease FBT pro-rating for partial years, deficit detection with forced high expenses, retirement age proportionality (55 vs 57 net worth diff < 50%), NaN/Infinity guards across all snapshot fields, netCashflow = totalIncome − totalOutflows reconciliation, liquid assets consistency check. 278 total tests passing.

**State at end of session:** Engine surplus routing fundamentally fixed. Novated lease has full financial fields (balloon, term, rate). FBT pre-tax and pro-rating corrected. Full end-to-end test suite validates the model. Deployed to production.

---

### Session — 2026-03-21

**What was done:**
- **Investment bond contribution modes** — critical bug fix + feature. Bond annual contributions were previously applied internally without deducting from cashflow (free money). Now two modes:
  - **Fixed expense**: contribution deducted from cashflow as outflow each year, guaranteed regardless of surplus. Can create deficit if income insufficient.
  - **From surplus**: contribution funded from surplus waterfall; user sets priority alongside offset/shares/cash. No surplus = no contribution. Capped at 125% of prior year.
- **Maximise contribution toggle**: auto-ratchets at 125% of prior year's actual contribution each year. Warning shown in UI about cashflow erosion.
- **Engine changes**: `processBondYear` accepts `resolvedContribution` parameter; `simulationEngine.js` resolves contributions per mode before cashflow calc; fixed contributions in `totalOutflows`; surplus contributions in waterfall; `priorYearContribution` now tracks actual effective contribution (not configured amount).
- **UI**: BondForm has Fixed/Surplus toggle + Maximise checkbox. Surplus Strategy section auto-includes bonds when surplus-mode bonds exist.
- **Cashflow detail table**: new "Bond contrib" expense column.
- **211 tests passing** (16 new: 4 unit, 12 integration).
- **Unified contribution model** — generalized fixed/surplus + annual increase to ALL non-property investments (shares, bonds, other assets). Bond `maximiseContribution` replaced with generic `annualIncreaseRate` (capped at 25% for bonds). Shares surplus routing changed from "absorb all" to "up to target contribution". `OTHER_ASSETS` added to surplus destinations. Cashflow detail table shows shares/bonds/other contributions separately. Surplus Strategy UI auto-shows destinations for assets in surplus mode.
- **225 tests passing** (14 new unified contribution integration tests).

**State at end of session:** All non-property investment contributions properly accounted for in cashflow. Consistent model: user picks fixed (expense) or surplus (waterfall) per asset, sets an annual increase rate, and arranges surplus priority.

**Next session should start with:** Test unified contribution model in the live app. Verify shares/bonds/other assets all show correctly in cashflow table and surplus routing.

---

### Session — 2026-03-20 (3)

**What was done:**
- **Full codebase review** — identified critical bugs, code quality issues, and improvement opportunities across all engine, module, view, and utility files
- **Mortgage re-amortisation fix** — P&I repayment now uses fixed annuity from original loan terms instead of recalculating each year. Offset accounts now correctly accelerate mortgage payoff. Added `originalLoanAmount` and `originalLoanTermYears` to property schema with auto-population in HouseholdProfile. 5 new property tests.
- **Deficit break removed** — `if (isDeficit) break` removed from simulation engine. Simulation now runs to end-of-life through deficit years. Tracks `cumulativeDeficit`, `firstDeficitYear`, and `deficitYears` array. Cash buffer goes negative to represent unfunded shortfall.
- **Liquidity exhaustion warnings** — 3-tier alert system: (1) persistent red banner in Layout header on every page ("PLAN NOT VIABLE"), (2) large red warning card at top of Gap Dashboard and Projection with deficit details, (3) deficit rows red-highlighted with "!!" markers in all tables.
- **Birth year calculation fix** — sim end year now only considers persons with valid DOBs; graceful fallback when one/both are missing.
- **Super initialisation guard** — `superAccounts.find()` guarded against `undefined` to prevent silent crash.
- 195 unit tests passing (was 190). Build clean.

**State at end of session:** Four critical engine bugs fixed, prominent deficit UI warnings added. Model now runs full lifespan even through deficit years, mortgage offset works correctly, and users cannot miss a non-viable plan.

**Next session should start with:** End-to-end validation of Ross's base plan — confirm mortgage offset accelerates payoff, deficit warnings fire when expected, and charts tell a coherent story through to end-of-life.

---

### Session — 2026-03-20 (2)

**What was done:**
- **Gap Dashboard chart toggles**: three views (Breakdown / Liquidity / Cashflow) with pill-style toggle; Cashflow view added using ComposedChart (grouped bars for income vs outflows, net cashflow line)
- **Page guides**: collapsible "How this page works" guide added to all 5 main views (Gap, Projection, Impact Analyser, Household Profile, Assumptions)
- **Cashflow Detail table** added to Projection page — collapsible section, all income and expense streams year by year, grouped two-row sticky headers, sticky year column, real/nominal toggle, 5-yr step default with "show all" checkbox, deficit rows red, retirement year blue, auto-hides zero columns
- **Super pension phase bug** — `inPensionPhase` was triggered at retirement regardless of age; early retirees had super drawn down before preservation age (60). Fixed to require both `year >= retirementYear` AND `hasReachedPreservationAge(personAge)`. Regression test added.
- **Post-sale rental income leak** — `processPropertyYear` kept producing rental income and expenses in years after a sale because the property profile still had `annualRentalIncome`. Fixed with early return of all-zeros when `saleEvent.year < year`. Regression test added.
- **Shares drawdown missing from income** — `sharesAdjustment` was reducing share balances silently without contributing to `totalIncome`, making `netCashflow` look negative and `isDeficit` fire every year shares were drawn. `sharesDrawdown` now included in `totalIncome`; `isDeficit` now only fires when all sources exhausted. `sharesDrawdown` added to snapshot and Cashflow Detail table.
- **Net rental column** — renamed from `rentalIncome`; filter changed to `Math.abs > 500` so negatively geared properties show; negative values displayed in amber with accounting parentheses.
- **Sticky headers** — cashflow detail table container changed to `overflow-auto max-h-[480px]`; group headers `sticky top-0`, column headers `sticky top:33px`, year corner cell pins both axes.
- 190 unit tests passing throughout.

**State at end of session:** Core simulation accuracy issues resolved. Model now correctly locks super before 60, stops rental income after property sale, and accounts for shares drawdown as income. Cashflow Detail table provides the transparency needed to validate and explore the plan.

**Next session should start with:** End-to-end validation of Ross's base plan using the Cashflow Detail table, then partner gap phase labels.

---

### Session — 2026-03-20

**What was done:**
- **Investment bond drawdown bug fixed** — `simulationEngine.js` now uses a two-pass approach for bonds: growth-only pass at Step 8, deficit waterfall (cash → shares → tax-free bonds → pre-10yr bonds) at Step 10, then final bond pass with actual drawdown amounts. Bonds no longer compound indefinitely when the household is running a deficit.
- 188 unit tests still passing. Build clean.

**State at end of session:** Bond drawdown bug resolved. All previously identified critical issues now fixed.

**Next session should start with:** Partner-specific gap phase labels, then Impact Analyser wiring.

---

### Session — 2026-03-19

**What was done:**
- Set up classic PAT for git push (fine-grained PAT blocked git smart HTTP despite correct API permissions)
- **Gap Dashboard stress test wired**: expenses and return rate sliders now re-run simulation via `runSimulation` directly; viability badge, chart, table all reflect stressed scenario; Δ vs base column in table; reset link
- **Retirement age sliders** added to Gap Dashboard beneath runway chart — live simulation update
- **Bug fix**: `sharesResult.frankingRefund` was `undefined` (field doesn't exist on shares module) — was producing NaN across all cashflow fields; fixed to `taxAFinal.frankingRefund`
- **Bug fix**: property sale proceeds (`propertySaleProceeds`) were calculated but never added to `totalIncome` — sale windfall was silently dropped
- **Bug fix**: default share capital growth corrected from 8% to 4.5% — was double-counting the 3.5% dividend yield (total return was 11.5%, should be ~8%)
- **Charts improved**: cashflow chart now shows `totalOutflows` (inc. mortgage) not just living expenses; net surplus/deficit bar added
- **Liquidity table**: now annual (was every 5 years)
- **Net worth + Gap runway charts**: property shown as gross value; mortgage debt shown as negative red area below axis
- **Known critical bug identified**: investment bonds never draw down during deficits — always called with `drawdownNeeded: 0`; materially overstates liquid assets

**State at end of session:**
Several simulation bugs fixed. Charts now accurately represent income, outflows, and liabilities. Bond drawdown bug is critical and must be fixed first next session before any further feature work.

**Next session should start with:** Fix investment bond drawdown waterfall in `simulationEngine.js`.

---

### Session — 2026-03-18 (3)

**What was done:**
- Wrote 188 unit tests across all engines and modules. All passing.

**Next session should start with:** Gap Dashboard — inline stress test sliders + monthly cashflow table.

---

### Session — 2026-03-18 (2)

**What was done:**
- Built full `HouseholdProfile.jsx` — all input sections functional.

---

### Session — 2026-03-18

**What was done:**
- Reviewed full codebase state. Created `CLAUDE.md` and `docs/PROGRESS.md`.

---
