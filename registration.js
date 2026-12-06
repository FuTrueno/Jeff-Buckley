/**
 * registration.js
 * External JavaScript for registration.html (Session Request Form).
 * Validates all fields using addEventListener only and renders confirmation
 * strictly via .textContent (never innerHTML for user-entered text).
 */

const MAX_COMMENT_LENGTH = 200;
const MIN_ALLOWED_AGE = 16;
const MAX_ALLOWED_AGE = 65;

const formEl = document.getElementById("registration-form");
const fullNameEl = document.getElementById("full-name");
const emailEl = document.getElementById("email");
const ageEl = document.getElementById("age");
const preferredDateEl = document.getElementById("preferred-date");
const sessionFocusEl = document.getElementById("session-focus");
const commentsEl = document.getElementById("comments");
const commentsCounterEl = document.getElementById("comments-counter");

const errorFullNameEl = document.getElementById("error-full-name");
const errorEmailEl = document.getElementById("error-email");
const errorAgeEl = document.getElementById("error-age");
const errorPreferredDateEl = document.getElementById("error-preferred-date");
const errorSessionFocusEl = document.getElementById("error-session-focus");
const errorAttendanceModeEl = document.getElementById("error-attendance-mode");
const errorInterestsEl = document.getElementById("error-interests");
const errorCommentsEl = document.getElementById("error-comments");

const confirmationBoxEl = document.getElementById("confirmation-box");
const confirmationSummaryEl = document.getElementById("confirmation-summary");

/**
 * Sets or clears an inline error message and invalid border styling for a field.
 * @param {HTMLElement|null} inputEl
 * @param {HTMLElement} errorEl
 * @param {string} message
 */
function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  if (inputEl) {
    if (message !== "") {
      inputEl.classList.add("is-invalid");
      inputEl.style.borderColor = "#e07a6f";
    } else {
      inputEl.classList.remove("is-invalid");
      inputEl.style.borderColor = "";
    }
  }
}

/**
 * Updates the live character counter below the comments textarea.
 */
function updateCharacterCounter() {
  const currentLength = commentsEl.value.length;
  commentsCounterEl.textContent = `${currentLength} / ${MAX_COMMENT_LENGTH} characters`;

  if (currentLength >= MAX_COMMENT_LENGTH) {
    commentsCounterEl.style.color = "#d8ad5e";
  } else {
    commentsCounterEl.style.color = "";
  }
}

/**
 * Validates that a name is non-empty after trimming whitespace.
 * @param {string} rawName
 * @returns {string} Error message or empty string if valid
 */
function validateFullName(rawName) {
  const trimmed = rawName.trim();
  if (trimmed.length === 0) {
    return "Full name is required and cannot be blank spaces.";
  }
  return "";
}

/**
 * Validates proper email format.
 * @param {string} rawEmail
 * @returns {string}
 */
function validateEmail(rawEmail) {
  const trimmed = rawEmail.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (trimmed.length === 0) {
    return "Email address is required.";
  }
  if (!emailPattern.test(trimmed)) {
    return "Enter a valid email address (for example: listener@example.com).";
  }
  return "";
}

/**
 * Validates numeric age between 16 and 65 inclusive using explicit Number() conversion.
 * @param {string} rawAge
 * @returns {string}
 */
function validateAge(rawAge) {
  const trimmed = rawAge.trim();
  if (trimmed === "") {
    return "Age is required.";
  }

  const parsedAge = Number(trimmed);
  if (
    Number.isNaN(parsedAge) ||
    !Number.isInteger(parsedAge) ||
    parsedAge < MIN_ALLOWED_AGE ||
    parsedAge > MAX_ALLOWED_AGE
  ) {
    return `Age must be a whole number between ${MIN_ALLOWED_AGE} and ${MAX_ALLOWED_AGE}.`;
  }
  return "";
}

/**
 * Validates preferred date is provided and is not earlier than today using Date.
 * Parses YYYY-MM-DD in local time to prevent UTC timezone day-shift bugs.
 * @param {string} rawDate
 * @returns {string}
 */
function validatePreferredDate(rawDate) {
  const trimmed = rawDate.trim();
  if (trimmed === "") {
    return "Preferred session date is required.";
  }

  const parts = trimmed.split("-");
  if (parts.length !== 3) {
    return "Enter a valid calendar date.";
  }

  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const selectedDate = new Date(year, monthIndex, day);

  if (
    Number.isNaN(selectedDate.getTime()) ||
    selectedDate.getFullYear() !== year ||
    selectedDate.getMonth() !== monthIndex ||
    selectedDate.getDate() !== day
  ) {
    return "Enter a valid calendar date.";
  }

  const now = new Date();
  const todayLocal = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (selectedDate.getTime() < todayLocal.getTime()) {
    return "Preferred date cannot be earlier than today.";
  }

  return "";
}

/**
 * Collects checked checkbox values for topics of interest using a for loop.
 * @returns {Array<string>}
 */
function getSelectedInterests() {
  const checkboxes = formEl.querySelectorAll('input[name="interests"]');
  const selected = [];

  for (let i = 0; i < checkboxes.length; i += 1) {
    if (checkboxes[i].checked) {
      selected.push(checkboxes[i].value);
    }
  }

  return selected;
}

/**
 * Renders the confirmation summary list safely using textContent only.
 * @param {Object} submission
 */
function renderConfirmationSummary(submission) {
  confirmationSummaryEl.textContent = "";

  const rows = [
    { label: "Full Name", value: submission.fullName },
    { label: "Email", value: submission.email },
    { label: "Age", value: String(submission.age) },
    { label: "Preferred Date", value: submission.preferredDate },
    { label: "Session Focus", value: submission.sessionFocus },
    { label: "Attendance Mode", value: submission.attendanceMode },
    { label: "Topics of Interest", value: submission.interests.join(", ") },
    {
      label: "Comments",
      value: submission.comments === "" ? "None provided" : submission.comments
    }
  ];

  for (let i = 0; i < rows.length; i += 1) {
    const li = document.createElement("li");
    const strong = document.createElement("strong");
    strong.textContent = `${rows[i].label}: `;
    const valueSpan = document.createElement("span");
    valueSpan.textContent = rows[i].value;

    li.appendChild(strong);
    li.appendChild(valueSpan);
    confirmationSummaryEl.appendChild(li);
  }

  confirmationBoxEl.hidden = false;
}

/**
 * Clears all inline errors and hides the confirmation summary box.
 */
function clearAllFeedback() {
  setFieldError(fullNameEl, errorFullNameEl, "");
  setFieldError(emailEl, errorEmailEl, "");
  setFieldError(ageEl, errorAgeEl, "");
  setFieldError(preferredDateEl, errorPreferredDateEl, "");
  setFieldError(sessionFocusEl, errorSessionFocusEl, "");
  setFieldError(null, errorAttendanceModeEl, "");
  setFieldError(null, errorInterestsEl, "");
  setFieldError(commentsEl, errorCommentsEl, "");

  confirmationSummaryEl.textContent = "";
  confirmationBoxEl.hidden = true;
}

/* Live character counter on comments input */
commentsEl.addEventListener("input", updateCharacterCounter);

/* Form submit validation */
formEl.addEventListener("submit", function handleFormSubmit(event) {
  event.preventDefault();

  let isFormValid = true;

  const nameError = validateFullName(fullNameEl.value);
  setFieldError(fullNameEl, errorFullNameEl, nameError);
  if (nameError !== "") isFormValid = false;

  const emailError = validateEmail(emailEl.value);
  setFieldError(emailEl, errorEmailEl, emailError);
  if (emailError !== "") isFormValid = false;

  const ageError = validateAge(ageEl.value);
  setFieldError(ageEl, errorAgeEl, ageError);
  if (ageError !== "") isFormValid = false;

  const dateError = validatePreferredDate(preferredDateEl.value);
  setFieldError(preferredDateEl, errorPreferredDateEl, dateError);
  if (dateError !== "") isFormValid = false;

  const focusValue = sessionFocusEl.value.trim();
  const focusError =
    focusValue === "" ? "Please select a favorite era or session focus." : "";
  setFieldError(sessionFocusEl, errorSessionFocusEl, focusError);
  if (focusError !== "") isFormValid = false;

  const checkedRadio = formEl.querySelector(
    'input[name="attendance_mode"]:checked'
  );
  const radioError =
    checkedRadio === null ? "Please choose an attendance or delivery mode." : "";
  setFieldError(null, errorAttendanceModeEl, radioError);
  if (radioError !== "") isFormValid = false;

  const selectedInterests = getSelectedInterests();
  const interestsError =
    selectedInterests.length === 0
      ? "Please select at least one topic of interest."
      : "";
  setFieldError(null, errorInterestsEl, interestsError);
  if (interestsError !== "") isFormValid = false;

  const commentsText = commentsEl.value.trim();
  const commentsError =
    commentsEl.value.length > MAX_COMMENT_LENGTH
      ? `Comments cannot exceed ${MAX_COMMENT_LENGTH} characters.`
      : "";
  setFieldError(commentsEl, errorCommentsEl, commentsError);
  if (commentsError !== "") isFormValid = false;

  if (!isFormValid) {
    confirmationBoxEl.hidden = true;
    confirmationSummaryEl.textContent = "";
    return;
  }

  renderConfirmationSummary({
    fullName: fullNameEl.value.trim(),
    email: emailEl.value.trim(),
    age: Number(ageEl.value.trim()),
    preferredDate: preferredDateEl.value.trim(),
    sessionFocus: focusValue,
    attendanceMode: checkedRadio.value,
    interests: selectedInterests,
    comments: commentsText
  });
});

/* Form reset clears errors, confirmation summary, and character counter */
formEl.addEventListener("reset", function handleFormReset() {
  clearAllFeedback();
  /* Wait until native reset finishes clearing field values before updating counter */
  window.setTimeout(updateCharacterCounter, 0);
});

updateCharacterCounter();
