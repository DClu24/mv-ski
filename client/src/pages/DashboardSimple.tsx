/**
 * DASHBOARD PAGE - SUPER SIMPLE DEMO VERSION
 * 
 * Date range inputs with profit table
 * Demo button auto-sets last 7 days and loads data
 */

import { useState, useEffect } from 'react';
import { getProfit, ProfitData } from '../api';
import DemoButton from '../components/DemoButton';

export default function DashboardSimple() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profitData, setProfitData] = useState<ProfitData | null>(null);

  useEffect(() => {
    // Set default to last 7 days
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);

    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);

  async function handleLoadData(e?: React.FormEvent) {
    if (e) e.preventDefault();

    try {
      setLoading(true);
      setError(null);
      const data = await getProfit(startDate, endDate);
      setProfitData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  /**
   * DEMO BUTTON HANDLER
   * Creates randomized fake 7-day profit data for portfolio demonstration
   */
  async function handleDemoLoadData() {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);

    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);

    setLoading(true);
    setError(null);

    // Helper to generate random value within range
    const randomInRange = (min: number, max: number) => {
      return Math.floor(Math.random() * (max - min + 1)) + min + Math.random();
    };

    // Simulate API delay for realistic demo
    setTimeout(() => {
      // Create randomized fake 7-day profit data
      const mtnRevenue = randomInRange(10000, 15000);
      const mtnCogs = mtnRevenue * randomInRange(30, 35) / 100;
      const mtnExpenses = mtnRevenue * randomInRange(30, 35) / 100;
      const mtnProfit = mtnRevenue - mtnCogs - mtnExpenses;

      const barRevenue = randomInRange(7000, 10000);
      const barCogs = barRevenue * randomInRange(22, 28) / 100;
      const barExpenses = barRevenue * randomInRange(32, 38) / 100;
      const barProfit = barRevenue - barCogs - barExpenses;

      const cafeRevenue = randomInRange(5000, 8000);
      const cafeCogs = cafeRevenue * randomInRange(28, 33) / 100;
      const cafeExpenses = cafeRevenue * randomInRange(33, 38) / 100;
      const cafeProfit = cafeRevenue - cafeCogs - cafeExpenses;

      const retailRevenue = randomInRange(4000, 7000);
      const retailCogs = retailRevenue * randomInRange(48, 52) / 100;
      const retailExpenses = retailRevenue * randomInRange(28, 32) / 100;
      const retailProfit = retailRevenue - retailCogs - retailExpenses;

      const fakeProfitData: ProfitData = {
        startDate: start.toISOString().split('T')[0],
        endDate: end.toISOString().split('T')[0],
        revenueCenters: [
          {
            revenue_center_id: 1,
            revenue_center_code: 'MTN-REST',
            revenue_center_name: 'Mountain Restaurant',
            revenue: mtnRevenue,
            cogs: mtnCogs,
            expenses: mtnExpenses,
            profit: mtnProfit,
          },
          {
            revenue_center_id: 2,
            revenue_center_code: 'BASE-BAR',
            revenue_center_name: 'Base Lodge Bar',
            revenue: barRevenue,
            cogs: barCogs,
            expenses: barExpenses,
            profit: barProfit,
          },
          {
            revenue_center_id: 3,
            revenue_center_code: 'SUMMIT-CAF',
            revenue_center_name: 'Summit Café',
            revenue: cafeRevenue,
            cogs: cafeCogs,
            expenses: cafeExpenses,
            profit: cafeProfit,
          },
          {
            revenue_center_id: 4,
            revenue_center_code: 'RETAIL',
            revenue_center_name: 'Retail Shop',
            revenue: retailRevenue,
            cogs: retailCogs,
            expenses: retailExpenses,
            profit: retailProfit,
          },
        ],
      };

      setProfitData(fakeProfitData);
      setLoading(false);
    }, 800);
  }

  const totals = profitData
    ? profitData.revenueCenters.reduce(
        (acc, rc) => ({
          revenue: acc.revenue + Number(rc.revenue || 0),
          cogs: acc.cogs + Number(rc.cogs || 0),
          expenses: acc.expenses + Number(rc.expenses || 0),
          profit: acc.profit + Number(rc.profit || 0),
        }),
        { revenue: 0, cogs: 0, expenses: 0, profit: 0 }
      )
    : null;

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Revenue and profit analysis across all operations</p>
      </div>

      {/* DEMO MODE SECTION */}
      <div className="demo-section">
        <div className="demo-section-header">
          <h3>🎬 Demo Mode</h3>
        </div>
        <p>Click to automatically load last 7 days of profit data.</p>
        <DemoButton
          onClick={handleDemoLoadData}
          label="🚀 Load Demo Data"
          disabled={loading}
          loading={loading}
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* DATE RANGE FORM */}
      <div className="card">
        <div className="card-header">
          <h2>Select Date Range</h2>
        </div>

        <form onSubmit={handleLoadData}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className="form-input"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className="form-input"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
            {loading ? 'Loading...' : 'Load Profit Data'}
          </button>
        </form>
      </div>

      {/* TOTALS */}
      {totals && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value text-success">${totals.revenue.toFixed(2)}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
          <div className="stat-card">
            <div className="stat-value text-danger">${totals.cogs.toFixed(2)}</div>
            <div className="stat-label">Total COGS</div>
          </div>
          <div className="stat-card">
            <div className="stat-value text-danger">${totals.expenses.toFixed(2)}</div>
            <div className="stat-label">Total Expenses</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">${totals.profit.toFixed(2)}</div>
            <div className="stat-label">Net Profit</div>
          </div>
        </div>
      )}

      {/* PROFIT TABLE */}
      {profitData && (
        <div className="card">
          <div className="card-header">
            <h2>Profit by Revenue Center</h2>
          </div>

          {profitData.revenueCenters.length === 0 ? (
            <div className="empty-state">
              <p>No data for selected date range</p>
            </div>
          ) : (
            <table className="simple-table">
              <thead>
                <tr>
                  <th>Revenue Center</th>
                  <th>Revenue</th>
                  <th>COGS</th>
                  <th>Expenses</th>
                  <th>Profit</th>
                </tr>
              </thead>
              <tbody>
                {profitData.revenueCenters.map((rc) => (
                  <tr key={rc.revenue_center_id}>
                    <td className="text-bold">{rc.revenue_center_name}</td>
                    <td className="text-success">${Number(rc.revenue || 0).toFixed(2)}</td>
                    <td className="text-danger">${Number(rc.cogs || 0).toFixed(2)}</td>
                    <td className="text-danger">${Number(rc.expenses || 0).toFixed(2)}</td>
                    <td className="text-bold">${Number(rc.profit || 0).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
