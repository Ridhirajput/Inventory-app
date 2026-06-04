# STOCKR — Inventory & Order Management System

A full-stack inventory management system built with FastAPI, React + TypeScript, and PostgreSQL.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11 + FastAPI + SQLAlchemy |
| Frontend | React 18 + TypeScript + Vite |
| Database | PostgreSQL 15 |
| Container | Docker + Docker Compose |

## Features

- **Products** — Add, edit, delete products with unique SKU enforcement and stock tracking
- **Customers** — Manage customers with unique email validation
- **Orders** — Multi-item order creation with real-time inventory validation; stock is deducted atomically on order placement and restored on cancellation/deletion
- **Dashboard** — Live stats: total products, customers, orders, revenue, low-stock alerts, pending orders
- **Business Rules** — Orders blocked when stock is insufficient; clear error messages surfaced in UI

## Running Locally with Docker

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd inventory-app

# 2. Copy and configure environment variables
cp .env.example .env
# Edit .env with your preferred passwords

# 3. Start all services
docker compose up --build

# Frontend → http://localhost:3000
# Backend API → http://localhost:8000
# API Docs → http://localhost:8000/docs
```

## Running Without Docker

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set your DB URL
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/inventory_db

uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install

# Point to your backend
echo "VITE_API_URL=http://localhost:8000" > .env

npm run dev
# → http://localhost:5173
```

## API Endpoints

### Products
| Method | Endpoint | Description |
|---|---|---|
| GET | `/products/` | List all products |
| POST | `/products/` | Create product (SKU must be unique) |
| PATCH | `/products/{id}` | Update product |
| DELETE | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|---|---|---|
| GET | `/customers/` | List all customers |
| POST | `/customers/` | Create customer (email must be unique) |
| PATCH | `/customers/{id}` | Update customer |
| DELETE | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders/` | List all orders |
| POST | `/orders/` | Place order (validates stock, deducts on success) |
| PATCH | `/orders/{id}/status` | Update order status |
| DELETE | `/orders/{id}` | Delete order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/stats` | Aggregated stats |

Full interactive docs available at `/docs` (Swagger UI).

## Deployment

### Backend on Render
1. Create a new **Web Service** on [render.com](https://render.com)
2. Connect your GitHub repo, set root directory to `backend/`
3. Build command: `pip install -r requirements.txt`
4. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add a **PostgreSQL** database on Render and copy the `DATABASE_URL` into env vars

### Frontend on Vercel
1. Import your GitHub repo on [vercel.com](https://vercel.com)
2. Set root directory to `frontend/`
3. Add env variable: `VITE_API_URL=<your-render-backend-url>`
4. Deploy

## Business Rules

- **Unique SKU**: Two products cannot share the same SKU
- **Unique Email**: Each customer email must be unique
- **Stock Validation**: Order creation fails if any item's requested quantity exceeds available stock — with a clear error message indicating which product and how much is available
- **Atomic Stock Deduction**: All items in an order are validated before any stock is touched; either everything succeeds or nothing changes
- **Stock Restoration**: Cancelling or deleting an order automatically restores product stock
