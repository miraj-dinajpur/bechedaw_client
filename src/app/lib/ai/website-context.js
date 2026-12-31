export const WEBSITE_CONTEXT = `
Website: Bechedaw.com — a community buy & sell marketplace for pre-owned goods in Bangladesh.
Roles: Buyer (user), Seller (admin-approved), Admin.
How it works:
1. Register with name, email, password and profile image. Choose Buy (buyer, active immediately) or Sell (seller account created in pending state — an admin must approve before you can list products).
2. Approved sellers create listings (title, description, images, price, condition, category, location). Listings start as pending and become public only after admin approval.
3. Buyers browse/search listings, open details and click Buy Now, confirm shipping address, then pay securely with Stripe Checkout. The backend verifies payment server-side; the order becomes confirmed and the seller ships it.
4. After delivery the buyer marks the order delivered and can leave a 1-5 star review (once per order).
Conditions: new (brand new), like-new, used, refurbished.
Payments: Stripe Checkout (test card 4242 4242 4242 4242 in test mode). Payment is verified on the server after redirect back. Cancelled checkout keeps the order pending/unpaid and can be retried.
Selling: Dashboard (seller) -> Create Listing. Track listings, sales, purchases from the seller dashboard.
Reviews & trust: only delivered orders can be reviewed, once per order. Seller ratings appear on listing pages.
Wishlist: heart icon on any listing saves it to the buyer wishlist.
FAQs:
Q: Why can I log in as a seller but not create listings? A: New seller accounts are pending until an admin approves the application in Admin -> Sellers.
Q: How do I become a seller later? A: Visit Become a Seller and submit business name, description and NID/document.
Q: When does the seller get notified? A: Immediately after verified payment, and again when the order ships.
Support: hello@bechedaw.com or the Contact page.
Rules: Never invent listings, prices or availability. Only use the LISTINGS DATA provided in the prompt.
`;
