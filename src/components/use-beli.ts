import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { useApp } from "@/lib/store";
import type { Product } from "@/lib/types";

/** Menambahkan produk ke keranjang setelah memeriksa siapa yang sedang login. */
export function useBeli() {
  const { user, addToCart } = useApp();
  const navigate = useNavigate();

  return (product: Product, options?: { keKeranjang?: boolean }): boolean => {
    if (!user) {
      toast.info("Silakan login sebagai Client untuk berbelanja.");
      void navigate({ to: "/login" });
      return false;
    }
    if (user.role !== "client") {
      toast.error("Akun Admin tidak dapat berbelanja. Gunakan akun Client.");
      return false;
    }
    if (product.sellerId === user.id) {
      toast.error("Ini produk Anda sendiri.");
      return false;
    }
    if (!product.available) {
      toast.error("Produk ini sedang tidak tersedia.");
      return false;
    }
    addToCart(product.id);
    toast.success(`${product.name} ditambahkan ke keranjang.`);
    if (options?.keKeranjang) void navigate({ to: "/akun/keranjang" });
    return true;
  };
}
