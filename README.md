# Crave Corner

Crave Corner is a restaurant website for Islamabad. Diners can customise a dish from a 48-item menu, place a simulated order for delivery or pickup, reserve a table, or get a catering quote.

**CL1000 · Introduction to Information and Communication Technologies · Fall 2026**  
Project + Assignment 3 · Section SE-C · Group 03 · Theme #19, Restaurant with online ordering (Food)

[Live website](https://m-ali-afridi.github.io/SE-C_Group03_CraveCorner/) · [Prototype feedback Google Form](https://docs.google.com/forms/d/e/1FAIpQLSd8WnykVoIoOy0xgDLpe5iYARO8juycaqvSmM42JMMa8M9lbQ/viewform?usp=sharing&ouid=107184377673277413274) · [GitHub repository](https://github.com/M-Ali-Afridi/SE-C_Group03_CraveCorner)

## Team contributions

| Name | Roll Number | Pages Built | Features Built |
| --- | --- | --- | --- |
| Muhammad Ali Afridi | 26I-3135 | [Home](index.html), [Menu](pages/menu.html), [Dish Details](pages/dish-details.html) | Featured dishes, menu search and filters, pizza sizes and add-ons, live pricing, recently viewed dishes |
| Aliyaan Mehdi | 26I-3145 | [Cart](pages/cart.html), [Checkout](pages/checkout.html), [Order Confirmation & Tracking](pages/order-confirmation.html) | Cart editing, promo codes, delivery and pickup checkout, order receipts and tracking |
| Tushal Nanjani | 26I-3125 | [Deals & Offers](pages/deals.html), [Table Reservation](pages/reservation.html), [Catering / Party Orders](pages/catering.html) | Searchable deals, offer savings, reservation time slots and per-guest catering quotes |
| M. Rehan Sadiq | 26I-3122 | [Login / Sign Up](pages/login.html), [My Account & Order History](pages/account.html), [Favorites](pages/favorites.html) | Simulated sign-in, account sessions, order history, order details and saved dishes |
| Tayyiba Hassan | 26I-3137 | [About Us & Gallery](pages/about.html), [Contact & Location](pages/contact.html), [Reviews & FAQ](pages/reviews.html) | Photo gallery, opening-hours indicator, contact form, customer ratings, reviews and FAQs |

## Feature table

| Feature | Category | Page | Member |
| --- | --- | --- | --- |
| Search 48 dishes by name and filter by category. An empty result shows a message. | Data & Display | Menu | Muhammad Ali Afridi |
| Browse popular dishes and category counts on Home, then see related dishes on a dish's detail page. | Data & Display | Home, Dish Details | Muhammad Ali Afridi |
| Choose a pizza size and optional extras. The quantity field accepts whole numbers from 1 to 10. | Forms & Input | Dish Details | Muhammad Ali Afridi |
| Save favourite dishes, add a customised dish to the cart and revisit recently viewed dishes. | State & Memory | Home, Menu, Dish Details | Muhammad Ali Afridi |
| Move through the featured dishes with previous, next and pause controls. | Interaction | Home | Muhammad Ali Afridi |
| Recalculate the item total when the size, extras or quantity changes. | Logic & Calculation | Dish Details | Muhammad Ali Afridi |
| The carousel pauses when a control has keyboard focus. Menu results announce updates to screen readers. | Responsive & Accessible | Home, Menu | Muhammad Ali Afridi |
| Display the chosen sizes, extras and quantities in the cart and on the order receipt. | Data & Display | Cart, Order Confirmation & Tracking | Aliyaan Mehdi |
| Validate contact details and payment choice. Delivery requires an address, while pickup skips that field. | Forms & Input | Checkout | Aliyaan Mehdi |
| Keep cart items and the promo code between pages, restore checkout details after a reload and save the placed order. | State & Memory | Cart, Checkout, Order Confirmation & Tracking | Aliyaan Mehdi |
| Change quantities, remove items and return to the cart from checkout. | Interaction | Cart, Checkout | Aliyaan Mehdi |
| Calculate 5% tax on the subtotal, take 10% off with `CRAVE10`, and charge Rs. 200 for delivery or zero for pickup. | Logic & Calculation | Cart, Checkout | Aliyaan Mehdi |
| Use the order time to show an estimate and advance a four-step delivery or pickup timeline. | Logic & Calculation | Order Confirmation & Tracking | Aliyaan Mehdi |
| Keep the total visible on small screens and announce checkout errors beside the relevant fields. | Responsive & Accessible | Cart, Checkout | Aliyaan Mehdi |
| Search 12 offers by name or description, filter them by category and browse the catering packages. | Data & Display | Deals & Offers, Catering / Party Orders | Tushal Nanjani |
| Check the phone number on table bookings. Both forms validate the guest count and reject past dates. | Forms & Input | Table Reservation, Catering / Party Orders | Tushal Nanjani |
| Add a claimed deal to the shared cart. Claiming the same deal again increases its quantity. | State & Memory | Deals & Offers | Tushal Nanjani |
| Follow the offer countdown, select a reservation time slot and review the booking confirmation. | Interaction | Deals & Offers, Table Reservation | Tushal Nanjani |
| Show the saving on each deal and calculate a catering estimate from the package price per guest and the guest count. | Logic & Calculation | Deals & Offers, Catering / Party Orders | Tushal Nanjani |
| Highlight keyboard focus on time-slot buttons and move focus to the first invalid field or the confirmation heading. | Responsive & Accessible | Table Reservation, Catering / Party Orders | Tushal Nanjani |
| List the signed-in user's orders newest first and show an empty state when the list is empty. | Data & Display | My Account & Order History | M. Rehan Sadiq |
| Check for duplicate emails, validate password rules and confirm that the two password entries match. | Forms & Input | Login / Sign Up | M. Rehan Sadiq |
| Use “Remember Me” to keep a session across browser restarts and restore the signed-in user's favourites. | State & Memory | Login / Sign Up, Favorites | M. Rehan Sadiq |
| Show or hide a password, open order details, and add a favourite dish to the cart or remove it from the list. | Interaction | Login / Sign Up, My Account & Order History, Favorites | M. Rehan Sadiq |
| Reconstruct an order total from its items, delivery fee, tax and discount when a saved total is missing. | Logic & Calculation | My Account & Order History | M. Rehan Sadiq |
| Switch between login and sign-up tabs on small screens and announce changes to the favourites list. | Responsive & Accessible | Login / Sign Up, Favorites | M. Rehan Sadiq |
| Browse the photo gallery, see restaurant contact details and map directions, and filter reviews by star rating. | Data & Display | About Us & Gallery, Contact & Location, Reviews & FAQ | Tayyiba Hassan |
| Validate the contact form's name, email and message. A review requires a name, a star rating and a comment. | Forms & Input | Contact & Location, Reviews & FAQ | Tayyiba Hassan |
| Save submitted reviews in the browser so they reappear after a reload. | State & Memory | Reviews & FAQ | Tayyiba Hassan |
| Open gallery photos at full size, jump to the review form and expand individual FAQ answers. | Interaction | About Us & Gallery, Reviews & FAQ | Tayyiba Hassan |
| Calculate the average star rating as reviews are added and use Islamabad local time to show whether the restaurant is open. | Logic & Calculation | Contact & Location, Reviews & FAQ | Tayyiba Hassan |
| Navigate enlarged photos with the arrow keys. Closing a photo returns keyboard focus to its thumbnail. | Responsive & Accessible | About Us & Gallery | Tayyiba Hassan |

## Prototype feedback

All 10 participants completed their assigned paper-prototype tasks. Average scores out of 5 were **4.5 for ease of use**, **4.3 for clarity** and **4.6 for visual appeal**. One participant had trouble finding where to submit a review, so we added a **Write a review** shortcut at the top of the page. Both reservation testers found time selection confusing, so we made each time slot a separate button.

[Paper prototypes](docs/prototype-photos/) · [Feedback session photos](docs/feedback-photos/) · [Antigravity CLI session logs](docs/ai-logs/)

## Running locally

From the repository folder, run `python -m http.server 8000` and open `http://localhost:8000/`. To try an order, choose **Chicken Tikka Pizza**, change its size, add **Extra Cheese** and compare the delivery and pickup totals at checkout.

The site uses HTML5, CSS3, Bootstrap 5.3 and vanilla JavaScript. The menu reads from [the shared dish catalogue](js/menu-data.js). Accounts, favourites, carts and order history use browser storage. We generated the 48 dish images with Canva and credit Canva in the site footer.