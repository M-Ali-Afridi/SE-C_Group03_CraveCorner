/* ==========================================================================
   Crave Corner - Deals & Offers Logic (js/deals.js)
   Handles live countdown timer, synchronized search/dropdown/chip filters,
   image fallback, and claiming deals into the shared localStorage cart.
   ========================================================================== */

(function () {
  "use strict";

  var CART_STORAGE_KEY = "cc_cart";

  /**
   * Builds a lowercase hyphenated id from a deal title (e.g. "20% off Pizza" -> "20-off-pizza").
   */
  function buildDealId(title) {
    return String(title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /**
   * Safely reads the shared cart array from localStorage.
   * Returns an empty array if missing or corrupted.
   */
  function loadCartSafely() {
    try {
      var rawCart = localStorage.getItem(CART_STORAGE_KEY);
      if (!rawCart) {
        return [];
      }
      var parsedCart = JSON.parse(rawCart);
      return Array.isArray(parsedCart) ? parsedCart : [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Safely writes the shared cart array to localStorage.
   */
  function saveCartSafely(cartItems) {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (error) {
      // Ignore storage errors if browser blocks localStorage
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    // ---------------------------------------------------------
    // 1. Dish Image Fallback Handler
    // ---------------------------------------------------------
    var dealImages = document.querySelectorAll(".cc-deal-img");
    dealImages.forEach(function (img) {
      var fallback = img.nextElementSibling;
      function showFallback() {
        img.classList.add("d-none");
        if (fallback) {
          fallback.classList.remove("d-none");
        }
      }

      img.addEventListener("error", showFallback);
      if (img.complete && img.naturalWidth === 0) {
        showFallback();
      }
    });

    // ---------------------------------------------------------
    // 2. Live Countdown Timer (starts at 02:14:09 -> 8,049s)
    // ---------------------------------------------------------
    var countdownBox = document.querySelector(".cc-countdown-box");
    var countdownLabel = document.getElementById("countdown-label");
    var countdownTimerEl = document.getElementById("countdown-timer");

    var remainingSeconds = 2 * 3600 + 14 * 60 + 9;

    function formatTime(totalSeconds) {
      var hours = Math.floor(totalSeconds / 3600);
      var minutes = Math.floor((totalSeconds % 3600) / 60);
      var seconds = totalSeconds % 60;

      return [hours, minutes, seconds]
        .map(function (unit) {
          return String(unit).padStart(2, "0");
        })
        .join(":");
    }

    function renderCountdown() {
      if (remainingSeconds <= 0) {
        countdownLabel.classList.add("d-none");
        countdownTimerEl.textContent = "Offer expired";
        countdownBox.classList.add("expired");
        return false;
      }

      countdownTimerEl.textContent = formatTime(remainingSeconds);
      return true;
    }

    renderCountdown();
    var timerInterval = setInterval(function () {
      remainingSeconds -= 1;
      if (!renderCountdown()) {
        clearInterval(timerInterval);
      }
    }, 1000);

    // ---------------------------------------------------------
    // 3. Synchronized Search, Dropdown & Category Chip Filters
    // ---------------------------------------------------------
    var searchInput = document.getElementById("deal-search");
    var categorySelect = document.getElementById("category-select");
    var categoryChips = document.querySelectorAll(".cc-chip");
    var dealCols = document.querySelectorAll(".cc-deal-col");
    var noDealsMessage = document.getElementById("no-deals-message");

    var activeCategory = "All";

    function applyFilters() {
      var query = searchInput.value.trim().toLowerCase();
      var visibleCount = 0;

      dealCols.forEach(function (col) {
        var cardCategory = col.dataset.category;
        var cardText = col.textContent.toLowerCase();

        var matchesCategory = activeCategory === "All" || cardCategory === activeCategory;
        var matchesSearch = query === "" || cardText.indexOf(query) !== -1;
        var isVisible = matchesCategory && matchesSearch;

        col.classList.toggle("d-none", !isVisible);
        if (isVisible) {
          visibleCount += 1;
        }
      });

      noDealsMessage.classList.toggle("d-none", visibleCount > 0);
    }

    function setCategory(newCategory) {
      activeCategory = newCategory;

      // Keep dropdown in sync
      categorySelect.value = newCategory;

      // Keep category chips in sync with shared primary/secondary button styles
      categoryChips.forEach(function (chip) {
        var isSelected = chip.dataset.category === newCategory;
        chip.classList.toggle("active", isSelected);
        chip.classList.toggle("btn-cc-primary", isSelected);
        chip.classList.toggle("btn-cc-secondary", !isSelected);
        chip.setAttribute("aria-pressed", isSelected ? "true" : "false");
      });

      applyFilters();
    }

    searchInput.addEventListener("input", applyFilters);

    categorySelect.addEventListener("change", function (event) {
      setCategory(event.target.value);
    });

    categoryChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        setCategory(chip.dataset.category);
      });
    });

    // ---------------------------------------------------------
    // 4. Claim Deal -> Shared Cart (cc_cart) & Toast Message
    // ---------------------------------------------------------
    var claimButtons = document.querySelectorAll(".cc-claim-btn");
    var toastEl = document.getElementById("toast");
    var toastTimeoutId = null;

    function showToast(message) {
      toastEl.textContent = message;
      toastEl.classList.add("show");
      toastEl.setAttribute("aria-hidden", "false");

      if (toastTimeoutId) {
        clearTimeout(toastTimeoutId);
      }

      toastTimeoutId = setTimeout(function () {
        toastEl.classList.remove("show");
        toastEl.setAttribute("aria-hidden", "true");
      }, 2600);
    }

    function addDealToCart(title, unitPrice) {
      var dealId = buildDealId(title);
      var cartItems = loadCartSafely();
      var existingItem = null;

      for (var i = 0; i < cartItems.length; i += 1) {
        if (cartItems[i] && cartItems[i].id === dealId) {
          existingItem = cartItems[i];
          break;
        }
      }

      if (existingItem) {
        var currentQty = Number(existingItem.quantity);
        existingItem.quantity = isNaN(currentQty) || currentQty < 1 ? 1 : currentQty + 1;
      } else {
        cartItems.push({
          id: dealId,
          name: title,
          size: null,
          addons: [],
          quantity: 1,
          unitPrice: unitPrice
        });
      }

      saveCartSafely(cartItems);

      if (typeof window.ccUpdateCartBadge === "function") {
        window.ccUpdateCartBadge();
      }
    }

    claimButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var dealTitle = button.dataset.deal || "";
        var dealPrice = Number(button.dataset.price) || 0;

        addDealToCart(dealTitle, dealPrice);
        showToast("Deal added to your cart");
      });
    });
  });
})();
