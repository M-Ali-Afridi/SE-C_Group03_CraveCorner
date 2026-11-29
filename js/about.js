/* ==========================================================================
   Crave Corner - About Us & Gallery Script (js/about.js)
   Stores page content in structured constants, renders all three sections,
   handles missing gallery images cleanly, and powers the lightbox modal.
   ========================================================================== */

"use strict";

/* 1. Page Data Constants */
const STORY = {
  heading: "Our Story",
  tagline: "Fresh food, delicious meals and a welcoming place for everyone.",
  text:
    "Crave Corner started with a simple idea: great burgers, pizzas and pastas made from fresh ingredients, " +
    "served fast in a place where everyone feels welcome. Every dish on our menu is prepared to order, " +
    "from the Crave Zinger Burger to our Four Cheese Pizza, and we are open every day from 11 am to 12 am in Islamabad.",
  photo: "../images/menu/crave-zinger-burger.webp",
  alt: "Crave Zinger Burger on a wooden board",
  width: 800,
  height: 600,
  ctaLabel: "View Menu",
  ctaHref: "menu.html",
  galleryCtaLabel: "View Gallery"
};

const REASONS = [
  {
    title: "Fresh Ingredients",
    text: "Everything is prepared to order with fresh ingredients, never reheated."
  },
  {
    title: "Delicious Food",
    text: "From crispy zingers to cheesy pizzas, every dish is made to satisfy your craving."
  },
  {
    title: "Friendly Service",
    text: "Our team is here every day from 11 am to 12 am to make you feel at home."
  }
];

const GALLERY = [
  {
    id: "burgers",
    title: "Burgers",
    caption: "Our towering Crave Tower Burger, stacked high and made to order.",
    image: "../images/menu/crave-tower-burger.webp",
    alt: "A tall Crave Tower Burger with beef patties, cheese and bacon"
  },
  {
    id: "pizza",
    title: "Pizza",
    caption: "Generously topped pizzas, like our Pepperoni Feast.",
    image: "../images/menu/pepperoni-feast-pizza.webp",
    alt: "Pepperoni Feast Pizza on a serving tray"
  },
  {
    id: "shakes",
    title: "Shakes",
    caption: "Thick, creamy shakes, including our Oreo Milkshake.",
    image: "../images/menu/oreo-milkshake.webp",
    alt: "Oreo Milkshake topped with cream and chocolate sauce"
  },
  {
    id: "interior",
    title: "Interior",
    caption: "Step inside our warm, welcoming dining room.",
    image: "../images/gallery/interior.webp",
    alt: "Inside the Crave Corner dining room"
  },
  {
    id: "pasta",
    title: "Pasta",
    caption: "Comfort pasta, from baked lasagna to creamy alfredo.",
    image: "../images/menu/baked-lasagna.webp",
    alt: "Baked lasagna with layers of meat sauce and melted cheese"
  },
  {
    id: "sides",
    title: "Sides",
    caption: "Loaded cheese fries, perfect for sharing.",
    image: "../images/menu/loaded-cheese-fries.webp",
    alt: "Loaded cheese fries topped with melted cheese and jalapenos"
  },
  {
    id: "drinks",
    title: "Drinks",
    caption: "Cold, fresh drinks like our Strawberry Lemonade.",
    image: "../images/menu/strawberry-lemonade.webp",
    alt: "Strawberry Lemonade with ice and fruit slices"
  },
  {
    id: "wings",
    title: "Wings",
    caption: "Crispy, glazed wings served with a dipping sauce.",
    image: "../images/menu/crispy-wings-6-pcs.webp",
    alt: "Glazed crispy chicken wings with a dipping sauce"
  }
];

/* 2. Render & Lightbox Logic */
(function () {
  /* Active list of gallery items whose images have not failed to load */
  var activeGalleryItems = GALLERY.slice();
  var currentModalIndex = 0;
  var lastFocusedTile = null;
  var galleryModalInstance = null;

  /**
   * Creates an inline SVG check-mark icon for the "Why Choose Us?" cards.
   */
  function createCheckSvg() {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("width", "20");
    svg.setAttribute("height", "20");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.5");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    var polyline = document.createElementNS(svgNS, "polyline");
    polyline.setAttribute("points", "20 6 9 17 4 12");
    svg.appendChild(polyline);

    return svg;
  }

  /**
   * Renders Section 1: Our Story (photo left on desktop, photo first on mobile).
   */
  function renderStory() {
    var container = document.getElementById("story-section");
    if (!container) {
      return;
    }

    var card = document.createElement("div");
    card.className = "cc-card cc-story-card";

    var row = document.createElement("div");
    row.className = "row g-4 align-items-center";

    /* Photo column (comes first in DOM so it appears first on mobile and left on desktop) */
    var photoCol = document.createElement("div");
    photoCol.className = "col-12 col-lg-6";

    var figure = document.createElement("figure");
    figure.className = "mb-0";

    var img = document.createElement("img");
    img.src = STORY.photo;
    img.alt = STORY.alt;
    img.width = STORY.width;
    img.height = STORY.height;
    img.className = "cc-story-photo";

    figure.appendChild(img);
    photoCol.appendChild(figure);

    /* Text column */
    var textCol = document.createElement("div");
    textCol.className = "col-12 col-lg-6";

    var heading = document.createElement("h2");
    heading.id = "story-heading";
    heading.className = "cc-section-heading";
    heading.textContent = STORY.heading;

    var tagline = document.createElement("p");
    tagline.className = "cc-story-tagline";
    tagline.textContent = STORY.tagline;

    var body = document.createElement("p");
    body.className = "cc-story-text";
    body.textContent = STORY.text;

    var actions = document.createElement("div");
    actions.className = "d-flex flex-wrap gap-2";

    var cta = document.createElement("a");
    cta.href = STORY.ctaHref;
    cta.className = "btn btn-cc-primary";
    cta.textContent = STORY.ctaLabel;

    var galleryBtn = document.createElement("a");
    galleryBtn.href = "#gallery-section";
    galleryBtn.className = "btn btn-cc-secondary";
    galleryBtn.textContent = STORY.galleryCtaLabel;
    galleryBtn.addEventListener("click", function (event) {
      var gallerySection = document.getElementById("gallery-section");
      if (gallerySection) {
        event.preventDefault();
        gallerySection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    actions.appendChild(cta);
    actions.appendChild(galleryBtn);

    textCol.appendChild(heading);
    textCol.appendChild(tagline);
    textCol.appendChild(body);
    textCol.appendChild(actions);

    row.appendChild(photoCol);
    row.appendChild(textCol);
    card.appendChild(row);
    container.appendChild(card);
  }

  /**
   * Renders Section 2: Why Choose Us? (3 cards on desktop, 1 on mobile).
   */
  function renderReasons() {
    var container = document.getElementById("reasons-section");
    if (!container) {
      return;
    }

    var heading = document.createElement("h2");
    heading.id = "reasons-heading";
    heading.className = "cc-section-heading mb-4";
    heading.textContent = "Why Choose Us?";

    var row = document.createElement("div");
    row.className = "row g-4";

    REASONS.forEach(function (reason) {
      var col = document.createElement("div");
      col.className = "col-12 col-md-4";

      var card = document.createElement("article");
      card.className = "cc-card cc-reason-card";

      var iconWrap = document.createElement("div");
      iconWrap.className = "cc-reason-icon";
      iconWrap.appendChild(createCheckSvg());

      var title = document.createElement("h3");
      title.className = "cc-reason-title";
      title.textContent = reason.title;

      var text = document.createElement("p");
      text.className = "cc-reason-text";
      text.textContent = reason.text;

      card.appendChild(iconWrap);
      card.appendChild(title);
      card.appendChild(text);
      col.appendChild(card);
      row.appendChild(col);
    });

    container.appendChild(heading);
    container.appendChild(row);
  }

  /**
   * Updates the empty-state message if all gallery images fail to load.
   */
  function updateGalleryEmptyState(gridEl) {
    if (activeGalleryItems.length > 0) {
      return;
    }

    gridEl.innerHTML = "";
    var emptyWrap = document.createElement("div");
    emptyWrap.className = "col-12";

    var emptyBox = document.createElement("p");
    emptyBox.className = "cc-gallery-empty mb-0";
    emptyBox.textContent = "Gallery photos are not available right now.";

    emptyWrap.appendChild(emptyBox);
    gridEl.appendChild(emptyWrap);
  }

  /**
   * Renders Section 3: Our Gallery (2 columns on mobile, 4 on desktop).
   */
  function renderGallery() {
    var container = document.getElementById("gallery-section");
    if (!container) {
      return;
    }

    var heading = document.createElement("h2");
    heading.id = "gallery-heading";
    heading.className = "cc-section-heading";
    heading.textContent = "Our Gallery";

    var note = document.createElement("p");
    note.className = "cc-gallery-note";
    note.textContent = "Click an image to enlarge";

    var grid = document.createElement("div");
    grid.id = "gallery-grid";
    grid.className = "row g-3 g-md-4";

    GALLERY.forEach(function (item) {
      var col = document.createElement("div");
      col.className = "col-6 col-lg-3";

      var button = document.createElement("button");
      button.type = "button";
      button.className = "cc-gallery-tile";
      button.setAttribute("data-gallery-id", item.id);
      button.setAttribute("aria-label", "Enlarge photo: " + item.title);

      var figure = document.createElement("figure");
      figure.className = "cc-gallery-figure mb-0";

      var img = document.createElement("img");
      img.src = item.image;
      img.alt = item.alt;
      img.width = 800;
      img.height = 600;
      img.loading = "lazy";
      img.className = "cc-gallery-img";

      /* Remove tile and exclude from lightbox if the image file is missing */
      img.addEventListener("error", function () {
        console.warn("Image not found: " + item.image);
        activeGalleryItems = activeGalleryItems.filter(function (entry) {
          return entry.id !== item.id;
        });

        if (col.parentNode) {
          col.parentNode.removeChild(col);
        }

        updateGalleryEmptyState(grid);
      });

      var caption = document.createElement("figcaption");
      caption.className = "cc-gallery-label";
      caption.textContent = item.title;

      figure.appendChild(img);
      figure.appendChild(caption);
      button.appendChild(figure);
      col.appendChild(button);
      grid.appendChild(col);
    });

    container.appendChild(heading);
    container.appendChild(note);
    container.appendChild(grid);
  }

  /**
   * Populates the Bootstrap modal with the gallery item at the given index.
   */
  function showModalItem(index) {
    if (activeGalleryItems.length === 0) {
      return;
    }

    var total = activeGalleryItems.length;
    currentModalIndex = ((index % total) + total) % total;
    var item = activeGalleryItems[currentModalIndex];

    var titleEl = document.getElementById("galleryModalTitle");
    var imageEl = document.getElementById("galleryModalImage");
    var captionEl = document.getElementById("galleryModalCaption");
    var counterEl = document.getElementById("galleryModalCounter");

    if (titleEl) {
      titleEl.textContent = item.title;
    }
    if (imageEl) {
      imageEl.src = item.image;
      imageEl.alt = item.alt;
    }
    if (captionEl) {
      captionEl.textContent = item.caption;
    }
    if (counterEl) {
      counterEl.textContent = String(currentModalIndex + 1) + " of " + String(total);
    }
  }

  /**
   * Sets up event delegation on the gallery container and modal navigation.
   */
  function initLightbox() {
    var gallerySection = document.getElementById("gallery-section");
    var modalEl = document.getElementById("galleryModal");
    var prevBtn = document.getElementById("galleryPrevBtn");
    var nextBtn = document.getElementById("galleryNextBtn");

    if (!gallerySection || !modalEl) {
      return;
    }

    galleryModalInstance = bootstrap.Modal.getOrCreateInstance(modalEl);

    /* Event delegation on the gallery container for tile clicks */
    gallerySection.addEventListener("click", function (event) {
      var tile = event.target.closest(".cc-gallery-tile");
      if (!tile) {
        return;
      }

      var itemId = tile.getAttribute("data-gallery-id");
      var foundIndex = activeGalleryItems.findIndex(function (entry) {
        return entry.id === itemId;
      });

      if (foundIndex === -1) {
        return;
      }

      lastFocusedTile = tile;
      showModalItem(foundIndex);
      galleryModalInstance.show();
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        showModalItem(currentModalIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        showModalItem(currentModalIndex + 1);
      });
    }

    /* Left/Right arrow key navigation while the modal is open */
    document.addEventListener("keydown", function (event) {
      if (!modalEl.classList.contains("show")) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showModalItem(currentModalIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        showModalItem(currentModalIndex + 1);
      }
    });

    /* Return focus to the tile that opened the modal when it closes */
    modalEl.addEventListener("hidden.bs.modal", function () {
      if (lastFocusedTile && document.contains(lastFocusedTile)) {
        lastFocusedTile.focus();
      }
      lastFocusedTile = null;
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderStory();
    renderReasons();
    renderGallery();
    initLightbox();
  });
})();
