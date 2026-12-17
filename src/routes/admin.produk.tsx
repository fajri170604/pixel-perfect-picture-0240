import { createFileRoute } from "@tanstack/react-router";

import { ProductManager } from "@/components/product-manager";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/admin/produk")({
  head: () => ({
    meta: seo("Manajemen Produk", "Tambah, edit, dan hapus produk di marketplace TukarMart."),
  }),
  component: ManajemenProduk,
});

function ManajemenProduk() {
  const { data } = useApp();
  return (
    <ProductManager
      title="Manajemen Produk"
      description={`${data.products.length} produk terdaftar di marketplace.`}
      products={data.products}
      showSeller
    />
  );
}
