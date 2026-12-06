# Development Log — Assignment #3

## Development Stages

### Stage 1: Domain Adaptation & Shared Data Architecture
- Extended the Assignment #2 Jeff Buckley site into the **Jeff Buckley Tribute & Archive Collective**, keeping the dark charcoal (`#151515`), parchment cream (`#f1e9dc`), and muted brass (`#b8a98d`) visual system alongside `Cormorant Garamond` and `Inter` typography.
- Authored `data.js` with 9 original items across `"Vinyl & Releases"`, `"Listening Sessions"`, and `"Workshops & Merch"`, and wired `index.html` with an embedded `<script>` computing total count, lowest price, and highest price dynamically.

### Stage 2: Interactive Booking & Budget Planner (`planner.html`, `planner.js`)
- Built live search (trimmed, case-insensitive) and category filtering without mutating or losing `selectedPlan`.
- Implemented duplicate detection using a `while` loop, quantity bounds via `Math.min(item.capacity, 2 + R)` (`R = 8`), strict 5-step quotation calculations via a `for` loop, and `try...catch` budget validation treating `0` as valid.

### Stage 3: Validated Request Form & Console Script (`registration.html`, `registration.js`, `loop-practice.js`)
- Built client-side validation for full name, email, age (`16`–`65`), non-past `Date`, dropdown, radio group, checkbox group, and 200-character comment counter.
- Verified safe `.textContent` summary rendering and complete state cleanup on `reset`, plus created `loop-practice.js` to demonstrate a guarded `do...while` loop.

---

## Bug Entries

### Bug #1: `Number("")` Coercing Blank Budget Input to `0`
- **Symptom:** Clearing the budget field caused `Number("")` to evaluate to `0`, misclassifying an empty input as `"Over budget"` instead of an invalid blank input.
- **Root Cause:** Implicit/direct `Number(rawValue)` converts empty or whitespace-only strings to `0`.
- **Fix:** Added `if (rawText.trim() === "") throw new Error(...)` inside `parseBudgetInput()` before calling `Number(trimmed)`, allowing numeric `"0"` to pass cleanly while rejecting blank input.

### Bug #2: UTC Off-By-One Day Shift in `<input type="date">` Comparison
- **Symptom:** Constructing `new Date("2026-12-06")` parses an ISO string as UTC midnight, which can shift backward a calendar day in negative UTC offsets or fail equality against today's local time.
- **Root Cause:** Mixing UTC date parsing with local `new Date()` timestamps.
- **Fix:** Split `YYYY-MM-DD` strings into numeric year, month index, and day in `validatePreferredDate()` and compared local midnight `Date` instances via `.getTime()`.

---

## Design Decision

### Preserving the Assignment #2 Dark Editorial Palette Across Interactive Controls
- **Decision:** Rather than switching to a bright generic card layout for the planner, we extended the `#151515` canvas, `#1c1b19` panels, and `tabular-nums` alignment across all quotation rows, budget states, and form validation feedback.
- **Rationale:** Keeping one cohesive visual language ensures `index.html`, `planner.html`, and `registration.html` read as one unified collective website while maintaining clear contrast (`>= 4.5:1`) for status banners and inline errors.
