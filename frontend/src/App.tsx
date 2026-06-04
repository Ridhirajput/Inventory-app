import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";
import "./index.css";

type Page = "dashboard" | "products" | "customers" | "orders";

const NAV = [
  { id: "dashboard" as Page, label: "Overview", icon: "⬡" },
  { id: "products" as Page, label: "Products", icon: "◈" },
  { id: "customers" as Page, label: "Customers", icon: "◉" },
  { id: "orders" as Page, label: "Orders", icon: "◫" },
];

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-mark">▲</span>
          <span className="brand-text">STOCKR</span>
        </div>
        <nav className="sidebar-nav">
          {NAV.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${page === n.id ? "active" : ""}`}
              onClick={() => setPage(n.id)}
            >
              <span className="nav-icon">{n.icon}</span>
              <span className="nav-label">{n.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span className="version-tag">v1.0</span>
        </div>
      </aside>

      <main className="main-content">
        {page === "dashboard" && <Dashboard onNavigate={setPage} />}
        {page === "products" && <Products />}
        {page === "customers" && <Customers />}
        {page === "orders" && <Orders />}
      </main>
    </div>
  );
}
