# StockPilot — Development Report

## 1. Project Overview
- **Project Name:** StockPilot
- **Goal:** Replace paper-based shop inventory tracking with a simple MERN web app featuring user authentication, product management, atomic stock-in/stock-out tracking, movement history, and a low-stock dashboard.
- **Tech Stack:** MongoDB + Mongoose, Express, React (Vite), Node.js (plain JavaScript), Jest + Supertest + `mongodb-memory-server`.

## 2. Architecture & Key Engineering Decisions
- **Layered Backend (`server/src`):** Separated `routes`, `controllers`, `validators`, `services`, `models`, `middleware`, `config`, and `utils` so controllers stay thin and business logic lives in services.
- **Concurrency-Safe Stock-Out:** Uses MongoDB's atomic `Product.findOneAndUpdate({ _id, userId, quantity: { $gte: quantity } }, { $inc: { quantity: -quantity } })` so simultaneous stock-out requests cannot push inventory below zero.
- **Per-User Data Isolation:** Compound unique index `{ userId: 1, sku: 1 }` allows different shop owners to reuse SKUs, while every query filters by `req.user.id` from the verified JWT.
- **Central Error Handling & Security:** Consistent `{ success: false, error: { code, message, details } }` error format, `helmet`, restricted `cors`, login rate limiting, and `.env` secrets excluded via `.gitignore`.

## 3. Verification Summary
- **Backend Automated Tests (`cd server; npm test`):** 3 test suites, 13 tests passed (`auth.test.js`, `product.test.js`, `stock.test.js`), covering auth, CRUD, validation errors, cross-user isolation, negative stock rejection, and concurrent stock-out race conditions.
- **Frontend Production Build (`cd client; npm run build`):** Built cleanly with Vite (`117 modules`).
- **UI Screenshots:** Captured for Dashboard, Products, and Product Detail in `docs/screenshots/`.

## 4. Code0 (`frigga.code0`) Usage & Reflections
> *To be filled in by the author with actual observations from using `frigga.code0` in VS Code (see `CODE0_LOG.md` for the 5-entry task log).*

- **Extension Installed:** `frigga.code0` (`v2.3.2`)
- **What worked well with Code0:** _[Write your own notes here]_
- **Where manual review/fixes were needed:** _[Write your own notes here]_
- **Key takeaways:** _[Write your own notes here]_
