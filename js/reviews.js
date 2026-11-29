/* ==========================================================================
   Crave Corner - Customer Reviews & FAQs Script (js/reviews.js)
   Renders customer reviews with rating filters and localStorage persistence,
   validates the review form inline, and builds the FAQ Bootstrap accordion.
   ========================================================================== */

"use strict";

/* 1. Seed Data & Configuration Constants */
const REVIEWS = [
  {
    name: "Ali",
    rating: 5,
    comment: "Loved the burgers!"
  },
  {
    name: "Sara",
    rating: 4,
    comment: "Good food and service."
  },
  {
    name: "Hamza",
    rating: 5,
    comment: "The Four Cheese Pizza was hot and fresh, and delivery was quick."
  },
  {
    name: "Zainab",
    rating: 4,
    comment: "Great pasta and a really friendly team. Will order again."
  },
  {
    name: "Bilal",
    rating: 3,
    comment: "Food was tasty but my order took a little longer than expected."
  },
  {
    name: "Maryam",
    rating: 5,
    comment: "Crispy wings and the Oreo Milkshake are my go-to every weekend."
  },
  {
    name: "Usman",
    rating: 2,
    comment: "Fries arrived a bit cold, but the staff fixed it quickly."
  }
];

const FAQS = [
  {
    question: "Do you offer delivery?",
    answer: "Yes, online ordering is available. Add your favourite dishes to the cart and choose Delivery or Pickup at checkout."
  },
  {
    question: "Can I reserve a table?",
    answer: "Yes. Use the Reservation page to choose a date and time, check the available slots and book a table for up to 12 guests."
  },
  {
    question: "What are payment options?",
    answer: "At checkout you can pay with Cash on Delivery, Credit/Debit Card or Digital Wallet."
  },
  {
    question: "What are opening hours?",
    answer: "We are open every day from 11 am to 12 am."
  }
];

const STORAGE_KEY = "cc_reviews";

const FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: 5, label: "5\u2605" },
  { value: 4, label: "4\u2605" },
  { value: 3, label: "3\u2605" },
  { value: 2, label: "2\u2605" },
  { value: 1, label: "1\u2605" }
];

const MESSAGES = {
  nameRequired: "Please enter your name.",
  nameLength: "Name must be between 2 and 40 characters.",
  namePattern: "Name may only contain letters, spaces, apostrophes, hyphens and full stops.",
  ratingRequired: "Please select a star rating.",
  commentRequired: "Please enter your comment.",
  commentMinLength: "Comment must be at least 10 characters.",
  looksGood: "Looks good",
  emptyFiltered: "No reviews with this rating yet."
};

/* 2. Page Logic */
(function () {
  var userReviews = [];
  var activeFilter = "all";
  var fieldTouched = {
    name: false,
    rating: false,
    comment: false
  };

  /**
   * Reads user-submitted reviews from localStorage, ignoring any corrupted entries.
   */
  function loadStoredReviews() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }

      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.filter(function (item) {
        return (
          item &&
          typeof item === "object" &&
          typeof item.name === "string" &&
          item.name.trim().length > 0 &&
          Number.isInteger(item.rating) &&
          item.rating >= 1 &&
          item.rating <= 5 &&
          typeof item.comment === "string" &&
          item.comment.trim().length > 0
        );
      });
    } catch (error) {
      return [];
    }
  }

  /**
   * Saves user-submitted reviews to localStorage inside try/catch.
   */
  function saveStoredReviews(reviews) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch (error) {
      /* Storage may be unavailable; the in-memory list still displays for this visit */
    }
  }

  /**
   * Returns all reviews: user-submitted (newest first) followed by seed REVIEWS.
   */
  function getAllReviews() {
    return userReviews.concat(REVIEWS);
  }

  /**
   * Creates an accessible star row element using filled and outline star characters.
   */
  function createStarRow(rating) {
    var row = document.createElement("span");
    row.className = "cc-reviews-stars";
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", String(rating) + " out of 5 stars");

    for (var i = 1; i <= 5; i += 1) {
      var star = document.createElement("span");
      if (i <= rating) {
        star.className = "cc-reviews-star-filled";
        star.textContent = "\u2605";
      } else {
        star.className = "cc-reviews-star-empty";
        star.textContent = "\u2606";
      }
      star.setAttribute("aria-hidden", "true");
      row.appendChild(star);
    }

    return row;
  }

  /**
   * Renders the average rating and total review count in #reviewsSummary.
   */
  function renderSummary() {
    var summaryEl = document.getElementById("reviewsSummary");
    if (!summaryEl) {
      return;
    }

    while (summaryEl.firstChild) {
      summaryEl.removeChild(summaryEl.firstChild);
    }

    var allReviews = getAllReviews();
    var total = allReviews.length;
    var sum = allReviews.reduce(function (acc, item) {
      return acc + item.rating;
    }, 0);

    var average = total > 0 ? sum / total : 0;
    var roundedStars = Math.round(average);

    var starRow = createStarRow(roundedStars);

    var scoreText = document.createElement("span");
    scoreText.className = "cc-reviews-summary-score";
    scoreText.textContent = average.toFixed(1) + " / 5";

    var countText = document.createElement("span");
    countText.className = "cc-reviews-summary-count";
    countText.textContent = "(" + String(total) + (total === 1 ? " review)" : " reviews)");

    var leftGroup = document.createElement("div");
    leftGroup.className = "cc-reviews-summary-left";
    leftGroup.appendChild(starRow);
    leftGroup.appendChild(scoreText);
    leftGroup.appendChild(countText);

    var writeBtn = document.createElement("button");
    writeBtn.type = "button";
    writeBtn.id = "writeReviewBtn";
    writeBtn.className = "btn btn-cc-primary cc-reviews-write-btn";
    writeBtn.setAttribute("aria-label", "Jump to the Write a Review form");
    writeBtn.textContent = "Write a Review";

    summaryEl.appendChild(leftGroup);
    summaryEl.appendChild(writeBtn);
  }

  /**
   * Attaches one delegated click listener on #reviewsSummary so it survives re-renders.
   */
  function initWriteReviewJump() {
    var summaryEl = document.getElementById("reviewsSummary");
    if (!summaryEl) {
      return;
    }

    summaryEl.addEventListener("click", function (event) {
      var btn = event.target.closest("#writeReviewBtn");
      if (!btn) {
        return;
      }

      var cardEl = document.getElementById("writeReviewCard");
      var nameField = document.getElementById("reviewName");
      var prefersReduced =
        window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      var behavior = prefersReduced ? "auto" : "smooth";

      if (cardEl) {
        cardEl.scrollIntoView({ behavior: behavior, block: "start" });
      }
      if (nameField) {
        nameField.focus({ preventScroll: true });
      }
    });
  }

  /**
   * Renders the rating filter buttons from FILTER_OPTIONS inside #reviewFilters.
   */
  function renderFilters() {
    var filtersEl = document.getElementById("reviewFilters");
    if (!filtersEl) {
      return;
    }

    while (filtersEl.firstChild) {
      filtersEl.removeChild(filtersEl.firstChild);
    }

    var prefix = document.createElement("span");
    prefix.className = "cc-reviews-filter-label";
    prefix.textContent = "Filter:";
    filtersEl.appendChild(prefix);

    FILTER_OPTIONS.forEach(function (option) {
      var isActive = String(activeFilter) === String(option.value);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "btn " +
        (isActive ? "btn-cc-primary" : "btn-cc-secondary") +
        " cc-reviews-filter-btn";
      btn.setAttribute("data-filter", String(option.value));
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      btn.textContent = option.label;
      filtersEl.appendChild(btn);
    });
  }

  /**
   * Renders the filtered review cards inside #reviewsList using textContent only.
   */
  function renderReviewsList() {
    var listEl = document.getElementById("reviewsList");
    if (!listEl) {
      return;
    }

    while (listEl.firstChild) {
      listEl.removeChild(listEl.firstChild);
    }

    var allReviews = getAllReviews();
    var filtered =
      activeFilter === "all"
        ? allReviews
        : allReviews.filter(function (item) {
            return item.rating === Number(activeFilter);
          });

    if (filtered.length === 0) {
      var emptyMsg = document.createElement("p");
      emptyMsg.className = "cc-reviews-empty";
      emptyMsg.textContent = MESSAGES.emptyFiltered;
      listEl.appendChild(emptyMsg);
      return;
    }

    filtered.forEach(function (review) {
      var card = document.createElement("article");
      card.className = "cc-card cc-reviews-item-card";

      var header = document.createElement("div");
      header.className = "cc-reviews-item-header";

      var nameEl = document.createElement("h3");
      nameEl.className = "cc-reviews-item-name";
      nameEl.textContent = review.name;

      var starsEl = createStarRow(review.rating);

      var commentEl = document.createElement("p");
      commentEl.className = "cc-reviews-item-comment";
      commentEl.textContent = review.comment;

      header.appendChild(nameEl);
      header.appendChild(starsEl);
      card.appendChild(header);
      card.appendChild(commentEl);
      listEl.appendChild(card);
    });
  }

  /**
   * Sets up event delegation on #reviewFilters for filter button clicks.
   */
  function initFilters() {
    var filtersEl = document.getElementById("reviewFilters");
    if (!filtersEl) {
      return;
    }

    filtersEl.addEventListener("click", function (event) {
      var btn = event.target.closest(".cc-reviews-filter-btn");
      if (!btn) {
        return;
      }

      var rawValue = btn.getAttribute("data-filter");
      activeFilter = rawValue === "all" ? "all" : Number(rawValue);
      renderFilters();
      renderReviewsList();
    });
  }

  /**
   * Highlights all star labels up to the selected rating value.
   */
  function updateStarPickerDisplay(selectedValue) {
    var picker = document.getElementById("reviewRatingGroup");
    if (!picker) {
      return;
    }

    var labels = picker.querySelectorAll(".cc-reviews-star-label");
    for (var i = 0; i < labels.length; i += 1) {
      if (i + 1 <= selectedValue) {
        labels[i].classList.add("cc-reviews-star-active");
      } else {
        labels[i].classList.remove("cc-reviews-star-active");
      }
    }
  }

  /**
   * Returns the selected numeric rating (1-5) or 0 if none is checked.
   */
  function getSelectedRating() {
    var checked = document.querySelector('input[name="rating"]:checked');
    return checked ? parseInt(checked.value, 10) : 0;
  }

  function showFieldError(field, errorId, validId, message) {
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    if (field) {
      field.classList.add("cc-reviews-input-error");
      field.classList.remove("cc-reviews-input-valid");
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", errorId);
    }
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.remove("d-none");
    }
    if (valEl) {
      valEl.classList.add("d-none");
    }
  }

  function showFieldValid(field, errorId, validId) {
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    if (field) {
      field.classList.remove("cc-reviews-input-error");
      field.classList.add("cc-reviews-input-valid");
      field.setAttribute("aria-invalid", "false");
      field.setAttribute("aria-describedby", validId);
    }
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("d-none");
    }
    if (valEl) {
      valEl.textContent = MESSAGES.looksGood;
      valEl.classList.remove("d-none");
    }
  }

  function resetFieldState(field, errorId, validId) {
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    if (field) {
      field.classList.remove("cc-reviews-input-error", "cc-reviews-input-valid");
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("d-none");
    }
    if (valEl) {
      valEl.classList.add("d-none");
    }
  }

  function validateName() {
    var field = document.getElementById("reviewName");
    if (!field) {
      return true;
    }

    var value = field.value.trim();
    if (value.length === 0) {
      showFieldError(field, "reviewNameError", "reviewNameValid", MESSAGES.nameRequired);
      return false;
    }
    if (value.length < 2 || value.length > 40) {
      showFieldError(field, "reviewNameError", "reviewNameValid", MESSAGES.nameLength);
      return false;
    }
    if (!/^[A-Za-z\s'.-]+$/.test(value)) {
      showFieldError(field, "reviewNameError", "reviewNameValid", MESSAGES.namePattern);
      return false;
    }

    showFieldValid(field, "reviewNameError", "reviewNameValid");
    return true;
  }

  function validateRating() {
    var rating = getSelectedRating();
    var errEl = document.getElementById("reviewRatingError");
    var valEl = document.getElementById("reviewRatingValid");
    var radios = document.querySelectorAll('input[name="rating"]');

    if (rating < 1 || rating > 5) {
      for (var i = 0; i < radios.length; i += 1) {
        radios[i].setAttribute("aria-invalid", "true");
        radios[i].setAttribute("aria-describedby", "reviewRatingError");
      }
      if (errEl) {
        errEl.textContent = MESSAGES.ratingRequired;
        errEl.classList.remove("d-none");
      }
      if (valEl) {
        valEl.classList.add("d-none");
      }
      return false;
    }

    for (var j = 0; j < radios.length; j += 1) {
      radios[j].setAttribute("aria-invalid", "false");
      radios[j].setAttribute("aria-describedby", "reviewRatingValid");
    }
    if (errEl) {
      errEl.textContent = "";
      errEl.classList.add("d-none");
    }
    if (valEl) {
      valEl.textContent = MESSAGES.looksGood;
      valEl.classList.remove("d-none");
    }
    return true;
  }

  function validateComment() {
    var field = document.getElementById("reviewComment");
    if (!field) {
      return true;
    }

    var value = field.value.trim();
    if (value.length === 0) {
      showFieldError(field, "reviewCommentError", "reviewCommentValid", MESSAGES.commentRequired);
      return false;
    }
    if (value.length < 10) {
      showFieldError(field, "reviewCommentError", "reviewCommentValid", MESSAGES.commentMinLength);
      return false;
    }

    showFieldValid(field, "reviewCommentError", "reviewCommentValid");
    return true;
  }

  /**
   * Attaches live validation, star picker behaviour, and submit handling to #reviewForm.
   */
  function initReviewForm() {
    var form = document.getElementById("reviewForm");
    var nameField = document.getElementById("reviewName");
    var ratingGroup = document.getElementById("reviewRatingGroup");
    var commentField = document.getElementById("reviewComment");
    var statusBox = document.getElementById("reviewStatus");

    if (!form || !nameField || !ratingGroup || !commentField) {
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

    ratingGroup.addEventListener("change", function () {
      fieldTouched.rating = true;
      updateStarPickerDisplay(getSelectedRating());
      validateRating();
    });

    commentField.addEventListener("blur", function () {
      fieldTouched.comment = true;
      validateComment();
    });
    commentField.addEventListener("input", function () {
      if (fieldTouched.comment) {
        validateComment();
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      fieldTouched.name = true;
      fieldTouched.rating = true;
      fieldTouched.comment = true;

      var nameOk = validateName();
      var ratingOk = validateRating();
      var commentOk = validateComment();

      if (!nameOk) {
        if (statusBox) {
          statusBox.classList.add("d-none");
        }
        nameField.focus();
        return;
      }
      if (!ratingOk) {
        if (statusBox) {
          statusBox.classList.add("d-none");
        }
        var firstRadio = document.getElementById("rating1");
        if (firstRadio) {
          firstRadio.focus();
        }
        return;
      }
      if (!commentOk) {
        if (statusBox) {
          statusBox.classList.add("d-none");
        }
        commentField.focus();
        return;
      }

      var newReview = {
        name: nameField.value.trim(),
        rating: getSelectedRating(),
        comment: commentField.value.trim()
      };

      userReviews.unshift(newReview);
      saveStoredReviews(userReviews);

      form.reset();
      updateStarPickerDisplay(0);
      fieldTouched.name = false;
      fieldTouched.rating = false;
      fieldTouched.comment = false;

      resetFieldState(nameField, "reviewNameError", "reviewNameValid");
      resetFieldState(commentField, "reviewCommentError", "reviewCommentValid");

      var radios = document.querySelectorAll('input[name="rating"]');
      for (var i = 0; i < radios.length; i += 1) {
        radios[i].removeAttribute("aria-invalid");
        radios[i].removeAttribute("aria-describedby");
      }
      var ratingErr = document.getElementById("reviewRatingError");
      var ratingVal = document.getElementById("reviewRatingValid");
      if (ratingErr) {
        ratingErr.textContent = "";
        ratingErr.classList.add("d-none");
      }
      if (ratingVal) {
        ratingVal.classList.add("d-none");
      }

      activeFilter = "all";
      renderSummary();
      renderFilters();
      renderReviewsList();

      if (statusBox) {
        statusBox.textContent = "Thank you, " + newReview.name + "! Your review has been added.";
        statusBox.classList.remove("d-none");
      }
    });
  }

  /**
   * Renders the Bootstrap FAQ accordion inside #faqAccordion (first item open).
   */
  function renderFaqAccordion() {
    var accordionEl = document.getElementById("faqAccordion");
    if (!accordionEl) {
      return;
    }

    FAQS.forEach(function (faq, index) {
      var isFirst = index === 0;
      var collapseId = "faqCollapse" + String(index + 1);
      var headingId = "faqItemHeading" + String(index + 1);

      var item = document.createElement("div");
      item.className = "accordion-item";

      var header = document.createElement("h3");
      header.className = "accordion-header";
      header.id = headingId;

      var button = document.createElement("button");
      button.type = "button";
      button.className = isFirst ? "accordion-button" : "accordion-button collapsed";
      button.setAttribute("data-bs-toggle", "collapse");
      button.setAttribute("data-bs-target", "#" + collapseId);
      button.setAttribute("aria-expanded", isFirst ? "true" : "false");
      button.setAttribute("aria-controls", collapseId);
      button.textContent = faq.question;

      header.appendChild(button);

      var collapse = document.createElement("div");
      collapse.id = collapseId;
      collapse.className = isFirst ? "accordion-collapse collapse show" : "accordion-collapse collapse";
      collapse.setAttribute("aria-labelledby", headingId);
      collapse.setAttribute("data-bs-parent", "#faqAccordion");

      var body = document.createElement("div");
      body.className = "accordion-body";
      body.textContent = faq.answer;

      collapse.appendChild(body);
      item.appendChild(header);
      item.appendChild(collapse);
      accordionEl.appendChild(item);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    userReviews = loadStoredReviews();
    renderSummary();
    initWriteReviewJump();
    renderFilters();
    renderReviewsList();
    initFilters();
    initReviewForm();
    renderFaqAccordion();
  });
})();
