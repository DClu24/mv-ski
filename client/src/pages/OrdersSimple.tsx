/**
 * ORDERS PAGE - SUPER SIMPLE DEMO VERSION
 * 
 * Left column: list of OPEN orders (large buttons)
 * Right column: selected order details
 * Demo button: auto-creates order with items and handles payment
 */

import { useState, useEffect } from 'react';
import { useRevenueCenter } from '../hooks/useRevenueCenter';
import {
  Order,
  MenuItem,
  getOrders,
  getOrder,
  createOrder,
  addOrderItem,
  updateOrderItem,
  createPayment,
  getMenuItems,
  getMenusByRevenueCenter,
} from '../api';
import DemoButton from '../components/DemoButton';
import { formatCurrency } from '../utils';

export default function OrdersSimple() {
  const { selectedRC } = useRevenueCenter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // New order form
  const [orderType, setOrderType] = useState<'dine_in' | 'bar' | 'counter' | 'takeout'>('bar');
  const [showNewOrderForm, setShowNewOrderForm] = useState(false);

  // Add item form
  const [showAddItemForm, setShowAddItemForm] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);

  // Payment form
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'gift_card' | 'house_charge'>('card');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [tipAmount, setTipAmount] = useState('');

  useEffect(() => {
    if (selectedRC) {
      loadOrders();
      loadMenuItems();
    }
  }, [selectedRC]);

  useEffect(() => {
    if (selectedOrder) {
      loadOrderDetail(selectedOrder.id);
    }
  }, [selectedOrder?.id]);

  async function loadOrders() {
    if (!selectedRC) return;
    try {
      setError(null);
      const data = await getOrders({ revenueCenterId: selectedRC.id, status: 'open' });
      setOrders(data);
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function loadOrderDetail(orderId: number) {
    try {
      const order = await getOrder(orderId);
      setSelectedOrder(order);
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function loadMenuItems() {
    if (!selectedRC) return;
    try {
      const menus = await getMenusByRevenueCenter(selectedRC.id);
      if (menus.length > 0) {
        const items = await getMenuItems(menus[0].id);
        setMenuItems(items);
      }
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function handleCreateOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRC) return;

    try {
      setLoading(true);
      setError(null);
      const order = await createOrder({
        revenueCenterId: selectedRC.id,
        orderType,
      });
      setSuccess(`✓ Created order #${order.order_number}`);
      await loadOrders();
      setSelectedOrder(order);
      setShowNewOrderForm(false);
      setShowAddItemForm(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder || !selectedMenuItem) return;

    try {
      setLoading(true);
      setError(null);
      await addOrderItem(selectedOrder.id, {
        menuItemId: selectedMenuItem,
        qty: quantity,
      });
      setSuccess('✓ Item added to order');
      await loadOrderDetail(selectedOrder.id);
      setSelectedMenuItem(null);
      setQuantity(1);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateQuantity(itemId: number, newQty: number) {
    if (!selectedOrder || newQty < 1) return;

    try {
      setLoading(true);
      setError(null);
      await updateOrderItem(selectedOrder.id, itemId, { qty: newQty });
      await loadOrderDetail(selectedOrder.id);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      setLoading(true);
      setError(null);
      
      const amount = parseFloat(paymentAmount) || 0;
      const tip = tipAmount ? parseFloat(tipAmount) : 0;
      
      await createPayment(selectedOrder.id, {
        method: paymentMethod,
        amount,
        tip,
      });
      setSuccess(`✓ Payment processed! Order #${selectedOrder.order_number} is closed.`);
      setShowPaymentForm(false);
      setSelectedOrder(null);
      await loadOrders();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /**
   * DEMO BUTTON - CREATE ORDER
   * Auto-creates a new order with realistic items
   */
  async function handleDemoCreateOrder() {
    if (!selectedRC || menuItems.length === 0) return;

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      // Create bar order
      const order = await createOrder({
        revenueCenterId: selectedRC.id,
        orderType: 'bar',
      });

      // Add 2-3 random items
      const itemCount = Math.floor(Math.random() * 2) + 2; // 2 or 3 items
      const shuffled = [...menuItems].sort(() => 0.5 - Math.random());
      const selectedItems = shuffled.slice(0, itemCount);

      for (const item of selectedItems) {
        await addOrderItem(order.id, {
          menuItemId: item.id,
          qty: Math.floor(Math.random() * 2) + 1, // 1 or 2
        });
      }

      setSuccess(`✓ Demo order created with ${itemCount} items!`);
      await loadOrders();
      const fullOrder = await getOrder(order.id);
      setSelectedOrder(fullOrder);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /**
   * DEMO BUTTON - PAYMENT
   * Auto-fills payment form and submits
   */
  async function handleDemoPayment() {
    if (!selectedOrder) return;

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const total = parseFloat(selectedOrder.total as any);
      const tip = Math.round(total * 0.18 * 100) / 100; // 18% tip

      await createPayment(selectedOrder.id, {
        method: 'card',
        amount: total,
        tip: tip,
      });

      setSuccess(`✓ Demo payment complete! Order #${selectedOrder.order_number} closed.`);
      setSelectedOrder(null);
      await loadOrders();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!selectedRC) {
    return (
      <div className="empty-state">
        <p>Please select a Revenue Center from the top bar</p>
      </div>
    );
  }

  const orderTotal = selectedOrder
    ? parseFloat(selectedOrder.subtotal as any) + parseFloat(selectedOrder.tax as any)
    : 0;

  return (
    <div>
      <div className="page-header">
        <h1>Orders</h1>
        <p>Manage orders for {selectedRC.name}</p>
      </div>

      {/* DEMO MODE SECTION */}
      <div className="demo-section">
        <div className="demo-section-header">
          <h3>🎬 Demo Mode</h3>
        </div>
        <p>Quickly create a demo order with items, or process a demo payment on the selected order.</p>
        <div className="flex gap-2">
          <DemoButton
            onClick={handleDemoCreateOrder}
            label="🚀 Create Demo Order"
            disabled={loading || menuItems.length === 0}
            loading={loading}
          />
          {selectedOrder && (
            <DemoButton
              onClick={handleDemoPayment}
              label="💳 Process Demo Payment"
              disabled={loading}
              loading={loading}
            />
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="orders-layout">
        {/* LEFT COLUMN: ORDER LIST */}
        <div>
          <div className="card">
            <div className="card-header">
              <h2>Open Orders</h2>
            </div>

            <button
              className="btn btn-primary btn-block mb-3"
              onClick={() => setShowNewOrderForm(!showNewOrderForm)}
            >
              + New Order
            </button>

            {showNewOrderForm && (
              <form onSubmit={handleCreateOrder} className="mb-3">
                <div className="form-group">
                  <label className="form-label">Order Type</label>
                  <select
                    className="form-select"
                    value={orderType}
                    onChange={(e) => setOrderType(e.target.value as any)}
                  >
                    <option value="dine_in">Dine In</option>
                    <option value="bar">Bar</option>
                    <option value="counter">Counter</option>
                    <option value="takeout">Takeout</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-success btn-block" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Order'}
                </button>
              </form>
            )}

            <div className="order-list">
              {orders.length === 0 && (
                <div className="empty-state">
                  <p>No open orders</p>
                </div>
              )}

              {orders.map((order) => (
                <div
                  key={order.id}
                  className={`order-card ${selectedOrder?.id === order.id ? 'selected' : ''}`}
                  onClick={() => setSelectedOrder(order)}
                >
                  <div className="text-bold">Order #{order.order_number}</div>
                  <div className="text-muted">{order.order_type.replace('_', ' ')}</div>
                  <div className="text-large text-primary mt-1">
                    {formatCurrency(order.total)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ORDER DETAILS */}
        <div>
          {!selectedOrder ? (
            <div className="card">
              <div className="empty-state">
                <p>Select an order or create a new one</p>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-header">
                <h2>Order #{selectedOrder.order_number}</h2>
                <div className="text-muted text-capitalize">{selectedOrder.order_type.replace('_', ' ')}</div>
              </div>

              {/* ADD ITEM SECTION */}
              <div className="mb-3">
                <button
                  className="btn btn-secondary btn-block"
                  onClick={() => setShowAddItemForm(!showAddItemForm)}
                >
                  + Add Item
                </button>

                {showAddItemForm && (
                  <form onSubmit={handleAddItem} className="mt-3">
                    <div className="form-group">
                      <label className="form-label">Menu Item</label>
                      <select
                        className="form-select"
                        value={selectedMenuItem || ''}
                        onChange={(e) => setSelectedMenuItem(parseInt(e.target.value))}
                        required
                      >
                        <option value="">Select an item...</option>
                        {menuItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name} - ${parseFloat(item.price as any).toFixed(2)}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Quantity</label>
                      <input
                        type="number"
                        min="1"
                        className="form-input"
                        value={quantity}
                        onChange={(e) => setQuantity(parseInt(e.target.value))}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                      {loading ? 'Adding...' : 'Add to Order'}
                    </button>
                  </form>
                )}
              </div>

              {/* ORDER ITEMS */}
              <div className="order-items">
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  selectedOrder.items.map((item) => (
                    <div key={item.id} className="order-item">
                      <div>
                        <div className="text-bold">{item.item_name}</div>
                        <div className="text-muted">
                          ${parseFloat(item.unit_price as any).toFixed(2)} each
                        </div>
                      </div>
                      <div className="flex gap-2" style={{ alignItems: 'center' }}>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.25rem 0.75rem', minHeight: '32px' }}
                          onClick={() => handleUpdateQuantity(item.id, item.qty - 1)}
                          disabled={loading || item.qty <= 1}
                        >
                          −
                        </button>
                        <span className="text-bold">{item.qty}</span>
                        <button
                          className="btn btn-secondary"
                          style={{ padding: '0.25rem 0.75rem', minHeight: '32px' }}
                          onClick={() => handleUpdateQuantity(item.id, item.qty + 1)}
                          disabled={loading}
                        >
                          +
                        </button>
                        <span className="text-bold text-primary" style={{ marginLeft: '1rem' }}>
                          ${parseFloat(item.line_total as any).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty-state">
                    <p>No items in this order yet</p>
                  </div>
                )}
              </div>

              {/* ORDER SUMMARY */}
              {selectedOrder.items && selectedOrder.items.length > 0 && (
                <>
                  <div className="order-summary">
                    <div className="summary-row">
                      <span>Subtotal:</span>
                      <span className="text-bold">
                        {formatCurrency(selectedOrder.subtotal)}
                      </span>
                    </div>
                    <div className="summary-row">
                      <span>Tax:</span>
                      <span className="text-bold">
                        {formatCurrency(selectedOrder.tax)}
                      </span>
                    </div>
                    <div className="summary-row total">
                      <span>Total:</span>
                      <span>${orderTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* PAYMENT BUTTON */}
                  <button
                    className="btn btn-success btn-large btn-block"
                    onClick={() => {
                      setShowPaymentForm(!showPaymentForm);
                      if (!showPaymentForm) {
                        setPaymentAmount(orderTotal.toFixed(2));
                        setTipAmount((orderTotal * 0.18).toFixed(2));
                      }
                    }}
                  >
                    💳 Checkout
                  </button>

                  {/* PAYMENT FORM */}
                  {showPaymentForm && (
                    <form onSubmit={handlePayment} className="mt-3">
                      <div className="form-group">
                        <label className="form-label">Payment Method</label>
                        <select
                          className="form-select"
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value as any)}
                        >
                          <option value="cash">Cash</option>
                          <option value="card">Credit/Debit Card</option>
                          <option value="gift_card">Gift Card</option>
                          <option value="house_charge">Room Charge</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Payment Amount ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          className="form-input"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Tip ($)</label>
                        <input
                          type="number"
                          step="0.01"
                          className="form-input"
                          value={tipAmount}
                          onChange={(e) => setTipAmount(e.target.value)}
                        />
                      </div>
                      <button type="submit" className="btn btn-success btn-large btn-block" disabled={loading}>
                        {loading ? 'Processing...' : 'Complete Payment'}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
