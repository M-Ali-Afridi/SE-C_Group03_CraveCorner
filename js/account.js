/* ==========================================================================
   Author: M. Rehan Sadiq
   Roll Number: 26i-3122
   Section: Section C
   Crave Corner - My Account & Order History Script (js/account.js)
   Reads the logged-in session, manages per-user orders in localStorage,
   renders the order list and details modal, and handles logout.
   ========================================================================== */

(function () {
  "use strict";

  var SESSION_KEY = "cc_current_user";
  var ORDERS_KEY = "cc_orders";

  // Demo account: sample orders are seeded ONLY for this email (case-insensitive)
  // so the order-details feature can be demonstrated without affecting real users.
  var DEMO_EMAIL = "demo@cravecorner.com";

  // The three sample orders seeded exclusively for the demo account above.
  // Shape matches the checkout writer (orderId, items with unitPrice/quantity,
  // subtotal/deliveryFee/tax/discount/total) so normalizeOrder handles them
  // the same way as real checkout orders.
  var SAMPLE_ORDERS = [
    {
      orderId: "#CC104",
      status: "Delivered",
      ownerEmail: DEMO_EMAIL,
      items: [{ name: "Crunch Chicken Burger", unitPrice: 649, quantity: 1 }],
      subtotal: 649, deliveryFee: 0, tax: 0, discount: 0, total: 649
    },
    {
      orderId: "#CC105",
      status: "Preparing",
      ownerEmail: DEMO_EMAIL,
      items: [{ name: "Crave Zinger Burger", unitPrice: 749, quantity: 1 }],
      subtotal: 749, deliveryFee: 0, tax: 0, discount: 0, total: 749
    },
    {
      orderId: "#CC106",
      status: "Cancelled",
      ownerEmail: DEMO_EMAIL,
      items: [{ name: "Loaded Cheese Fries", unitPrice: 499, quantity: 1 }],
      subtotal: 499, deliveryFee: 0, tax: 0, discount: 0, total: 499
    }
  ];

  var activeUserOrders = [];

  /* ------------------------------------------------------------------------
     1. Storage & Session Helpers
     ------------------------------------------------------------------------ */

  /**
   * Safely parses JSON from localStorage or sessionStorage.
   */
  function readJsonFromStorage(storage, key, fallback) {
    try {
      var raw = storage.getItem(key);
      if (!raw) {
        return fallback;
      }
      return JSON.parse(raw);
    } catch (error) {
      return fallback;
    }
  }

  /**
   * Reads the active session the same way js/auth.js does
   * (checks localStorage first for Remember Me, then sessionStorage).
   */
  function getCurrentSession() {
    var localSession = readJsonFromStorage(window.localStorage, SESSION_KEY, null);
    if (localSession && typeof localSession === "object" && localSession.email) {
      return localSession;
    }

    var tabSession = readJsonFromStorage(window.sessionStorage, SESSION_KEY, null);
    if (tabSession && typeof tabSession === "object" && tabSession.email) {
      return tabSession;
    }

    return null;
  }

  /**
   * Clears the active session from both localStorage and sessionStorage.
   */
  function clearSession() {
    try {
      window.localStorage.removeItem(SESSION_KEY);
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch (error) {
      // Ignore storage removal errors
    }
  }

  /**
   * Extracts the user's first name without changing capitalization.
   */
  function getExactFirstName(session) {
    if (session && typeof session.firstName === "string" && session.firstName.trim()) {
      return session.firstName.trim();
    }
    var full = String((session && session.fullName) || "").trim();
    return full ? full.split(/\s+/)[0] : "Guest";
  }

  /**
   * Swaps cc_favorites to belong to newEmail (string) or no one (null/undefined).
   * Saves the outgoing owner's list under cc_favorites_user_<email>, then
   * restores the incoming owner's list into cc_favorites (or removes it).
   * Duplicated verbatim from js/auth.js because account.html does not load auth.js.
   */
  function switchFavoritesOwner(newEmail) {
    try {
      var ownerKey = "cc_favorites_owner";
      var favKey   = "cc_favorites";

      // Step 1 – persist the current owner's list before switching away
      var currentOwner = window.localStorage.getItem(ownerKey);
      if (currentOwner) {
        var currentFav = window.localStorage.getItem(favKey);
        if (currentFav !== null) {
          window.localStorage.setItem("cc_favorites_user_" + currentOwner, currentFav);
        }
      }

      // Step 2 – record (or clear) the new owner
      var nextOwner = newEmail ? String(newEmail).trim().toLowerCase() : null;
      if (nextOwner) {
        window.localStorage.setItem(ownerKey, nextOwner);
      } else {
        window.localStorage.removeItem(ownerKey);
      }

      // Step 3 – load the new owner's saved list (or start fresh)
      if (nextOwner) {
        var saved = window.localStorage.getItem("cc_favorites_user_" + nextOwner);
        if (saved !== null) {
          window.localStorage.setItem(favKey, saved);
        } else {
          window.localStorage.removeItem(favKey);
        }
      } else {
        window.localStorage.removeItem(favKey);
      }
    } catch (error) {
      // Ignore storage access errors so the rest of the app stays responsive
    }
  }

  /**
   * Reads the flat cc_orders array from localStorage.
   * If the stored value is a non-array object (old per-user MAP format),
   * converts it ONCE into a flat list by lifting each key's orders and
   * stamping ownerEmail on them, then saves the converted list.
   * Returns [] when nothing is stored or the data is corrupted.
   */
  function loadAllOrders() {
    var raw;
    try {
      raw = window.localStorage.getItem(ORDERS_KEY);
    } catch (error) {
      return [];
    }

    if (!raw) {
      return [];
    }

    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (error) {
      // Corrupted JSON — start fresh without destroying the key
      return [];
    }

    // ---- One-time migration: old MAP → flat array -------------------------
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      var flat = [];
      var keys = Object.keys(parsed);
      for (var k = 0; k < keys.length; k += 1) {
        var ownerEmail = keys[k];
        var bucket = parsed[ownerEmail];
        if (!Array.isArray(bucket)) {
          continue;
        }
        for (var j = 0; j < bucket.length; j += 1) {
          var entry = bucket[j];
          if (entry && typeof entry === "object") {
            // Stamp ownerEmail only when not already set
            if (!entry.ownerEmail) {
              entry.ownerEmail = ownerEmail;
            }
            flat.push(entry);
          }
        }
      }
      try {
        window.localStorage.setItem(ORDERS_KEY, JSON.stringify(flat));
      } catch (error) {
        // Ignore write errors; return migrated list in-memory
      }
      return flat;
    }

    return Array.isArray(parsed) ? parsed : [];
  }

  /**
   * Saves the full flat orders array back to cc_orders.
   */
  function saveAllOrders(orders) {
    try {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch (error) {
      // Ignore storage quota / access errors
    }
  }

  /**
   * Sanitizes a single order object so missing or invalid fields never crash
   * the UI.  Accepts both shapes:
   *   Checkout shape : orderId, items[]{name, unitPrice, quantity, size},
   *                    subtotal, deliveryFee, tax, discount, total,
   *                    deliveryType, placedAt, ownerEmail / userEmail
   *   Legacy shape   : id, items[]{name, price, qty},
   *                    deliveryFee, status
   * All recognised fields are preserved on the returned object.
   */
  function normalizeOrder(rawOrder) {
    if (!rawOrder || typeof rawOrder !== "object") {
      return null;
    }

    // id — accept orderId OR id
    var orderId = "";
    if (typeof rawOrder.orderId === "string" && rawOrder.orderId.trim()) {
      orderId = rawOrder.orderId.trim();
    } else if (typeof rawOrder.id === "string" && rawOrder.id.trim()) {
      orderId = rawOrder.id.trim();
    } else {
      orderId = "#CC000";
    }

    var status = typeof rawOrder.status === "string" && rawOrder.status.trim()
      ? rawOrder.status.trim()
      : "Preparing";

    // items — each item may use unitPrice or price, quantity or qty, and optional size
    var cleanItems = [];
    if (Array.isArray(rawOrder.items)) {
      rawOrder.items.forEach(function (rawItem) {
        if (!rawItem || typeof rawItem !== "object") {
          return;
        }
        var itemName = typeof rawItem.name === "string" && rawItem.name.trim()
          ? rawItem.name.trim()
          : "Dish";

        // unitPrice takes priority over price
        var rawPrice = rawItem.unitPrice !== undefined ? rawItem.unitPrice : rawItem.price;
        var itemPrice = Number(rawPrice);

        // quantity takes priority over qty
        var rawQty = rawItem.quantity !== undefined ? rawItem.quantity : rawItem.qty;
        var itemQty = Number(rawQty);

        var itemSize = typeof rawItem.size === "string" && rawItem.size.trim()
          ? rawItem.size.trim()
          : null;

        // Preserve add-ons as clean strings (supports strings or { name } objects)
        var cleanAddons = [];
        if (Array.isArray(rawItem.addons)) {
          rawItem.addons.forEach(function (addon) {
            if (typeof addon === "string" && addon.trim()) {
              cleanAddons.push(addon.trim());
            } else if (addon && typeof addon === "object" && typeof addon.name === "string" && addon.name.trim()) {
              cleanAddons.push(addon.name.trim());
            }
          });
        }

        cleanItems.push({
          name: itemName,
          price: !isNaN(itemPrice) && itemPrice >= 0 ? itemPrice : 0,
          qty: !isNaN(itemQty) && itemQty > 0 ? Math.floor(itemQty) : 1,
          size: itemSize,
          addons: cleanAddons
        });
      });
    }

    // Stored totals — use when valid numbers, otherwise null (computed later)
    function safeNum(val) {
      var n = Number(val);
      return (!isNaN(n) && n >= 0) ? n : null;
    }

    // Converts placedAt (millisecond number, numeric string, or ISO string) to ms
    function parsePlacedAt(val) {
      if (typeof val === "number") {
        return isFinite(val) && val > 0 ? val : null;
      }
      if (typeof val === "string") {
        var trimmed = val.trim();
        if (!trimmed) {
          return null;
        }
        if (/^\d+(\.\d+)?$/.test(trimmed)) {
          var num = Number(trimmed);
          return isFinite(num) && num > 0 ? num : null;
        }
        var parsed = Date.parse(trimmed);
        return !isNaN(parsed) && parsed > 0 ? parsed : null;
      }
      return null;
    }

    var fee = Number(rawOrder.deliveryFee);

    // ownerEmail — accept ownerEmail or userEmail
    var ownerEmail = "";
    if (typeof rawOrder.ownerEmail === "string") {
      ownerEmail = rawOrder.ownerEmail.trim().toLowerCase();
    } else if (typeof rawOrder.userEmail === "string") {
      ownerEmail = rawOrder.userEmail.trim().toLowerCase();
    }

    return {
      id:           orderId,
      status:       status,
      items:        cleanItems,
      deliveryFee:  !isNaN(fee) && fee >= 0 ? fee : 0,
      subtotal:     safeNum(rawOrder.subtotal),
      tax:          safeNum(rawOrder.tax),
      discount:     safeNum(rawOrder.discount),
      total:        safeNum(rawOrder.total),
      deliveryType: typeof rawOrder.deliveryType === "string" ? rawOrder.deliveryType.trim() : null,
      placedAt:     parsePlacedAt(rawOrder.placedAt),
      ownerEmail:   ownerEmail
    };
  }

  /**
   * Loads and returns orders belonging to the logged-in user.
   * - Runs the MAP→flat migration via loadAllOrders() if needed.
   * - Claims ownerless orders only when customer.email matches this user.
   * - Seeds the three sample orders for the demo account when it owns none.
   * - Sorts newest first by placedAt; sample orders (no placedAt) stay last.
   */
  function loadOrSeedUserOrders(session) {
    var userEmail = String((session && session.email) || "").trim().toLowerCase();
    var allOrders = loadAllOrders();
    var dirty = false; // tracks whether we need to write allOrders back

    // ---- Claim ownerless orders matching this user's customer.email ------
    for (var i = 0; i < allOrders.length; i += 1) {
      var o = allOrders[i];
      if (o && typeof o === "object") {
        var stored = String(o.ownerEmail || o.userEmail || "").trim().toLowerCase();
        if (!stored) {
          var customerEmail = (o.customer && typeof o.customer.email === "string")
            ? o.customer.email.trim().toLowerCase()
            : "";
          if (customerEmail && customerEmail === userEmail) {
            o.ownerEmail = userEmail;
            dirty = true;
          }
        }
      }
    }

    // ---- Demo account seeding --------------------------------------------
    var isDemoAccount = userEmail === DEMO_EMAIL.trim().toLowerCase();
    if (isDemoAccount) {
      // Check whether the demo account already owns at least one order
      var demoHasOrders = false;
      for (var d = 0; d < allOrders.length; d += 1) {
        var od = allOrders[d];
        if (od && String(od.ownerEmail || "").trim().toLowerCase() === userEmail) {
          demoHasOrders = true;
          break;
        }
      }
      if (!demoHasOrders) {
        // Append sample orders; they already carry ownerEmail = DEMO_EMAIL
        for (var s = 0; s < SAMPLE_ORDERS.length; s += 1) {
          allOrders.push(SAMPLE_ORDERS[s]);
        }
        dirty = true;
      }
    }

    if (dirty) {
      saveAllOrders(allOrders);
    }

    // ---- Filter to this user's orders and normalize ----------------------
    var userOrders = [];
    for (var u = 0; u < allOrders.length; u += 1) {
      var raw = allOrders[u];
      if (!raw || typeof raw !== "object") {
        continue;
      }
      var ownerLower = String(raw.ownerEmail || raw.userEmail || "").trim().toLowerCase();
      if (ownerLower !== userEmail) {
        continue;
      }
      var clean = normalizeOrder(raw);
      if (clean && clean.items.length > 0) {
        userOrders.push(clean);
      }
    }

    // Sort: orders with placedAt descending (numeric ms), then sample orders (null)
    userOrders.sort(function (a, b) {
      if (a.placedAt !== null && b.placedAt !== null) {
        return b.placedAt - a.placedAt;
      }
      if (a.placedAt !== null) { return -1; }
      if (b.placedAt !== null) { return 1; }
      return 0;
    });

    return userOrders;
  }

  /* ------------------------------------------------------------------------
     2. Calculation & Formatting Helpers
     ------------------------------------------------------------------------ */

  /**
   * Derives the live display status of an order from the minutes elapsed
   * since order.placedAt (numeric ms).  Rules:
   *   < 5 min                 → "Order Placed"
   *   5 up to 15 min          → "Preparing"
   *   15 up to 30 min         → "On the way" (Delivery) | "Ready for pickup" (Pickup)
   *   30 min or more          → "Delivered"  (Delivery) | "Picked up"         (Pickup)
   * Orders with no placedAt, or whose stored status is "Cancelled", keep
   * their stored status unchanged.
   */
  function resolveOrderStatus(order) {
    // Cancelled orders and orders without a valid timestamp keep their stored status
    if (typeof order.placedAt !== "number" || isNaN(order.placedAt) ||
        String(order.status || "").trim() === "Cancelled") {
      return String(order.status || "").trim();
    }

    var minutesElapsed = (Date.now() - order.placedAt) / 60000;
    var isPickup = String(order.deliveryType || "").trim().toLowerCase() === "pickup";

    if (minutesElapsed < 5) {
      return "Order Placed";
    }
    if (minutesElapsed < 15) {
      return "Preparing";
    }
    if (minutesElapsed < 30) {
      return isPickup ? "Ready for pickup" : "On the way";
    }
    return isPickup ? "Picked up" : "Delivered";
  }

  /**
   * Returns the CSS class matching the order status badge colour.
   * "Delivered" and "Picked up" → delivered style.
   * "Cancelled"                 → cancelled style.
   * Everything else             → preparing style.
   */
  function getStatusBadgeClass(status) {
    var normalized = String(status || "").trim().toLowerCase();
    if (normalized === "delivered" || normalized === "picked up") {
      return "cc-status-badge cc-status-delivered";
    }
    if (normalized === "cancelled") {
      return "cc-status-badge cc-status-cancelled";
    }
    return "cc-status-badge cc-status-preparing";
  }

  /**
   * Formats a numeric PKR value as "Rs. 650".
   */
  function formatPrice(amount) {
    var safeAmount = Number(amount);
    if (isNaN(safeAmount)) {
      safeAmount = 0;
    }
    return "Rs. " + safeAmount.toLocaleString("en-US");
  }

  /**
   * Returns the display totals for an order.
   * Uses stored subtotal/deliveryFee/tax/discount/total when they are valid
   * numbers (set by checkout); falls back to computing from items otherwise.
   */
  function calculateOrderTotals(order) {
    // Compute from items as the baseline (used when stored values are absent)
    var computed = 0;
    order.items.forEach(function (item) {
      computed += item.price * item.qty;
    });

    var subtotal  = (order.subtotal  !== null && order.subtotal  !== undefined) ? order.subtotal  : computed;
    var fee       = (order.deliveryFee !== null && order.deliveryFee !== undefined) ? order.deliveryFee : 0;
    var tax       = (order.tax       !== null && order.tax       !== undefined) ? order.tax       : 0;
    var discount  = (order.discount  !== null && order.discount  !== undefined) ? order.discount  : 0;
    // Use stored total when present, otherwise derive it
    var total     = (order.total     !== null && order.total     !== undefined)
      ? order.total
      : subtotal + fee + tax - discount;

    return {
      subtotal:    subtotal,
      deliveryFee: fee,
      tax:         tax,
      discount:    discount,
      total:       total
    };
  }

  /**
   * Formats an item's display label with optional size and add-ons,
   * e.g. "Chicken Tikka Pizza (Large) + Extra Cheese".
   */
  function formatItemLabel(item) {
    var label = item.size ? item.name + " (" + item.size + ")" : item.name;
    if (item.addons && item.addons.length > 0) {
      label += " + " + item.addons.join(", ");
    }
    return label;
  }

  /**
   * Builds the primary dish summary text shown on an order row.
   * When an item has a size or add-ons, shows them in the label.
   */
  function getOrderDishSummary(order) {
    if (!order.items || order.items.length === 0) {
      return "Order Items";
    }
    var firstName = formatItemLabel(order.items[0]);
    if (order.items.length === 1) {
      return firstName;
    }
    return firstName + " +" + (order.items.length - 1) + " more";
  }

  /* ------------------------------------------------------------------------
     3. UI Rendering & Modal Helpers
     ------------------------------------------------------------------------ */

  /**
   * Updates the shared header account dropdown to show the logged-in user's name,
   * active "My Account" link, and "Logout" option without modifying js/layout.js.
   */
  function syncHeaderAccountState(session) {
    var accountBtn = document.getElementById("ccAccountDropdown");
    if (!accountBtn) {
      return;
    }

    var dropdownWrapper = accountBtn.closest(".dropdown");
    var menuEl = dropdownWrapper ? dropdownWrapper.querySelector(".dropdown-menu") : null;
    if (!menuEl) {
      return;
    }

    var firstName = getExactFirstName(session);
    var accountSvg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" ' +
        'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>' +
        '<circle cx="12" cy="7" r="4"></circle>' +
      "</svg>";

    accountBtn.innerHTML = accountSvg;
    var nameSpan = document.createElement("span");
    nameSpan.className = "cc-header-user-name";
    nameSpan.textContent = firstName;
    accountBtn.appendChild(nameSpan);
    accountBtn.setAttribute("aria-label", "Account: " + session.fullName);
    accountBtn.setAttribute("title", session.fullName);

    menuEl.innerHTML = "";

    var userHeaderLi = document.createElement("li");
    var userHeaderSpan = document.createElement("span");
    userHeaderSpan.className = "dropdown-item-text fw-semibold cc-dropdown-user-label";
    userHeaderSpan.textContent = session.fullName;
    userHeaderLi.appendChild(userHeaderSpan);

    var dividerLi = document.createElement("li");
    dividerLi.innerHTML = '<hr class="dropdown-divider">';

    var myAccountLi = document.createElement("li");
    var myAccountLink = document.createElement("a");
    myAccountLink.className = "dropdown-item active";
    myAccountLink.href = "account.html";
    myAccountLink.setAttribute("aria-current", "page");
    myAccountLink.textContent = "My Account";
    myAccountLi.appendChild(myAccountLink);

    var logoutLi = document.createElement("li");
    var logoutBtn = document.createElement("button");
    logoutBtn.type = "button";
    logoutBtn.id = "cc-header-logout-btn";
    logoutBtn.className = "dropdown-item cc-dropdown-logout";
    logoutBtn.textContent = "Logout";
    logoutBtn.addEventListener("click", handleLogout);
    logoutLi.appendChild(logoutBtn);

    menuEl.appendChild(userHeaderLi);
    menuEl.appendChild(dividerLi);
    menuEl.appendChild(myAccountLi);
    menuEl.appendChild(logoutLi);
  }

  /**
   * Renders the user's welcome greeting using the exact first name from sign-up.
   */
  function renderProfileWelcome(session) {
    var welcomeEl = document.getElementById("account-welcome-text");
    if (welcomeEl) {
      welcomeEl.textContent = "Welcome, " + getExactFirstName(session) + "!";
    }
  }

  /**
   * Renders the bordered list of orders or the friendly empty-state panel.
   */
  function renderOrdersList(orders) {
    var listEl = document.getElementById("orders-list");
    var emptyEl = document.getElementById("orders-empty-state");
    if (!listEl || !emptyEl) {
      return;
    }

    listEl.innerHTML = "";

    if (!orders || orders.length === 0) {
      listEl.classList.add("d-none");
      emptyEl.classList.remove("d-none");
      return;
    }

    emptyEl.classList.add("d-none");
    listEl.classList.remove("d-none");

    orders.forEach(function (order) {
      var totals = calculateOrderTotals(order);
      // Compute the live status from placedAt; fall back to stored status if no timestamp
      var displayStatus = resolveOrderStatus(order);

      var row = document.createElement("article");
      row.className = "cc-order-row";

      var mainInfo = document.createElement("div");
      mainInfo.className = "cc-order-main";

      var idSpan = document.createElement("span");
      idSpan.className = "cc-order-id";
      idSpan.textContent = order.id;

      var dishSpan = document.createElement("span");
      dishSpan.className = "cc-order-dish";
      dishSpan.textContent = getOrderDishSummary(order);

      mainInfo.appendChild(idSpan);
      mainInfo.appendChild(dishSpan);

      var metaInfo = document.createElement("div");
      metaInfo.className = "cc-order-meta";

      var priceSpan = document.createElement("span");
      priceSpan.className = "cc-price cc-order-price";
      priceSpan.textContent = formatPrice(totals.total);

      var statusSpan = document.createElement("span");
      statusSpan.className = getStatusBadgeClass(displayStatus);
      statusSpan.textContent = displayStatus;

      var detailsBtn = document.createElement("button");
      detailsBtn.type = "button";
      detailsBtn.className = "btn btn-cc-secondary cc-view-details-btn";
      detailsBtn.textContent = "View Details";
      detailsBtn.setAttribute("aria-label", "View details for order " + order.id);
      detailsBtn.addEventListener("click", function () {
        openOrderModal(order);
      });

      metaInfo.appendChild(priceSpan);
      metaInfo.appendChild(statusSpan);
      metaInfo.appendChild(detailsBtn);

      row.appendChild(mainInfo);
      row.appendChild(metaInfo);
      listEl.appendChild(row);
    });
  }

  /**
   * Populates and opens the Bootstrap modal for the selected order.
   */
  function openOrderModal(order) {
    var modalEl       = document.getElementById("orderDetailsModal");
    var titleEl       = document.getElementById("orderDetailsModalLabel");
    var statusEl      = document.getElementById("modal-order-status");
    var itemsBodyEl   = document.getElementById("modal-order-items-body");
    var subtotalEl    = document.getElementById("modal-order-subtotal");
    var deliveryRowEl = document.getElementById("modal-delivery-row");
    var deliveryEl    = document.getElementById("modal-order-delivery");
    var taxRowEl      = document.getElementById("modal-tax-row");
    var taxEl         = document.getElementById("modal-order-tax");
    var discountRowEl = document.getElementById("modal-discount-row");
    var discountEl    = document.getElementById("modal-order-discount");
    var totalEl       = document.getElementById("modal-order-total");

    if (!modalEl || !titleEl || !statusEl || !itemsBodyEl || !subtotalEl ||
        !deliveryRowEl || !deliveryEl || !taxRowEl || !taxEl ||
        !discountRowEl || !discountEl || !totalEl) {
      return;
    }

    // Header: title and live status badge
    titleEl.textContent  = "Order " + order.id;
    var displayStatus    = resolveOrderStatus(order);
    statusEl.className   = getStatusBadgeClass(displayStatus);
    statusEl.textContent = displayStatus;

    // Items table — show "Name (Size)" and add-ons when present
    itemsBodyEl.innerHTML = "";
    order.items.forEach(function (item) {
      var lineTotal = item.price * item.qty;
      var displayName = formatItemLabel(item);

      var tr = document.createElement("tr");

      var nameTd = document.createElement("td");
      nameTd.textContent = displayName;

      var qtyTd = document.createElement("td");
      qtyTd.className = "text-center";
      qtyTd.textContent = String(item.qty);

      var unitTd = document.createElement("td");
      unitTd.className = "text-end";
      unitTd.textContent = formatPrice(item.price);

      var lineTd = document.createElement("td");
      lineTd.className = "text-end fw-medium";
      lineTd.textContent = formatPrice(lineTotal);

      tr.appendChild(nameTd);
      tr.appendChild(qtyTd);
      tr.appendChild(unitTd);
      tr.appendChild(lineTd);
      itemsBodyEl.appendChild(tr);
    });

    var totals = calculateOrderTotals(order);
    subtotalEl.textContent = formatPrice(totals.subtotal);

    // Delivery row: show for orders that have a deliveryType; "Free" when fee is 0
    if (order.deliveryType) {
      deliveryEl.textContent = totals.deliveryFee > 0
        ? formatPrice(totals.deliveryFee)
        : "Free";
      deliveryRowEl.classList.remove("d-none");
    } else {
      deliveryRowEl.classList.add("d-none");
    }

    // Tax row: show only when tax > 0
    if (totals.tax > 0) {
      taxEl.textContent = formatPrice(totals.tax);
      taxRowEl.classList.remove("d-none");
    } else {
      taxRowEl.classList.add("d-none");
    }

    // Discount row: show only when discount > 0, formatted as "- Rs. X"
    if (totals.discount > 0) {
      discountEl.textContent = "- " + formatPrice(totals.discount);
      discountRowEl.classList.remove("d-none");
    } else {
      discountRowEl.classList.add("d-none");
    }

    totalEl.textContent = formatPrice(totals.total);

    if (window.bootstrap && window.bootstrap.Modal) {
      var modalInstance = window.bootstrap.Modal.getOrCreateInstance(modalEl);
      modalInstance.show();
    }
  }

  /* ------------------------------------------------------------------------
     4. Actions & Initialization
     ------------------------------------------------------------------------ */

  /**
   * Clears the session the same way js/auth.js does and returns to login.html.
   */
  function handleLogout() {
    clearSession();
    // Swap cc_favorites away from the logged-out user (visitor gets no list)
    switchFavoritesOwner(null);
    window.location.href = "login.html";
  }

  /**
   * Initializes the My Account page: checks auth, renders profile and orders.
   */
  function initAccountPage() {
    var session = getCurrentSession();
    if (!session) {
      window.location.replace("login.html");
      return;
    }

    var dashboardEl = document.getElementById("account-dashboard");
    if (dashboardEl) {
      dashboardEl.classList.remove("d-none");
    }

    syncHeaderAccountState(session);
    renderProfileWelcome(session);

    activeUserOrders = loadOrSeedUserOrders(session);
    renderOrdersList(activeUserOrders);

    var logoutBtn = document.getElementById("account-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", handleLogout);
    }

    // Re-calculate live statuses and re-render the list every 30 seconds
    // so badges update automatically while the page stays open.
    setInterval(function () {
      renderOrdersList(activeUserOrders);
    }, 30000);
  }

  document.addEventListener("DOMContentLoaded", initAccountPage);
})();
