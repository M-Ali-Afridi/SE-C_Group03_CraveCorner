/* ---------------------------------------------------------------
   Crave Corner - Home Page Script (js/home.js)
   Renders the Home page sections from data defined below.
   Relies on global MENU_ITEMS and getDishImageUrl() from menu-data.js.
   --------------------------------------------------------------- */

(function () {
  'use strict';

  // -----------------------------------------------------------------
  // 1. Data definitions (kept unchanged)
  // -----------------------------------------------------------------
  const HERO_SLIDES = [
    {
      title: 'Stack It High',
      text: 'Juicy beef patties, melted cheese and crispy bacon: our Crave Tower Burger is made to order.',
      img: 'images/menu/crave-tower-burger.webp',
      alt: 'Crave Tower Burger with beef patties, cheese and bacon',
      lazy: false
    },
    {
      title: 'Cheese Lovers, Welcome',
      text: 'Four melted cheeses on a golden crust. Our Four Cheese Pizza comes in three sizes.',
      img: 'images/menu/four-cheese-pizza.webp',
      alt: 'Four Cheese Pizza on a serving tray',
      lazy: true
    },
    {
      title: 'Cool Down in Style',
      text: 'Thick, creamy and made fresh: our Mango Shake, plus nine more drinks.',
      img: 'images/menu/mango-shake.webp',
      alt: 'Mango Shake topped with fresh mango pieces',
      lazy: true
    }
  ];

  const CATEGORIES = [
    { name: 'Burgers', img: 'images/menu/smoky-bbq-beef-burger.webp' },
    { name: 'Pizza',   img: 'images/menu/pepperoni-feast-pizza.webp' },
    { name: 'Pasta',   img: 'images/menu/baked-lasagna.webp' },
    { name: 'Sides',   img: 'images/menu/loaded-cheese-fries.webp' },
    { name: 'Drinks',  img: 'images/menu/strawberry-lemonade.webp' }
  ];

  const POPULAR_NAMES = [
    'Crave Zinger Burger',
    'Chicken Tikka Pizza',
    'Creamy Chicken Alfredo',
    'Oreo Milkshake'
  ];

  // -----------------------------------------------------------------
  // 2. Utility helpers
  // -----------------------------------------------------------------
  /** Format a number as PKR currency, e.g. "Rs. 749". */
  function formatPrice(amount) {
    return 'Rs. ' + Number(amount).toLocaleString('en-US');
  }

  /** Return the starting price for a dish (smallest size for pizza). */
  function getStartingPrice(dish) {
    if (dish.sizes) {
      return Math.min(dish.sizes.small, dish.sizes.medium, dish.sizes.large);
    }
    return dish.price;
  }

  /** Format a dish price string, prefixing "From " when multiple sizes exist. */
  function formatDishPrice(dish) {
    if (dish.sizes) {
      return 'From ' + formatPrice(getStartingPrice(dish));
    }
    return formatPrice(dish.price);
  }

  /** Safely read a JSON array from localStorage. Returns [] on error. */
  function readJsonArray(key) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  /** Create a styled fallback placeholder box when an image fails to load. */
  function createHomeImagePlaceholder(label) {
    var placeholder = document.createElement('div');
    placeholder.className = 'cc-home-img-placeholder';
    placeholder.setAttribute('role', 'img');
    placeholder.setAttribute('aria-label', label);

    var text = document.createElement('span');
    text.className = 'cc-home-img-placeholder-name';
    text.textContent = label;

    placeholder.appendChild(text);
    return placeholder;
  }

  /**
   * Create a 4:3 image inside a wrapper with onerror placeholder fallback.
   * Options: src, alt, lazy, placeholderLabel, wrapClass, imgClass.
   */
  function createHomeImage(options) {
    var wrap = document.createElement('div');
    wrap.className = options.wrapClass || 'cc-home-img-wrap';

    if (!options.src) {
      console.warn('Image not found: ' + options.placeholderLabel);
      wrap.appendChild(createHomeImagePlaceholder(options.placeholderLabel));
      return wrap;
    }

    var img = document.createElement('img');
    img.className = options.imgClass || 'cc-home-img';
    img.src = options.src;
    img.alt = options.alt;
    img.width = 800;
    img.height = 600;
    if (options.lazy) {
      img.loading = 'lazy';
    }

    img.onerror = function () {
      console.warn('Image not found: ' + options.src);
      wrap.replaceChildren(createHomeImagePlaceholder(options.placeholderLabel));
    };

    wrap.appendChild(img);
    return wrap;
  }

  /** Create the Menu-page placeholder box (cc-menu-img-placeholder) for Favourites. */
  function createMenuImagePlaceholder(dish) {
    var placeholder = document.createElement('div');
    placeholder.className = 'cc-menu-img-placeholder';
    placeholder.setAttribute('role', 'img');
    placeholder.setAttribute('aria-label', 'Photo of ' + dish.name);

    var nameSpan = document.createElement('span');
    nameSpan.className = 'cc-menu-img-placeholder-name';
    nameSpan.textContent = dish.name;

    placeholder.appendChild(nameSpan);
    return placeholder;
  }

  /** Create a Menu-page 4:3 dish photo with lazy loading and onerror fallback. */
  function createMenuDishImage(dish) {
    var imageUrl = typeof getDishImageUrl === 'function' ? getDishImageUrl(dish) : '';
    if (!imageUrl) {
      console.warn('Image not found: ' + dish.name);
      return createMenuImagePlaceholder(dish);
    }

    var wrap = document.createElement('div');
    wrap.className = 'cc-menu-img-wrap';

    var img = document.createElement('img');
    img.className = 'cc-menu-img';
    img.src = imageUrl;
    img.alt = 'Photo of ' + dish.name;
    img.width = 800;
    img.height = 600;
    img.loading = 'lazy';
    img.decoding = 'async';

    img.onerror = function () {
      console.warn('Image not found: ' + imageUrl);
      wrap.replaceWith(createMenuImagePlaceholder(dish));
    };

    wrap.appendChild(img);
    return wrap;
  }

  /** Create an inline SVG icon (prev, next, pause, play) using currentColor. */
  function createControlIcon(type) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');

    if (type === 'prev' || type === 'next') {
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2.2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');

      var polyline = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      polyline.setAttribute('points', type === 'prev' ? '15 18 9 12 15 6' : '9 18 15 12 9 6');
      svg.appendChild(polyline);
    } else if (type === 'pause') {
      svg.setAttribute('fill', 'currentColor');

      var leftBar = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      leftBar.setAttribute('x', '6');
      leftBar.setAttribute('y', '5');
      leftBar.setAttribute('width', '4');
      leftBar.setAttribute('height', '14');
      leftBar.setAttribute('rx', '1');

      var rightBar = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rightBar.setAttribute('x', '14');
      rightBar.setAttribute('y', '5');
      rightBar.setAttribute('width', '4');
      rightBar.setAttribute('height', '14');
      rightBar.setAttribute('rx', '1');

      svg.appendChild(leftBar);
      svg.appendChild(rightBar);
    } else {
      svg.setAttribute('fill', 'currentColor');

      var triangle = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      triangle.setAttribute('points', '7 5 19 12 7 19 7 5');
      svg.appendChild(triangle);
    }

    return svg;
  }

  // -----------------------------------------------------------------
  // 3. Section rendering functions
  // -----------------------------------------------------------------
  /** Render the hero Bootstrap carousel inside #home-hero. */
  function renderHero() {
    var container = document.getElementById('home-hero');
    if (!container) {
      return;
    }

    var carousel = document.createElement('div');
    carousel.id = 'homeCarousel';
    carousel.className = 'carousel slide';

    // Slide track
    var inner = document.createElement('div');
    inner.className = 'carousel-inner';

    HERO_SLIDES.forEach(function (slide, index) {
      var item = document.createElement('div');
      item.className = 'carousel-item' + (index === 0 ? ' active' : '');

      var card = document.createElement('div');
      card.className = 'cc-card cc-home-hero-card';

      var row = document.createElement('div');
      row.className = 'row g-4 align-items-center';

      // Text column (second on mobile, first/left on desktop)
      var textCol = document.createElement('div');
      textCol.className = 'col-12 col-lg-6 order-2 order-lg-1 cc-home-hero-text';

      var title = document.createElement('h3');
      title.className = 'cc-home-hero-title';
      title.textContent = slide.title;

      var desc = document.createElement('p');
      desc.className = 'cc-home-body mb-0';
      desc.textContent = slide.text;

      var actions = document.createElement('div');
      actions.className = 'cc-home-hero-actions';

      var menuLink = document.createElement('a');
      menuLink.href = 'pages/menu.html';
      menuLink.className = 'btn btn-cc-primary';
      menuLink.textContent = 'View Menu';

      var dealsLink = document.createElement('a');
      dealsLink.href = 'pages/deals.html';
      dealsLink.className = 'btn btn-cc-secondary';
      dealsLink.textContent = 'See Deals';

      actions.appendChild(menuLink);
      actions.appendChild(dealsLink);
      textCol.appendChild(title);
      textCol.appendChild(desc);
      textCol.appendChild(actions);

      // Photo column (first on mobile, right on desktop)
      var imgCol = document.createElement('div');
      imgCol.className = 'col-12 col-lg-6 order-1 order-lg-2';
      imgCol.appendChild(createHomeImage({
        src: slide.img,
        alt: slide.alt,
        lazy: slide.lazy,
        placeholderLabel: slide.alt,
        wrapClass: 'cc-home-img-wrap',
        imgClass: 'cc-home-img'
      }));

      row.appendChild(textCol);
      row.appendChild(imgCol);
      card.appendChild(row);
      item.appendChild(card);
      inner.appendChild(item);
    });

    carousel.appendChild(inner);

    // Centred controls bar inside the carousel, below the slides
    var controlsBar = document.createElement('div');
    controlsBar.className = 'cc-home-carousel-controls';

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'cc-home-carousel-btn';
    prevBtn.setAttribute('data-bs-target', '#homeCarousel');
    prevBtn.setAttribute('data-bs-slide', 'prev');
    prevBtn.setAttribute('aria-label', 'Previous slide');
    prevBtn.appendChild(createControlIcon('prev'));

    var indicators = document.createElement('div');
    indicators.className = 'carousel-indicators';
    HERO_SLIDES.forEach(function (slide, index) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('data-bs-target', '#homeCarousel');
      dot.setAttribute('data-bs-slide-to', String(index));
      dot.setAttribute('aria-label', 'Slide ' + (index + 1));
      if (index === 0) {
        dot.className = 'active';
        dot.setAttribute('aria-current', 'true');
      }
      indicators.appendChild(dot);
    });

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'cc-home-carousel-btn';
    nextBtn.setAttribute('data-bs-target', '#homeCarousel');
    nextBtn.setAttribute('data-bs-slide', 'next');
    nextBtn.setAttribute('aria-label', 'Next slide');
    nextBtn.appendChild(createControlIcon('next'));

    var prefersReduced = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var isPaused = prefersReduced;

    var pausePlayBtn = document.createElement('button');
    pausePlayBtn.type = 'button';
    pausePlayBtn.className = 'cc-home-carousel-btn';

    function updatePausePlayButton() {
      pausePlayBtn.replaceChildren(createControlIcon(isPaused ? 'play' : 'pause'));
      pausePlayBtn.setAttribute('aria-label', isPaused ? 'Play carousel' : 'Pause carousel');
      pausePlayBtn.setAttribute('aria-pressed', isPaused ? 'true' : 'false');
    }
    updatePausePlayButton();

    controlsBar.appendChild(prevBtn);
    controlsBar.appendChild(indicators);
    controlsBar.appendChild(nextBtn);
    controlsBar.appendChild(pausePlayBtn);
    carousel.appendChild(controlsBar);

    container.appendChild(carousel);

    if (typeof bootstrap === 'undefined' || !bootstrap.Carousel) {
      return;
    }

    var carouselInstance = new bootstrap.Carousel(carousel, {
      interval: 5000,
      pause: 'hover'
    });

    if (prefersReduced) {
      carouselInstance.pause();
    } else {
      carouselInstance.cycle();
    }

    // Toggle manual pause/play using public Carousel methods
    pausePlayBtn.addEventListener('click', function () {
      isPaused = !isPaused;
      if (isPaused) {
        carouselInstance.pause();
      } else {
        carouselInstance.cycle();
      }
      updatePausePlayButton();
    });

    // Pause while any element inside the carousel has keyboard focus
    carousel.addEventListener('focusin', function () {
      carouselInstance.pause();
    });

    carousel.addEventListener('focusout', function (event) {
      if (!isPaused && !carousel.contains(event.relatedTarget)) {
        carouselInstance.cycle();
      }
    });
  }

  /** Render the 5 category shortcut tiles inside #home-explore. */
  function renderCategories() {
    var container = document.getElementById('home-explore');
    if (!container) {
      return;
    }

    var grid = document.createElement('div');
    grid.className = 'cc-home-category-grid';

    CATEGORIES.forEach(function (category) {
      var link = document.createElement('a');
      link.href = 'pages/menu.html?category=' + encodeURIComponent(category.name);
      link.className = 'cc-card cc-home-category-tile';

      link.appendChild(createHomeImage({
        src: category.img,
        alt: category.name + ' category',
        lazy: true,
        placeholderLabel: category.name,
        wrapClass: 'cc-home-img-wrap cc-home-img-wrap-flush',
        imgClass: 'cc-home-img'
      }));

      var body = document.createElement('div');
      body.className = 'cc-home-category-body';

      var nameSpan = document.createElement('span');
      nameSpan.className = 'cc-home-category-name';
      nameSpan.textContent = category.name;

      var count = 0;
      if (typeof MENU_ITEMS !== 'undefined' && Array.isArray(MENU_ITEMS)) {
        count = MENU_ITEMS.filter(function (item) {
          return item.category === category.name;
        }).length;
      }

      var countSpan = document.createElement('span');
      countSpan.className = 'cc-home-category-count';
      countSpan.textContent = count + (count === 1 ? ' dish' : ' dishes');

      body.appendChild(nameSpan);
      body.appendChild(countSpan);
      link.appendChild(body);
      grid.appendChild(link);
    });

    container.appendChild(grid);
  }

  /** Render the 4 customer favourite dish cards inside #home-favourites. */
  function renderPopular() {
    var container = document.getElementById('home-favourites');
    if (!container || typeof MENU_ITEMS === 'undefined' || !Array.isArray(MENU_ITEMS)) {
      return;
    }

    var row = document.createElement('div');
    row.className = 'row g-4';

    POPULAR_NAMES.forEach(function (dishName) {
      var dish = MENU_ITEMS.find(function (item) {
        return item.name === dishName;
      });
      if (!dish) {
        console.warn('Popular dish not found: ' + dishName);
        return;
      }

      var col = document.createElement('div');
      col.className = 'col-12 col-sm-6 col-lg-3';

      var card = document.createElement('article');
      card.className = 'cc-card cc-menu-card h-100';

      var cardBody = document.createElement('div');
      cardBody.className = 'cc-menu-card-body';

      var header = document.createElement('div');
      header.className = 'cc-menu-card-header';

      var catTag = document.createElement('small');
      catTag.className = 'cc-menu-category';
      catTag.textContent = dish.category;

      var title = document.createElement('h3');
      title.className = 'cc-menu-title';
      title.textContent = dish.name;

      header.appendChild(catTag);
      header.appendChild(title);

      var footer = document.createElement('div');
      footer.className = 'cc-menu-card-footer';

      var price = document.createElement('p');
      price.className = 'cc-price cc-menu-single-price mb-0';
      price.textContent = formatDishPrice(dish);

      var detailsLink = document.createElement('a');
      detailsLink.href = 'pages/dish-details.html?id=' + encodeURIComponent(dish.id);
      detailsLink.className = 'btn btn-cc-secondary cc-view-details-btn';
      detailsLink.textContent = 'View Details';

      footer.appendChild(price);
      footer.appendChild(detailsLink);

      cardBody.appendChild(header);
      cardBody.appendChild(footer);

      card.appendChild(createMenuDishImage(dish));
      card.appendChild(cardBody);
      col.appendChild(card);
      row.appendChild(col);
    });

    container.appendChild(row);
  }

  /** Render up to 4 recently viewed dishes inside #home-recent, or hide if empty. */
  function renderRecent() {
    var container = document.getElementById('home-recent');
    if (!container) {
      return;
    }

    if (typeof MENU_ITEMS === 'undefined' || !Array.isArray(MENU_ITEMS)) {
      container.hidden = true;
      return;
    }

    var recentIds = readJsonArray('cc_recent');
    var validDishes = [];
    var seenIds = {};

    recentIds.forEach(function (id) {
      if (typeof id !== 'string' || seenIds[id]) {
        return;
      }
      var dish = MENU_ITEMS.find(function (item) {
        return item.id === id;
      });
      if (dish) {
        seenIds[id] = true;
        validDishes.push(dish);
      }
    });

    if (validDishes.length === 0) {
      container.hidden = true;
      return;
    }

    container.hidden = false;

    var grid = document.createElement('div');
    grid.className = 'cc-home-recent-grid';

    validDishes.slice(0, 4).forEach(function (dish) {
      var link = document.createElement('a');
      link.href = 'pages/dish-details.html?id=' + encodeURIComponent(dish.id);
      link.className = 'cc-card cc-home-recent-card';

      var imgUrl = typeof getDishImageUrl === 'function' ? getDishImageUrl(dish) : '';
      link.appendChild(createHomeImage({
        src: imgUrl,
        alt: dish.name,
        lazy: true,
        placeholderLabel: dish.name,
        wrapClass: 'cc-home-img-wrap cc-home-recent-thumb-wrap',
        imgClass: 'cc-home-img'
      }));

      var body = document.createElement('div');
      body.className = 'cc-home-recent-body';

      var title = document.createElement('h3');
      title.className = 'cc-home-card-title cc-home-recent-title';
      title.textContent = dish.name;

      var price = document.createElement('p');
      price.className = 'cc-price cc-home-recent-price mb-0';
      price.textContent = formatDishPrice(dish);

      body.appendChild(title);
      body.appendChild(price);
      link.appendChild(body);
      grid.appendChild(link);
    });

    container.appendChild(grid);
  }

  /** Render the deals banner card inside #home-deals. */
  function renderDeals() {
    var container = document.getElementById('home-deals');
    if (!container) {
      return;
    }

    var card = document.createElement('div');
    card.className = 'cc-card cc-home-deals-card';

    var textWrap = document.createElement('div');

    var title = document.createElement('h2');
    title.className = 'cc-home-card-title';
    title.textContent = 'Fresh deals every day';

    var body = document.createElement('p');
    body.className = 'cc-home-body mb-0';
    body.textContent = 'Save on pizzas, burgers and drinks with combos made from your menu favourites.';

    textWrap.appendChild(title);
    textWrap.appendChild(body);

    var link = document.createElement('a');
    link.href = 'pages/deals.html';
    link.className = 'btn btn-cc-primary cc-home-deals-btn';
    link.textContent = 'View Deals';

    card.appendChild(textWrap);
    card.appendChild(link);
    container.appendChild(card);
  }

  /** Render the two equal-height action cards inside #home-actions. */
  function renderActions() {
    var container = document.getElementById('home-actions');
    if (!container) {
      return;
    }

    var actionItems = [
      {
        title: 'Reserve a Table',
        text: 'Book your table and skip the wait.',
        href: 'pages/reservation.html',
        buttonLabel: 'Reserve'
      },
      {
        title: 'Planning a Party?',
        text: 'Get a catering quote for birthdays, weddings and office events.',
        href: 'pages/catering.html',
        buttonLabel: 'Get Quote'
      }
    ];

    var row = document.createElement('div');
    row.className = 'row g-4';

    actionItems.forEach(function (item) {
      var col = document.createElement('div');
      col.className = 'col-12 col-md-6';

      var card = document.createElement('div');
      card.className = 'cc-card cc-home-action-card h-100';

      var title = document.createElement('h2');
      title.className = 'cc-home-card-title';
      title.textContent = item.title;

      var text = document.createElement('p');
      text.className = 'cc-home-body mb-3';
      text.textContent = item.text;

      var link = document.createElement('a');
      link.href = item.href;
      link.className = 'btn btn-cc-secondary cc-home-action-btn';
      link.textContent = item.buttonLabel;

      card.appendChild(title);
      card.appendChild(text);
      card.appendChild(link);
      col.appendChild(card);
      row.appendChild(col);
    });

    container.appendChild(row);
  }

  // -----------------------------------------------------------------
  // 4. Initialise once on DOMContentLoaded
  // -----------------------------------------------------------------
  document.addEventListener('DOMContentLoaded', function () {
    renderHero();
    renderCategories();
    renderPopular();
    renderRecent();
    renderDeals();
    renderActions();
  });
})();
