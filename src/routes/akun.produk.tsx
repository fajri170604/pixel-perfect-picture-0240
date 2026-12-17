import { createFileRoute } from "@tanstack/react-router";

import { ProductManager } from "@/components/product-manager";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/akun/produk")({
  head: () => ({
    meta: seo("Produk Saya", "Kelola produk yang ingin Anda jual atau tukar di TukarMart."),
  }),
  component: ProdukSaya,
});

function ProdukSaya() {
  const { data, user } = useApp();
  return (
    <ProductManager
      title="Produk Saya"
      description="Produk yang Anda jual atau tawarkan untuk tukar tambah."
      products={data.products.filter((p) => p.sellerId === user?.id)}
      showSeller={false}
    />
  );
}
