import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ChevronRight,
  MapPin,
  PackageX,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";

import { ConditionBadge, EmptyState } from "@/components/bits";
import { ProductCard } from "@/components/product-card";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { useBeli } from "@/components/use-beli";
import { formatRupiah, formatTanggal, inisial } from "@/lib/format";
import { gambarProduk } from "@/lib/seed";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/produk/$id")({
  head: () => ({
    meta: seo(
      "Detail Produk",
      "Lihat foto, deskripsi, kondisi, dan penjual produk. Tambahkan ke keranjang atau ajukan tukar tambah.",
    ),
  }),
  component: DetailProduk,
});

function DetailProduk() {
  const { id } = Route.useParams();
  const { data } = useApp();
  const beli = useBeli();
  const product = data.products.find((p) => p.id === id);

  if (!product) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-3xl px-4 py-16">
          <EmptyState
            icon={PackageX}
            title="Produk tidak ditemukan"
            description="Produk ini mungkin sudah dihapus atau tautannya keliru."
            action={
              <Button asChild>
                <Link to="/marketplace">Kembali ke Marketplace</Link>
              </Button>
            }
          />
        </div>
      </SiteLayout>
    );
  }

  const seller = data.users.find((u) => u.id === product.sellerId);
  const lainnya = data.products
    .filter((p) => p.id !== product.id && p.available)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 4);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link to="/marketplace" className="hover:text-primary">
            Marketplace
          </Link>
          <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate font-semibold text-foreground">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-8 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border bg-secondary">
            <img
              src={gambarProduk(product.image)}
              alt={product.name}
              width={800}
              height={800}
              fetchPriority="high"
              className="aspect-square w-full object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-info-soft px-3 py-1 text-xs font-semibold text-primary">
                {product.category}
              </span>
              <span className="rounded-full border">
                <ConditionBadge condition={product.condition} />
              </span>
              <span
                className={
                  product.available
                    ? "rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success-strong"
                    : "rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
                }
              >
                {product.available ? "Tersedia" : "Tidak tersedia"}
              </span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold">{product.name}</h1>
            <p className="mt-2 text-3xl font-extrabold text-primary">
              {formatRupiah(product.price)}
            </p>

            <h2 className="mt-6 text-sm font-bold">Deskripsi</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{product.description}</p>

            <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Kondisi barang</dt>
                <dd className="font-bold">{product.condition}</dd>
              </div>
              <div className="rounded-lg bg-muted p-3">
                <dt className="text-xs text-muted-foreground">Ditambahkan</dt>
                <dd className="font-bold">{formatTanggal(product.createdAt)}</dd>
              </div>
            </dl>

            <div className="mt-6 flex items-center gap-3 rounded-xl border bg-card p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary font-bold text-primary-foreground">
                {inisial(product.sellerName)}
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Penjual</p>
                <p className="truncate font-bold">{product.sellerName}</p>
                {seller ? (
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    {seller.city} · bergabung {formatTanggal(seller.joinedAt)}
                  </p>
                ) : null}
              </div>
              <ShieldCheck className="ml-auto size-6 shrink-0 text-success" aria-label="Terverifikasi" />
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button size="lg" disabled={!product.available} onClick={() => beli(product)}>
                <ShoppingCart aria-hidden="true" />
                Tambahkan ke Keranjang
              </Button>
              {product.available ? (
                <Button asChild size="lg" variant="success">
                  <Link to="/tukar-tambah" search={{ produk: product.id }}>
                    <ArrowLeftRight aria-hidden="true" />
                    Ajukan Tukar Tambah
                  </Link>
                </Button>
              ) : (
                <Button size="lg" variant="success" disabled>
                  <ArrowLeftRight aria-hidden="true" />
                  Ajukan Tukar Tambah
                </Button>
              )}
            </div>
          </div>
        </div>

        {lainnya.length > 0 ? (
          <section className="mt-14" aria-labelledby="produk-lain">
            <h2 id="produk-lain" className="text-2xl font-extrabold">
              Produk lainnya
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {lainnya.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </SiteLayout>
  );
}
