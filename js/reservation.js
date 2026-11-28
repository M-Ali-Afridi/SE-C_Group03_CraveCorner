/* ==========================================================================
   Crave Corner - Table Reservation Flow (js/reservation.js)
   Flow: Empty Form -> Validation Error -> Available Slots -> Booking Confirmed
   ========================================================================== */

(function () {
  "use strict";

  var AVAILABLE_SLOTS = ["6:00 PM", "7:30 PM", "8:00 PM"];

  document.addEventListener("DOMContentLoaded", function () {
    var formSection = document.getElementById("reservation-form-section");
    var form = document.getElementById("reservationForm");
    var formMessage = document.getElementById("formMessage");

    var nameInput = document.getElementById("name");
    var phoneInput = document.getElementById("phone");
    var guestsInput = document.getElementById("guests");
    var dateInput = document.getElementById("date");
    var timeInput = document.getElementById("time");

    var slotsSection = document.getElementById("slotsSection");
    var slotsSummary = document.getElementById("slotsSummary");
    var slotOptions = document.getElementById("slotOptions");
    var bookTableWrap = document.getElementById("bookTableWrap");
    var bookTableBtn = document.getElementById("bookTableBtn");

    var confirmationSection = document.getElementById("confirmationSection");
    var confirmationHeading = document.getElementById("confirmationHeading");
    var confirmName = document.getElementById("confirmName");
    var confirmGuests = document.getElementById("confirmGuests");
    var confirmDate = document.getElementById("confirmDate");
    var confirmTime = document.getElementById("confirmTime");
    var newReservationBtn = document.getElementById("newReservationBtn");

    var requiredInputs = [nameInput, phoneInput, guestsInput, dateInput, timeInput];
    var selectedSlot = "";
    var activeBookingData = null;

    // Prevent picking dates earlier than today in the date picker
    dateInput.min = getLocalTodayString();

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

    function showError(message, invalidFields) {
      formMessage.textContent = message;
      formMessage.classList.remove("d-none");

      requiredInputs.forEach(function (input) {
        var isInvalid = invalidFields.indexOf(input) !== -1;
        input.classList.toggle("cc-input-error", isInvalid);
        input.setAttribute("aria-invalid", isInvalid ? "true" : "false");
      });
    }

    function clearError() {
      formMessage.textContent = "";
      formMessage.classList.add("d-none");

      requiredInputs.forEach(function (input) {
        input.classList.remove("cc-input-error");
        input.removeAttribute("aria-invalid");
      });
    }

    function resetSlots() {
      selectedSlot = "";
      slotOptions.innerHTML = "";
      slotsSection.classList.add("d-none");
      bookTableWrap.classList.add("d-none");
    }

    function renderAvailableSlots(bookingData) {
      selectedSlot = "";
      bookTableWrap.classList.add("d-none");
      slotOptions.innerHTML = "";

      var guestLabel = bookingData.guests === 1 ? "1 guest" : bookingData.guests + " guests";
      slotsSummary.textContent =
        "Showing available slots for " + guestLabel + " on " + formatDisplayDate(bookingData.date) +
        ". Select one slot below:";

      AVAILABLE_SLOTS.forEach(function (slotTime) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cc-slot-btn";
        btn.dataset.slot = slotTime;
        btn.setAttribute("aria-pressed", "false");
        btn.textContent = slotTime;

        btn.addEventListener("click", function () {
          selectSlot(slotTime);
        });

        slotOptions.appendChild(btn);
      });

      slotsSection.classList.remove("d-none");
    }

    function selectSlot(slotTime) {
      selectedSlot = slotTime;

      var buttons = slotOptions.querySelectorAll(".cc-slot-btn");
      buttons.forEach(function (btn) {
        var isSelected = btn.dataset.slot === slotTime;
        btn.classList.toggle("active", isSelected);
        btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      });

      bookTableWrap.classList.remove("d-none");
    }

    // Clear field error on input; reset stale slots if date, time, or guest count changes
    requiredInputs.forEach(function (input) {
      input.addEventListener("input", function () {
        input.classList.remove("cc-input-error");
        input.removeAttribute("aria-invalid");

        if (!formMessage.classList.contains("d-none")) {
          var anyInvalidLeft = requiredInputs.some(function (el) {
            return el.classList.contains("cc-input-error");
          });
          if (!anyInvalidLeft) {
            clearError();
          }
        }

        if (input === dateInput || input === timeInput || input === guestsInput) {
          if (!slotsSection.classList.contains("d-none")) {
            resetSlots();
            activeBookingData = null;
          }
        }
      });
    });

    // Step 2-4: Validate form and show available time slots
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = nameInput.value.trim();
      var phone = phoneInput.value.trim();
      var guestsRaw = guestsInput.value.trim();
      var date = dateInput.value;
      var time = timeInput.value;

      var emptyFields = [];
      if (!name) { emptyFields.push(nameInput); }
      if (!phone) { emptyFields.push(phoneInput); }
      if (!guestsRaw) { emptyFields.push(guestsInput); }
      if (!date) { emptyFields.push(dateInput); }
      if (!time) { emptyFields.push(timeInput); }

      if (emptyFields.length > 0) {
        resetSlots();
        activeBookingData = null;
        showError("Please fill in all fields.", emptyFields);
        emptyFields[0].focus();
        return;
      }

      var phoneDigits = phone.replace(/\D/g, "");
      if (phoneDigits.length < 7 || !/^\+?[\d\s\-()]+$/.test(phone)) {
        resetSlots();
        activeBookingData = null;
        showError("Please enter a valid phone number.", [phoneInput]);
        phoneInput.focus();
        return;
      }

      var guests = Number(guestsRaw);
      if (!Number.isInteger(guests) || guests < 1 || guests > 12) {
        resetSlots();
        activeBookingData = null;
        showError("Number of guests must be between 1 and 12.", [guestsInput]);
        guestsInput.focus();
        return;
      }

      if (date < getLocalTodayString()) {
        resetSlots();
        activeBookingData = null;
        showError("Please select today or a future date.", [dateInput]);
        dateInput.focus();
        return;
      }

      clearError();
      activeBookingData = {
        name: name,
        phone: phone,
        guests: guests,
        date: date,
        time: time
      };

      renderAvailableSlots(activeBookingData);
    });

    // Step 7: Show reservation confirmation screen
    bookTableBtn.addEventListener("click", function () {
      if (!activeBookingData || !selectedSlot) {
        showError("Please select an available time slot.", []);
        return;
      }

      // Sync latest name/phone in case user edited them after checking availability
      var latestName = nameInput.value.trim() || activeBookingData.name;
      var guestText = activeBookingData.guests === 1
        ? "1 Guest"
        : activeBookingData.guests + " Guests";

      confirmName.textContent = latestName;
      confirmGuests.textContent = guestText;
      confirmDate.textContent = formatDisplayDate(activeBookingData.date);
      confirmTime.textContent = selectedSlot;

      formSection.classList.add("d-none");
      confirmationSection.classList.remove("d-none");
      confirmationHeading.focus();
    });

    // Allow making another reservation cleanly
    newReservationBtn.addEventListener("click", function () {
      form.reset();
      clearError();
      resetSlots();
      activeBookingData = null;
      dateInput.min = getLocalTodayString();

      confirmationSection.classList.add("d-none");
      formSection.classList.remove("d-none");
      nameInput.focus();
    });
  });
})();
