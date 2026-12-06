# Design Note — Jeff Buckley Tribute & Archive Collective

## 1. Record Schema

### Catalogue Item Schema (`ARCHIVE_CATALOGUE` in `data.js`)

| Field | Type | Constraints / Notes |
|---|---|---|
| `id` | `string` | Unique identifier (e.g., `"vr-grace-180g"`) |
| `name` | `string` | Display title used in cards, plan rows, and case-insensitive search |
| `category` | `string` | One of `"Vinyl & Releases"`, `"Listening Sessions"`, or `"Workshops & Merch"` |
| `price` | `number` | Positive numeric unit cost in PKR (e.g., `6800`) |
| `capacity` | `number` | Positive integer representing stock/seat availability |
| `description` | `string` | Concise summary rendered inside each catalogue card |

### Selected Plan Entry Schema (`selectedPlan` in `planner.js`)

Each element pushed into `selectedPlan` stores:

```js
{
  id: string,
  name: string,
  category: string,
  price: number,
  capacity: number,
  quantity: number // Integer in [1, Math.min(capacity, 2 + R)] where R = 8 (max 10)
}
```

---

## 2. Pseudocode

### Adding an Item to the Plan

```text
FUNCTION addItemToPlan(itemId):
  catalogueItem = FIND item in ARCHIVE_CATALOGUE where item.id == itemId
  IF catalogueItem is not found:
    DISPLAY error feedback and RETURN

  maxAllowed = MIN(catalogueItem.capacity, 2 + R)   // With R = 8, 2 + R = 10

  index = 0
  existingEntry = NULL
  WHILE index < LENGTH(selectedPlan):
    IF selectedPlan[index].id == itemId:
      existingEntry = selectedPlan[index]
      BREAK
    index = index + 1

  IF existingEntry != NULL:
    IF existingEntry.quantity >= maxAllowed:
      DISPLAY "Maximum limit reached" feedback and RETURN
    existingEntry.quantity = existingEntry.quantity + 1
  ELSE:
    PUSH { id, name, category, price, capacity, quantity: 1 } INTO selectedPlan

  CALL renderPlan()
  CALL renderQuotationAndBudget()
END FUNCTION
```

### Calculating the Quotation (`R = 8`)

```text
FUNCTION calculateQuotation(planItems):
  distinctItems = LENGTH(planItems)
  IF distinctItems == 0:
    RETURN { subtotal: 0, discount: 0, serviceCharge: 0, vinylProtectionFee: 0, finalTotal: 0 }

  subtotal = 0
  vinylUnits = 0
  FOR i = 0 TO distinctItems - 1:
    subtotal = subtotal + (planItems[i].price * planItems[i].quantity)
    IF planItems[i].category == "Vinyl & Releases":
      vinylUnits = vinylUnits + planItems[i].quantity

  // Step 2: (5 + R)% = 13% discount only when 3+ distinct items are selected
  IF distinctItems >= 3:
    discount = subtotal * 0.13
  ELSE:
    discount = 0

  // Step 3: 100 + (20 * R) = PKR 260 once for any non-empty plan
  serviceCharge = 260

  // Step 4: Custom Business Rule — Archival Vinyl Protection Fee
  IF vinylUnits >= 2:
    vinylProtectionFee = 350
  ELSE:
    vinylProtectionFee = 0

  // Step 5: Final Total
  finalTotal = subtotal - discount + serviceCharge + vinylProtectionFee
  RETURN { distinctItems, vinylUnits, subtotal, discount, serviceCharge, vinylProtectionFee, finalTotal }
END FUNCTION
```

---

## 3. Custom Business Rule: Archival Vinyl Protection Fee

To reflect the real-world logistics of a music archive collective, `planner.js` enforces an **Archival Vinyl Protection Fee**: whenever a booking plan contains **2 or more total units** across the `"Vinyl & Releases"` category (whether 2 copies of one release or 1 unit each of two different releases), a flat **`PKR 350.00`** insured rigid-mailer and anti-static sleeve surcharge is added in Step 4 of the quotation. Single-release plans (`vinylUnits <= 1`) and session/workshop-only plans (`vinylUnits === 0`) incur `PKR 0.00`.

---

## 4. ASCII DOM Tree (`#quotation-panel` in `planner.html`)

```text
<section id="quotation-panel" class="panel">                  <-- Parent element
  ├── <h3 id="quotation-heading">                           <-- Child 1 (Sibling A of .quote-rows)
  │     └── #text: "Quotation Breakdown"                    <-- Text node
  ├── <div class="quote-rows">                              <-- Child 2 (Sibling B of <h3>)
  │     ├── <div class="quote-row is-muted">
  │     │     ├── <span> -> #text: "Distinct items selected"
  │     │     └── <span id="quote-distinct"> -> #text: "0"
  │     └── <div class="quote-row is-total">
  │           ├── <span> -> #text: "Final Total"
  │           └── <span id="quote-total"> -> #text: "PKR 0.00"
  ├── <p id="quote-rule-hint" class="rule-hint">            <-- Child 3
  └── <div class="budget-group">                            <-- Child 4
        ├── <label for="budget-input">
        ├── <div class="budget-input-row">
        │     └── <input id="budget-input" type="text">
        └── <div id="budget-status" class="budget-status">
```
