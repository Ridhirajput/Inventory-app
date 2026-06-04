import { useEffect, useState } from "react";
import { getDashboardStats, type DashboardStats } from "../api/client";

type Page = "dashboard" | "products" | "customers" | "orders";

export default function Dashboard({ onNavigate }: { onNavigate: (p: Page) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /> Fetching stats...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Overview</div>
          <div className="page-subtitle">Inventory & order snapshot</div>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats?.total_products ?? 0}</div>
          <div className="stat-sub">in catalog</div>
        </div>
        <div className="stat-card info">
          <div className="stat-label">Customers</div>
          <div className="stat-value">{stats?.total_customers ?? 0}</div>
          <div className="stat-sub">registered accounts</div>
        </div>
        <div className="stat-card success">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">₹{(stats?.total_revenue ?? 0).toLocaleString("en-IN")}</div>
          <div className="stat-sub">from confirmed orders</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{stats?.total_orders ?? 0}</div>
          <div className="stat-sub">all time</div>
        </div>
        <div className="stat-card danger">
          <div className="stat-label">Low Stock</div>
          <div className="stat-value">{stats?.low_stock_products ?? 0}</div>
          <div className="stat-sub">products ≤ 5 units</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Orders</div>
          <div className="stat-value">{stats?.pending_orders ?? 0}</div>
          <div className="stat-sub">awaiting confirmation</div>
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <span style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14, color: "var(--text)" }}>
          Quick Actions
        </span>
      </div>
      <div className="quick-actions">
        <div className="quick-card" onClick={() => onNavigate("products")}>
          <div className="quick-card-icon">◈</div>
          <div className="quick-card-label">Manage Products</div>
          <div className="quick-card-sub">Add, edit, update stock</div>
        </div>
        <div className="quick-card" onClick={() => onNavigate("customers")}>
          <div className="quick-card-icon">◉</div>
          <div className="quick-card-label">Manage Customers</div>
          <div className="quick-card-sub">View & edit customer records</div>
        </div>
        <div className="quick-card" onClick={() => onNavigate("orders")}>
          <div className="quick-card-icon">◫</div>
          <div className="quick-card-label">Place an Order</div>
          <div className="quick-card-sub">Create & track orders</div>
        </div>
      </div>
    </div>
  );
}
