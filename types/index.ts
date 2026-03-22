import { Category, OrderStatus, Role } from "@prisma/client";

export { Category, OrderStatus, Role };

export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  stock: number;
  category: Category;
  active: boolean;
  sold: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: Role;
  points: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  id: string;
  userId: string;
  productId: string;
  product: Product;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product: Product;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  user?: User;
  status: OrderStatus;
  total: number;
  notes: string | null;
  whatsapp: string | null;
  pointsUsed: number;
  createdAt: Date;
  updatedAt: Date;
  items: OrderItem[];
}