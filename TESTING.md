# Testing & Verification — Jeff Buckley Tribute & Archive Collective

Roll Number Last Digit: **`R = 8`**
- Discount rate: `(5 + 8)% = 13%` when `distinctItems >= 3`
- Service charge: `PKR 100 + (20 * 8) = PKR 260.00` on any non-empty plan
- Max quantity per item: `Math.min(item.capacity, 2 + 8) = Math.min(item.capacity, 10)`
- Custom rule: `PKR 350.00` Archival Vinyl Protection Fee when total `"Vinyl & Releases"` units `>= 2`

---

## 1. Test Cases (14 Cases)

| ID | Area | Action / Input | Expected Output |
|---|---|---|---|
| TC-01 | Empty Plan | Load `planner.html` with no items added. | Plan shows empty-state prompt; `Distinct items = 0`; Subtotal, Discount, Service Charge, Vinyl Protection Fee, and Final Total all display `PKR 0.00`. |
| TC-02 | Duplicate Item Prevention | Click **Add to Plan** twice on *Grace (1994) 180g Archival Vinyl LP*. | Only one row appears in the selected plan; quantity increments from `1` to `2` and line cost updates from `PKR 6800.00` to `PKR 13600.00`. |
| TC-03 | Capacity-Bound Max Quantity | Increase *Sketches for My Sweetheart Gatefold LP* (`capacity: 6`) to `6`. | `Math.min(6, 10) = 6`. Quantity stops at `6` and the `+` button becomes disabled. |
| TC-04 | Roll-Bound Max Quantity & Over-Limit Attempt | Set *Grace Full-Album Hi-Fi Listening Room* (`capacity: 14`) quantity input to `11`. | `Math.min(14, 10) = 10`. `try...catch` catches thrown error, displays `"Maximum limit..."` / `"Maximum allowed... is 10 units"`, and keeps quantity valid. |
| TC-05 | 2 vs 3 Distinct Items Discount | Add 2 distinct items, check discount; then add a 3rd distinct item. | With 2 items, Discount = `PKR 0.00`. With 3 items, 13% discount is applied to Subtotal. |
| TC-06 | Removing Item Below 3 Distinct Items | From a 3-item plan, click **Remove** on one item. | Distinct count drops to `2`; Discount immediately recalculates to `PKR 0.00`. |
| TC-07 | Custom Rule (Archival Vinyl Protection Fee) | Add 1 unit of a `"Vinyl & Releases"` item, then add a 2nd unit (same or different vinyl item). | At 1 vinyl unit, fee = `PKR 0.00`. At `>= 2` vinyl units, fee = `PKR 350.00` is added to Final Total. |
| TC-08 | Mixed-Case Search + Category Filter | Type `"  gRaCe  "` in Search and select `"Listening Sessions"` in Category. | Trimmed case-insensitive search + category filter displays only *Grace Full-Album Hi-Fi Listening Room*, while keeping `selectedPlan` intact. |
| TC-09 | No-Match Search & Reset Filters | Type `"zzzzz"` in Search, then click **Reset Filters**. | No-match empty message appears; clicking **Reset Filters** clears inputs and restores all 9 items without altering `selectedPlan`. |
| TC-10 | Budget Equal to Final Total | Build a plan totaling `PKR 13560.00` and enter `13560` in Budget. | Budget status shows `"Exactly on budget — PKR 0.00 remaining."` with `.status-exact` class and `#d8ad5e` border. |
| TC-11 | Blank, `0`, Negative & Non-Numeric Budget | Enter `""`, `"0"`, `"-500"`, and `"abc"` in Budget input with a non-empty plan. | `"0"` is treated as valid numeric `0` (`"Over budget by PKR ..."`). `""`, `"-500"`, and `"abc"` trigger `throw`/`try...catch` and show `.status-invalid` message. |
| TC-12 | Clear Plan `confirm()` Cancel & Accept | Click **Clear Plan** and press **Cancel**; repeat and press **OK**. | Cancelling leaves `selectedPlan` and quotation untouched. Confirming empties `selectedPlan` and resets totals to `PKR 0.00`. |
| TC-13 | Invalid Form Submission | Submit `registration.html` with `"   "` name, `"bad-email"`, age `15`, yesterday's date, unselected dropdown/radio/checkbox. | Page does not reload; inline error messages appear beside each invalid field; confirmation box stays hidden. |
| TC-14 | Valid Form Submission & Reset | Fill valid inputs (e.g., age `22`, today/future date, 1 radio, 2 checkboxes, 45-char comment), click **Submit Request**, then **Reset Form**. | Confirmation box renders safely via `.textContent`. Clicking **Reset Form** clears inputs, errors, confirmation summary, and resets counter to `0 / 200 characters`. |

---

## 2. Step-by-Step Manual Quotation Calculations (`R = 8`)

### Calculation A: Discount + Custom Vinyl Fee Both Triggered

**Selected Items:**
1. *Grace (1994) 180g Archival Vinyl LP* (`Vinyl & Releases`): `6800 x 1 = PKR 6800.00`
2. *Live at Sin-e (Legacy Edition) Set* (`Vinyl & Releases`): `3400 x 1 = PKR 3400.00`
3. *Grace Full-Album Hi-Fi Listening Room* (`Listening Sessions`): `1800 x 2 = PKR 3600.00`

**Step-by-Step Breakdown:**
1. **Subtotal:** `6800.00 + 3400.00 + 3600.00 = PKR 13800.00`
2. **Discount (`13%` if `distinctItems >= 3`):** `distinctItems = 3 >= 3` -> `13800.00 * 0.13 = PKR 1794.00`
3. **Service Charge (`100 + 20 * 8`):** Plan is non-empty -> `PKR 260.00`
4. **Archival Vinyl Protection Fee:** `vinylUnits = 1 + 1 = 2 >= 2` -> `PKR 350.00`
5. **Final Total:** `13800.00 - 1794.00 + 260.00 + 350.00 = PKR 12616.00`

### Calculation B: Below Discount Threshold & Below Vinyl Fee Threshold

**Selected Items:**
1. *Sketches for My Sweetheart Gatefold LP* (`Vinyl & Releases`): `7500 x 1 = PKR 7500.00`
2. *Open-Tuning & Telecaster Tone Workshop* (`Workshops & Merch`): `2900 x 2 = PKR 5800.00`

**Step-by-Step Breakdown:**
1. **Subtotal:** `7500.00 + 5800.00 = PKR 13300.00`
2. **Discount (`13%` if `distinctItems >= 3`):** `distinctItems = 2 < 3` -> `PKR 0.00`
3. **Service Charge (`100 + 20 * 8`):** Plan is non-empty -> `PKR 260.00`
4. **Archival Vinyl Protection Fee:** `vinylUnits = 1 < 2` -> `PKR 0.00`
5. **Final Total:** `13300.00 - 0.00 + 260.00 + 0.00 = PKR 13560.00`
