/**
 * planner.js
 * External JavaScript for planner.html (Booking & Budget Planner).
 * Uses addEventListener only (no inline event handlers).
 */

/* Business rule constants derived from R = 8 */
const DISCOUNT_RATE = (5 + ROLL_LAST_DIGIT) / 100; // 13% = 0.13
const SERVICE_CHARGE_FEE = 100 + 20 * ROLL_LAST_DIGIT; // PKR 260
const MAX_QUANTITY_BASE = 2 + ROLL_LAST_DIGIT; // 10
const VINYL_PROTECTION_FEE = 350; // Custom business rule: PKR 350 for >= 2 Vinyl units
const VINYL_CATEGORY_NAME = "Vinyl & Releases";

/* Application state: selected plan remains intact when catalogue filters change */
const selectedPlan = [];

/* DOM element references */
const searchInputEl = document.getElementById("search-input");
const categoryFilterEl = document.getElementById("category-filter");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const catalogueGridEl = document.getElementById("catalogue-grid");
const catalogueCountEl = document.getElementById("catalogue-count");
const catalogueEmptyEl = document.getElementById("catalogue-empty");

const planItemsEl = document.getElementById("plan-items");
const planEmptyEl = document.getElementById("plan-empty");
const planFeedbackEl = document.getElementById("plan-feedback");
const clearPlanBtn = document.getElementById("clear-plan-btn");

const quoteDistinctEl = document.getElementById("quote-distinct");
const quoteSubtotalEl = document.getElementById("quote-subtotal");
const quoteDiscountEl = document.getElementById("quote-discount");
const quoteServiceEl = document.getElementById("quote-service");
const quoteVinylFeeEl = document.getElementById("quote-vinyl-fee");
const quoteTotalEl = document.getElementById("quote-total");
const quoteRuleHintEl = document.getElementById("quote-rule-hint");

const budgetInputEl = document.getElementById("budget-input");
const budgetStatusEl = document.getElementById("budget-status");

/**
 * Formats a numeric amount into a display PKR string with 2 decimal places.
 * Internal calculations remain numeric; formatting happens only at display time.
 * @param {number} amount
 * @returns {string}
 */
function formatPKR(amount) {
  return `PKR ${Number(amount).toFixed(2)}`;
}

/**
 * Computes the maximum selectable quantity for a catalogue item:
 * Math.min(item.capacity, 2 + R).
 * @param {Object} item
 * @returns {number}
 */
function getMaxAllowedQuantity(item) {
  return Math.min(Number(item.capacity), MAX_QUANTITY_BASE);
}

/**
 * Displays a temporary or contextual status message in the plan feedback banner.
 * @param {string} message
 * @param {boolean} isError
 */
function showPlanFeedback(message, isError) {
  planFeedbackEl.textContent = message;
  planFeedbackEl.classList.remove("is-error", "is-ok");
  planFeedbackEl.classList.add(isError ? "is-error" : "is-ok");
  planFeedbackEl.hidden = false;
}

/**
 * Hides the plan feedback banner.
 */
function clearPlanFeedback() {
  planFeedbackEl.textContent = "";
  planFeedbackEl.classList.remove("is-error", "is-ok");
  planFeedbackEl.hidden = true;
}

/**
 * Filters ARCHIVE_CATALOGUE by trimmed case-insensitive name search and category.
 * Uses Array.prototype.filter().
 * @param {string} searchText
 * @param {string} selectedCategory
 * @returns {Array<Object>}
 */
function getFilteredCatalogue(searchText, selectedCategory) {
  const normalizedQuery = searchText.trim().toLowerCase();

  return ARCHIVE_CATALOGUE.filter(function matchesFilters(item) {
    const matchesName =
      normalizedQuery === "" ||
      item.name.toLowerCase().indexOf(normalizedQuery) !== -1;
    const matchesCategory =
      selectedCategory === "all" || item.category === selectedCategory;
    return matchesName && matchesCategory;
  });
}

/**
 * Renders the filtered catalogue cards into #catalogue-grid using a for loop.
 */
function renderCatalogue() {
  const filteredItems = getFilteredCatalogue(
    searchInputEl.value,
    categoryFilterEl.value
  );

  catalogueGridEl.textContent = "";
  catalogueCountEl.textContent =
    filteredItems.length === 1
      ? "1 item shown"
      : `${filteredItems.length} items shown`;

  if (filteredItems.length === 0) {
    catalogueEmptyEl.hidden = false;
    return;
  }

  catalogueEmptyEl.hidden = true;

  for (let i = 0; i < filteredItems.length; i += 1) {
    const item = filteredItems[i];
    const maxAllowed = getMaxAllowedQuantity(item);

    const card = document.createElement("article");
    card.className = "catalogue-card";

    const topBody = document.createElement("div");

    const badge = document.createElement("span");
    badge.className = "category-tag";
    badge.textContent = item.category;

    const title = document.createElement("h4");
    title.textContent = item.name;

    const desc = document.createElement("p");
    desc.textContent = item.description;

    topBody.appendChild(badge);
    topBody.appendChild(title);
    topBody.appendChild(desc);

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const meta = document.createElement("div");
    meta.className = "card-meta";

    const priceEl = document.createElement("span");
    priceEl.className = "price-tag tabular-nums";
    priceEl.textContent = formatPKR(item.price);

    const capEl = document.createElement("span");
    capEl.className = "capacity-tag tabular-nums";
    capEl.textContent = `Max ${maxAllowed} (cap ${item.capacity})`;

    meta.appendChild(priceEl);
    meta.appendChild(capEl);

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn-primary";
    addBtn.textContent = "Add to Plan";
    addBtn.addEventListener("click", function handleAddClick() {
      addItemToPlan(item.id);
    });

    footer.appendChild(meta);
    footer.appendChild(addBtn);

    card.appendChild(topBody);
    card.appendChild(footer);
    catalogueGridEl.appendChild(card);
  }
}

/**
 * Adds a catalogue item to selectedPlan or increments its quantity if already present.
 * Uses Array.prototype.find(), a while loop for duplicate detection, and Array.prototype.push().
 * @param {string} itemId
 */
function addItemToPlan(itemId) {
  const catalogueItem = ARCHIVE_CATALOGUE.find(function byId(entry) {
    return entry.id === itemId;
  });

  if (!catalogueItem) {
    showPlanFeedback("Selected item could not be found in the catalogue.", true);
    return;
  }

  const maxAllowed = getMaxAllowedQuantity(catalogueItem);

  /* Required while loop: search selectedPlan for an existing matching ID */
  let searchIndex = 0;
  let existingPlanEntry = null;
  while (searchIndex < selectedPlan.length) {
    if (selectedPlan[searchIndex].id === itemId) {
      existingPlanEntry = selectedPlan[searchIndex];
      break;
    }
    searchIndex += 1;
  }

  if (existingPlanEntry !== null) {
    if (existingPlanEntry.quantity >= maxAllowed) {
      showPlanFeedback(
        `Maximum limit reached for "${catalogueItem.name}" (${maxAllowed} units allowed).`,
        true
      );
      return;
    }
    existingPlanEntry.quantity += 1;
    showPlanFeedback(
      `Updated "${catalogueItem.name}" quantity to ${existingPlanEntry.quantity}.`,
      false
    );
  } else {
    selectedPlan.push({
      id: catalogueItem.id,
      name: catalogueItem.name,
      category: catalogueItem.category,
      price: Number(catalogueItem.price),
      capacity: Number(catalogueItem.capacity),
      quantity: 1
    });
    showPlanFeedback(`Added "${catalogueItem.name}" to your plan.`, false);
  }

  renderPlan();
  renderQuotationAndBudget();
}

/**
 * Updates an item's quantity in selectedPlan using explicit Number() validation
 * and throw / try...catch error handling.
 * @param {string} itemId
 * @param {string|number} rawQuantity
 */
function updateItemQuantity(itemId, rawQuantity) {
  let targetIndex = -1;
  for (let i = 0; i < selectedPlan.length; i += 1) {
    if (selectedPlan[i].id === itemId) {
      targetIndex = i;
      break;
    }
  }

  if (targetIndex === -1) {
    return;
  }

  const planEntry = selectedPlan[targetIndex];
  const maxAllowed = getMaxAllowedQuantity(planEntry);

  try {
    const textValue = String(rawQuantity).trim();
    if (textValue === "") {
      throw new Error("Quantity cannot be blank.");
    }

    const parsedQty = Number(textValue);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      throw new Error("Quantity must be a whole number of at least 1.");
    }

    if (parsedQty > maxAllowed) {
      throw new Error(
        `Maximum allowed for "${planEntry.name}" is ${maxAllowed} units.`
      );
    }

    planEntry.quantity = parsedQty;
    clearPlanFeedback();
  } catch (error) {
    showPlanFeedback(error.message, true);
  }

  renderPlan();
  renderQuotationAndBudget();
}

/**
 * Removes an item from selectedPlan by index using Array.prototype.splice().
 * @param {string} itemId
 */
function removeItemFromPlan(itemId) {
  for (let i = 0; i < selectedPlan.length; i += 1) {
    if (selectedPlan[i].id === itemId) {
      const removed = selectedPlan.splice(i, 1)[0];
      showPlanFeedback(`Removed "${removed.name}" from your plan.`, false);
      break;
    }
  }

  renderPlan();
  renderQuotationAndBudget();
}

/**
 * Renders the selected plan rows and attaches event listeners without inline handlers.
 */
function renderPlan() {
  planItemsEl.textContent = "";

  if (selectedPlan.length === 0) {
    planEmptyEl.hidden = false;
    clearPlanBtn.disabled = true;
    return;
  }

  planEmptyEl.hidden = true;
  clearPlanBtn.disabled = false;

  for (let i = 0; i < selectedPlan.length; i += 1) {
    const entry = selectedPlan[i];
    const maxAllowed = getMaxAllowedQuantity(entry);
    const lineCost = entry.price * entry.quantity;

    const row = document.createElement("div");
    row.className = "plan-row";

    const top = document.createElement("div");
    top.className = "plan-row-top";

    const info = document.createElement("div");
    const title = document.createElement("div");
    title.className = "plan-row-title";
    title.textContent = entry.name;

    const sub = document.createElement("div");
    sub.className = "plan-row-sub tabular-nums";
    sub.textContent = `${formatPKR(entry.price)} each · Max ${maxAllowed}`;

    info.appendChild(title);
    info.appendChild(sub);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "btn-danger btn-sm";
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", function handleRemove() {
      removeItemFromPlan(entry.id);
    });

    top.appendChild(info);
    top.appendChild(removeBtn);

    const controls = document.createElement("div");
    controls.className = "plan-row-controls";

    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className = "btn-secondary btn-sm";
    decBtn.textContent = "−";
    decBtn.setAttribute("aria-label", `Decrease quantity of ${entry.name}`);
    decBtn.disabled = entry.quantity <= 1;
    decBtn.addEventListener("click", function handleDecrement() {
      updateItemQuantity(entry.id, entry.quantity - 1);
    });

    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.className = "qty-input tabular-nums";
    qtyInput.min = "1";
    qtyInput.max = String(maxAllowed);
    qtyInput.value = String(entry.quantity);
    qtyInput.setAttribute("aria-label", `Quantity for ${entry.name}`);
    qtyInput.addEventListener("change", function handleQtyChange() {
      updateItemQuantity(entry.id, qtyInput.value);
    });

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className = "btn-secondary btn-sm";
    incBtn.textContent = "+";
    incBtn.setAttribute("aria-label", `Increase quantity of ${entry.name}`);
    incBtn.disabled = entry.quantity >= maxAllowed;
    incBtn.addEventListener("click", function handleIncrement() {
      updateItemQuantity(entry.id, entry.quantity + 1);
    });

    stepper.appendChild(decBtn);
    stepper.appendChild(qtyInput);
    stepper.appendChild(incBtn);

    const lineTotalEl = document.createElement("span");
    lineTotalEl.className = "line-total tabular-nums";
    lineTotalEl.textContent = formatPKR(lineCost);

    controls.appendChild(stepper);
    controls.appendChild(lineTotalEl);

    row.appendChild(top);
    row.appendChild(controls);
    planItemsEl.appendChild(row);
  }
}

/**
 * Calculates the quotation in strict order using a for loop:
 * 1. Subtotal = sum of (price * quantity)
 * 2. Discount = 13% of subtotal if distinctItems >= 3, else 0
 * 3. Service charge = PKR 260 if plan is non-empty, else 0
 * 4. Archival Vinyl Protection Fee = PKR 350 if total Vinyl & Releases units >= 2, else 0
 * 5. Final Total = Subtotal - Discount + Service Charge + Vinyl Fee
 * @param {Array<Object>} planItems
 * @returns {Object}
 */
function calculateQuotation(planItems) {
  const distinctItems = planItems.length;

  if (distinctItems === 0) {
    return {
      distinctItems: 0,
      vinylUnits: 0,
      subtotal: 0,
      discount: 0,
      serviceCharge: 0,
      vinylProtectionFee: 0,
      finalTotal: 0
    };
  }

  let subtotal = 0;
  let vinylUnits = 0;

  for (let i = 0; i < planItems.length; i += 1) {
    const entry = planItems[i];
    subtotal += Number(entry.price) * Number(entry.quantity);
    if (entry.category === VINYL_CATEGORY_NAME) {
      vinylUnits += Number(entry.quantity);
    }
  }

  const discount = distinctItems >= 3 ? subtotal * DISCOUNT_RATE : 0;
  const serviceCharge = SERVICE_CHARGE_FEE;
  const vinylProtectionFee = vinylUnits >= 2 ? VINYL_PROTECTION_FEE : 0;
  const finalTotal =
    subtotal - discount + serviceCharge + vinylProtectionFee;

  return {
    distinctItems,
    vinylUnits,
    subtotal,
    discount,
    serviceCharge,
    vinylProtectionFee,
    finalTotal
  };
}

/**
 * Parses and validates the budget input string using explicit Number() conversion.
 * Checks empty/whitespace BEFORE Number() so numeric 0 is treated as valid, not empty.
 * Throws descriptive errors for invalid inputs.
 * @param {string} rawText
 * @returns {number}
 */
function parseBudgetInput(rawText) {
  const trimmed = rawText.trim();

  /* Guard against blank string before Number() because Number("") evaluates to 0 */
  if (trimmed === "") {
    throw new Error(
      "Enter a numeric budget (0 or higher) to compare against your plan total."
    );
  }

  const numericBudget = Number(trimmed);
  if (Number.isNaN(numericBudget) || !Number.isFinite(numericBudget)) {
    throw new Error(
      "Invalid budget input. Enter a valid number such as 0, 5000, or 15000."
    );
  }

  if (numericBudget < 0) {
    throw new Error(
      "Invalid budget input. Budget cannot be negative (enter 0 or higher)."
    );
  }

  return numericBudget;
}

/**
 * Compares the parsed numeric budget against finalTotal and updates DOM via .classList and .style.
 * @param {number} finalTotal
 */
function evaluateBudget(finalTotal) {
  budgetStatusEl.classList.remove(
    "status-within",
    "status-exact",
    "status-over",
    "status-invalid"
  );

  try {
    const budgetValue = parseBudgetInput(budgetInputEl.value);

    /* Explicit check keeps numeric 0 valid rather than falling into falsy traps */
    const roundedBudget = Number(budgetValue.toFixed(2));
    const roundedTotal = Number(finalTotal.toFixed(2));

    if (roundedBudget > roundedTotal) {
      const remaining = roundedBudget - roundedTotal;
      budgetStatusEl.textContent = `Within budget — ${formatPKR(remaining)} remaining.`;
      budgetStatusEl.classList.add("status-within");
      budgetStatusEl.style.borderColor = "#7eb58d";
    } else if (roundedBudget === roundedTotal) {
      budgetStatusEl.textContent =
        "Exactly on budget — PKR 0.00 remaining.";
      budgetStatusEl.classList.add("status-exact");
      budgetStatusEl.style.borderColor = "#d8ad5e";
    } else {
      const exceeded = roundedTotal - roundedBudget;
      budgetStatusEl.textContent = `Over budget by ${formatPKR(exceeded)}.`;
      budgetStatusEl.classList.add("status-over");
      budgetStatusEl.style.borderColor = "#e07a6f";
    }
  } catch (error) {
    budgetStatusEl.textContent = error.message;
    budgetStatusEl.classList.add("status-invalid");
    budgetStatusEl.style.borderColor = "#e07a6f";
  }
}

/**
 * Updates quotation UI fields and triggers budget evaluation.
 */
function renderQuotationAndBudget() {
  const quote = calculateQuotation(selectedPlan);

  quoteDistinctEl.textContent = String(quote.distinctItems);
  quoteSubtotalEl.textContent = formatPKR(quote.subtotal);
  quoteDiscountEl.textContent =
    quote.discount > 0 ? `- ${formatPKR(quote.discount)}` : formatPKR(0);
  quoteServiceEl.textContent = formatPKR(quote.serviceCharge);
  quoteVinylFeeEl.textContent = formatPKR(quote.vinylProtectionFee);
  quoteTotalEl.textContent = formatPKR(quote.finalTotal);

  if (quote.distinctItems === 0) {
    quoteRuleHintEl.textContent =
      "Add items to calculate your quotation. Select 3 distinct items for the 13% discount.";
  } else if (quote.distinctItems < 3) {
    const needed = 3 - quote.distinctItems;
    const vinylNote =
      quote.vinylUnits >= 2
        ? "Archival Vinyl Protection Fee (PKR 350.00) applied."
        : "Archival Vinyl Protection Fee not triggered (< 2 vinyl units).";
    quoteRuleHintEl.textContent = `Add ${needed} more distinct item${needed === 1 ? "" : "s"} to unlock the 13% discount. ${vinylNote}`;
  } else {
    const vinylNote =
      quote.vinylUnits >= 2
        ? "Archival Vinyl Protection Fee (PKR 350.00) applied for 2+ Vinyl & Releases units."
        : "Archival Vinyl Protection Fee not triggered (< 2 vinyl units).";
    quoteRuleHintEl.textContent = `13% multi-item discount active (${quote.distinctItems} distinct items). ${vinylNote}`;
  }

  evaluateBudget(quote.finalTotal);
}

/* Event listeners (no inline HTML handlers) */
searchInputEl.addEventListener("input", renderCatalogue);
categoryFilterEl.addEventListener("change", renderCatalogue);

resetFiltersBtn.addEventListener("click", function handleResetFilters() {
  searchInputEl.value = "";
  categoryFilterEl.value = "all";
  renderCatalogue();
});

clearPlanBtn.addEventListener("click", function handleClearPlan() {
  if (selectedPlan.length === 0) {
    return;
  }

  const confirmed = window.confirm(
    "Clear all selected items from your booking plan?"
  );
  if (confirmed) {
    selectedPlan.splice(0, selectedPlan.length);
    showPlanFeedback("Your booking plan has been cleared.", false);
    renderPlan();
    renderQuotationAndBudget();
  }
});

budgetInputEl.addEventListener("input", function handleBudgetInput() {
  const quote = calculateQuotation(selectedPlan);
  evaluateBudget(quote.finalTotal);
});

/* Initial render */
renderCatalogue();
renderPlan();
renderQuotationAndBudget();
