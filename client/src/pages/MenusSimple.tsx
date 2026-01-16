/**
 * MENUS PAGE - SUPER SIMPLE DEMO VERSION
 * 
 * Shows only the ACTIVE menu for the selected revenue center
 * Simple table view with Add Item form
 * Demo button auto-fills realistic menu item
 */

import { useState, useEffect } from 'react';
import { useRevenueCenter } from '../hooks/useRevenueCenter';
import { MenuItem, getMenusByRevenueCenter, getMenuItems, createMenuItem } from '../api';
import DemoButton from '../components/DemoButton';

export default function MenusSimple() {
  const { selectedRC } = useRevenueCenter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Food');
  const [price, setPrice] = useState('');
  const [taxable, setTaxable] = useState(true);

  // Common F&B categories
  const categories = ['Food', 'Beer', 'Wine', 'Cocktails', 'Spirits', 'Non-Alcoholic', 'Desserts'];

  useEffect(() => {
    if (selectedRC) {
      loadMenuItems();
    }
  }, [selectedRC]);

  async function loadMenuItems() {
    if (!selectedRC) return;
    try {
      setLoading(true);
      setError(null);
      
      // Get the active menu for this revenue center
      const menus = await getMenusByRevenueCenter(selectedRC.id);
      if (menus.length > 0) {
        const items = await getMenuItems(menus[0].id);
        setMenuItems(items);
      } else {
        setMenuItems([]);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddItem(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRC) return;

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      // Get the active menu
      const menus = await getMenusByRevenueCenter(selectedRC.id);
      if (menus.length === 0) {
        setError('No active menu found for this revenue center');
        return;
      }

      await createMenuItem(menus[0].id, {
        name,
        category: category || null,
        price: parseFloat(price),
        taxable,
      });

      setSuccess(`✓ Added "${name}" to menu`);
      
      // Reset form
      setName('');
      setCategory('Food');
      setPrice('');
      setTaxable(true);

      // Reload items
      await loadMenuItems();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /**
   * DEMO BUTTON HANDLER
   * Auto-fills the form with realistic menu item data
   * Does NOT auto-submit (user clicks Save)
   */
  function handleDemoFillForm() {
    const demoItems = [
      { name: 'House IPA', category: 'Beer', price: '7.00', taxable: true },
      { name: 'Caesar Salad', category: 'Food', price: '12.50', taxable: true },
      { name: 'Margherita Pizza', category: 'Food', price: '16.00', taxable: true },
      { name: 'Old Fashioned', category: 'Cocktails', price: '14.00', taxable: true },
      { name: 'Tiramisu', category: 'Desserts', price: '8.50', taxable: true },
    ];

    const randomItem = demoItems[Math.floor(Math.random() * demoItems.length)];
    
    setName(randomItem.name);
    setCategory(randomItem.category);
    setPrice(randomItem.price);
    setTaxable(randomItem.taxable);
    setSuccess('✓ Demo data filled! Click "Add Item" to save.');
  }

  if (!selectedRC) {
    return (
      <div className="empty-state">
        <p>Please select a Revenue Center from the top bar</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Menu Management</h1>
        <p>Add and manage menu items for {selectedRC.name}</p>
      </div>

      {/* DEMO MODE SECTION */}
      <div className="demo-section">
        <div className="demo-section-header">
          <h3>🎬 Demo Mode</h3>
        </div>
        <p>Click the button below to auto-fill the form with a realistic menu item example.</p>
        <DemoButton onClick={handleDemoFillForm} label="🚀 Fill Demo Menu Item" />
      </div>

      {/* ADD ITEM FORM */}
      <div className="card">
        <div className="card-header">
          <h2>Add Menu Item</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleAddItem}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Item Name</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., House IPA"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Price ($)</label>
              <input
                type="number"
                step="0.01"
                className="form-input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Taxable</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', height: '44px' }}>
                <input
                  type="checkbox"
                  className="form-checkbox"
                  checked={taxable}
                  onChange={(e) => setTaxable(e.target.checked)}
                />
                <span>This item is subject to tax</span>
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
            {loading ? 'Adding...' : 'Add Item'}
          </button>
        </form>
      </div>

      {/* MENU ITEMS LIST */}
      <div className="card">
        <div className="card-header">
          <h2>Current Menu Items</h2>
        </div>

        {loading && <div className="loading">Loading menu items...</div>}

        {!loading && menuItems.length === 0 && (
          <div className="empty-state">
            <p>No menu items yet. Add your first item above!</p>
          </div>
        )}

        {!loading && menuItems.length > 0 && (
          <table className="simple-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Taxable</th>
              </tr>
            </thead>
            <tbody>
              {menuItems.map((item) => (
                <tr key={item.id}>
                  <td className="text-bold">{item.name}</td>
                  <td>{item.category || '—'}</td>
                  <td>${parseFloat(item.price as any).toFixed(2)}</td>
                  <td>{item.taxable ? '✓ Yes' : '✗ No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
