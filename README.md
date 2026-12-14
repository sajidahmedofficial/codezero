# StockPilot

A focused MERN-stack inventory tracker for small shops. It replaces paper stock logs by letting shop owners track products, record stock-in/stock-out movements with notes, prevent negative stock under concurrent updates, and monitor low-stock alerts on a dashboard.

## Features
- **Authentication**: Register, login, logout, and session persistence using JWT and `bcryptjs` password hashing.
- **Product Management**: Add, view, edit, and delete products (`name`, `SKU`, `category`, `price`, `quantity`, `lowStockThreshold`). SKUs are unique per user.
- **Search, Filter & Pagination**: Search by product name or SKU, filter by category, and paginate results.
- **Stock Movements & History**: Record `IN` and `OUT` stock adjustments with optional notes. Stock can never go below zero, even under simultaneous requests.
- **Dashboard**: View total products, total inventory value, and a sorted list of low-stock items.
- **Data Isolation**: Every user can only view and modify their own products and movements.

## Technologies Used
- **Backend**: Node.js, Express, MongoDB, Mongoose, `dotenv`, `bcryptjs`, `jsonwebtoken`, `helmet`, `cors`, `express-rate-limit`
- **Frontend**: React (Vite), `react-router-dom`, `axios`, plain responsive CSS
- **Testing**: Jest, Supertest, `mongodb-memory-server`

## Architecture Diagram

```text
+-------------------+        HTTP / JSON (JWT)        +------------------------+
|   React Client    | ------------------------------> |     Express Server     |
|  (Vite + Axios)   | <------------------------------ |  helmet, cors, rateLim |
+-------------------+                                 +-----------+------------+
                                                                  |
                                                      Routes -> Auth Middleware
                                                                  |
                                                      Controller -> Validator
                                                                  |
                                                      Service (Business Logic)
                                                                  |
                                                      Mongoose Models (MongoDB)
```

## Setup

### Prerequisites
- Node.js 20+ (tested on Node v24.19.0)
- MongoDB (local instance or MongoDB Atlas connection string)

### 1. Install Dependencies
```bash
cd server
npm install

cd ../client
npm install
```
*(On Windows PowerShell with script execution restricted, use `npm.cmd` instead of `npm`.)*

### 2. Environment Variables
Copy the example files and fill in your values:

**`server/.env`** (see `server/.env.example`):
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `MONGO_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/stockpilot` |
| `JWT_SECRET` | Secret key for signing JWTs | `replace_with_a_long_random_secret_string` |
| `JWT_EXPIRES_IN` | JWT expiration duration | `7d` |
| `CLIENT_URL` | Allowed CORS origin for frontend | `http://localhost:5173` |

**`client/.env`** (see `client/.env.example`):
| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |

## Run & Test Commands

### Run Backend (Dev)
```bash
cd server
npm run dev
```

### Run Frontend (Dev)
```bash
cd client
npm run dev
```

### Run Backend Tests
```bash
cd server
npm test
```

### Build Frontend for Production
```bash
cd client
npm run build
```

## API Table

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server and database health status |
| `POST` | `/api/auth/register` | Public | Register user and return JWT |
| `POST` | `/api/auth/login` | Public (Rate-limited) | Authenticate user and return JWT |
| `POST` | `/api/auth/logout` | Bearer JWT | Acknowledge logout |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/products` | Bearer JWT | List products (`search`, `category`, `page`, `limit`) |
| `POST` | `/api/products` | Bearer JWT | Create product (+ initial movement if qty > 0) |
| `GET` | `/api/products/:id` | Bearer JWT | Get single product details |
| `PUT` | `/api/products/:id` | Bearer JWT | Update product metadata |
| `DELETE` | `/api/products/:id` | Bearer JWT | Delete product and its movement history |
| `POST` | `/api/products/:id/movements` | Bearer JWT | Record `IN` or `OUT` stock movement |
| `GET` | `/api/products/:id/movements` | Bearer JWT | Paginated movement history for product |
| `GET` | `/api/dashboard` | Bearer JWT | Total products, stock value, low-stock list |

## Screenshots

### Dashboard & Low-Stock Alerts
![StockPilot Dashboard](docs/screenshots/dashboard.png)

### Products List (Search, Filter & Pagination)
![StockPilot Products](docs/screenshots/products.png)

### Product Detail & Stock Movement History
![StockPilot Product Detail](docs/screenshots/product-detail.png)

## Known Limitations
- **Stateless JWT Logout**: Calling `/api/auth/logout` clears the token on the client, but a previously issued JWT remains valid until its `JWT_EXPIRES_IN` deadline unless a server-side token blocklist (e.g., Redis) is added.
- **Single-Shop User Account**: Each account manages its own isolated inventory; multi-staff roles (cashier vs. manager) are out of scope.
- **No Product Images or CSV Export**: Kept intentionally minimal for a 72-hour MVP.

## AI Development Experience
- Built in structured phases (plan -> backend setup & auth -> products -> stock movements & dashboard -> React frontend -> automated tests -> documentation) to keep every layer clean and verifiable.
- See `CODE0_LOG.md` for my personal task-by-task log.
