# StockPilot — Architecture & Interview Guide

## 1. Request Flow (End-to-End)

When a user clicks **"Remove Stock"** in the React UI, here is the exact path the request takes:

1. **React Component (`StockAdjustForm.jsx` / `ProductDetailPage.jsx`)**:
   - Validates on the client that quantity is a whole number `>= 1` and `<= currentQuantity` for `OUT`.
   - Calls `createStockMovement(productId, payload)` in `client/src/api/productApi.js`.
2. **Axios Client (`client/src/api/axiosClient.js`)**:
   - Request interceptor reads `stockpilot_token` from `localStorage` and attaches `Authorization: Bearer <token>`.
   - Sends `POST /api/products/:id/movements`.
3. **Express Security & Parsing (`server/src/app.js`)**:
   - `helmet()` sets security headers.
   - `cors()` verifies the request origin matches `CLIENT_URL`.
   - `express.json()` parses the JSON body (capped at `100kb`).
4. **Auth Middleware (`server/src/middleware/authMiddleware.js`)**:
   - `requireAuth` extracts the Bearer token, verifies it with `jsonwebtoken`, loads the user from MongoDB, and attaches `req.user = { id, name, email }`.
5. **Controller & Validator (`stockController.js` & `stockValidator.js`)**:
   - `validateStockMovementInput(req.body)` checks `type`, `quantity`, and `note`, throwing `AppError(400, 'VALIDATION_ERROR')` if invalid.
   - Controller passes `(req.user.id, req.params.id, input)` to `stockService` — keeping the controller thin.
6. **Service & Database (`stockService.js`)**:
   - Executes an atomic conditional update on `Product` and inserts a `StockMovement` audit record.
7. **Response or Central Error Handler (`errorMiddleware.js`)**:
   - On success, controller returns `201` with `{ success: true, data: { product, movement } }`.
   - On any error (`AppError`, Mongoose `CastError`, `11000` duplicate key, `TokenExpiredError`, etc.), `asyncHandler` forwards the error to `errorHandler`, which returns `{ success: false, error: { code, message, details } }`.

---

## 2. Likely Interview Questions & Answers

### Q1: How do you prevent stock from going below zero if two cashiers submit a stock-out request at the exact same time?
**Answer:**  
Instead of reading `product.quantity` in JavaScript, checking `if (product.quantity >= amount)`, and then saving (which has a race condition between read and write), I used MongoDB's **atomic single-document conditional update**:
```js
Product.findOneAndUpdate(
  { _id: productId, userId, quantity: { $gte: quantity } },
  { $inc: { quantity: -quantity } },
  { new: true }
);
```
MongoDB evaluates the filter (`quantity >= requested`) and performs `$inc` atomically at the document level. If two requests for `4` arrive simultaneously when stock is `5`, only the first matches `quantity >= 4` and decrements it to `1`. The second gets `null`, and the service returns `400 INSUFFICIENT_STOCK`. This also works on standalone MongoDB without needing a replica set for multi-document transactions.

### Q2: Why did you use a compound index `{ userId: 1, sku: 1 }` instead of `unique: true` on `sku` alone?
**Answer:**  
If `sku` were globally unique, Shop A creating `SKU-001` would block Shop B from using `SKU-001`. A compound unique index `{ userId: 1, sku: 1 }` enforces uniqueness **per user** while still allowing different shop owners to use the same SKU.

### Q3: Why can't a user edit `quantity` directly in `PUT /api/products/:id`?
**Answer:**  
If `quantity` could be overwritten directly in the product edit form, there would be no movement history explaining *why* the count changed. By locking `quantity` on edit and requiring all stock changes to go through `POST /api/products/:id/movements`, every quantity change has an audit trail (`previousQuantity`, `newQuantity`, `type`, `note`, `createdAt`).

### Q4: How do you ensure a user cannot access or modify another user's products?
**Answer:**  
`requireAuth` sets `req.user.id` from the verified JWT—never from `req.body` or query params. Every product and stock query includes `userId: req.user.id` in the MongoDB filter (`findOne({ _id: productId, userId })`, `findOneAndUpdate({ _id: productId, userId }, ...)`). If the product belongs to someone else, it returns `404 NOT_FOUND` (which also avoids leaking whether that ID exists).

### Q5: Why did you separate controllers, services, and validators?
**Answer:**  
- **Validators** sanitize and validate HTTP input shape before business logic runs.
- **Controllers** stay thin: they only parse `req`, call a service, and format `res`.
- **Services** hold the business rules and Mongoose queries, making the logic easy to read, reuse, and test.

### Q6: How does your central error handler work?
**Answer:**  
All async route handlers are wrapped in `asyncHandler`, which forwards rejected promises to Express `next(err)`. A single `errorHandler` middleware normalizes `AppError`, Mongoose `CastError` (400 `INVALID_ID`), `ValidationError` (400), Mongo duplicate key `11000` (409 `DUPLICATE_SKU` / `DUPLICATE_EMAIL`), JWT errors (401), and DB network errors (503) into one consistent JSON shape: `{ success: false, error: { code, message, details } }`.

### Q7: What are the trade-offs of storing JWT in `localStorage` vs `httpOnly` cookies?
**Answer:**  
`localStorage` + `Authorization: Bearer <token>` is simple to wire across separate frontend/backend origins and clean to test in Supertest. The trade-off is that `localStorage` is readable by JavaScript (so XSS protection via `helmet` and React's escaping matters), whereas `httpOnly` cookies protect against JS access but require CSRF protection and cookie-domain configuration.
