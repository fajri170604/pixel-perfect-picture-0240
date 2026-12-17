import { Link } from "@tanstack/react-router";
import { ArrowLeftRight, ShoppingCart, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/format";
import { gambarProduk } from "@/lib/seed";
import type { Product } from "@/lib/types";

import { ConditionBadge } from "./bits";
import { useBeli } from "./use-beli";

export function ProductCard({ product }: { product: Product }) {
  const beli = useBeli();

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border bg-card shadow-card transition-shadow hover:shadow-lg">
      <Link
        to="/produk/$id"
        params={{ id: product.id }}
        className="relative block aspect-4/3 overflow-hidden bg-secondary"
        aria-label={`Lihat detail ${product.name}`}
      >
        <img
          src={gambarProduk(product.image)}
          alt={product.name}
          loading="lazy"
          width={800}
          height={800}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3">
          <ConditionBadge condition={product.condition} />
        </span>
        {!product.available ? (
          <span className="absolute inset-x-0 bottom-0 bg-brand-deep/85 py-1.5 text-center text-xs font-semibold text-primary-foreground">
            Tidak tersedia
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold tracking-wide text-success-strong uppercase">
          {product.category}
        </p>
        <h3 className="mt-1 line-clamp-1 text-base font-bold text-foreground">{product.name}</h3>
        <p className="mt-1 text-lg font-extrabold text-primary">{formatRupiah(product.price)}</p>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Store className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{product.sellerName}</span>
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button asChild variant="outline" size="sm" className="col-span-2">
            <Link to="/produk/$id" params={{ id: product.id }}>
              Lihat Detail
            </Link>
          </Button>
          <Button
            size="sm"
            disabled={!product.available}
            onClick={() => beli(product, { keKeranjang: true })}
          >
            <ShoppingCart aria-hidden="true" />
            Beli
          </Button>
          {product.available ? (
            <Button asChild variant="success" size="sm">
              <Link to="/tukar-tambah" search={{ produk: product.id }}>
                <ArrowLeftRight aria-hidden="true" />
                Tukar Tambah
              </Link>
            </Button>
          ) : (
            <Button variant="success" size="sm" disabled>
              <ArrowLeftRight aria-hidden="true" />
              Tukar Tambah
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
