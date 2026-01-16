# Mount Vesuvius F&B Operations

A production-ready, full-stack portfolio application for managing Food & Beverage operations across multiple revenue centers (The Pub, The Restaurant, The Cafeteria).

**🎬 NEW: Demo Mode Features** - Complete walkthrough in under 2 minutes! See [DEMO_GUIDE.md](./DEMO_GUIDE.md) and [DEMO_QUICK_REFERENCE.md](./DEMO_QUICK_REFERENCE.md)

## 🚀 Quick Start for Recruiters

1. **Start the app:**
   ```bash
   # Terminal 1 - Server
   cd server && npm start
   
   # Terminal 2 - Client  
   cd client && npm run dev
   ```

2. **Open browser:** `http://localhost:3000`

3. **Click any "🚀" demo button** to auto-fill and execute features instantly!

4. **Full demo script:** See [DEMO_QUICK_REFERENCE.md](./DEMO_QUICK_REFERENCE.md) (2-minute walkthrough)

---

## 🎯 Features

### Core Functionality
- **Menu Management (A)**: CRUD operations for menus and menu items
- **Order Flow (B)**: Complete order lifecycle from creation to payment
- **Daily Close & Profit Dashboard (C)**: Financial reporting with journal entries

### Demo Mode Features ⭐ NEW
- **🚀 One-Click Demos**: Auto-fill forms with realistic data
- **Instant Actions**: Create orders, add items, process payments automatically
- **Recruiter-Friendly**: Showcase full capabilities in under 2 minutes
- **Production-Ready**: All demo features use real APIs and database

### Architecture Highlights
- Monorepo structure with separate client and server
- Multi-department design (currently F&B, extensible)
- Double-entry accounting with journal entries
- Revenue center isolation with localStorage persistence
- Real-time order management with automatic totals calculation
- Super simple, touch-friendly UI optimized for screen sharing

## 🛠️ Technology Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- React Router (navigation)
- Zod (client-side validation)

### Backend
- Node.js + Express + TypeScript
- MySQL 8 (database)
- mysql2/promise (database driver)
- Zod (API validation)
- dotenv (environment config)
- CORS enabled

### Database
- MySQL 8.0+
- Normalized schema with foreign keys
- Double-entry accounting structure
- Scalable multi-department design

## 📁 Project Structure

```
mv-ski/
├── client/                    # React frontend
│   ├── src/
│   │   ├── api.ts            # API client
│   │   ├── App.tsx           # Main app component
│   │   ├── App.css           # Styles
│   │   ├── main.tsx          # Entry point
│   │   ├── hooks/
│   │   │   └── useRevenueCenter.ts
│   │   └── pages/
│   │       ├── Dashboard.tsx  # Profit reporting
│   │       ├── Orders.tsx     # Order management
│   │       ├── Menus.tsx      # Menu/item CRUD
│   │       └── DailyClose.tsx # Daily close process
│   ├── index.html
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
│
└── server/                    # Node/Express backend
    ├── sql/
    │   ├── 001_schema.sql    # Database schema
    │   └── 002_seed.sql      # Seed data
    ├── src/
    │   ├── index.ts          # Server entry point
    │   ├── app.ts            # Express app
    │   ├── db.ts             # Database pool
    │   ├── validators/
    │   │   └── index.ts      # Zod schemas
    │   ├── routes/
    │   │   ├── revenueCenters.ts
    │   │   ├── menus.ts
    │   │   ├── orders.ts
    │   │   └── reporting.ts
    │   └── scripts/
    │       └── runMigrations.ts
    ├── tsconfig.json
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- MySQL 8.0+
- Git

### Installation

#### 1. Clone the repository
```bash
cd ~/Desktop/mv-ski
```

#### 2. Database Setup

First, ensure MySQL is running. Create a database:

```bash
mysql -u root -p
```

```sql
CREATE DATABASE mv_fnb_ops;
EXIT;
```

#### 3. Server Setup

```bash
cd server
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials
```

**.env** configuration:
```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=mv_fnb_ops
PORT=3001
TAX_RATE=0.08
```

Run migrations to create tables and seed data:
```bash
npm run db:migrate
```

Start the server:
```bash
npm run dev
```

Server will be available at `http://localhost:3001`

#### 4. Client Setup

```bash
cd ../client
npm install
npm run dev
```

Client will be available at `http://localhost:3000`

## 📡 API Endpoints

### Revenue Centers
- `GET /api/revenue-centers` - List all active revenue centers

### Menus (Feature A)
- `GET /api/revenue-centers/:rcId/menus` - Get menus for revenue center
- `POST /api/revenue-centers/:rcId/menus` - Create new menu
- `PATCH /api/menus/:menuId` - Update menu
- `GET /api/menus/:menuId/items` - Get menu items
- `POST /api/menus/:menuId/items` - Create menu item
- `PATCH /api/menu-items/:itemId` - Update menu item
- `DELETE /api/menu-items/:itemId` - Soft delete (deactivate) menu item

### Orders (Feature B)
- `POST /api/orders` - Create new order
- `GET /api/orders?revenueCenterId=1&status=open` - List orders
- `GET /api/orders/:orderId` - Get order with items and payments
- `POST /api/orders/:orderId/items` - Add item to order
- `PATCH /api/orders/:orderId/items/:orderItemId` - Update item quantity
- `POST /api/orders/:orderId/payments` - Accept payment and close order

### Reporting (Feature C)
- `POST /api/daily-close` - Run daily close process
- `GET /api/profit?start=YYYY-MM-DD&end=YYYY-MM-DD` - Profit dashboard

## 🗃️ Database Schema

### Key Tables

**Shared Layer:**
- `departments` - Department definitions (F&B, etc.)
- `revenue_centers` - Revenue center definitions (Pub, Restaurant, Cafeteria)
- `accounts` - Chart of accounts for accounting
- `journal_entries` - Journal entry headers
- `journal_lines` - Double-entry journal lines

**F&B Operational:**
- `fnb_menus` - Menu definitions
- `fnb_menu_items` - Menu item catalog
- `fnb_orders` - Order headers
- `fnb_order_items` - Order line items
- `fnb_payments` - Payment records
- `fnb_order_sequences` - Order number generation

### Order Number Format
Orders are assigned unique numbers: `{RC_CODE}-{YEAR}-{SEQUENCE}`

Examples: `PUB-2026-000001`, `REST-2026-000042`

### Accounting Flow

When daily close is run:
1. Summarize all paid orders for date + revenue center
2. Create journal entry with lines:
   - **Debit** 1000 (Cash/Clearing) for total amount
   - **Credit** 4000 (F&B Sales Revenue) for subtotal
   - **Credit** 2000 (Sales Tax Payable) for tax
   - **Credit** 4100 (Tips Revenue) for tips

## 🧪 Testing the App

### Quick Test Workflow

1. **Select Revenue Center** (e.g., "The Pub")
2. **Create Menu Items** (Menus page) - Already seeded
3. **Create and Process Order** (Orders page)
   - New Order → Add items → Checkout → Payment
4. **Run Daily Close** (Daily Close page)
5. **View Profit Dashboard**

## 📊 Sample Data

The seed file includes:
- 1 Department: F&B
- 3 Revenue Centers: Pub, Restaurant, Cafeteria
- Chart of accounts (8 accounts)
- Active menus for each revenue center
- Sample menu items (~40 items total)

## 🔧 Development

### Server
```bash
cd server
npm run dev  # tsx watch for auto-reload
```

### Client
```bash
cd client
npm run dev  # Vite dev server with HMR
```

## 🏗️ Extensibility

The architecture supports future expansion:
- Add new departments
- Add new revenue centers
- Additional modules using journal entry pattern
- Custom reports via journal_lines queries

## 📝 License

Portfolio project for demonstration purposes.

---

**Tech Stack**: React + Vite + TypeScript + React Router + Node + Express + MySQL + mysql2 + Zod
