/**
 * Catalogue reference data. `id` is SauceDemo's internal item id (used in the
 * `cart-contents` localStorage key and in /inventory-item.html?id=N).
 * problem_user and error_user break add-to-cart for odd ids, so the parity matters.
 */
export const PRODUCTS = {
  bikeLight: { id: 0, name: 'Sauce Labs Bike Light', price: 9.99 },
  boltTShirt: { id: 1, name: 'Sauce Labs Bolt T-Shirt', price: 15.99 },
  onesie: { id: 2, name: 'Sauce Labs Onesie', price: 7.99 },
  redTShirt: { id: 3, name: 'Test.allTheThings() T-Shirt (Red)', price: 15.99 },
  backpack: { id: 4, name: 'Sauce Labs Backpack', price: 29.99 },
  fleeceJacket: { id: 5, name: 'Sauce Labs Fleece Jacket', price: 49.99 },
} as const;

export type Product = (typeof PRODUCTS)[keyof typeof PRODUCTS];

/** SauceDemo applies a flat 8 % tax on the item total at checkout. */
export const TAX_RATE = 0.08;
