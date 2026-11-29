/* ==========================================================================
   Crave Corner - Catering / Party Orders Logic (js/catering.js)
   Handles package cards, dropdown synchronization, live quote estimate,
   required field validation, and catering request confirmation.
   ========================================================================== */

(function () {
  "use strict";

  var CATERING_PACKAGES = [
    {
      id: "classic-party-feast",
      name: "Classic Party Feast",
      pricePerGuest: 1450,
      badge: "Popular",
      description: "Ideal for birthdays and casual get-togethers with crowd-favorite sliders and sides.",
      items: [
        "Signature Chicken & Beef Sliders",
        "Crispy Seasoned Fries & Dips",
        "Chilled Soft Drinks"
      ]
    },
    {
      id: "family-friends-platter",
      name: "Family & Friends Platter",
      pricePerGuest: 1850,
      badge: "Best Value",
      description: "A hearty shareable spread built for family gatherings and weekend celebrations.",
      items: [
        "Wood-Fired Pizzas (Assorted Flavours)",
        "Creamy Chicken Alfredo Pasta",
        "Garlic Bread & Mint Refreshers"
      ]
    },
    {
      id: "grand-celebration-buffet",
      name: "Grand Celebration Buffet",
      pricePerGuest: 2400,
      badge: "Premium",
      description: "Complete multi-course catering designed for weddings and milestone events.",
      items: [
        "Starters, Wings & Appetizer Platters",
        "Gourmet Burgers, Pizzas & Pasta Bar",
        "Assorted Desserts & Beverages"
      ]
    },
    {
      id: "corporate-lunch-box",
      name: "Corporate Lunch Box",
      pricePerGuest: 1200,
      badge: "Office Ready",
      description: "Individually packed fresh meals for meetings, seminars, and team lunches.",
      items: [
        "Choice of Burger or Grilled Wrap",
        "Crispy Side Fries or Salad",
        "Bottled Water or Soft Drink"
      ]
    }
  ];

  document.addEventListener("DOMContentLoaded", function () {
    var packagesGrid = document.getElementById("packagesGrid");
    var formSection = document.getElementById("cateringFormSection");
    var form = document.getElementById("cateringForm");
    var formMessage = document.getElementById("cateringMessage");

    var eventTypeSelect = document.getElementById("eventType");
    var guestCountInput = document.getElementById("guestCount");
    var eventDateInput = document.getElementById("eventDate");
    var foodPackageSelect = document.getElementById("foodPackage");
    var specialNotesInput = document.getElementById("specialNotes");

    var estimatePreview = document.getElementById("estimatePreview");
    var estimateBreakdown = document.getElementById("estimateBreakdown");
    var estimateTotal = document.getElementById("estimateTotal");

    var confirmationSection = document.getElementById("cateringConfirmation");
    var confirmationHeading = document.getElementById("confirmationHeading");
    var confirmEventType = document.getElementById("confirmEventType");
    var confirmGuests = document.getElementById("confirmGuests");
    var confirmDate = document.getElementById("confirmDate");
    var confirmPackage = document.getElementById("confirmPackage");
    var confirmEstimate = document.getElementById("confirmEstimate");
    var confirmNotes = document.getElementById("confirmNotes");
    var newQuoteBtn = document.getElementById("newQuoteBtn");

    var requiredFields = [eventTypeSelect, guestCountInput, eventDateInput, foodPackageSelect];

    eventDateInput.min = getLocalTodayString();

    function getLocalTodayString() {
      var now = new Date();
      var year = now.getFullYear();
      var month = String(now.getMonth() + 1).padStart(2, "0");
      var day = String(now.getDate()).padStart(2, "0");
      return year + "-" + month + "-" + day;
    }

    function formatDisplayDate(isoDate) {
      var parts = isoDate.split("-");
      if (parts.length !== 3) {
        return isoDate;
      }
      var dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return dateObj.toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    }

    function formatCurrency(amount) {
      return "Rs. " + amount.toLocaleString("en-US");
    }

    function findPackageById(packageId) {
      for (var i = 0; i < CATERING_PACKAGES.length; i += 1) {
        if (CATERING_PACKAGES[i].id === packageId) {
          return CATERING_PACKAGES[i];
        }
      }
      return null;
    }

    function renderPackages() {
      packagesGrid.innerHTML = "";

      CATERING_PACKAGES.forEach(function (pkg) {
        // Populate Food Package dropdown option
        var option = document.createElement("option");
        option.value = pkg.id;
        option.textContent = pkg.name + " (" + formatCurrency(pkg.pricePerGuest) + " / guest)";
        foodPackageSelect.appendChild(option);

        // Build package card
        var col = document.createElement("div");
        col.className = "col-12 col-md-6 col-xl-3";

        var card = document.createElement("article");
        card.className = "cc-card cc-package-card h-100";
        card.dataset.packageId = pkg.id;

        var itemsHtml = pkg.items
          .map(function (item) {
            return "<li>" + item + "</li>";
          })
          .join("");

        card.innerHTML =
          "<div>" +
            '<div class="cc-package-top">' +
              '<h3 class="cc-package-title">' + pkg.name + "</h3>" +
              '<span class="cc-package-badge">' + pkg.badge + "</span>" +
            "</div>" +
            '<p class="cc-price cc-package-price">' + formatCurrency(pkg.pricePerGuest) + " / guest</p>" +
            '<p class="cc-package-desc">' + pkg.description + "</p>" +
            '<ul class="cc-package-items">' + itemsHtml + "</ul>" +
          "</div>" +
          '<button type="button" class="btn btn-cc-secondary cc-select-pkg-btn" data-package-id="' +
            pkg.id + '" aria-pressed="false">Select Package</button>';

        col.appendChild(card);
        packagesGrid.appendChild(col);
      });
    }

    function syncSelectedPackageCard(packageId) {
      var cards = packagesGrid.querySelectorAll(".cc-package-card");

      cards.forEach(function (card) {
        var isSelected = card.dataset.packageId === packageId;
        var btn = card.querySelector(".cc-select-pkg-btn");
        var badge = card.querySelector(".cc-package-badge");
        var pkg = findPackageById(card.dataset.packageId);

        card.classList.toggle("is-selected", isSelected);

        if (btn) {
          btn.textContent = isSelected ? "Selected" : "Select Package";
          btn.classList.toggle("btn-cc-primary", isSelected);
          btn.classList.toggle("btn-cc-secondary", !isSelected);
          btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
        }

        if (badge && pkg) {
          badge.textContent = isSelected ? "Selected" : pkg.badge;
        }
      });
    }

    function updateEstimatePreview() {
      var pkg = findPackageById(foodPackageSelect.value);
      var guests = Number(guestCountInput.value.trim());

      if (!pkg || !Number.isInteger(guests) || guests < 1) {
        estimatePreview.classList.add("d-none");
        estimateBreakdown.textContent = "";
        estimateTotal.textContent = "";
        return;
      }

      var total = pkg.pricePerGuest * guests;
      estimateBreakdown.textContent =
        "Estimated Quote (" + pkg.name + " \u00d7 " + guests + (guests === 1 ? " guest" : " guests") + ")";
      estimateTotal.textContent = formatCurrency(total);
      estimatePreview.classList.remove("d-none");
    }

    function showError(message, invalidFields) {
      formMessage.textContent = message;
      formMessage.classList.remove("d-none");

      requiredFields.forEach(function (field) {
        var isInvalid = invalidFields.indexOf(field) !== -1;
        field.classList.toggle("cc-input-error", isInvalid);
        field.setAttribute("aria-invalid", isInvalid ? "true" : "false");
      });
    }

    function clearError() {
      formMessage.textContent = "";
      formMessage.classList.add("d-none");

      requiredFields.forEach(function (field) {
        field.classList.remove("cc-input-error");
        field.removeAttribute("aria-invalid");
      });
    }

    renderPackages();

    // Clicking "Select Package" on a card selects it in the form dropdown
    packagesGrid.addEventListener("click", function (event) {
      var button = event.target.closest(".cc-select-pkg-btn");
      if (!button) {
        return;
      }

      var packageId = button.dataset.packageId;
      foodPackageSelect.value = packageId;
      foodPackageSelect.classList.remove("cc-input-error");
      foodPackageSelect.removeAttribute("aria-invalid");

      syncSelectedPackageCard(packageId);
      updateEstimatePreview();

      // If confirmation screen is currently visible, switch back to the form for a new request
      if (!confirmationSection.classList.contains("d-none")) {
        confirmationSection.classList.add("d-none");
        formSection.classList.remove("d-none");
      }

      foodPackageSelect.focus();
    });

    // Changing the Food Package dropdown highlights the matching package card
    foodPackageSelect.addEventListener("change", function () {
      syncSelectedPackageCard(foodPackageSelect.value);
      updateEstimatePreview();
    });

    guestCountInput.addEventListener("input", updateEstimatePreview);

    // Clear individual field errors on user interaction
    requiredFields.forEach(function (field) {
      var eventName = field.tagName === "SELECT" ? "change" : "input";
      field.addEventListener(eventName, function () {
        field.classList.remove("cc-input-error");
        field.removeAttribute("aria-invalid");

        if (!formMessage.classList.contains("d-none")) {
          var anyInvalidLeft = requiredFields.some(function (el) {
            return el.classList.contains("cc-input-error");
          });
          if (!anyInvalidLeft) {
            clearError();
          }
        }
      });
    });

    // Submit & validate catering quote request
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var eventType = eventTypeSelect.value;
      var guestsRaw = guestCountInput.value.trim();
      var eventDate = eventDateInput.value;
      var packageId = foodPackageSelect.value;
      var notes = specialNotesInput.value.trim();

      var emptyFields = [];
      if (!eventType) { emptyFields.push(eventTypeSelect); }
      if (!guestsRaw) { emptyFields.push(guestCountInput); }
      if (!eventDate) { emptyFields.push(eventDateInput); }
      if (!packageId) { emptyFields.push(foodPackageSelect); }

      if (emptyFields.length > 0) {
        showError("Please fill in all required fields.", emptyFields);
        emptyFields[0].focus();
        return;
      }

      var guests = Number(guestsRaw);
      if (!Number.isInteger(guests) || guests < 1 || guests > 2000) {
        showError("Please enter a valid number of guests (between 1 and 2000).", [guestCountInput]);
        guestCountInput.focus();
        return;
      }

      if (eventDate < getLocalTodayString()) {
        showError("Please select today or a future event date.", [eventDateInput]);
        eventDateInput.focus();
        return;
      }

      var selectedPkg = findPackageById(packageId);
      if (!selectedPkg) {
        showError("Please select a valid food package.", [foodPackageSelect]);
        foodPackageSelect.focus();
        return;
      }

      clearError();

      var estimatedCost = selectedPkg.pricePerGuest * guests;
      confirmEventType.textContent = eventType;
      confirmGuests.textContent = guests === 1 ? "1 Guest" : guests + " Guests";
      confirmDate.textContent = formatDisplayDate(eventDate);
      confirmPackage.textContent =
        selectedPkg.name + " (" + formatCurrency(selectedPkg.pricePerGuest) + " / guest)";
      confirmEstimate.textContent = formatCurrency(estimatedCost);
      confirmNotes.textContent = notes || "None specified";

      formSection.classList.add("d-none");
      confirmationSection.classList.remove("d-none");
      confirmationHeading.focus();
    });

    // Reset form for another catering request
    newQuoteBtn.addEventListener("click", function () {
      form.reset();
      clearError();
      syncSelectedPackageCard("");
      updateEstimatePreview();
      eventDateInput.min = getLocalTodayString();

      confirmationSection.classList.add("d-none");
      formSection.classList.remove("d-none");
      eventTypeSelect.focus();
    });
  });
})();
