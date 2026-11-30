/* =============================================================
   js/checkout.js  —  Crave Corner · Checkout Page
   Member 2 (Ordering) | Branch: i263145
   ============================================================= */

/* ----------------------------------------------------------------
   CONSTANTS — page filenames and storage / business-logic values
   ---------------------------------------------------------------- */
var CART_URL                = "cart.html";               // Cart page (same pages/ folder)
var MENU_URL                = "menu.html";               // Menu page (same pages/ folder)
var ORDER_CONFIRMATION_URL  = "order-confirmation.html"; // Order Confirmation page (same pages/ folder)

var CART_STORAGE_KEY  = "cc_cart";           // localStorage key for the cart array
var PROMO_STORAGE_KEY = "cravePromo";        // localStorage key for the active promo code
var ORDER_STORAGE_KEY = "cc_last_order";     // localStorage key for the most recent placed order
var ORDERS_LIST_KEY   = "cc_orders";         // localStorage key for the full order history list
var FORM_STORAGE_KEY  = "cc_checkout_form";  // localStorage key for auto-saved form values

// Flat delivery fee in Rs. when Delivery is chosen (Pickup is free)
var DELIVERY_FEE         = 200;
// Fee charged when customer selects Pickup (always Rs. 0)
var PICKUP_FEE           = 0;
var TAX_RATE             = 0.05;      // 5% tax applied to subtotal minus discount
var VALID_PROMO_CODE     = "CRAVE10"; // the only accepted promo code
var PROMO_DISCOUNT_RATE  = 0.10;     // 10% discount applied when promo is active

/* ================================================================
   DATA LAYER
   ================================================================ */

// Read the cart array from localStorage.
// Normalises items so the rest of the code always has:
// id, name, unitPrice, quantity, image, size, addons.
function loadCart() {
    var raw = "";
    try {
        raw = localStorage.getItem(CART_STORAGE_KEY);
    } catch (e) {
        return [];
    }
    if (!raw) {
        return [];
    }
    var items = [];
    try {
        items = JSON.parse(raw);
    } catch (e) {
        return [];
    }
    if (!Array.isArray(items)) {
        return [];
    }

    // Normalise field names (cart.js stores price/unitPrice and qty/quantity)
    var clean = [];
    for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (!it || typeof it !== "object") {
            continue;
        }
        var unitPrice = (it.price !== undefined) ? it.price : (it.unitPrice || 0);
        var quantity  = (it.qty  !== undefined)  ? it.qty  : (it.quantity  || 1);
        clean.push({
            lineId:    it.lineId    || it.id || i,
            id:        it.id        || "",
            name:      it.name      || "Item",
            unitPrice: unitPrice,
            quantity:  quantity,
            image:     it.image     || "",
            size:      it.size      || "",
            addons:    it.addons    || []
        });
    }
    return clean;
}

// Read the saved promo code from localStorage.
// Returns "CRAVE10" if the stored code is valid, otherwise returns "".
function loadPromo() {
    var raw = "";
    try {
        raw = localStorage.getItem(PROMO_STORAGE_KEY);
    } catch (e) {
        return "";
    }
    if (!raw) {
        return "";
    }
    var obj = {};
    try {
        obj = JSON.parse(raw);
    } catch (e) {
        return "";
    }
    if (obj && typeof obj.code === "string") {
        var cleanCode = obj.code.trim().toUpperCase();
        if (cleanCode === VALID_PROMO_CODE) {
            return VALID_PROMO_CODE;
        }
    }
    return "";
}

// Read the active logged-in user object from localStorage ("Remember Me") or sessionStorage.
// Returns the user object, or null if no valid user session exists.
function getLoggedInUser() {
    var raw = "";
    try {
        raw = localStorage.getItem("cc_current_user");
    } catch (e) {
        raw = "";
    }
    if (!raw) {
        try {
            raw = sessionStorage.getItem("cc_current_user");
        } catch (e) {
            raw = "";
        }
    }
    if (!raw) {
        return null;
    }
    try {
        var user = JSON.parse(raw);
        if (user && typeof user === "object") {
            return user;
        }
    } catch (e) {
        return null;
    }
    return null;
}

// Read the active logged-in user's email from localStorage ("Remember Me") or sessionStorage.
// Returns the email in lower case, or "" if no valid user session exists (guest checkout).
function getLoggedInEmail() {
    var user = getLoggedInUser();
    if (user && typeof user.email === "string") {
        return user.email.trim().toLowerCase();
    }
    return "";
}

/* ================================================================
   FORMATTING
   ================================================================ */

// Return a formatted price string — e.g. "Rs. 1,500"
function formatPrice(amount) {
    return "Rs. " + Math.round(amount).toLocaleString("en-US");
}

// Escape HTML special characters to prevent XSS when inserting text
function escapeHtml(text) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(String(text)));
    return div.innerHTML;
}

/* ================================================================
   ORDER SUMMARY RENDERING
   ================================================================ */

// Build one HTML row string for a single cart item in the summary panel
function buildItemRow(item) {
    var lineTotal = Math.round(item.unitPrice * item.quantity);

    // Build options line from size + addons
    var optionParts = [];
    if (item.size) {
        optionParts.push(item.size);
    }
    if (item.addons && item.addons.length > 0) {
        for (var i = 0; i < item.addons.length; i++) {
            optionParts.push(item.addons[i]);
        }
    }
    var optionsText = optionParts.join(", ");

    var html = '<div class="summary-item-row">';
    html +=   '<div class="summary-item-info">';
    html +=     '<span class="summary-item-name">' + escapeHtml(item.name) + '</span>';
    if (optionsText) {
        html += '<span class="summary-item-options">' + escapeHtml(optionsText) + '</span>';
    }
    html +=     '<span class="summary-item-qty">Qty: ' + item.quantity + ' &times; ' + formatPrice(item.unitPrice) + '</span>';
    html +=   '</div>';
    html +=   '<span class="summary-item-total">' + formatPrice(lineTotal) + '</span>';
    html += '</div>';
    return html;
}

// Render all cart items into the #checkout-items-list container
function showOrderItems(cartItems) {
    var container = document.getElementById("checkout-items-list");
    if (!container) {
        return;
    }
    if (!cartItems || cartItems.length === 0) {
        container.innerHTML = '<p class="text-muted">No items.</p>';
        return;
    }
    var html = "";
    for (var i = 0; i < cartItems.length; i++) {
        html += buildItemRow(cartItems[i]);
    }
    container.innerHTML = html;
}

/* ================================================================
   TOTALS CALCULATION & DISPLAY
   ================================================================ */

// Checks whether Delivery is selected (returns false when Pickup is checked)
function isDeliverySelected() {
    var pickupRadio = document.getElementById("type-pickup");
    if (pickupRadio && pickupRadio.checked) {
        return false;
    }
    return true;
}

// Returns Rs. 200 for Delivery or Rs. 0 for Pickup
function calculateDeliveryFee(isDelivery) {
    if (isDelivery) {
        return DELIVERY_FEE;
    }
    return PICKUP_FEE;
}

// Calculate all monetary totals from the cart items.
// isDelivery: true = charge DELIVERY_FEE, false = PICKUP_FEE (free)
// Returns an object: { subtotal, deliveryFee, taxAmount,
//                      discountAmount, promoActive, totalAmount }
function calculateTotals(cartItems, isDelivery) {
    var subtotal = 0;
    for (var i = 0; i < cartItems.length; i++) {
        subtotal += cartItems[i].unitPrice * cartItems[i].quantity;
    }
    subtotal = Math.round(subtotal);

    var fee = calculateDeliveryFee(isDelivery);

    var promoCode      = loadPromo();
    var promoActive    = (promoCode === VALID_PROMO_CODE);
    var discountAmount = promoActive ? Math.round(subtotal * PROMO_DISCOUNT_RATE) : 0;

    // Tax rule: 5% applied to subtotal minus discount
    var taxableAmount = subtotal - discountAmount;
    if (taxableAmount < 0) {
        taxableAmount = 0;
    }
    var taxAmount = Math.round(taxableAmount * TAX_RATE);

    // Total rule: Subtotal - Discount + Delivery Fee + Tax
    var totalAmount = subtotal - discountAmount + fee + taxAmount;

    return {
        subtotal:       subtotal,
        deliveryFee:    fee,
        taxAmount:      taxAmount,
        discountAmount: discountAmount,
        promoActive:    promoActive,
        totalAmount:    totalAmount
    };
}

// Push totals into the summary panel DOM elements.
// When Pickup is chosen, shows "Free" in sage green for the Delivery Fee row.
function showTotals(totals) {
    var subEl    = document.getElementById("summary-subtotal");
    var delEl    = document.getElementById("summary-delivery");
    var taxEl    = document.getElementById("summary-tax");
    var totalEl  = document.getElementById("summary-total");
    var discRow  = document.getElementById("summary-discount-row");
    var discEl   = document.getElementById("summary-discount");
    var mobTotal = document.getElementById("mobile-summary-total");

    if (subEl)    { subEl.textContent    = formatPrice(totals.subtotal); }

    // Show "Free" in sage green for Pickup, or the price for Delivery
    if (delEl) {
        if (totals.deliveryFee === 0) {
            delEl.textContent = "Free";
            delEl.classList.add("delivery-free");
        } else {
            delEl.textContent = formatPrice(totals.deliveryFee);
            delEl.classList.remove("delivery-free");
        }
    }

    if (taxEl)    { taxEl.textContent    = formatPrice(totals.taxAmount); }
    if (totalEl)  { totalEl.textContent  = formatPrice(totals.totalAmount); }
    if (mobTotal) { mobTotal.textContent = formatPrice(totals.totalAmount); }

    if (discRow && discEl) {
        if (totals.promoActive && totals.discountAmount > 0) {
            discEl.textContent = "- " + formatPrice(totals.discountAmount);
            discRow.classList.remove("d-none");
        } else {
            discRow.classList.add("d-none");
        }
    }
}

/* ================================================================
   INLINE VALIDATION — helpers and field validators
   ================================================================ */

// Track whether a field has been touched (blurred) at least once.
// We only show real-time input errors after the first blur.
var fieldTouched = {
    name:    false,
    email:   false,
    phone:   false,
    address: false
};

// Mark a field as invalid: red border, show the error message, hide the valid tick
function showError(fieldId, errorId, validId, message) {
    var field = document.getElementById(fieldId);
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    if (field) {
        field.classList.add("input-error");
        field.classList.remove("input-valid");
    }
    if (errEl) {
        errEl.textContent = message;
        errEl.classList.remove("d-none");
    }
    if (valEl) {
        valEl.classList.add("d-none");
    }
}

// Mark a field as valid: green border, hide the error, show the valid tick
function clearError(fieldId, errorId, validId) {
    var field = document.getElementById(fieldId);
    var errEl = document.getElementById(errorId);
    var valEl = document.getElementById(validId);

    if (field) {
        field.classList.remove("input-error");
        field.classList.add("input-valid");
    }
    if (errEl) {
        errEl.textContent = "";
        errEl.classList.add("d-none");
    }
    if (valEl) {
        valEl.classList.remove("d-none");
    }
}

// Validate the Full Name field (min 3 chars, letters and spaces only)
function validateName() {
    var field = document.getElementById("customer-name");
    if (!field) { return true; }
    var val = field.value.trim();
    if (val.length < 3) {
        showError("customer-name", "name-error", "name-valid",
                  "Name must be at least 3 characters.");
        return false;
    }
    var namePattern = /^[a-zA-Z\s]+$/;
    if (!namePattern.test(val)) {
        showError("customer-name", "name-error", "name-valid",
                  "Name can only contain letters and spaces.");
        return false;
    }
    clearError("customer-name", "name-error", "name-valid");
    return true;
}

// Validate the Email Address field.
// Accepted examples: ayesha@gmail.com, ali.khan_99@yahoo.com, student@nu.edu.pk, user+tag@company.org
// Rejected examples: ali@x.c, ali@gmail, ali@@gmail.com, ali@gmail..com, x@.com, spaces anywhere
function validateEmail() {
    var field = document.getElementById("customer-email");
    if (!field) {
        return true;
    }

    var val = field.value.trim();

    // Reject empty input or any value containing spaces
    if (val === "" || val.indexOf(" ") !== -1) {
        showError("customer-email", "email-error", "email-valid",
                  "Please enter a valid email address like name@gmail.com.");
        return false;
    }

    // Regular expression for name@domain.ending:
    // 1. ^[a-zA-Z0-9_+-]+(\.[a-zA-Z0-9_+-]+)* : name before @ (cannot start/end with dot, no double dots)
    // 2. @ : exactly one @ separator
    // 3. [a-zA-Z0-9-]{2,} : domain name at least 2 characters (cannot be empty, e.g. rejects x@.com)
    // 4. (\.[a-zA-Z0-9-]{2,})* : optional subdomains (e.g. .nu, .edu)
    // 5. \.[a-zA-Z]{2,}$ : domain ending at least 2 letters (e.g. .com, .pk; rejects ali@x.c)
    var emailPattern = /^[a-zA-Z0-9_+-]+(\.[a-zA-Z0-9_+-]+)*@[a-zA-Z0-9-]{2,}(\.[a-zA-Z0-9-]{2,})*\.[a-zA-Z]{2,}$/;

    if (!emailPattern.test(val)) {
        showError("customer-email", "email-error", "email-valid",
                  "Please enter a valid email address like name@gmail.com.");
        return false;
    }

    clearError("customer-email", "email-error", "email-valid");
    return true;
}

// Validate the Phone field (Pakistani format: 03xxxxxxxxx — 11 digits)
function validatePhone() {
    var field = document.getElementById("customer-phone");
    if (!field) { return true; }
    var raw = field.value.replace(/-/g, "").replace(/\s/g, "");
    var phonePattern = /^03\d{9}$/;
    if (!phonePattern.test(raw)) {
        showError("customer-phone", "phone-error", "phone-valid",
                  "Enter a valid Pakistani number, e.g. 03001234567.");
        return false;
    }
    clearError("customer-phone", "phone-error", "phone-valid");
    return true;
}

// Validate the Delivery Address field.
// Only required when Delivery (not Pickup) is selected.
function validateAddress() {
    var isDelivery = isDeliverySelected();

    if (!isDelivery) {
        // Pickup — address is not needed; clear any existing error state
        var field = document.getElementById("customer-address");
        if (field) {
            field.classList.remove("input-error");
            field.classList.remove("input-valid");
        }
        var errEl = document.getElementById("address-error");
        if (errEl) {
            errEl.textContent = "";
            errEl.classList.add("d-none");
        }
        var valEl = document.getElementById("address-valid");
        if (valEl) {
            valEl.classList.add("d-none");
        }
        return true;
    }

    var addrField = document.getElementById("customer-address");
    if (!addrField) { return true; }
    var val = addrField.value.trim();
    if (val.length < 10) {
        showError("customer-address", "address-error", "address-valid",
                  "Please enter your full delivery address (at least 10 characters).");
        return false;
    }
    clearError("customer-address", "address-error", "address-valid");
    return true;
}

// Validate that at least one Payment Method radio button is checked
function validatePayment() {
    var radios  = document.querySelectorAll('[name="paymentMethod"]');
    var checked = false;
    for (var i = 0; i < radios.length; i++) {
        if (radios[i].checked) {
            checked = true;
            break;
        }
    }
    var errEl = document.getElementById("payment-error");
    var valEl = document.getElementById("payment-valid");
    if (!checked) {
        if (errEl) {
            errEl.textContent = "Please select a payment method.";
            errEl.classList.remove("d-none");
        }
        if (valEl) {
            valEl.classList.add("d-none");
        }
        return false;
    }
    if (errEl) {
        errEl.textContent = "";
        errEl.classList.add("d-none");
    }
    if (valEl) {
        valEl.classList.remove("d-none");
    }
    return true;
}

// Run all validators in order. Focus the first invalid field. Return true if all pass.
function validateAll() {
    var nameOk    = validateName();
    var emailOk   = validateEmail();
    var phoneOk   = validatePhone();
    var addressOk = validateAddress();
    var paymentOk = validatePayment();

    if (!nameOk) {
        var n = document.getElementById("customer-name");
        if (n) { n.focus(); }
        return false;
    }
    if (!emailOk) {
        var e = document.getElementById("customer-email");
        if (e) { e.focus(); }
        return false;
    }
    if (!phoneOk) {
        var p = document.getElementById("customer-phone");
        if (p) { p.focus(); }
        return false;
    }
    if (!addressOk) {
        var a = document.getElementById("customer-address");
        if (a) { a.focus(); }
        return false;
    }
    if (!paymentOk) {
        var firstPay = document.getElementById("pay-cod");
        if (firstPay) { firstPay.focus(); }
        return false;
    }
    return true;
}

// Attach blur + input listeners so errors appear on first blur then update live
function attachFieldListeners() {
    // ---- Full Name ----
    var nameField = document.getElementById("customer-name");
    if (nameField) {
        nameField.addEventListener("blur", function () {
            fieldTouched.name = true;
            validateName();
        });
        nameField.addEventListener("input", function () {
            saveFormValues();
            if (fieldTouched.name) { validateName(); }
        });
    }

    // ---- Email ----
    var emailField = document.getElementById("customer-email");
    if (emailField) {
        emailField.addEventListener("blur", function () {
            fieldTouched.email = true;
            validateEmail();
        });
        emailField.addEventListener("input", function () {
            saveFormValues();
            if (fieldTouched.email) { validateEmail(); }
        });
    }

    // ---- Phone ----
    var phoneField = document.getElementById("customer-phone");
    if (phoneField) {
        phoneField.addEventListener("blur", function () {
            fieldTouched.phone = true;
            validatePhone();
        });
        phoneField.addEventListener("input", function () {
            saveFormValues();
            if (fieldTouched.phone) { validatePhone(); }
        });
    }

    // ---- Delivery Address ----
    var addrField = document.getElementById("customer-address");
    if (addrField) {
        addrField.addEventListener("blur", function () {
            fieldTouched.address = true;
            validateAddress();
        });
        addrField.addEventListener("input", function () {
            saveFormValues();
            if (fieldTouched.address) { validateAddress(); }
        });
    }
}

/* ================================================================
   DELIVERY TYPE TOGGLE
   ================================================================ */

// Called when the delivery/pickup radio changes.
// Shows or hides the delivery address field, updates required state, and recalculates totals.
function chooseDeliveryType() {
    var isDelivery   = isDeliverySelected();
    var addressGroup = document.getElementById("address-group");
    var addrField    = document.getElementById("customer-address");

    if (addressGroup) {
        if (isDelivery) {
            addressGroup.style.display = "";
        } else {
            addressGroup.style.display = "none";
        }
    }

    if (addrField) {
        addrField.required = isDelivery;
    }

    if (!isDelivery) {
        validateAddress();
    }

    var cartItems = loadCart();
    var totals    = calculateTotals(cartItems, isDelivery);
    showTotals(totals);

    saveFormValues();
}

/* ================================================================
   FORM PERSISTENCE
   ================================================================ */

// Save all form field values to localStorage so they survive a reload
function saveFormValues() {
    try {
        var nameField  = document.getElementById("customer-name");
        var emailField = document.getElementById("customer-email");
        var phoneField = document.getElementById("customer-phone");
        var addrField  = document.getElementById("customer-address");
        var payRadio   = document.querySelector('[name="paymentMethod"]:checked');
        var delValue   = isDeliverySelected() ? "Delivery" : "Pickup";

        var formData = {
            name:         nameField  ? nameField.value  : "",
            email:        emailField ? emailField.value : "",
            phone:        phoneField ? phoneField.value : "",
            address:      addrField  ? addrField.value  : "",
            payment:      payRadio   ? payRadio.value   : "",
            deliveryType: delValue
        };
        localStorage.setItem(FORM_STORAGE_KEY, JSON.stringify(formData));
    } catch (e) {
        // Silently ignore storage errors
    }
}

// Restore saved form values from localStorage on page load.
// If no delivery type was saved, defaults to "Delivery" so the fee row
// always shows "Rs. 200" on first load — never blank.
function loadFormValues() {
    var raw = "";
    try {
        raw = localStorage.getItem(FORM_STORAGE_KEY);
    } catch (e) {
        // Can't read storage — just apply the default delivery type below
    }

    var data = {};
    if (raw) {
        try {
            data = JSON.parse(raw);
        } catch (e) {
            data = {};
        }
    }

    var nameField  = document.getElementById("customer-name");
    var emailField = document.getElementById("customer-email");
    var phoneField = document.getElementById("customer-phone");
    var addrField  = document.getElementById("customer-address");

    if (nameField  && data.name)    { nameField.value  = data.name;    }
    if (emailField && data.email)   { emailField.value = data.email;   }
    if (phoneField && data.phone)   { phoneField.value = data.phone;   }
    if (addrField  && data.address) { addrField.value  = data.address; }

    // Prefill name and email from logged-in user session if fields were not restored from saved form
    var loggedInUser = getLoggedInUser();
    if (loggedInUser) {
        if (nameField && nameField.value.trim() === "") {
            var userName = loggedInUser.fullName || loggedInUser.name || "";
            if (userName) {
                nameField.value = userName;
            }
        }
        if (emailField && emailField.value.trim() === "") {
            var userEmail = loggedInUser.email || "";
            if (userEmail) {
                emailField.value = userEmail;
            }
        }
    }

    if (data.payment) {
        var payOptions = document.querySelectorAll('[name="paymentMethod"]');
        for (var p = 0; p < payOptions.length; p++) {
            if (payOptions[p].value === data.payment) {
                payOptions[p].checked = true;
                break;
            }
        }
    }

    // Restore delivery type (case-insensitive); default to Delivery if missing or blank
    var savedDeliveryType = "";
    if (data && typeof data.deliveryType === "string") {
        savedDeliveryType = data.deliveryType.trim().toLowerCase();
    }

    var deliveryRadio = document.getElementById("type-delivery");
    var pickupRadio   = document.getElementById("type-pickup");

    if (savedDeliveryType === "pickup") {
        if (pickupRadio) {
            pickupRadio.checked = true;
        }
    } else {
        if (deliveryRadio) {
            deliveryRadio.checked = true;
        }
    }

    // Apply the restored/default delivery type (shows/hides address field, recalculates fee)
    chooseDeliveryType();
}

/* ================================================================
   ORDER PLACEMENT
   ================================================================ */

// Generate a random 6-digit order ID like "CC-348291"
function generateOrderId() {
    return "CC-" + String(Math.floor(100000 + Math.random() * 900000));
}

// Return a human-readable label for the selected payment method radio value
function getPaymentLabel(value) {
    if (value === "cod")    { return "Cash on Delivery";     }
    if (value === "card")   { return "Credit / Debit Card";  }
    if (value === "wallet") { return "Digital Wallet";       }
    return value;
}

// Shows or hides the storage error message near the Place Order button
function showSaveError(message) {
    var errorEl = document.getElementById("order-save-error");
    if (!errorEl) {
        return;
    }
    if (message) {
        errorEl.textContent = message;
        errorEl.classList.remove("d-none");
    } else {
        errorEl.textContent = "";
        errorEl.classList.add("d-none");
    }
}

// Saves the placed order into localStorage (cc_last_order and cc_orders).
// Returns true if the order was saved, false if storage failed.
function saveOrder(order) {
    try {
        localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch (e) {
        return false;
    }

    try {
        var existingRaw = localStorage.getItem(ORDERS_LIST_KEY);
        var existingList = [];
        if (existingRaw) {
            existingList = JSON.parse(existingRaw);
        }
        if (!Array.isArray(existingList)) {
            existingList = [];
        }
        existingList.push(order);
        localStorage.setItem(ORDERS_LIST_KEY, JSON.stringify(existingList));
    } catch (e) {
        // cc_last_order is saved, so order counts as placed even if history list fails
    }

    return true;
}

// Place the order: validate, build order object, save, clear cart, redirect
function placeOrder() {
    var allValid = validateAll();
    if (!allValid) {
        return;
    }

    var cartItems = loadCart();
    if (cartItems.length === 0) {
        // Cart became empty — send back to cart page
        window.location.href = CART_URL;
        return;
    }

    var isDelivery    = isDeliverySelected();
    var totals        = calculateTotals(cartItems, isDelivery);

    var payRadio   = document.querySelector('[name="paymentMethod"]:checked');
    var nameField  = document.getElementById("customer-name");
    var emailField = document.getElementById("customer-email");
    var phoneField = document.getElementById("customer-phone");
    var addrField  = document.getElementById("customer-address");

    var order = {
        orderId:      generateOrderId(),
        date:         new Date().toISOString(),
        placedAt:     Date.now(),
        customer: {
            name:    nameField  ? nameField.value.trim()  : "",
            email:   emailField ? emailField.value.trim() : "",
            phone:   phoneField ? phoneField.value.trim() : "",
            address: addrField  ? addrField.value.trim()  : ""
        },
        payment:      payRadio ? getPaymentLabel(payRadio.value) : "Cash on Delivery",
        deliveryType: isDelivery ? "Delivery" : "Pickup",
        items:        cartItems,          // copy of full normalised item objects
        subtotal:     totals.subtotal,
        deliveryFee:  totals.deliveryFee,
        tax:          totals.taxAmount,
        discount:     totals.discountAmount,
        total:        totals.totalAmount,
        status:       "Order Placed",
        ownerEmail:   getLoggedInEmail()
    };

    showSaveError("");

    // Try saving the order; if it fails, keep cart safe and show error
    var isSaved = saveOrder(order);
    if (!isSaved) {
        showSaveError("Sorry, we could not save your order because browser storage is full or blocked. Your cart is safe, please try again.");
        return;
    }

    // Only clear cart, promo, and saved form when order is safely stored
    try {
        localStorage.removeItem(CART_STORAGE_KEY);
        localStorage.removeItem(PROMO_STORAGE_KEY);
        localStorage.removeItem(FORM_STORAGE_KEY);
    } catch (e) { }

    // Update the cart badge in the shared header
    if (typeof window.ccUpdateCartBadge === "function") {
        window.ccUpdateCartBadge();
    }

    // Redirect to the Order Confirmation page
    window.location.href = ORDER_CONFIRMATION_URL;
}

/* ================================================================
   NAVIGATION HELPERS
   ================================================================ */

// Navigate back to the cart page
function goBackToCart() {
    window.location.href = CART_URL;
}

/* ================================================================
   INITIALISATION — entry point
   ================================================================ */
function initCheckoutPage() {
    var cartItems = loadCart();

    var emptySection   = document.getElementById("empty-checkout-section");
    var checkoutLayout = document.getElementById("checkout-layout");
    var mobileSummary  = document.getElementById("mobile-summary-bar");

    if (cartItems.length === 0) {
        document.body.classList.remove("has-checkout-items");
        if (emptySection)   { emptySection.classList.remove("d-none"); }
        if (checkoutLayout) { checkoutLayout.classList.add("d-none");  }
        if (mobileSummary)  { mobileSummary.classList.add("d-none");   }

        var emptyBackBtn = document.getElementById("empty-back-to-cart-btn");
        if (emptyBackBtn) {
            emptyBackBtn.addEventListener("click", function () {
                goBackToCart();
            });
        }
        return;
    }

    document.body.classList.add("has-checkout-items");
    if (emptySection)   { emptySection.classList.add("d-none");      }
    if (checkoutLayout) { checkoutLayout.classList.remove("d-none"); }
    if (mobileSummary)  { mobileSummary.classList.remove("d-none");  }

    showOrderItems(cartItems);

    // Before restoring the form, make sure the Delivery radio is checked by default.
    // loadFormValues() will override this only if the user previously chose Pickup.
    // This guarantees the fee row always shows "Rs. 200" on the very first visit.
    var deliveryDefaultRadio = document.getElementById("type-delivery");
    if (deliveryDefaultRadio) {
        deliveryDefaultRadio.checked = true;
    }

    // Restore saved form values and trigger delivery toggle + totals display.
    // loadFormValues() calls chooseDeliveryType() which calls calculateTotals()
    // and showTotals() — so the fee row and mobile bar are always filled.
    loadFormValues();

    // Wire up Back to Cart button
    var backBtn = document.getElementById("back-to-cart-btn");
    if (backBtn) {
        backBtn.addEventListener("click", function () {
            goBackToCart();
        });
    }

    // Wire up delivery type radios
    var delRadios = document.querySelectorAll('[name="deliveryType"]');
    for (var j = 0; j < delRadios.length; j++) {
        delRadios[j].addEventListener("change", function () {
            chooseDeliveryType();
        });
    }

    // Wire up payment radios to validate and save form values
    var payRadios = document.querySelectorAll('[name="paymentMethod"]');
    for (var k = 0; k < payRadios.length; k++) {
        payRadios[k].addEventListener("change", function () {
            validatePayment();
            saveFormValues();
        });
    }

    // Prevent normal HTML form submission from reloading checkout.html on submit
    var checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", function (event) {
            event.preventDefault();
            placeOrder();
        });
    }

    // Wire up Place Order buttons (desktop panel + sticky mobile bar)
    var placeBtn = document.getElementById("place-order-btn");
    if (placeBtn) {
        placeBtn.addEventListener("click", function (event) {
            event.preventDefault();
            placeOrder();
        });
    }
    var mobilePlaceBtn = document.getElementById("mobile-place-order-btn");
    if (mobilePlaceBtn) {
        mobilePlaceBtn.addEventListener("click", function () {
            placeOrder();
        });
    }

    // Attach field-level live validation listeners
    attachFieldListeners();
}

/* ================================================================
   BOOTSTRAP — start everything once the DOM is ready
   ================================================================ */
document.addEventListener("DOMContentLoaded", function () {
    initCheckoutPage();
});
