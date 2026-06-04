import { useEffect, useState } from "react";
import {
  getOrders, getCustomers, getProducts, createOrder,
  updateOrderStatus, deleteOrder,
  type Order, type Customer, type Product, type OrderStatus,
} from "../api/client";

const STATUS_OPTIONS: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Form state
  const [customerId, setCustomerId] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<{ product_id: number | ""; quantity: number }[]>([
    { product_id: "", quantity: 1 },
  ]);

  const load = async () => {
    const [o, c, p] = await Promise.all([getOrders(), getCustomers(), getProducts()]);
    setOrders(o); setCustomers(c); setProducts(p);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openModal = () => {
    setCustomerId("");
    setNotes("");
    setItems([{ product_id: "", quantity: 1 }]);
    setError("");
    setModal(true);
  };

  const addItem = () => setItems((i) => [...i, { product_id: "", quantity: 1 }]);
  const removeItem = (idx: number) => setItems((i) => i.filter((_, k) => k !== idx));
  const setItem = (idx: number, key: string, val: any) =>
    setItems((i) => i.map((it, k) => k === idx ? { ...it, [key]: val } : it));

  const handleSubmit = async () => {
    setError("");
    if (!customerId) { setError("Please select a customer"); return; }
    if (items.some((i) => !i.product_id || i.quantity < 1)) {
      setError("All items must have a product and quantity ≥ 1");
      return;
    }
    setSaving(true);
    try {
      await createOrder({
        customer_id: customerId as number,
        notes,
        items: items.map((i) => ({ product_id: i.product_id as number, quantity: i.quantity })),
      });
      setModal(false);
      load();
    } catch (e: any) {
      setError(e.response?.data?.detail || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleStatus = async (id: number, status: OrderStatus) => {
    await updateOrderStatus(id, status);
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this order? Stock will be restored.")) return;
    await deleteOrder(id);
    load();
  };

  const orderTotal = items.reduce((sum, i) => {
    const p = products.find((p) => p.id === i.product_id);
    return sum + (p ? p.price * i.quantity : 0);
  }, 0);

  if (loading) return <div className="loading"><div className="spinner" /> Loading orders...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Orders</div>
          <div className="page-subtitle">{orders.length} total orders</div>
        </div>
        <button className="btn btn-primary" onClick={openModal}>+ New Order</button>
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <span className="table-title">All Orders</span>
        </div>
        {orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">◫</div>
            No orders yet.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><span className="sku-text">#{String(o.id).padStart(4, "0")}</span></td>
                  <td style={{ fontWeight: 500 }}>{o.customer.name}</td>
                  <td className="sku-text">{o.items.length} item{o.items.length !== 1 ? "s" : ""}</td>
                  <td><span className="price-text">₹{o.total_amount.toLocaleString("en-IN")}</span></td>
                  <td>
                    <select
                      value={o.status}
                      onChange={(e) => handleStatus(o.id, e.target.value as OrderStatus)}
                      style={{ background: "transparent", border: "none", padding: 0, cursor: "pointer", fontSize: 12, fontFamily: "var(--font-mono)" }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <span className={`badge badge-${o.status}`} style={{ marginLeft: 8 }}>{o.status}</span>
                  </td>
                  <td className="sku-text">{new Date(o.created_at).toLocaleDateString("en-IN")}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(false)}>
          <div className="modal" style={{ width: 540 }}>
            <div className="modal-title">New Order</div>
            {error && <div className="error-banner">{error}</div>}

            <div className="field">
              <label>Customer *</label>
              <select value={customerId} onChange={(e) => setCustomerId(Number(e.target.value))}>
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} — {c.email}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Order Items *</label>
              <div className="order-items-list">
                {items.map((item, idx) => (
                  <div key={idx} className="order-item-row">
                    <select
                      value={item.product_id}
                      onChange={(e) => setItem(idx, "product_id", Number(e.target.value))}
                    >
                      <option value="">Select product...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.stock_quantity === 0}>
                          {p.name} (₹{p.price} · {p.stock_quantity} left)
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={item.quantity}
                      min={1}
                      onChange={(e) => setItem(idx, "quantity", parseInt(e.target.value) || 1)}
                    />
                    <button className="remove-item-btn" onClick={() => removeItem(idx)} disabled={items.length === 1}>×</button>
                  </div>
                ))}
              </div>
              <button className="add-item-btn" onClick={addItem}>+ Add another item</button>
            </div>

            {orderTotal > 0 && (
              <div style={{ background: "var(--accent-dim)", border: "1px solid rgba(240,165,0,0.2)", borderRadius: "var(--radius)", padding: "10px 14px", marginBottom: 16, display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)", fontSize: 11 }}>Estimated Total</span>
                <span style={{ color: "var(--accent)", fontWeight: 500 }}>₹{orderTotal.toLocaleString("en-IN")}</span>
              </div>
            )}

            <div className="field">
              <label>Notes</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional delivery notes..." />
            </div>

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? "Placing Order..." : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
