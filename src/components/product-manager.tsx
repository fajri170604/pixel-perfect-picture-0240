import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatRupiah } from "@/lib/format";
import { gambarProduk } from "@/lib/seed";
import { useApp } from "@/lib/store";
import type { Product } from "@/lib/types";

import { EmptyState, PageHeader } from "./bits";
import { ProductFormDialog } from "./product-form-dialog";

/** Tabel tambah/edit/hapus produk, dipakai Admin (semua produk) dan Client (produk sendiri). */
export function ProductManager({
  title,
  description,
  products,
  showSeller,
}: {
  title: string;
  description: string;
  products: Product[];
  showSeller: boolean;
}) {
  const { deleteProduct } = useApp();
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const visible = products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <PageHeader
        title={title}
        description={description}
        action={
          <Button
            variant="success"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus aria-hidden="true" />
            Tambah Produk
          </Button>
        }
      />

      <div className="relative mb-4 max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          aria-label="Cari produk"
          placeholder="Cari nama produk…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-card pl-9"
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Package}
          title={products.length === 0 ? "Belum ada produk" : "Produk tidak ditemukan"}
          description={
            products.length === 0
              ? "Tambahkan produk pertama Anda untuk mulai berjualan atau tukar tambah."
              : "Coba kata kunci lain."
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-muted text-left text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Harga</th>
                <th className="px-4 py-3 font-semibold">Kondisi</th>
                {showSeller ? <th className="px-4 py-3 font-semibold">Penjual</th> : null}
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {visible.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={gambarProduk(p.image)}
                        alt=""
                        loading="lazy"
                        className="size-11 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{p.name}</p>
                        <p className="text-xs text-muted-foreground">{p.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{p.category}</td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">
                    {formatRupiah(p.price)}
                  </td>
                  <td className="px-4 py-3">{p.condition}</td>
                  {showSeller ? <td className="px-4 py-3">{p.sellerName}</td> : null}
                  <td className="px-4 py-3">
                    <span
                      className={
                        p.available
                          ? "rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-strong"
                          : "rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground"
                      }
                    >
                      {p.available ? "Tersedia" : "Tidak tersedia"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Edit ${p.name}`}
                        onClick={() => {
                          setEditing(p);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus ${p.name}`}
                        className="text-destructive hover:text-destructive"
                        onClick={() => setDeleting(p)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ProductFormDialog open={formOpen} product={editing} onClose={() => setFormOpen(false)} />

      <AlertDialog open={deleting !== null} onOpenChange={(next) => !next && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus produk ini?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting?.name} akan dihapus dari marketplace dan dari keranjang pengguna. Tindakan
              ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleting) {
                  deleteProduct(deleting.id);
                  toast.success(`${deleting.name} dihapus.`);
                }
                setDeleting(null);
              }}
            >
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
