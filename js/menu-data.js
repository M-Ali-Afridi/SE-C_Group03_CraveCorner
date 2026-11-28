/* ==========================================================================
   Crave Corner - Menu Data (js/menu-data.js)
   Global array of 48 menu items with prices in PKR.
   Each item now includes an "image" field (the filename inside IMAGE_FOLDER).
   ========================================================================== */

/* Folder that holds all dish photos, relative to the site root */
const IMAGE_FOLDER = "images/menu/";

/**
 * Returns the full image URL for a dish, adjusting the path when
 * the page lives inside the pages/ folder (adds "../" prefix).
 * Returns an empty string when the dish has no image.
 */
function getDishImageUrl(item) {
  if (!item || !item.image) {
    return "";
  }
  var inPages = window.location.pathname.replace(/\\/g, "/").indexOf("/pages/") !== -1;
  var prefix = inPages ? "../" : "";
  return prefix + IMAGE_FOLDER + item.image;
}

const MENU_ITEMS = [
  // Burgers (10)
  { id: "crave-zinger-burger", name: "Crave Zinger Burger", category: "Burgers", price: 749, image: "crave-zinger-burger.webp" },
  { id: "double-zinger-stacker", name: "Double Zinger Stacker", category: "Burgers", price: 1099, image: "double-zinger-stacker.webp" },
  { id: "crunch-chicken-burger", name: "Crunch Chicken Burger", category: "Burgers", price: 649, image: "crunch-chicken-burger.webp" },
  { id: "smoky-bbq-beef-burger", name: "Smoky BBQ Beef Burger", category: "Burgers", price: 949, image: "smoky-bbq-beef-burger.webp" },
  { id: "cheesy-lava-burger", name: "Cheesy Lava Burger", category: "Burgers", price: 899, image: "cheesy-lava-burger.webp" },
  { id: "fiery-inferno-burger", name: "Fiery Inferno Burger", category: "Burgers", price: 849, image: "fiery-inferno-burger.webp" },
  { id: "mushroom-swiss-beef-burger", name: "Mushroom Swiss Beef Burger", category: "Burgers", price: 1049, image: "mushroom-swiss-beef-burger.webp" },
  { id: "crispy-fish-fillet-burger", name: "Crispy Fish Fillet Burger", category: "Burgers", price: 799, image: "crispy-fish-fillet-burger.webp" },
  { id: "garden-veggie-burger", name: "Garden Veggie Burger", category: "Burgers", price: 599, image: "garden-veggie-burger.webp" },
  { id: "crave-tower-burger", name: "Crave Tower Burger", category: "Burgers", price: 1399, image: "crave-tower-burger.webp" },

  // Pizza (10)
  { id: "chicken-tikka-pizza", name: "Chicken Tikka Pizza", category: "Pizza", sizes: { small: 850, medium: 1450, large: 1950 }, image: "chicken-tikka-pizza.webp" },
  { id: "chicken-fajita-pizza", name: "Chicken Fajita Pizza", category: "Pizza", sizes: { small: 850, medium: 1450, large: 1950 }, image: "chicken-fajita-pizza.webp" },
  { id: "crown-crust-pizza", name: "Crown Crust Pizza", category: "Pizza", sizes: { small: 1050, medium: 1750, large: 2350 }, image: "crown-crust-pizza.webp" },
  { id: "behari-kebab-pizza", name: "Behari Kebab Pizza", category: "Pizza", sizes: { small: 900, medium: 1550, large: 2050 }, image: "behari-kebab-pizza.webp" },
  { id: "pepperoni-feast-pizza", name: "Pepperoni Feast Pizza", category: "Pizza", sizes: { small: 950, medium: 1600, large: 2150 }, image: "pepperoni-feast-pizza.webp" },
  { id: "bbq-chicken-ranch-pizza", name: "BBQ Chicken Ranch Pizza", category: "Pizza", sizes: { small: 900, medium: 1550, large: 2050 }, image: "bbq-chicken-ranch-pizza.webp" },
  { id: "malai-boti-pizza", name: "Malai Boti Pizza", category: "Pizza", sizes: { small: 950, medium: 1600, large: 2150 }, image: "malai-boti-pizza.webp" },
  { id: "four-cheese-pizza", name: "Four Cheese Pizza", category: "Pizza", sizes: { small: 1000, medium: 1700, large: 2250 }, image: "four-cheese-pizza.webp" },
  { id: "classic-margherita-pizza", name: "Classic Margherita Pizza", category: "Pizza", sizes: { small: 650, medium: 1100, large: 1500 }, image: "classic-margherita-pizza.webp" },
  { id: "veggie-supreme-pizza", name: "Veggie Supreme Pizza", category: "Pizza", sizes: { small: 750, medium: 1250, large: 1700 }, image: "veggie-supreme-pizza.webp" },

  // Pasta (8)
  { id: "creamy-chicken-alfredo", name: "Creamy Chicken Alfredo", category: "Pasta", price: 899, image: "creamy-chicken-alfredo.webp" },
  { id: "chicken-tikka-pasta", name: "Chicken Tikka Pasta", category: "Pasta", price: 849, image: "chicken-tikka-pasta.webp" },
  { id: "penne-arrabbiata", name: "Penne Arrabbiata", category: "Pasta", price: 749, image: "penne-arrabbiata.webp" },
  { id: "baked-lasagna", name: "Baked Lasagna", category: "Pasta", price: 999, image: "baked-lasagna.webp" },
  { id: "baked-mac-and-cheese", name: "Baked Mac and Cheese", category: "Pasta", price: 799, image: "baked-mac-and-cheese.webp" },
  { id: "spaghetti-bolognese", name: "Spaghetti Bolognese", category: "Pasta", price: 949, image: "spaghetti-bolognese.webp" },
  { id: "mushroom-fettuccine", name: "Mushroom Fettuccine", category: "Pasta", price: 899, image: "mushroom-fettuccine.webp" },
  { id: "crunchy-chicken-pasta-bowl", name: "Crunchy Chicken Pasta Bowl", category: "Pasta", price: 999, image: "crunchy-chicken-pasta-bowl.webp" },

  // Sides (10)
  { id: "regular-fries", name: "Regular Fries", category: "Sides", price: 249, image: "regular-fries.webp" },
  { id: "peri-peri-fries", name: "Peri Peri Fries", category: "Sides", price: 329, image: "peri-peri-fries.webp" },
  { id: "loaded-cheese-fries", name: "Loaded Cheese Fries", category: "Sides", price: 499, image: "loaded-cheese-fries.webp" },
  { id: "crispy-wings-6-pcs", name: "Crispy Wings (6 pcs)", category: "Sides", price: 649, image: "crispy-wings-6-pcs.webp" },
  { id: "chicken-nuggets-6-pcs", name: "Chicken Nuggets (6 pcs)", category: "Sides", price: 449, image: "chicken-nuggets-6-pcs.webp" },
  { id: "onion-rings", name: "Onion Rings", category: "Sides", price: 349, image: "onion-rings.webp" },
  { id: "garlic-bread-with-cheese", name: "Garlic Bread with Cheese", category: "Sides", price: 399, image: "garlic-bread-with-cheese.webp" },
  { id: "mozzarella-sticks-5-pcs", name: "Mozzarella Sticks (5 pcs)", category: "Sides", price: 549, image: "mozzarella-sticks-5-pcs.webp" },
  { id: "dynamite-chicken-bites", name: "Dynamite Chicken Bites", category: "Sides", price: 599, image: "dynamite-chicken-bites.webp" },
  { id: "creamy-coleslaw", name: "Creamy Coleslaw", category: "Sides", price: 179, image: "creamy-coleslaw.webp" },

  // Drinks (10)
  { id: "pepsi-345-ml", name: "Pepsi (345 ml)", category: "Drinks", price: 150, image: "pepsi-345-ml.webp" },
  { id: "7up-345-ml", name: "7UP (345 ml)", category: "Drinks", price: 150, image: "7up-345-ml.webp" },
  { id: "mirinda-345-ml", name: "Mirinda (345 ml)", category: "Drinks", price: 150, image: "mirinda-345-ml.webp" },
  { id: "pepsi-family-bottle-15-l", name: "Pepsi Family Bottle (1.5 L)", category: "Drinks", price: 290, image: "pepsi-family-bottle-1-5-l.webp" },
  { id: "mineral-water-500-ml", name: "Mineral Water (500 ml)", category: "Drinks", price: 100, image: "mineral-water-500-ml.webp" },
  { id: "mint-margarita", name: "Mint Margarita", category: "Drinks", price: 349, image: "mint-margarita.webp" },
  { id: "strawberry-lemonade", name: "Strawberry Lemonade", category: "Drinks", price: 379, image: "strawberry-lemonade.webp" },
  { id: "mango-shake", name: "Mango Shake", category: "Drinks", price: 449, image: "mango-shake.webp" },
  { id: "oreo-milkshake", name: "Oreo Milkshake", category: "Drinks", price: 499, image: "oreo-milkshake.webp" },
  { id: "cold-coffee", name: "Cold Coffee", category: "Drinks", price: 449, image: "cold-coffee.webp" }
];
