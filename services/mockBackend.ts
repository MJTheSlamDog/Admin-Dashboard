import { Product, Order, OrderStatus, PaymentStatus, SalesDataPoint } from '../types';

// Mock Data Generation
const generateId = () => Math.random().toString(36).substr(2, 9);

const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Ergonomic Office Chair', sku: 'FUR-001', price: 299.99, stock: 45, category: 'Furniture', description: 'High-performance ergonomic chair with lumbar support.', status: 'active' },
  { id: '2', name: 'Wireless Mechanical Keyboard', sku: 'TEC-002', price: 129.50, stock: 12, category: 'Electronics', description: 'Tactile switches with RGB backlighting.', status: 'active' },
  { id: '3', name: 'Noise Cancelling Headphones', sku: 'AUD-003', price: 349.00, stock: 8, category: 'Audio', description: 'Industry-leading noise cancellation.', status: 'active' },
  { id: '4', name: 'Smart Coffee Maker', sku: 'KIT-004', price: 199.99, stock: 0, category: 'Kitchen', description: 'Wifi-enabled coffee maker.', status: 'archived' },
  { id: '5', name: '4K Monitor 27"', sku: 'TEC-005', price: 450.00, stock: 30, category: 'Electronics', description: 'Crystal clear 4K resolution.', status: 'active' },
];

const INITIAL_ORDERS: Order[] = Array.from({ length: 20 }).map((_, i) => ({
  id: `ORD-${1000 + i}`,
  customerId: `CUST-${i}`,
  customerName: ['Alice Smith', 'Bob Jones', 'Charlie Day', 'Diana Prince', 'Evan Wright'][i % 5],
  total: Math.floor(Math.random() * 500) + 50,
  items: Math.floor(Math.random() * 5) + 1,
  status: Object.values(OrderStatus)[i % 6],
  paymentStatus: i % 7 === 0 ? PaymentStatus.FAILED : PaymentStatus.PAID,
  date: new Date(Date.now() - Math.floor(Math.random() * 1000000000)).toISOString(),
})).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const MOCK_SALES_DATA: SalesDataPoint[] = [
  { name: 'Jan', revenue: 4000, orders: 24 },
  { name: 'Feb', revenue: 3000, orders: 18 },
  { name: 'Mar', revenue: 2000, orders: 12 },
  { name: 'Apr', revenue: 2780, orders: 20 },
  { name: 'May', revenue: 1890, orders: 15 },
  { name: 'Jun', revenue: 2390, orders: 22 },
  { name: 'Jul', revenue: 3490, orders: 30 },
];

// Service Layer
export const MockBackend = {
  getProducts: async (): Promise<Product[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...INITIAL_PRODUCTS]), 300));
  },
  
  getOrders: async (): Promise<Order[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...INITIAL_ORDERS]), 300));
  },

  getSalesData: async (): Promise<SalesDataPoint[]> => {
    return new Promise((resolve) => setTimeout(() => resolve([...MOCK_SALES_DATA]), 300));
  },

  updateProduct: async (product: Product): Promise<Product> => {
    // Simulate DB Update
    const index = INITIAL_PRODUCTS.findIndex(p => p.id === product.id);
    if (index >= 0) INITIAL_PRODUCTS[index] = product;
    else INITIAL_PRODUCTS.push({ ...product, id: generateId() });
    return product;
  }
};