import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { useRevenueCenter } from './hooks/useRevenueCenter';
import Dashboard from './pages/DashboardSimple';
import Orders from './pages/OrdersSimple';
import Menus from './pages/MenusSimple';
import DailyClose from './pages/DailyCloseSimple';
import './App.css';

function App() {
  const { revenueCenters, selectedRC, selectRevenueCenter, loading, error } = useRevenueCenter();

  return (
    <Router>
      <div className="app">
        <header className="app-header">
          <div className="header-left">
            <h1>🏔️ Mount Vesuvius F&B Ops</h1>
          </div>
          <nav className="main-nav">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/orders">Orders</NavLink>
            <NavLink to="/menus">Menus</NavLink>
            <NavLink to="/daily-close">Daily Close</NavLink>
          </nav>
          <div className="header-right">
            {loading ? (
              <div>Loading...</div>
            ) : error ? (
              <div className="error-small">{error}</div>
            ) : (
              <select
                value={selectedRC?.id || ''}
                onChange={(e) => {
                  const rc = revenueCenters.find(r => r.id === parseInt(e.target.value));
                  if (rc) selectRevenueCenter(rc);
                }}
                className="rc-selector"
              >
                {revenueCenters.map((rc) => (
                  <option key={rc.id} value={rc.id}>
                    {rc.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </header>

        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/menus" element={<Menus />} />
            <Route path="/daily-close" element={<DailyClose />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
