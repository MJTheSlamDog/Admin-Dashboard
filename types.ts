export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
  RETURNED = 'RETURNED'
}

export enum PaymentStatus {
  PAID = 'PAID',
  PENDING = 'PENDING',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED'
}

export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category: string;
  description: string;
  status: 'active' | 'draft' | 'archived';
  imageUrl?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  location: string;
  totalSpent: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string; // Denormalized for UI
  total: number;
  items: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  date: string;
}

export interface DashboardStats {
  revenue: number;
  orders: number;
  customers: number;
  growth: number;
}

export interface SalesDataPoint {
  name: string;
  revenue: number;
  orders: number;
}