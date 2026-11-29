/* ==========================================================================
   Crave Corner - Order Confirmation & Tracking Script (js/order-confirmation.js)
   Member 2 (Ordering): Displays the last placed order and live 4-step tracking.
   ========================================================================== */

/* --------------------------------------------------------------------------
   Constants (storage keys, timing rules, and page filenames)
   -------------------------------------------------------------------------- */

// localStorage key for the most recently placed order object
const LAST_ORDER_KEY = "cc_last_order";

// localStorage key for the array of all placed orders (used by Order History)
const ORDERS_LIST_KEY = "cc_orders";

// localStorage key for the shared cart array (should be empty after checkout)
const CART_STORAGE_KEY = "cc_cart";

// Minutes until the order moves from step 1 ("Placed") to step 2 ("Preparing")
const PLACED_UNTIL = 5;

// Minutes until the order moves from step 2 ("Preparing") to step 3 ("On the way" / "Ready for pickup")
const PREPARING_UNTIL = 15;

// Total delivery/pickup time in minutes (step 4 "Delivered" / "Picked up" at 30+ minutes)
const DELIVERY_TIME = 30;

// Length of one minute in milliseconds (change to 1000 for a 30-second demo)
const MINUTE_IN_MS = 60000;

// How often the tracking display updates automatically (every 10 seconds)
const TRACKING_REFRESH_MS = 10000;

// How long the tracking card highlight stays visible after clicking Track Your Order
const HIGHLIGHT_DURATION_MS = 1500;

// Page filenames assumed across the group repository
const HOME_PAGE = "../index.html";

// Menu page filename (used for Browse Menu and as Back button fallback)
const MENU_PAGE = "menu.html";

// Checkout page filename
const CHECKOUT_PAGE = "checkout.html";

// Keeps track of the active highlight timeout so repeated clicks reset cleanly
var highlightTimerId = null;

/* --------------------------------------------------------------------------
   Storage & Helper Functions
   -------------------------------------------------------------------------- */

// Safely reads the last placed order from localStorage; returns null if missing or invalid
function loadLastOrder() {
  try {
    var rawOrder = localStorage.getItem(LAST_ORDER_KEY);
    if (!rawOrder) {
      return null;
    }

    var parsedOrder = JSON.parse(rawOrder);
    if (!parsedOrder || typeof parsedOrder !== "object") {
      return null;
    }

    if (!parsedOrder.orderId || !Array.isArray(parsedOrder.items)) {
      return null;
    }

    return parsedOrder;
  } catch (error) {
    return null;
  }
}

// Formats a whole number in rupees like "Rs. 1,250"
function formatPrice(amount) {
  var rounded = Math.round(Number(amount));
  if (isNaN(rounded)) {
    rounded = 0;
  }
  return "Rs. " + rounded.toLocaleString("en-US");
}

// Formats a timestamp in milliseconds as a short time like "7:45 PM"
function formatClockTime(timestampMs) {
  var dateObj = new Date(timestampMs);
  return dateObj.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

// Returns true if the order's deliveryType is Pickup
function isPickupOrder(order) {
  if (!order || typeof order.deliveryType !== "string") {
    return false;
  }
  if (order.deliveryType.trim().toLowerCase() === "pickup") {
    return true;
  }
  return false;
}

// Updates the header cart badge so it shows 0 after checkout clears the cart
function updateCartBadge() {
  if (typeof window.ccUpdateCartBadge === "function") {
    window.ccUpdateCartBadge();
    return;
  }

  var badgeEl = document.getElementById("cc-cart-count");
  if (badgeEl) {
    badgeEl.textContent = "0";
  }
}

// Saves the updated status string into cc_last_order and the matching entry in cc_orders
function saveStatus(orderId, newStatus) {
  // Update cc_last_order if it matches this orderId
  try {
    var rawLast = localStorage.getItem(LAST_ORDER_KEY);
    if (rawLast) {
      var parsedLast = JSON.parse(rawLast);
      if (parsedLast && parsedLast.orderId === orderId && parsedLast.status !== newStatus) {
        parsedLast.status = newStatus;
        localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(parsedLast));
      }
    }
  } catch (error) {
    // Ignore storage errors if browser blocks localStorage
  }

  // Update matching order in cc_orders array for Order History
  try {
    var rawList = localStorage.getItem(ORDERS_LIST_KEY);
    if (rawList) {
      var parsedList = JSON.parse(rawList);
      if (Array.isArray(parsedList)) {
        var listChanged = false;
        for (var i = 0; i < parsedList.length; i = i + 1) {
          if (parsedList[i] && parsedList[i].orderId === orderId) {
            if (parsedList[i].status !== newStatus) {
              parsedList[i].status = newStatus;
              listChanged = true;
            }
          }
        }
        if (listChanged) {
          localStorage.setItem(ORDERS_LIST_KEY, JSON.stringify(parsedList));
        }
      }
    }
  } catch (error) {
    // Ignore storage errors if browser blocks localStorage
  }
}

/* --------------------------------------------------------------------------
   Order Display Functions
   -------------------------------------------------------------------------- */

// Shows the "No recent order found." card and hides the order content
function showNoOrderMessage() {
  var noOrderSection = document.getElementById("no-order-section");
  var orderContent = document.getElementById("order-content");

  if (noOrderSection) {
    noOrderSection.classList.remove("d-none");
  }
  if (orderContent) {
    orderContent.classList.add("d-none");
  }
}

// Returns the placedAt timestamp in milliseconds (falls back safely if placedAt is missing)
function getPlacedTimestamp(order) {
  if (typeof order.placedAt === "number" && !isNaN(order.placedAt)) {
    return order.placedAt;
  }
  if (order.date) {
    var parsedTime = Date.parse(order.date);
    if (!isNaN(parsedTime)) {
      return parsedTime;
    }
  }
  return Date.now();
}

// Displays the estimated delivery or pickup time (placedAt + 30 minutes)
function showEstimatedTime(order) {
  var labelEl = document.getElementById("estimated-time-label");
  var timeEl = document.getElementById("estimated-time-text");
  var pickup = isPickupOrder(order);

  if (labelEl) {
    if (pickup) {
      labelEl.textContent = "Estimated Pickup Time";
    } else {
      labelEl.textContent = "Estimated Delivery";
    }
  }

  var placedMs = getPlacedTimestamp(order);
  var estimatedTime = formatClockTime(placedMs + (DELIVERY_TIME * MINUTE_IN_MS));

  if (timeEl) {
    timeEl.textContent = estimatedTime;
  }
}

// Displays the personalised thank-you sentence using the customer's first name
function showThankYouMessage(order) {
  var subtextEl = document.getElementById("thank-you-subtext");
  if (!subtextEl) {
    return;
  }

  var firstName = "Customer";
  if (order.customer && typeof order.customer.name === "string") {
    var trimmedName = order.customer.name.trim();
    if (trimmedName !== "") {
      firstName = trimmedName.split(" ")[0];
    }
  }

  subtextEl.textContent = "Dear " + firstName + ", we are preparing your food with care.";
}

// Renders each ordered item row (name, options, quantity, and line total)
function showOrderItems(items) {
  var itemsContainer = document.getElementById("order-items-list");
  if (!itemsContainer) {
    return;
  }

  itemsContainer.innerHTML = "";

  for (var i = 0; i < items.length; i = i + 1) {
    var item = items[i];
    var unitPrice = Number(item.unitPrice !== undefined ? item.unitPrice : item.price);
    if (isNaN(unitPrice)) {
      unitPrice = 0;
    }
    var quantity = Number(item.quantity !== undefined ? item.quantity : item.qty);
    if (isNaN(quantity) || quantity < 1) {
      quantity = 1;
    }

    var row = document.createElement("div");
    row.className = "order-item-row";

    var infoBox = document.createElement("div");
    infoBox.className = "order-item-info";

    var nameEl = document.createElement("span");
    nameEl.className = "order-item-name";
    nameEl.textContent = item.name || "Menu Item";
    infoBox.appendChild(nameEl);

    var metaParts = ["Qty: " + quantity];
    if (item.size) {
      metaParts.push(item.size);
    }
    if (Array.isArray(item.addons) && item.addons.length > 0) {
      metaParts.push(item.addons.join(", "));
    }

    var metaEl = document.createElement("span");
    metaEl.className = "order-item-meta";
    metaEl.textContent = metaParts.join(" | ");
    infoBox.appendChild(metaEl);

    var lineTotalEl = document.createElement("span");
    lineTotalEl.className = "order-item-total";
    lineTotalEl.textContent = formatPrice(unitPrice * quantity);

    row.appendChild(infoBox);
    row.appendChild(lineTotalEl);
    itemsContainer.appendChild(row);
  }
}

// Displays subtotal, delivery fee ("Rs. 200" or "Free"), tax, discount, total, payment, and address
function showOrderDetails(order) {
  showOrderItems(order.items);

  var subtotalEl = document.getElementById("summary-subtotal");
  var deliveryEl = document.getElementById("summary-delivery");
  var taxEl = document.getElementById("summary-tax");
  var discountRow = document.getElementById("summary-discount-row");
  var discountEl = document.getElementById("summary-discount");
  var totalEl = document.getElementById("summary-total");
  var paymentEl = document.getElementById("order-payment");
  var addressLabelEl = document.getElementById("order-address-label");
  var addressEl = document.getElementById("order-address");

  if (subtotalEl) {
    subtotalEl.textContent = formatPrice(order.subtotal || 0);
  }

  var pickup = isPickupOrder(order);
  var fee = Number(order.deliveryFee || 0);
  if (deliveryEl) {
    if (pickup || fee === 0) {
      deliveryEl.textContent = "Free";
      deliveryEl.classList.add("delivery-free");
    } else {
      deliveryEl.textContent = formatPrice(fee);
      deliveryEl.classList.remove("delivery-free");
    }
  }

  if (taxEl) {
    taxEl.textContent = formatPrice(order.tax || 0);
  }

  var discountAmount = Number(order.discount || 0);
  if (discountRow && discountEl) {
    if (discountAmount > 0) {
      discountEl.textContent = "- " + formatPrice(discountAmount);
      discountRow.classList.remove("d-none");
    } else {
      discountRow.classList.add("d-none");
    }
  }

  if (totalEl) {
    totalEl.textContent = formatPrice(order.total || 0);
  }

  if (paymentEl) {
    paymentEl.textContent = order.payment || "Cash on Delivery";
  }

  if (addressLabelEl && addressEl) {
    if (pickup) {
      addressLabelEl.textContent = "Pickup Location";
      addressEl.textContent = "Pickup from Crave Corner";
    } else {
      addressLabelEl.textContent = "Delivery Address";
      var customerAddress = "";
      if (order.customer && typeof order.customer.address === "string") {
        customerAddress = order.customer.address.trim();
      }
      addressEl.textContent = customerAddress !== "" ? customerAddress : "Not provided";
    }
  }
}

// Shows the confirmation card, thank-you message, estimated time, and order details
function showConfirmation(order) {
  var noOrderSection = document.getElementById("no-order-section");
  var orderContent = document.getElementById("order-content");
  var orderIdEl = document.getElementById("order-id-text");

  if (noOrderSection) {
    noOrderSection.classList.add("d-none");
  }
  if (orderContent) {
    orderContent.classList.remove("d-none");
  }
  if (orderIdEl) {
    orderIdEl.textContent = order.orderId;
  }

  showEstimatedTime(order);
  showThankYouMessage(order);
  showOrderDetails(order);
}

/* --------------------------------------------------------------------------
   Live Order Tracking Functions
   -------------------------------------------------------------------------- */

// Calculates how many minutes have passed since the order was placed
function calculateMinutesPassed(order) {
  var placedMs = getPlacedTimestamp(order);
  var elapsedMs = Date.now() - placedMs;
  if (elapsedMs < 0) {
    elapsedMs = 0;
  }
  return elapsedMs / MINUTE_IN_MS;
}

// Returns the active step number (1 to 4) based on elapsed minutes
function findCurrentStep(minutesPassed) {
  if (minutesPassed < PLACED_UNTIL) {
    return 1;
  }
  if (minutesPassed < PREPARING_UNTIL) {
    return 2;
  }
  if (minutesPassed < DELIVERY_TIME) {
    return 3;
  }
  return 4;
}

// Updates step labels to match Delivery or Pickup wording
function setTimelineLabels(isPickup) {
  var step3Label = document.getElementById("step-label-3");
  var step4Label = document.getElementById("step-label-4");

  if (step3Label) {
    step3Label.textContent = isPickup ? "Ready for pickup" : "On the way";
  }
  if (step4Label) {
    step4Label.textContent = isPickup ? "Picked up" : "Delivered";
  }
}

// Returns the human-readable status sentence for the current step
function getStatusSentence(currentStep, isPickup) {
  if (currentStep === 1) {
    return "Your order has been placed and received by our kitchen.";
  }
  if (currentStep === 2) {
    return "Your order is being prepared.";
  }
  if (currentStep === 3) {
    if (isPickup) {
      return "Your order is ready for pickup at Crave Corner.";
    }
    return "Your order is on the way to you.";
  }
  if (isPickup) {
    return "Your order has been picked up. Enjoy your meal!";
  }
  return "Your order has been delivered. Enjoy your meal!";
}

// Returns the status label saved into cc_last_order and cc_orders
function getSavedStatusLabel(currentStep, isPickup) {
  if (currentStep === 1) {
    return "Order Placed";
  }
  if (currentStep === 2) {
    return "Preparing";
  }
  if (currentStep === 3) {
    return isPickup ? "Ready for pickup" : "On the way";
  }
  return isPickup ? "Picked up" : "Delivered";
}

// Returns the remaining time text under the tracking status sentence
function getTimeLeftText(minutesPassed, isPickup) {
  if (minutesPassed >= DELIVERY_TIME) {
    return isPickup ? "Order picked up" : "Order arrived!";
  }

  var remaining = Math.ceil(DELIVERY_TIME - minutesPassed);
  if (remaining < 1) {
    remaining = 1;
  }
  if (remaining === 1) {
    return "About 1 minute left";
  }
  return "About " + remaining + " minutes left";
}

// Updates the timeline step classes, status sentence, time left, and saved order status
function updateTracking(lastOrder) {
  if (!lastOrder) {
    return;
  }

  var pickup = isPickupOrder(lastOrder);
  var minutesPassed = calculateMinutesPassed(lastOrder);
  var currentStep = findCurrentStep(minutesPassed);

  setTimelineLabels(pickup);

  // Update each of the 4 steps: done (dark brown), current (terracotta), or upcoming (white)
  for (var stepNum = 1; stepNum <= 4; stepNum = stepNum + 1) {
    var stepEl = document.getElementById("step-" + stepNum);
    if (!stepEl) {
      continue;
    }

    stepEl.classList.remove("step-done");
    stepEl.classList.remove("step-current");
    stepEl.removeAttribute("aria-current");

    if (stepNum < currentStep) {
      stepEl.classList.add("step-done");
    } else if (stepNum === currentStep) {
      stepEl.classList.add("step-current");
      stepEl.setAttribute("aria-current", "step");
    }
  }

  var statusTextEl = document.getElementById("tracking-status-text");
  if (statusTextEl) {
    statusTextEl.textContent = getStatusSentence(currentStep, pickup);
  }

  var timeLeftEl = document.getElementById("tracking-time-left");
  if (timeLeftEl) {
    timeLeftEl.textContent = getTimeLeftText(minutesPassed, pickup);
  }

  var savedStatus = getSavedStatusLabel(currentStep, pickup);
  if (lastOrder.status !== savedStatus) {
    lastOrder.status = savedStatus;
    saveStatus(lastOrder.orderId, savedStatus);
  }
}

/* --------------------------------------------------------------------------
   Navigation & Button Actions
   -------------------------------------------------------------------------- */

// Goes back to the previous page if history exists, otherwise opens menu.html
function goBack() {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = MENU_PAGE;
  }
}

// Smoothly scrolls to the Order Tracking card and highlights it briefly
function scrollToTracking() {
  var trackingSection = document.getElementById("tracking-section");
  if (!trackingSection) {
    return;
  }

  trackingSection.scrollIntoView({ behavior: "smooth", block: "center" });
  trackingSection.classList.add("tracking-highlight");

  if (highlightTimerId !== null) {
    clearTimeout(highlightTimerId);
  }

  highlightTimerId = setTimeout(function () {
    trackingSection.classList.remove("tracking-highlight");
    highlightTimerId = null;
  }, HIGHLIGHT_DURATION_MS);
}

/* --------------------------------------------------------------------------
   Page Initialization
   -------------------------------------------------------------------------- */

// Loads the last order, sets up event listeners, and starts live 10-second tracking
function initOrderConfirmationPage() {
  var backBtn = document.getElementById("back-btn");
  if (backBtn) {
    backBtn.addEventListener("click", goBack);
  }

  var trackBtn = document.getElementById("track-order-btn");
  if (trackBtn) {
    trackBtn.addEventListener("click", scrollToTracking);
  }

  updateCartBadge();

  var lastOrder = loadLastOrder();
  if (!lastOrder) {
    showNoOrderMessage();
    return;
  }

  showConfirmation(lastOrder);
  updateTracking(lastOrder);

  // Refresh tracking progress every 10 seconds without reloading the page
  setInterval(function () {
    updateTracking(lastOrder);
  }, TRACKING_REFRESH_MS);
}

document.addEventListener("DOMContentLoaded", initOrderConfirmationPage);
