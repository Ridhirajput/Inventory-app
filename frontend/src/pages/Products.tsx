import { useEffect, useState } from "react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  type Product,
} from "../api/client";

const EMPTY: Omit<Product, "id" | "created_at" | "updated_at"> = {
  name: "",
  sku: "",
  description: "",
  price: 0,
  stock_quantity: 0,
  category: "",
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    getProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setForm({ ...EMPTY });
    setError("");
    setModal("create");
  };
  const openEdit = (p: Product) => {
    setForm({
      name: p.name,
      sku: p.sku,
      description: p.description || "",
      price: p.price,
      stock_quantity: p.stock_quantity,
      category: p.category || "",
    });
    setEditId(p.id);
    setError("");
    setModal("edit");
  };

  const handleSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      if (modal === "create") await createProduct(form);
      else if (modal === "edit" && editId) await updateProduct(editId, form);
      setModal(null);
      load();
    } catch (e: any) {
      setError(e.response?.data?.detail || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await deleteProduct(id);
    load();
  };

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

  if (loading)
    return (
      <div className="loading">
        <div className="spinner" /> Loading products...
      </div>
    );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Products</div>
          <div className="page-subtitle">
            {products.length} items in catalog
          </div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + Add Product
        </button>
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <span className="table-title">All Products</span>
        </div>
        {products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">◈</div>
            No products yet. Add your first one.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 500 }}>{p.name}</td>
                  <td>
                    <span className="sku-text">{p.sku}</span>
                  </td>
                  <td>
                    {p.category || (
                      <span style={{ color: "var(--text-dim)" }}>—</span>
                    )}
                  </td>
                  <td>
                    <span className="price-text">
                      ₹{p.price.toLocaleString("en-IN")}
                    </span>
                  </td>
                  <td>{p.stock_quantity}</td>
                  <td>
                    <span
                      className={`badge ${p.stock_quantity <= 5 ? "badge-low" : "badge-ok"}`}
                    >
                      {p.stock_quantity <= 5 && p.stock_quantity > 0
                        ? "Low Stock"
                        : p.stock_quantity === 0
                          ? "Out of Stock"
                          : "In Stock"}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => openEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(p.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div
          className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget && setModal(null)}
        >
          <div className="modal">
            <div className="modal-title">
              {modal === "create" ? "Add Product" : "Edit Product"}
            </div>
            {error && <div className="error-banner">{error}</div>}
            <div className="field">
              <label>Product Name *</label>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Wireless Keyboard"
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label>SKU *</label>
                <input
                  value={form.sku}
                  onChange={(e) => set("sku", e.target.value)}
                  placeholder="e.g. WK-001"
                  disabled={modal === "edit"}
                />
              </div>
              <div className="field">
                <label>Category</label>
                <input
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  placeholder="e.g. Electronics"
                />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Price (₹) *</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => set("price", parseFloat(e.target.value))}
                  min={0}
                />
              </div>
              <div className="field">
                <label>Stock Quantity *</label>
                <input
                  type="number"
                  value={form.stock_quantity}
                  onChange={(e) =>
                    set("stock_quantity", parseInt(e.target.value))
                  }
                  min={0}
                />
              </div>
            </div>
            <div className="field">
              <label>Description</label>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Optional product notes..."
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={handleSubmit}
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : modal === "create"
                    ? "Add Product"
                    : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
