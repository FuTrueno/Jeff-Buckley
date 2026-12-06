# Jeff Buckley Tribute & Archive Collective — Assignment #3

## Technical Overview

In this project, HTML, CSS, and JavaScript work together through the Document Object Model (DOM) to turn a static three-page tribute site into an interactive booking, quotation, and validation application. Semantic HTML defines the page structure—navigation links, catalogue containers, quotation rows, and labelled form controls—while [style.css](style.css) applies a unified charcoal-and-brass responsive layout. JavaScript reads user events (`click`, `input`, `change`, `submit`, and `reset`) through `addEventListener`, queries elements with `getElementById` and `querySelector`, and updates `.textContent`, `.classList`, and `.style` dynamically without reloading the browser.

All three JavaScript placement methods appear intentionally across the project. Inline JavaScript appears exactly once in [index.html](index.html) as the `onclick="alert(...)"` welcome button handler. Embedded JavaScript also lives in [index.html](index.html) inside a `<script>` block that reads `ARCHIVE_CATALOGUE` from [data.js](data.js) and computes the total catalogue count, lowest PKR price, and highest PKR price at runtime rather than hardcoding figures in HTML. External JavaScript powers the interactive pages and standalone console script: [data.js](data.js) holds the shared data, [planner.js](planner.js) drives filtering, plan management, quotation math, and budget checks on [planner.html](planner.html), [registration.js](registration.js) validates and summarizes [registration.html](registration.html), and [loop-practice.js](loop-practice.js) demonstrates a guarded `do...while` loop in Node.

The core data structure in [data.js](data.js) is `ARCHIVE_CATALOGUE`, an array of 9 objects across `"Vinyl & Releases"`, `"Listening Sessions"`, and `"Workshops & Merch"`, each storing `id`, `name`, `category`, `price`, `capacity`, and `description`. In [planner.js](planner.js), `selectedPlan` maintains chosen line items with `quantity` properties. Key functions include `getFilteredCatalogue`, `addItemToPlan` (using `find()`, a `while` duplicate check, and `push()`), `removeItemFromPlan` (using `splice()`), `calculateQuotation` (using a `for` loop), and `parseBudgetInput`.

Parameters, return values, and local scope are illustrated cleanly in `calculateQuotation(planItems)`. It accepts `planItems` as a parameter, declares local variables (`subtotal`, `vinylUnits`, `discount`, `serviceCharge`, `vinylProtectionFee`, and `finalTotal`) scoped strictly inside the function, and returns an immutable summary object without mutating global DOM state.

Explicit numeric conversion prevents calculation and falsy bugs in both `parseBudgetInput` and `validateAge`. Because HTML inputs return strings and `Number("")` evaluates to `0`, `parseBudgetInput(rawText)` first trims whitespace and throws an error on empty strings before calling `Number(trimmed)`. This ensures `"0"` is accepted as a valid zero budget while `""`, `"-500"`, and `"abc"` are caught cleanly via `try...catch`.

With roll digit `R = 8`, the quotation applies a `13%` discount for three or more distinct items, a `PKR 260` service charge, and a custom **Archival Vinyl Protection Fee**: if total units from `"Vinyl & Releases"` reach `2` or more, a flat `PKR 350` insured packaging surcharge is added in Step 4.

One limitation of this front-end application is the absence of persistent storage or a backend database; refreshing the browser resets `selectedPlan` and submitted requests are displayed only as client-side summaries.

---

## Assistance Declaration

- **AI Assistance:** Used an AI coding assistant to structure and verify the HTML, CSS, JavaScript DOM logic, validation, and Markdown documentation.
- **Verification:** All `R = 8` business rules, DOM states, and manual calculations were reviewed and tested directly in browser and Node.js.
