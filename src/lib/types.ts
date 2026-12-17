export type Role = "admin" | "client";
export type Condition = "Baru" | "Bekas";

export const CATEGORIES = [
  "Elektronik",
  "Gadget",
  "Fashion",
  "Peralatan Rumah",
  "Olahraga",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const TRANSACTION_STATUSES = [
  "Menunggu Pembayaran",
  "Diproses",
  "Dikirim",
  "Selesai",
  "Dibatalkan",
] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const TRADE_STATUSES = ["Menunggu Persetujuan", "Disetujui", "Ditolak", "Selesai"] as const;
export type TradeStatus = (typeof TRADE_STATUSES)[number];

export const PAYMENT_METHODS = ["Transfer Bank", "E-Wallet", "Bayar di Tempat (COD)"] as const;

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  phone: string;
  city: string;
  joinedAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  image: string;
  condition: Condition;
  sellerId: string;
  sellerName: string;
  available: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export interface TransactionItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Transaction {
  id: string;
  buyerId: string;
  buyerName: string;
  items: TransactionItem[];
  total: number;
  status: TransactionStatus;
  payment: string;
  address: string;
  createdAt: string;
}

export interface TradeRequest {
  id: string;
  userId: string;
  userName: string;
  targetProductId: string;
  targetName: string;
  targetPrice: number;
  offerName: string;
  offerDescription: string;
  offerCondition: Condition;
  offerPrice: number;
  /** Uang yang ditambahkan pengguna (0 bila nilai barangnya setara atau lebih tinggi). */
  topUp: number;
  status: TradeStatus;
  createdAt: string;
}

export interface AppData {
  users: User[];
  products: Product[];
  transactions: Transaction[];
  trades: TradeRequest[];
  carts: Record<string, CartItem[]>;
  sessionUserId: string | null;
}
