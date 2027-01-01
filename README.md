# Crumb Club | Mini E-Commerce App

Build a bakery box from nine fictional products. Filter the catalogue by category, add items and adjust quantities in the cart. The checkout preview shows an order summary without collecting payment or personal details.

## Cart and delivery

JavaScript stores quantities by product ID and saves the cart in `localStorage` so it survives a refresh. Each line total is the unit price multiplied by the quantity. The app uses `reduce()` to add the line totals, then applies the delivery fee.

| Subtotal | Delivery | Order total |
| ---: | ---: | ---: |
| ₹0 | ₹0 | ₹0 |
| ₹450 | ₹40 | ₹490 |
| ₹500 | Free | ₹500 |

Delivery costs ₹40 for non-empty orders below ₹500 and is free from ₹500.

## Run locally

Open the project folder in VS Code and launch `index.html` with Live Server.

**Author** — Debendu Sardar