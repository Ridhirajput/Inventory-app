import { useEffect, useState } from "react";
import { getCustomers, createCustomer, updateCustomer, deleteCustomer, type Customer } from "../api/client";

const EMPTY = { name: "", email: "", phone: "", address: "" };

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => getCustomers().then(setCustomers).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm({ ...EMPTY }); setError(""); setModal("create"); };
  const openEdit = (c: Customer) => {
    setForm({ name: c.name, email: c.email, phone: c.phone || "", address: c.address || "" });
    setEditId(c.id);
    setError("");
    setModal("edit");
  };

  const handleSubmit = async () => {
    setError("");
    setSaving(true);
    try {
      if (modal === "create") await createCustomer(form);
      else if (modal === "edit" && editId) await updateCustomer(editId, { name: form.name, phone: form.phone, address: form.address });
      setModal(null);
      load();
    } catch (e: any) {
      setError(e.response?.data?.detail || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this customer?")) return;
    await deleteCustomer(id);
    load();
  };

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <div className="loading"><div className="spinner" /> Loading customers...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Customers</div>
          <div className="page-subtitle">{customers.length} registered accounts</div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Customer</button>
      </div>

      <div className="table-wrapper">
        <div className="table-toolbar">
          <span className="table-title">All Customers</span>
        </div>
        {customers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">◉</div>
            No customers yet.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td><span className="sku-text">{c.email}</span></td>
                  <td>{c.phone || <span style={{ color: "var(--text-dim)" }}>—</span>}</td>
                  <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {c.address || <span style={{ color: "var(--text-dim)" }}>—</span>}
                  </td>
                  <td className="sku-text">{new Date(c.created_at).toLocaleDateString("en-IN")}</td>
                  <td>
                    <div className="actions-cell">
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-title">{modal === "create" ? "Add Customer" : "Edit Customer"}</div>
            {error && <div className="error-banner">{error}</div>}
            <div className="field">
              <label>Full Name *</label>
              <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Rahul Sharma" />
            </div>
            <div className="field">
              <label>Email Address *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="e.g. rahul@example.com"
                disabled={modal === "edit"}
              />
            </div>
            <div className="field-row">
              <div className="field">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98765 43210" />
              </div>
            </div>
            <div className="field">
              <label>Address</label>
              <textarea value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, City, State..." />
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
                {saving ? "Saving..." : modal === "create" ? "Add Customer" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
