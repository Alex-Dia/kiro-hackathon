export type Grade = 'A' | 'B' | 'C' | 'Parts';
export type Category = 'laptop' | 'dien-thoai' | 'may-tinh-bang' | 'phu-kien';
export type OrderStatus = 'New' | 'Shipping' | 'Completed' | 'Cancelled';

export interface Product {
  id: string;
  name: string;
  category: Category;
  grade: Grade;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string | null;
}

export interface OrderLine {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: string;
  code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  lines: OrderLine[];
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CheckoutPayload {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
  lines: { product_id: string; quantity: number }[];
}
