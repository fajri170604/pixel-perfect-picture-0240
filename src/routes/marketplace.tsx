import { createFileRoute } from "@tanstack/react-router";
import { PackageSearch, Search } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { EmptyState, selectClass } from "@/components/bits";
import { ProductCard } from "@/components/product-card";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import { CATEGORIES } from "@/lib/types";
import { cn } from "@/lib/utils";

const HARGA = [
  { id: "semua", label: "Semua harga", min: 0, max: Number.POSITIVE_INFINITY },
  { id: "murah", label: "Di bawah Rp500.000", min: 0, max: 499_999 },
  { id: "sedang", label: "Rp500.000 – Rp2.000.000", min: 500_000, max: 2_000_000 },
  { id: "tinggi", label: "Di atas Rp2.000.000", min: 2_000_001, max: Number.POSITIVE_INFINITY },
] as const;

export const Route = createFileRoute("/marketplace")({
  validateSearch: z.object({
    q: z.string().optional(),
    kategori: z.string().optional(),
    harga: z.string().optional(),
  }),
  head: () => ({
    meta: seo(
      "Marketplace",
      "Jelajahi produk elektronik, gadget, fashion, dan peralatan rumah. Beli langsung atau ajukan tukar tambah.",
    ),
  }),
  component: Marketplace,
});

function Marketplace() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useApp();
  const [text, setText] = useState(search.q ?? "");

  const kategori = CATEGORIES.find((c) => c === search.kategori) ?? null;
  const harga = HARGA.find((h) => h.id === search.harga) ?? HARGA[0];
  const keyword = (search.q ?? "").trim().toLowerCase();

  const products = data.products.filter(
    (p) =>
      p.name.toLowerCase().includes(keyword) &&
      (kategori === null || p.category === kategori) &&
      p.price >= harga.min &&
      p.price <= harga.max,
  );

  const filtered = keyword !== "" || kategori !== null || harga.id !== "semua";

  const reset = () => {
    setText("");
    void navigate({ to: ".", search: {}, replace: true });
  };

  return (
    <SiteLayout>
      <div className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <h1 className="text-3xl font-extrabold">Marketplace</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Beli langsung atau tukar dengan barang Anda.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Cari produk"
                placeholder="Cari nama produk, misalnya iPhone…"
                value={text}
                onChange={(e) => {
                  const value = e.target.value;
                  setText(value);
                  void navigate({
                    to: ".",
                    search: (prev) => ({ ...prev, q: value.trim() === "" ? undefined : value }),
                    replace: true,
                  });
                }}
                className="pl-9"
              />
            </div>
            <select
              aria-label="Filter harga"
              className={selectClass}
              value={harga.id}
              onChange={(e) => {
                const value = e.target.value;
                void navigate({
                  to: ".",
                  search: (prev) => ({ ...prev, harga: value === "semua" ? undefined : value }),
                  replace: true,
                });
              }}
            >
              {HARGA.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter kategori">
            {[null, ...CATEGORIES].map((c) => (
              <button
                key={c ?? "semua"}
                type="button"
                aria-pressed={kategori === c}
                onClick={() =>
                  void navigate({
                    to: ".",
                    search: (prev) => ({ ...prev, kategori: c ?? undefined }),
                    replace: true,
                  })
                }
                className={cn(
                  "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
                  kategori === c
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:border-primary hover:text-primary",
                )}
              >
                {c ?? "Semua"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            <span className="font-bold text-foreground">{products.length}</span> produk ditemukan
          </p>
          {filtered ? (
            <Button variant="ghost" size="sm" onClick={reset}>
              Hapus filter
            </Button>
          ) : null}
        </div>

        {products.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="Produk tidak ditemukan"
            description="Coba kata kunci lain atau ubah filter kategori dan harga."
            action={<Button onClick={reset}>Tampilkan semua produk</Button>}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
