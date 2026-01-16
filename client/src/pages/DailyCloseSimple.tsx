/**
 * DAILY CLOSE PAGE - SUPER SIMPLE DEMO VERSION
 * 
 * Simple date input + Run button
 * Demo button auto-selects today and runs daily close
 * Shows results in clean format
 */

import { useState } from 'react';
import { useRevenueCenter } from '../hooks/useRevenueCenter';
import { runDailyClose, DailyCloseSummary } from '../api';
import DemoButton from '../components/DemoButton';

export default function DailyCloseSimple() {
  const { selectedRC } = useRevenueCenter();
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // Today
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DailyCloseSummary | null>(null);

  async function handleRunDailyClose(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!selectedRC) return;

    try {
      setLoading(true);
      setError(null);
      setResult(null);

      const data = await runDailyClose({
        date,
        revenueCenterId: selectedRC.id,
      });

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Failed to run daily close');
    } finally {
      setLoading(false);
    }
  }

  /**
   * DEMO BUTTON HANDLER
   * Auto-selects today's date and runs daily close
   */
  async function handleDemoRunDailyClose() {
    const today = new Date().toISOString().split('T')[0];
    setDate(today);
    
    // Wait a moment so user sees the date fill
    setTimeout(() => {
      handleRunDailyClose();
    }, 100);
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
        <h1>Daily Close</h1>
        <p>Close out the day and generate journal entries for {selectedRC.name}</p>
      </div>

      {/* DEMO MODE SECTION */}
      <div className="demo-section">
        <div className="demo-section-header">
          <h3>🎬 Demo Mode</h3>
        </div>
        <p>Click to automatically run daily close for today's date with instant results.</p>
        <DemoButton
          onClick={handleDemoRunDailyClose}
          label="🚀 Run Demo Daily Close"
          disabled={loading}
          loading={loading}
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* DAILY CLOSE FORM */}
      <div className="card">
        <div className="card-header">
          <h2>Run Daily Close</h2>
        </div>

        <form onSubmit={handleRunDailyClose}>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-large btn-block" disabled={loading}>
            {loading ? 'Processing...' : 'Run Daily Close'}
          </button>
        </form>
      </div>

      {/* RESULTS */}
      {result && (
        <div className="card">
          <div className="card-header">
            <h2>Daily Close Results</h2>
          </div>

          {result.summary.ordersCount === 0 ? (
            <div className="alert alert-info">
              <strong>No Orders Found</strong>
              <br />
              There were no paid orders for {selectedRC.name} on {result.summary.date}.
              <br />
              Create and complete some orders first, then run the daily close again.
            </div>
          ) : (
            <>
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-value">{result.summary.ordersCount}</div>
                  <div className="stat-label">Orders Closed</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">${result.summary.subtotal.toFixed(2)}</div>
                  <div className="stat-label">Subtotal</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">${result.summary.tax.toFixed(2)}</div>
                  <div className="stat-label">Tax</div>
                </div>
                <div className="stat-card">
                  <div className="stat-value">${result.summary.tip.toFixed(2)}</div>
                  <div className="stat-label">Tips</div>
                </div>
              </div>

              <div className="order-summary">
                <div className="summary-row total">
                  <span>Gross Total:</span>
                  <span>${result.summary.total.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span>Journal Entry ID:</span>
                  <span className="text-bold">#{result.journalEntryId}</span>
                </div>
              </div>

              <div className="alert alert-success">
                ✓ Daily close completed successfully! Journal entry has been created in the general ledger.
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
