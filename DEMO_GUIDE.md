# Mount Vesuvius F&B Operations - Demo Guide

## 🎬 Demo Mode Features

This application includes **Demo Mode** functionality designed specifically for recruiter presentations and portfolio demonstrations. Demo buttons auto-fill forms and trigger actions with realistic data, making it easy to showcase the full capabilities of the system in under 2 minutes.

---

## 🚀 Quick Demo Script (2 minutes)

### 1. **Dashboard** (20 seconds)
- Navigate to Dashboard
- Click "🚀 Load Demo Data"
- Show last 7 days of profit by revenue center
- Point out: Total revenue, COGS, expenses, and net profit

### 2. **Menus** (20 seconds)
- Switch to Pub (top-right selector)
- Click "🚀 Fill Demo Menu Item"
- Show auto-filled form (e.g., "House IPA - $7.00")
- Click "Add Item" to demonstrate CRUD
- Show the menu items table

### 3. **Orders** (60 seconds)
- Navigate to Orders
- Click "🚀 Create Demo Order"
  - Automatically creates a bar order
  - Adds 2-3 random menu items
  - Calculates subtotal + tax
- Show the order details on the right
- Adjust quantity with +/- buttons
- Click "🚀 Process Demo Payment"
  - Auto-fills payment method (card)
  - Auto-calculates 18% tip
  - Completes the transaction
- Order disappears from "Open Orders" list

### 4. **Daily Close** (20 seconds)
- Navigate to Daily Close
- Click "🚀 Run Demo Daily Close"
- Show the results:
  - Orders closed count
  - Subtotal, tax, tips
  - Journal entry created
- Explain: This posts to the general ledger for accounting

### 5. **Back to Dashboard** (20 seconds)
- Return to Dashboard
- Refresh data if needed
- Show updated profit reflecting the demo order

---

## 🎯 Design Philosophy

### Super Simple, Demo-Friendly UI
- **Touch-friendly**: All buttons 44px+ tall, generous spacing
- **Neutral palette**: Professional blues and grays
- **High contrast**: Easy to see during screen sharing
- **No heavy libraries**: Plain CSS for fast load times
- **Clear visual hierarchy**: Large headers, card-style panels

### Demo Mode Benefits
1. **Speed**: Complete a full demo in under 2 minutes
2. **Consistency**: Same realistic data every time
3. **Error-free**: Pre-validated inputs
4. **Professional**: Shows mastery of UX patterns
5. **Removable**: All demo code is clearly commented and isolated

---

## 📋 Page-by-Page Demo Features

### **Menus Page**
**What it does:**
- Shows active menu for selected revenue center
- Simple table: Item Name | Category | Price | Taxable

**Demo Button: "🚀 Fill Demo Menu Item"**
- Auto-fills form with random realistic item:
  - House IPA ($7.00, Beer, Taxable)
  - Caesar Salad ($12.50, Food, Taxable)
  - Margherita Pizza ($16.00, Food, Taxable)
  - Old Fashioned ($14.00, Cocktails, Taxable)
  - Tiramisu ($8.50, Desserts, Taxable)
- **Does NOT auto-submit** (user clicks "Add Item")
- Success message confirms the action

**Technical Notes:**
- Uses existing `createMenuItem` API
- Random selection from predefined array
- Form state managed in React

---

### **Orders Page**
**What it does:**
- Left sidebar: List of open orders
- Right panel: Selected order details
- Add items, adjust quantities, process payments

**Demo Button #1: "🚀 Create Demo Order"**
- Creates a new order:
  - Type: `bar`
  - Revenue Center: Currently selected
- Auto-adds 2-3 random menu items with random quantities
- Displays full order with subtotal + tax
- Automatically selects the new order

**Demo Button #2: "💳 Process Demo Payment"**
- Only visible when an order is selected
- Auto-fills payment form:
  - Method: `card`
  - Amount: Order total
  - Tip: 18% of total (realistic)
- **Immediately submits** the payment
- Closes the order (removed from open list)

**Technical Notes:**
- Uses `createOrder`, `addOrderItem`, `createPayment` APIs
- Sequential async calls with loading states
- Realistic tip calculation (18%)

---

### **Daily Close Page**
**What it does:**
- Close out the day's transactions
- Generate journal entries for accounting
- Show summary of revenue, tax, tips

**Demo Button: "🚀 Run Demo Daily Close"**
- Auto-selects today's date
- Runs daily close for selected revenue center
- Shows results immediately:
  - Orders closed count
  - Subtotal, tax, tips, total
  - Journal entry ID
- Handles empty state gracefully (friendly message if no orders)

**Technical Notes:**
- Uses `runDailyClose` API
- Date formatted as `YYYY-MM-DD`
- 100ms delay for visual effect (shows date filling)

---

### **Dashboard Page**
**What it does:**
- Overview of profit/loss by revenue center
- Date range selection (default last 7 days)
- Stats cards showing totals

**Demo Button: "🚀 Load Demo Data"**
- Auto-sets date range to last 7 days
- Loads profit data automatically
- Shows:
  - Total revenue, COGS, expenses, profit
  - Breakdown by revenue center (Pub, Restaurant, Cafeteria)

**Technical Notes:**
- Uses `getProfit` API with date parameters
- Calculates totals from revenue center array
- 100ms delay for visual effect

---

## 🔧 Technical Implementation

### DemoButton Component
Location: `/client/src/components/DemoButton.tsx`

```typescript
interface DemoButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}
```

**Styling:**
- Yellow background (#f59e0b)
- Distinct but not flashy
- Hover effect with lift
- Loading state shows "Running..."

**Usage:**
```tsx
<DemoButton
  onClick={handleDemoAction}
  label="🚀 Run Demo Data"
  disabled={loading}
  loading={loading}
/>
```

### Demo Data Sources
All demo data is hardcoded in the UI layer:

**Menus:**
- Array of 5 realistic F&B items
- Random selection on each click

**Orders:**
- Uses actual menu items from database
- Random selection of 2-3 items
- Random quantities (1-2)
- 18% tip calculation

**Daily Close:**
- Uses current system date
- Processes actual orders in database

**Dashboard:**
- Last 7 days from current date
- Pulls real data from profit API

### Code Organization
All demo-related code is:
1. **Clearly commented** with `DEMO BUTTON HANDLER` labels
2. **Isolated in functions** (easy to remove)
3. **Uses existing APIs** (no special demo endpoints)
4. **In UI layer only** (no backend changes needed)

---

## 🎨 Design System

### Colors
- **Primary**: `#2563eb` (Blue)
- **Success**: `#16a34a` (Green)
- **Danger**: `#dc2626` (Red)
- **Warning**: `#f59e0b` (Orange/Yellow for demo buttons)
- **Background**: `#f8fafc` (Light gray)
- **Border**: `#e2e8f0` (Gray)

### Spacing Scale
- `--space-xs`: 0.5rem (8px)
- `--space-sm`: 1rem (16px)
- `--space-md`: 1.5rem (24px)
- `--space-lg`: 2rem (32px)
- `--space-xl`: 3rem (48px)

### Touch-Friendly Sizes
- **Buttons**: Minimum 44px tall
- **Inputs**: Minimum 44px tall
- **Click targets**: Generous padding

### Typography
- System font stack (fast, native)
- Base size: 16px
- Line height: 1.5
- Headings: Bold, clear hierarchy

---

## 🗑️ Removing Demo Features

To remove demo functionality for production:

1. **Delete Demo Sections:**
   - Search for `demo-section` class
   - Remove entire `<div className="demo-section">` blocks

2. **Delete Demo Handlers:**
   - Search for `DEMO BUTTON HANDLER` comments
   - Remove associated functions (e.g., `handleDemoCreateOrder`)

3. **Remove DemoButton Component:**
   - Delete `/client/src/components/DemoButton.tsx`
   - Remove imports from pages

4. **Clean CSS:**
   - Remove `.demo-section`, `.demo-button` styles from App.css

All demo code is clearly marked and isolated—removal takes ~5 minutes.

---

## 💡 Recruiter Talking Points

### Technical Skills Demonstrated
- **Full-stack architecture**: React + Node.js + MySQL
- **TypeScript**: Strict typing, interfaces, type safety
- **REST API design**: RESTful endpoints, proper HTTP methods
- **State management**: React hooks, async/await patterns
- **Form handling**: Validation, error handling, success feedback
- **Database design**: Normalized schema, double-entry accounting
- **Responsive UI**: Grid layouts, mobile-friendly
- **UX design**: Touch-friendly, clear visual hierarchy

### Business Domain Knowledge
- **F&B operations**: Revenue centers, order types, menu management
- **Accounting**: Double-entry bookkeeping, journal entries, daily close
- **Profit analysis**: Revenue, COGS, expenses, net profit
- **Payment processing**: Multiple methods, tip handling

### Portfolio Highlights
- **Production-ready**: Error handling, loading states, empty states
- **Demo-friendly**: Quick showcase without manual data entry
- **Clean code**: Well-commented, organized, maintainable
- **Professional design**: Neutral palette, clear typography, generous spacing

---

## 📦 Tech Stack

### Frontend
- React 18
- TypeScript (strict mode)
- React Router 6
- Vite (dev server + build)
- Plain CSS (no heavy libraries)

### Backend
- Node.js + Express
- TypeScript
- MySQL 8+ (mysql2/promise)
- Zod validation

### Database
- 13 normalized tables
- Double-entry accounting system
- Foreign key constraints
- Indexed for performance

---

## 🔗 API Endpoints Used

| Endpoint | Method | Purpose | Demo Feature |
|----------|--------|---------|--------------|
| `/api/menus/:id/items` | POST | Create menu item | Menus demo button |
| `/api/orders` | POST | Create order | Orders demo button #1 |
| `/api/orders/:id/items` | POST | Add order item | Orders demo button #1 |
| `/api/orders/:id/payments` | POST | Process payment | Orders demo button #2 |
| `/api/daily-close` | POST | Run daily close | Daily Close demo button |
| `/api/profit` | GET | Get profit data | Dashboard demo button |

All demo features use **existing production APIs**—no special demo endpoints required.

---

## ✅ Testing Checklist

Before presenting to recruiters:

- [ ] Server running on port 3001
- [ ] Client running on port 3000
- [ ] Database has seed data
- [ ] At least 3 revenue centers exist (Pub, Restaurant, Cafeteria)
- [ ] Active menus with items for each revenue center
- [ ] Test each demo button once
- [ ] Verify navigation works (top bar links)
- [ ] Test revenue center selector (top-right)
- [ ] Check responsive layout (resize window)
- [ ] Verify no console errors

---

## 🎓 Learning Outcomes

This project demonstrates:

1. **Full-stack development**: End-to-end feature implementation
2. **Database design**: Normalized schemas, accounting principles
3. **API design**: RESTful patterns, proper error handling
4. **Frontend architecture**: Component design, state management
5. **UX patterns**: Forms, tables, modals, loading states
6. **Business logic**: Order flow, payment processing, daily close
7. **Demo engineering**: Portfolio-ready features for rapid showcase

---

## 📞 Support

For questions or improvements, refer to:
- `/server/README.md` - Backend API documentation
- `/client/src/api.ts` - API client with TypeScript interfaces
- `/server/sql/001_schema.sql` - Database schema

---

**Last Updated:** January 15, 2026  
**Version:** 2.0.0 (Demo-Friendly Refactor)
