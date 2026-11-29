/* ==========================================================================
   Crave Corner - Deals & Offers Logic (js/deals.js)
   Renders 12 deals from DEALS, handles live countdown timer, synchronized
   search/dropdown/chip filtering, image fallback, and claiming deals into
   the shared localStorage cart (cc_cart).
   ========================================================================== */

(function () {
  "use strict";

  const DEALS = [
    {
      id: "20-off-medium-pizzas",
      title: "20% Off Medium Pizzas",
      category: "Pizza",
      badge: "20% OFF",
      description: "Any medium pizza, 20% off. Prices start from the Classic Margherita (10 inch).",
      dealPrice: 880,
      regularPrice: 1100,
      pricePrefix: "From",
      image: "classic-margherita-pizza.webp"
    },
    {
      id: "large-pizza-family-bottle",
      title: "Large Pizza + Family Bottle",
      category: "Pizza",
      badge: "Family",
      description: "Chicken Tikka Pizza (Large, 13 inch) with a Pepsi Family Bottle (1.5 L).",
      dealPrice: 1999,
      regularPrice: 2240,
      image: "chicken-tikka-pizza.webp"
    },
    {
      id: "small-pizza-duo",
      title: "Small Pizza Duo",
      category: "Pizza",
      badge: "Duo",
      description: "Chicken Tikka Pizza and Chicken Fajita Pizza, both Small (7 inch).",
      dealPrice: 1499,
      regularPrice: 1700,
      image: "chicken-fajita-pizza.webp"
    },
    {
      id: "cheese-lovers-combo",
      title: "Cheese Lovers Combo",
      category: "Pizza",
      badge: "Cheesy",
      description: "Four Cheese Pizza (Medium, 10 inch) with Garlic Bread with Cheese.",
      dealPrice: 1799,
      regularPrice: 2099,
      image: "four-cheese-pizza.webp"
    },
    {
      id: "bogo-zinger",
      title: "Buy 1 Get 1 Burger",
      category: "Burgers",
      badge: "2 for 1",
      description: "Buy a Crave Zinger Burger and get a second one free.",
      dealPrice: 749,
      regularPrice: 1498,
      image: "crave-zinger-burger.webp"
    },
    {
      id: "stacker-combo",
      title: "Double Zinger Stacker Combo",
      category: "Burgers",
      badge: "Combo",
      description: "Double Zinger Stacker with Regular Fries and a Pepsi (345 ml).",
      dealPrice: 1299,
      regularPrice: 1498,
      image: "double-zinger-stacker.webp"
    },
    {
      id: "veggie-lunch",
      title: "Veggie Lunch Deal",
      category: "Burgers",
      badge: "Veggie",
      description: "Garden Veggie Burger with Regular Fries.",
      dealPrice: 699,
      regularPrice: 848,
      image: "garden-veggie-burger.webp"
    },
    {
      id: "beef-lovers-duo",
      title: "Beef Lovers Duo",
      category: "Burgers",
      badge: "Beef",
      description: "Smoky BBQ Beef Burger and Mushroom Swiss Beef Burger together.",
      dealPrice: 1699,
      regularPrice: 1998,
      image: "smoky-bbq-beef-burger.webp"
    },
    {
      id: "free-drink-meal",
      title: "Free Drink + Meal",
      category: "Drinks",
      badge: "Free Drink",
      description: "Crave Zinger Burger and Regular Fries, with a Pepsi (345 ml) on us.",
      dealPrice: 998,
      regularPrice: 1148,
      image: "pepsi-345-ml.webp"
    },
    {
      id: "shake-duo",
      title: "Shake Duo",
      category: "Drinks",
      badge: "Duo",
      description: "Mango Shake and Oreo Milkshake together.",
      dealPrice: 799,
      regularPrice: 948,
      image: "oreo-milkshake.webp"
    },
    {
      id: "cool-down-pair",
      title: "Cool Down Pair",
      category: "Drinks",
      badge: "Pair",
      description: "Strawberry Lemonade and Mint Margarita together.",
      dealPrice: 599,
      regularPrice: 728,
      image: "strawberry-lemonade.webp"
    },
    {
      id: "pasta-night",
      title: "Pasta Night",
      category: "Drinks",
      badge: "Free Drink",
      description: "Creamy Chicken Alfredo with a Pepsi (345 ml) on us.",
      dealPrice: 899,
      regularPrice: 1049,
      image: "creamy-chicken-alfredo.webp"
    }
  ];

  var CART_STORAGE_KEY = "cc_cart";

  /**
   * Normalizes text for case-insensitive, whitespace-tolerant search matching.
   */
  function normalizeText(value) {
    return String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  /**
   * Formats a numeric PKR amount as "Rs. 1,499".
   */
  function formatPrice(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-US");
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

  /**
   * Finds a deal object in DEALS by its id.
   */
  function findDealById(dealId) {
    for (var i = 0; i < DEALS.length; i += 1) {
      if (DEALS[i].id === dealId) {
        return DEALS[i];
      }
    }
    return null;
  }

  /**
   * Builds one Bootstrap grid column containing a deal card.
   */
  function createDealCard(deal) {
    var col = document.createElement("div");
    col.className = "col-12 col-md-6 col-lg-4";

    var card = document.createElement("article");
    card.className = "cc-card cc-deal-card h-100 p-4";

    // 1. Round dish photo with error fallback to a plain colour-variable circle
    var media = document.createElement("div");
    media.className = "cc-deal-media mb-3";

    var imageUrl = "../images/menu/" + deal.image;
    var img = document.createElement("img");
    img.src = imageUrl;
    img.alt = deal.title;
    img.width = 88;
    img.height = 88;
    img.loading = "lazy";
    img.className = "cc-deal-img";

    var fallback = document.createElement("span");
    fallback.className = "cc-deal-fallback d-none";
    fallback.setAttribute("aria-hidden", "true");
    fallback.textContent = deal.badge;

    img.addEventListener("error", function () {
      console.warn("Image not found: " + imageUrl);
      img.classList.add("d-none");
      fallback.classList.remove("d-none");
    });

    media.appendChild(img);
    media.appendChild(fallback);

    // 2. Badge
    var badge = document.createElement("span");
    badge.className = "cc-deal-badge mb-2";
    badge.textContent = deal.badge;

    // 3. Title & Description
    var body = document.createElement("div");
    body.className = "cc-deal-body";

    var title = document.createElement("h2");
    title.className = "cc-deal-title";
    title.textContent = deal.title;

    var desc = document.createElement("p");
    desc.className = "cc-deal-desc mb-3";
    desc.textContent = deal.description;

    body.appendChild(title);
    body.appendChild(desc);

    // 4. Price row (optional prefix + dealPrice, struck regularPrice, computed savings)
    var footer = document.createElement("div");
    footer.className = "cc-deal-footer mt-auto pt-3";

    var priceBlock = document.createElement("div");
    priceBlock.className = "cc-deal-prices";

    var mainPriceLine = document.createElement("div");
    mainPriceLine.className = "cc-deal-price-line";

    var dealPriceEl = document.createElement("span");
    dealPriceEl.className = "cc-price cc-deal-price";
    dealPriceEl.textContent = (deal.pricePrefix ? deal.pricePrefix + " " : "") + formatPrice(deal.dealPrice);

    var regularPriceEl = document.createElement("del");
    regularPriceEl.className = "cc-deal-regular-price";
    regularPriceEl.textContent = formatPrice(deal.regularPrice);

    mainPriceLine.appendChild(dealPriceEl);
    mainPriceLine.appendChild(regularPriceEl);

    var savingsAmount = deal.regularPrice - deal.dealPrice;
    var savingsEl = document.createElement("span");
    savingsEl.className = "cc-deal-savings";
    savingsEl.textContent = "Save " + formatPrice(savingsAmount);

    priceBlock.appendChild(mainPriceLine);
    priceBlock.appendChild(savingsEl);

    // 5. Claim button
    var claimBtn = document.createElement("button");
    claimBtn.type = "button";
    claimBtn.className = "btn btn-cc-secondary cc-claim-btn";
    claimBtn.dataset.dealId = deal.id;
    claimBtn.textContent = "Claim";

    footer.appendChild(priceBlock);
    footer.appendChild(claimBtn);

    card.appendChild(media);
    card.appendChild(badge);
    card.appendChild(body);
    card.appendChild(footer);
    col.appendChild(card);

    return col;
  }

  document.addEventListener("DOMContentLoaded", function () {
    // ---------------------------------------------------------
    // 1. Live Countdown Timer (starts at 02:14:09 -> 8,049s)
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
    // 2. Render & Synchronized Search, Dropdown & Chip Filters
    // ---------------------------------------------------------
    var searchInput = document.getElementById("deal-search");
    var categorySelect = document.getElementById("category-select");
    var categoryChips = document.querySelectorAll(".cc-chip");
    var dealsGrid = document.getElementById("deals-grid");
    var noDealsMessage = document.getElementById("no-deals-message");

    var activeCategory = "All";

    function matchesDeal(deal, query) {
      var categoryMatches = activeCategory === "All" || deal.category === activeCategory;
      if (!categoryMatches) {
        return false;
      }

      if (!query) {
        return true;
      }

      var titleText = normalizeText(deal.title);
      var descText = normalizeText(deal.description);
      var categoryText = normalizeText(deal.category);

      return (
        titleText.indexOf(query) !== -1 ||
        descText.indexOf(query) !== -1 ||
        categoryText.indexOf(query) !== -1
      );
    }

    function renderDeals() {
      var query = normalizeText(searchInput.value);
      var filteredDeals = DEALS.filter(function (deal) {
        return matchesDeal(deal, query);
      });

      dealsGrid.innerHTML = "";

      if (filteredDeals.length === 0) {
        dealsGrid.classList.add("d-none");
        noDealsMessage.classList.remove("d-none");
        return;
      }

      dealsGrid.classList.remove("d-none");
      noDealsMessage.classList.add("d-none");

      var fragment = document.createDocumentFragment();
      filteredDeals.forEach(function (deal) {
        fragment.appendChild(createDealCard(deal));
      });
      dealsGrid.appendChild(fragment);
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

      renderDeals();
    }

    searchInput.addEventListener("input", renderDeals);

    categorySelect.addEventListener("change", function (event) {
      setCategory(event.target.value);
    });

    categoryChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        setCategory(chip.dataset.category);
      });
    });

    // ---------------------------------------------------------
    // 3. Claim Deal -> Shared Cart (cc_cart) & Toast Message
    // ---------------------------------------------------------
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

    function addDealToCart(deal) {
      var cartItems = loadCartSafely();
      var existingItem = null;

      for (var i = 0; i < cartItems.length; i += 1) {
        if (cartItems[i] && cartItems[i].id === deal.id) {
          existingItem = cartItems[i];
          break;
        }
      }

      if (existingItem) {
        var currentQty = Number(existingItem.quantity);
        existingItem.quantity = isNaN(currentQty) || currentQty < 1 ? 1 : currentQty + 1;
      } else {
        cartItems.push({
          id: deal.id,
          name: deal.title,
          size: null,
          addons: [],
          quantity: 1,
          unitPrice: deal.dealPrice
        });
      }

      saveCartSafely(cartItems);

      if (typeof window.ccUpdateCartBadge === "function") {
        window.ccUpdateCartBadge();
      }
    }

    // Event delegation on the grid so one handler covers all Claim buttons
    dealsGrid.addEventListener("click", function (event) {
      var claimBtn = event.target.closest(".cc-claim-btn");
      if (!claimBtn || !dealsGrid.contains(claimBtn)) {
        return;
      }

      var deal = findDealById(claimBtn.dataset.dealId);
      if (!deal) {
        return;
      }

      addDealToCart(deal);
      showToast("Deal added to your cart");
    });

    // Initial render of all 12 deals
    renderDeals();
  });
})();
