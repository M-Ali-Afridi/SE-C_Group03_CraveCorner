/* ==========================================================================
   Crave Corner - Contact Us & Location Script (js/contact.js)
   Renders the Get in Touch card with live Islamabad open/closed status,
   sets the Google Maps directions link, and validates the contact form.
   ========================================================================== */

"use strict";

/* Restaurant contact details displayed in the Get in Touch card */
const CONTACT = {
  address: "Islamabad, Pakistan",
  phone: "0300-1234567",
  email: "hello@cravecorner.com"
};

/* Daily opening hours (11:00 AM to 12:00 AM / midnight) */
const HOURS = {
  openHour: 11,
  closeHour: 24,
  label: "11:00 AM - 12:00 AM, every day"
};

/* Time zone used for calculating whether the restaurant is currently open */
const TIME_ZONE = "Asia/Karachi";

/* Validation and status messages */
const MESSAGES = {
  nameRequired: "Please enter your full name.",
  nameLength: "Full name must be between 3 and 50 characters.",
  namePattern: "Full name may only contain letters, spaces, apostrophes, hyphens and full stops.",
  emailRequired: "Please enter your email address.",
  emailInvalid: "Please enter a valid email address.",
  messageRequired: "Please enter your message.",
  messageMinLength: "Message must be at least 10 characters.",
  looksGood: "Looks good",
  statusOpen: "Open Now",
  statusClosed: "Closed Now - opens at 11:00 AM"
};

(function () {
  var fieldTouched = {
    name: false,
    email: false,
    message: false
  };

  /**
   * Returns the current hour (0-23) in Asia/Karachi using Intl.DateTimeFormat.
   */
  function getCurrentHourInKarachi() {
    var formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      hour: "numeric",
      hourCycle: "h23"
    });
    return parseInt(formatter.format(new Date()), 10);
  }

  /**
   * Updates the live Open Now / Closed Now status dot and label.
   */
  function updateOpenStatus() {
    var dotEl = document.getElementById("contactStatusDot");
    var textEl = document.getElementById("contactStatusText");
    if (!dotEl || !textEl) {
      return;
    }

    var currentHour = getCurrentHourInKarachi();
    var isOpen = currentHour >= HOURS.openHour && currentHour < HOURS.closeHour;

    dotEl.classList.remove("cc-contact-status-dot-open", "cc-contact-status-dot-closed");
    dotEl.classList.add(isOpen ? "cc-contact-status-dot-open" : "cc-contact-status-dot-closed");
    textEl.textContent = isOpen ? MESSAGES.statusOpen : MESSAGES.statusClosed;
  }

  /**
   * Helper to build one labelled row inside the Get in Touch card.
   */
  function createInfoRow(labelText, valueNode) {
    var row = document.createElement("div");
    row.className = "cc-contact-info-row";

    var label = document.createElement("span");
    label.className = "cc-contact-info-label";
    label.textContent = labelText;

    row.appendChild(label);
    row.appendChild(valueNode);
    return row;
  }

  /**
   * Renders the Get in Touch card from CONTACT and HOURS constants.
   */
  function renderContactInfoCard() {
    var container = document.getElementById("contactInfoCard");
    if (!container) {
      return;
    }

    var heading = document.createElement("h2");
    heading.id = "contactInfoHeading";
    heading.className = "cc-contact-card-heading";
    heading.textContent = "Get in Touch";

    var list = document.createElement("div");
    list.className = "cc-contact-info-list";

    /* Address row */
    var addressVal = document.createElement("p");
    addressVal.className = "cc-contact-info-value";
    addressVal.textContent = CONTACT.address;
    list.appendChild(createInfoRow("Address", addressVal));

    /* Phone row with tel: link */
    var phoneWrap = document.createElement("p");
    phoneWrap.className = "cc-contact-info-value";
    var phoneLink = document.createElement("a");
    phoneLink.href = "tel:" + CONTACT.phone.replace(/-/g, "");
    phoneLink.className = "cc-contact-link";
    phoneLink.textContent = CONTACT.phone;
    phoneWrap.appendChild(phoneLink);
    list.appendChild(createInfoRow("Phone", phoneWrap));

    /* Email row with mailto: link */
    var emailWrap = document.createElement("p");
    emailWrap.className = "cc-contact-info-value";
    var emailLink = document.createElement("a");
    emailLink.href = "mailto:" + CONTACT.email;
    emailLink.className = "cc-contact-link";
    emailLink.textContent = CONTACT.email;
    emailWrap.appendChild(emailLink);
    list.appendChild(createInfoRow("Email", emailWrap));

    /* Opening Hours row */
    var hoursVal = document.createElement("p");
    hoursVal.className = "cc-contact-info-value";
    hoursVal.textContent = HOURS.label;
    list.appendChild(createInfoRow("Opening Hours", hoursVal));

    /* Live Open/Closed status line */
    var statusWrap = document.createElement("div");
    statusWrap.className = "cc-contact-status";
    statusWrap.setAttribute("aria-live", "polite");

    var statusDot = document.createElement("span");
    statusDot.id = "contactStatusDot";
    statusDot.className = "cc-contact-status-dot";
    statusDot.setAttribute("aria-hidden", "true");

    var statusText = document.createElement("span");
    statusText.id = "contactStatusText";

    statusWrap.appendChild(statusDot);
    statusWrap.appendChild(statusText);

    container.appendChild(heading);
    container.appendChild(list);
    container.appendChild(statusWrap);

    updateOpenStatus();
    setInterval(updateOpenStatus, 60000);
  }

  /**
   * Sets the Get Directions button URL using the restaurant address.
   */
  function initDirectionsLink() {
    var directionsBtn = document.getElementById("getDirectionsBtn");
    if (!directionsBtn) {
      return;
    }

    directionsBtn.href =
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent("Crave Corner, " + CONTACT.address);
  }

  /**
   * Shows an inline validation error for a field and updates ARIA attributes.
   */
  function showFieldError(field, errorId, validId, message) {
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    field.classList.add("cc-contact-input-error");
    field.classList.remove("cc-contact-input-valid");
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", errorId);

    if (errEl) {
      errEl.textContent = message;
      errEl.classList.remove("d-none");
    }
    if (valEl) {
      valEl.classList.add("d-none");
    }
  }

  /**
   * Marks a field as valid, shows "Looks good", and updates ARIA attributes.
   */
  function showFieldValid(field, errorId, validId) {
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    field.classList.remove("cc-contact-input-error");
    field.classList.add("cc-contact-input-valid");
    field.setAttribute("aria-invalid", "false");
    field.setAttribute("aria-describedby", validId);

    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("d-none");
    }
    if (valEl) {
      valEl.textContent = MESSAGES.looksGood;
      valEl.classList.remove("d-none");
    }
  }

  /**
   * Clears all validation styling and ARIA attributes from a field (used on reset).
   */
  function resetFieldState(field, errorId, validId) {
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    field.classList.remove("cc-contact-input-error", "cc-contact-input-valid");
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");

    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("d-none");
    }
    if (valEl) {
      valEl.classList.add("d-none");
    }
  }

  /**
   * Validates the Full Name field (required, 3-50 chars, allowed name characters).
   */
  function validateName() {
    var field = document.getElementById("contactName");
    if (!field) {
      return true;
    }

    var value = field.value.trim();
    if (value.length === 0) {
      showFieldError(field, "contactNameError", "contactNameValid", MESSAGES.nameRequired);
      return false;
    }
    if (value.length < 3 || value.length > 50) {
      showFieldError(field, "contactNameError", "contactNameValid", MESSAGES.nameLength);
      return false;
    }
    if (!/^[A-Za-z\s'.-]+$/.test(value)) {
      showFieldError(field, "contactNameError", "contactNameValid", MESSAGES.namePattern);
      return false;
    }

    showFieldValid(field, "contactNameError", "contactNameValid");
    return true;
  }

  /**
   * Validates the Email Address field (required, basic email pattern).
   */
  function validateEmail() {
    var field = document.getElementById("contactEmail");
    if (!field) {
      return true;
    }

    var value = field.value.trim();
    if (value.length === 0) {
      showFieldError(field, "contactEmailError", "contactEmailValid", MESSAGES.emailRequired);
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      showFieldError(field, "contactEmailError", "contactEmailValid", MESSAGES.emailInvalid);
      return false;
    }

    showFieldValid(field, "contactEmailError", "contactEmailValid");
    return true;
  }

  /**
   * Validates the Your Message field (required, at least 10 characters).
   */
  function validateMessage() {
    var field = document.getElementById("contactMessage");
    if (!field) {
      return true;
    }

    var value = field.value.trim();
    if (value.length === 0) {
      showFieldError(field, "contactMessageError", "contactMessageValid", MESSAGES.messageRequired);
      return false;
    }
    if (value.length < 10) {
      showFieldError(field, "contactMessageError", "contactMessageValid", MESSAGES.messageMinLength);
      return false;
    }

    showFieldValid(field, "contactMessageError", "contactMessageValid");
    return true;
  }

  /**
   * Attaches blur, input, and submit handlers to the contact form.
   */
  function initContactForm() {
    var form = document.getElementById("contactForm");
    var nameField = document.getElementById("contactName");
    var emailField = document.getElementById("contactEmail");
    var messageField = document.getElementById("contactMessage");
    var successBox = document.getElementById("contactSuccess");

    if (!form || !nameField || !emailField || !messageField) {
      return;
    }

    nameField.addEventListener("blur", function () {
      fieldTouched.name = true;
      validateName();
    });
    nameField.addEventListener("input", function () {
      if (fieldTouched.name) {
        validateName();
      }
    });

    emailField.addEventListener("blur", function () {
      fieldTouched.email = true;
      validateEmail();
    });
    emailField.addEventListener("input", function () {
      if (fieldTouched.email) {
        validateEmail();
      }
    });

    messageField.addEventListener("blur", function () {
      fieldTouched.message = true;
      validateMessage();
    });
    messageField.addEventListener("input", function () {
      if (fieldTouched.message) {
        validateMessage();
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      fieldTouched.name = true;
      fieldTouched.email = true;
      fieldTouched.message = true;

      var nameOk = validateName();
      var emailOk = validateEmail();
      var messageOk = validateMessage();

      if (!nameOk) {
        if (successBox) {
          successBox.classList.add("d-none");
        }
        nameField.focus();
        return;
      }
      if (!emailOk) {
        if (successBox) {
          successBox.classList.add("d-none");
        }
        emailField.focus();
        return;
      }
      if (!messageOk) {
        if (successBox) {
          successBox.classList.add("d-none");
        }
        messageField.focus();
        return;
      }

      var firstName = nameField.value.trim().split(/\s+/)[0];
      if (successBox) {
        successBox.textContent =
          "Thank you, " + firstName + "! Your message has been sent. We will get back to you soon.";
        successBox.classList.remove("d-none");
      }

      form.reset();
      fieldTouched.name = false;
      fieldTouched.email = false;
      fieldTouched.message = false;

      resetFieldState(nameField, "contactNameError", "contactNameValid");
      resetFieldState(emailField, "contactEmailError", "contactEmailValid");
      resetFieldState(messageField, "contactMessageError", "contactMessageValid");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderContactInfoCard();
    initDirectionsLink();
    initContactForm();
  });
})();
