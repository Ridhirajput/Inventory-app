import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type Product = {
  id: number;
  name: string;
  sku: string;
  description?: string;
  price: number;
  stock_quantity: number;
  category?: string;
  created_at: string;
  updated_at: string;
};

export type Customer = {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  created_at: string;
};

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type OrderItem = {
  id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  product: Product;
};

export type Order = {
  id: number;
  customer_id: number;
  status: OrderStatus;
  total_amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
  customer: Customer;
  items: OrderItem[];
};

export type DashboardStats = {
  total_products: number;
  total_customers: number;
  total_orders: number;
  low_stock_products: number;
  pending_orders: number;
  total_revenue: number;
};

// ─── Products ─────────────────────────────────────────────────────────────────

export const getProducts = () => api.get<Product[]>("/products/").then((r) => r.data);
export const getProduct = (id: number) => api.get<Product>(`/products/${id}`).then((r) => r.data);
export const createProduct = (data: Omit<Product, "id" | "created_at" | "updated_at">) =>
  api.post<Product>("/products/", data).then((r) => r.data);
export const updateProduct = (id: number, data: Partial<Product>) =>
  api.patch<Product>(`/products/${id}`, data).then((r) => r.data);
export const deleteProduct = (id: number) => api.delete(`/products/${id}`);

// ─── Customers ────────────────────────────────────────────────────────────────

export const getCustomers = () => api.get<Customer[]>("/customers/").then((r) => r.data);
export const createCustomer = (data: Omit<Customer, "id" | "created_at">) =>
  api.post<Customer>("/customers/", data).then((r) => r.data);
export const updateCustomer = (id: number, data: Partial<Customer>) =>
  api.patch<Customer>(`/customers/${id}`, data).then((r) => r.data);
export const deleteCustomer = (id: number) => api.delete(`/customers/${id}`);

// ─── Orders ───────────────────────────────────────────────────────────────────

export const getOrders = () => api.get<Order[]>("/orders/").then((r) => r.data);
export const createOrder = (data: { customer_id: number; items: { product_id: number; quantity: number }[]; notes?: string }) =>
  api.post<Order>("/orders/", data).then((r) => r.data);
export const updateOrderStatus = (id: number, status: OrderStatus) =>
  api.patch<Order>(`/orders/${id}/status`, { status }).then((r) => r.data);
export const deleteOrder = (id: number) => api.delete(`/orders/${id}`);

// ─── Dashboard ────────────────────────────────────────────────────────────────

export const getDashboardStats = () => api.get<DashboardStats>("/dashboard/stats").then((r) => r.data);
