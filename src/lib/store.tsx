import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { cariPengguna } from "./auth";
import { SEED } from "./seed";
import { hitungSelisih } from "./trade";
import type {
  AppData,
  CartItem,
  Category,
  Condition,
  Product,
  TradeRequest,
  TradeStatus,
  Transaction,
  TransactionStatus,
  User,
} from "./types";

const STORAGE_KEY = "tukarmart:data:v1";

export interface ProductInput {
  name: string;
  category: Category;
  price: number;
  description: string;
  image: string;
  condition: Condition;
  available: boolean;
}

export interface TradeInput {
  targetProductId: string;
  offerName: string;
  offerDescription: string;
  offerCondition: Condition;
  offerPrice: number;
}

export interface CheckoutInput {
  address: string;
  payment: string;
}

interface AppContextValue {
  /** false sampai data dari LocalStorage selesai dibaca di browser. */
  ready: boolean;
  data: AppData;
  user: User | null;
  cart: CartItem[];
  cartCount: number;
  login: (email: string, password: string) => User | null;
  logout: () => void;
  updateProfile: (patch: Pick<User, "name" | "phone" | "city">) => void;
  saveProduct: (input: ProductInput, id?: string) => void;
  deleteProduct: (id: string) => void;
  addToCart: (productId: string) => void;
  setCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  checkout: (input: CheckoutInput) => Transaction | null;
  setTransactionStatus: (id: string, status: TransactionStatus) => void;
  submitTrade: (input: TradeInput) => TradeRequest | null;
  setTradeStatus: (id: string, status: TradeStatus) => void;
  resetDemo: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStored(): AppData | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppData>;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.products)) return null;
    return { ...SEED, ...parsed } as AppData;
  } catch {
    return null;
  }
}

function nextId(prefix: string, existing: { id: string }[]): string {
  const max = existing.reduce((highest, item) => {
    const n = Number(item.id.split("-")[1]);
    return Number.isFinite(n) && n > highest ? n : highest;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(3, "0")}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(SEED);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStored();
    if (stored) setData(stored);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Penyimpanan penuh atau diblokir: aplikasi tetap berjalan untuk sesi ini.
    }
  }, [data, ready]);

  const value = useMemo<AppContextValue>(() => {
    const user = data.users.find((u) => u.id === data.sessionUserId) ?? null;
    const cart = user ? (data.carts[user.id] ?? []) : [];

    const writeCart = (update: (items: CartItem[]) => CartItem[]) => {
      if (!user) return;
      setData((d) => ({ ...d, carts: { ...d.carts, [user.id]: update(d.carts[user.id] ?? []) } }));
    };

    return {
      ready,
      data,
      user,
      cart,
      cartCount: cart.reduce((sum, item) => sum + item.qty, 0),

      login(email, password) {
        const found = cariPengguna(data.users, email, password);
        if (found) setData((d) => ({ ...d, sessionUserId: found.id }));
        return found;
      },

      logout() {
        setData((d) => ({ ...d, sessionUserId: null }));
      },

      updateProfile(patch) {
        if (!user) return;
        setData((d) => ({
          ...d,
          users: d.users.map((u) => (u.id === user.id ? { ...u, ...patch } : u)),
          products: d.products.map((p) =>
            p.sellerId === user.id && user.role === "client" ? { ...p, sellerName: patch.name } : p,
          ),
        }));
      },

      saveProduct(input, id) {
        if (!user) return;
        setData((d) => {
          if (id) {
            return {
              ...d,
              products: d.products.map((p) => (p.id === id ? { ...p, ...input } : p)),
            };
          }
          const product: Product = {
            ...input,
            id: nextId("PRD", d.products),
            sellerId: user.id,
            sellerName: user.role === "admin" ? "TukarMart Official" : user.name,
            createdAt: new Date().toISOString(),
          };
          return { ...d, products: [product, ...d.products] };
        });
      },

      deleteProduct(id) {
        setData((d) => ({
          ...d,
          products: d.products.filter((p) => p.id !== id),
          carts: Object.fromEntries(
            Object.entries(d.carts).map(([uid, items]) => [
              uid,
              items.filter((item) => item.productId !== id),
            ]),
          ),
        }));
      },

      addToCart(productId) {
        writeCart((items) =>
          items.some((item) => item.productId === productId)
            ? items.map((item) =>
                item.productId === productId ? { ...item, qty: item.qty + 1 } : item,
              )
            : [...items, { productId, qty: 1 }],
        );
      },

      setCartQty(productId, qty) {
        writeCart((items) =>
          items.map((item) =>
            item.productId === productId ? { ...item, qty: Math.max(1, Math.min(99, qty)) } : item,
          ),
        );
      },

      removeFromCart(productId) {
        writeCart((items) => items.filter((item) => item.productId !== productId));
      },

      checkout(input) {
        if (!user) return null;
        const items = cart.flatMap((item) => {
          const product = data.products.find((p) => p.id === item.productId);
          return product
            ? [{ productId: product.id, name: product.name, price: product.price, qty: item.qty }]
            : [];
        });
        if (items.length === 0) return null;
        const transaction: Transaction = {
          id: `TRX-${Number(nextId("TRX", data.transactions).split("-")[1])}`,
          buyerId: user.id,
          buyerName: user.name,
          items,
          total: items.reduce((sum, item) => sum + item.price * item.qty, 0),
          status: input.payment === "Transfer Bank" ? "Menunggu Pembayaran" : "Diproses",
          payment: input.payment,
          address: input.address,
          createdAt: new Date().toISOString(),
        };
        setData((d) => ({
          ...d,
          transactions: [transaction, ...d.transactions],
          carts: { ...d.carts, [user.id]: [] },
        }));
        return transaction;
      },

      setTransactionStatus(id, status) {
        setData((d) => ({
          ...d,
          transactions: d.transactions.map((t) => (t.id === id ? { ...t, status } : t)),
        }));
      },

      submitTrade(input) {
        if (!user) return null;
        const target = data.products.find((p) => p.id === input.targetProductId);
        if (!target) return null;
        const trade: TradeRequest = {
          id: `TKR-${Number(nextId("TKR", data.trades).split("-")[1])}`,
          userId: user.id,
          userName: user.name,
          targetProductId: target.id,
          targetName: target.name,
          targetPrice: target.price,
          offerName: input.offerName,
          offerDescription: input.offerDescription,
          offerCondition: input.offerCondition,
          offerPrice: input.offerPrice,
          topUp: hitungSelisih(target.price, input.offerPrice).tambahanUang,
          status: "Menunggu Persetujuan",
          createdAt: new Date().toISOString(),
        };
        setData((d) => ({ ...d, trades: [trade, ...d.trades] }));
        return trade;
      },

      setTradeStatus(id, status) {
        setData((d) => ({
          ...d,
          trades: d.trades.map((t) => (t.id === id ? { ...t, status } : t)),
        }));
      },

      resetDemo() {
        setData({ ...SEED, sessionUserId: data.sessionUserId });
      },
    };
  }, [data, ready]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp harus dipakai di dalam <AppProvider>");
  return ctx;
}
