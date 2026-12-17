import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Bike,
  Calculator,
  CookingPot,
  Laptop,
  PackageSearch,
  Send,
  Shirt,
  Smartphone,
  type LucideIcon,
} from "lucide-react";

import bannerImage from "@/assets/banner.webp";
import { ProductCard } from "@/components/product-card";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import { CATEGORIES, type Category } from "@/lib/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: seo(
      "Marketplace dan Tukar Tambah",
      "Jual, beli, dan tukar tambah barang baru maupun bekas. Tukar barang lama Anda dan cukup tambah selisih harganya.",
    ),
  }),
  component: Index,
});

const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  Elektronik: Laptop,
  Gadget: Smartphone,
  Fashion: Shirt,
  "Peralatan Rumah": CookingPot,
  Olahraga: Bike,
};

const STEPS = [
  {
    icon: PackageSearch,
    title: "Pilih barang incaran",
    text: "Cari produk yang Anda inginkan di marketplace.",
  },
  {
    icon: Calculator,
    title: "Tawarkan barang Anda",
    text: "Isi data barang lama, selisih harga dihitung otomatis.",
  },
  {
    icon: Send,
    title: "Kirim permintaan",
    text: "Setujui tambahan uang bila perlu, lalu kirim.",
  },
  {
    icon: BadgeCheck,
    title: "Diverifikasi admin",
    text: "Admin memeriksa dan Anda memantau statusnya.",
  },
];

function Index() {
  const { data } = useApp();
  const available = data.products.filter((p) => p.available);
  const terbaru = [...available].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  const terbaruIds = new Set(terbaru.map((p) => p.id));
  const rekomendasi = available
    .filter((p) => !terbaruIds.has(p.id))
    .sort((a, b) => a.price - b.price)
    .slice(0, 4);

  return (
    <SiteLayout>
      <section className="bg-brand-banner text-primary-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1 text-xs font-semibold tracking-wide uppercase">
              <ArrowLeftRight className="size-3.5 text-success" aria-hidden="true" />
              Promo Desember · Gratis biaya admin tukar tambah
            </p>
            <h1 className="mt-5 text-4xl leading-tight font-extrabold text-balance sm:text-5xl">
              Barang lama jadi jalan menuju barang impian.
            </h1>
            <p className="mt-4 max-w-md text-base text-primary-foreground/80">
              Di TukarMart Anda bisa jual, beli, dan tukar tambah. Tawarkan barang Anda, tambah
              selisih harganya, selesai.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary">
                <Link to="/marketplace">
                  Lihat Produk
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="success">
                <Link to="/tukar-tambah">
                  <ArrowLeftRight aria-hidden="true" />
                  Ajukan Tukar Tambah
                </Link>
              </Button>
            </div>
          </div>
          <img
            src={bannerImage}
            alt="Laptop, ponsel, dan headphone ditukar dengan sepatu dan jam tangan"
            width={1200}
            height={900}
            fetchPriority="high"
            className="aspect-4/3 w-full rounded-2xl object-cover ring-1 ring-primary-foreground/15"
          />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">
        <section className="py-12" aria-labelledby="kategori">
          <h2 id="kategori" className="text-2xl font-extrabold">
            Kategori Produk
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category];
              const count = available.filter((p) => p.category === category).length;
              return (
                <Link
                  key={category}
                  to="/marketplace"
                  search={{ kategori: category }}
                  className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-card transition-colors hover:border-success"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-info-soft text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">{category}</span>
                    <span className="block text-xs text-muted-foreground">{count} produk</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="terbaru">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 id="terbaru" className="text-2xl font-extrabold">
                Produk Terbaru
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">Baru saja masuk ke marketplace.</p>
            </div>
            <Link
              to="/marketplace"
              className="shrink-0 text-sm font-semibold text-primary hover:underline"
            >
              Lihat semua
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {terbaru.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>

        <section
          className="mt-14 rounded-2xl bg-success-soft p-6 sm:p-8"
          aria-labelledby="cara-tukar"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 id="cara-tukar" className="text-2xl font-extrabold">
                Cara kerja Tukar Tambah
              </h2>
              <p className="mt-1 text-sm text-success-strong">
                Empat langkah, tanpa tawar-menawar yang berbelit.
              </p>
            </div>
            <Button asChild variant="success">
              <Link to="/tukar-tambah">Mulai Tukar Tambah</Link>
            </Button>
          </div>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-xl bg-card p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-lg bg-success text-success-foreground">
                    <step.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-3xl font-extrabold text-success-soft">0{index + 1}</span>
                </div>
                <h3 className="mt-4 text-base font-bold">{step.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14" aria-labelledby="rekomendasi">
          <h2 id="rekomendasi" className="text-2xl font-extrabold">
            Rekomendasi untuk Anda
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Harga bersahabat, cocok untuk ditukar tambah.
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {rekomendasi.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
