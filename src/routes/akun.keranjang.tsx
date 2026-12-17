import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { EmptyState, Field, PageHeader, selectClass } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/format";
import { gambarProduk } from "@/lib/seed";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import { PAYMENT_METHODS } from "@/lib/types";

export const Route = createFileRoute("/akun/keranjang")({
  head: () => ({
    meta: seo("Keranjang", "Periksa barang di keranjang dan selesaikan simulasi pembelian."),
  }),
  component: Keranjang,
});

function Keranjang() {
  const { data, cart, setCartQty, removeFromCart, checkout } = useApp();
  const navigate = useNavigate();
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<string>(PAYMENT_METHODS[0]);
  const [error, setError] = useState<string | undefined>(undefined);

  const items = cart.flatMap((item) => {
    const product = data.products.find((p) => p.id === item.productId);
    return product ? [{ product, qty: item.qty }] : [];
  });
  const total = items.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (address.trim().length < 10) {
      setError("Alamat pengiriman minimal 10 karakter.");
      return;
    }
    setError(undefined);
    const transaction = checkout({ address: address.trim(), payment });
    if (!transaction) {
      toast.error("Keranjang kosong.");
      return;
    }
    toast.success(`Pesanan ${transaction.id} berhasil dibuat.`);
    void navigate({ to: "/akun/transaksi" });
  };

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="Keranjang" />
        <EmptyState
          icon={ShoppingCart}
          title="Keranjang masih kosong"
          description="Tambahkan produk dari marketplace untuk mencoba simulasi pembelian."
          action={
            <Button asChild>
              <Link to="/marketplace">Belanja Sekarang</Link>
            </Button>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Keranjang" description={`${items.length} produk siap dibeli.`} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <ul className="space-y-3">
          {items.map(({ product, qty }) => (
            <li
              key={product.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4 shadow-card"
            >
              <img
                src={gambarProduk(product.image)}
                alt=""
                className="size-20 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{product.name}</p>
                <p className="text-xs text-muted-foreground">
                  {product.condition} · {product.sellerName}
                </p>
                <p className="mt-1 font-extrabold text-primary">{formatRupiah(product.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Kurangi jumlah ${product.name}`}
                  disabled={qty <= 1}
                  onClick={() => setCartQty(product.id, qty - 1)}
                >
                  <Minus aria-hidden="true" />
                </Button>
                <span className="w-8 text-center font-bold" aria-label={`Jumlah ${product.name}`}>
                  {qty}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Tambah jumlah ${product.name}`}
                  onClick={() => setCartQty(product.id, qty + 1)}
                >
                  <Plus aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  aria-label={`Hapus ${product.name} dari keranjang`}
                  onClick={() => {
                    removeFromCart(product.id);
                    toast.success(`${product.name} dihapus dari keranjang.`);
                  }}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            </li>
          ))}
        </ul>

        <form
          onSubmit={submit}
          noValidate
          className="space-y-4 self-start rounded-xl border bg-card p-5 shadow-card"
        >
          <h2 className="text-lg font-extrabold">Ringkasan Pembelian</h2>
          <ul className="space-y-1 text-sm">
            {items.map(({ product, qty }) => (
              <li key={product.id} className="flex justify-between gap-3">
                <span className="min-w-0 truncate text-muted-foreground">
                  {qty}× {product.name}
                </span>
                <span className="shrink-0 font-semibold">{formatRupiah(product.price * qty)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t pt-3 text-lg font-extrabold">
            <span>Total</span>
            <span className="text-primary" data-testid="total-keranjang">
              {formatRupiah(total)}
            </span>
          </p>
          <Field id="co-address" label="Alamat pengiriman" error={error}>
            <Textarea
              id="co-address"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Nama jalan, nomor rumah, kota"
              maxLength={200}
            />
          </Field>
          <Field id="co-payment" label="Metode pembayaran">
            <select
              id="co-payment"
              className={selectClass}
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Button type="submit" variant="success" size="lg" className="w-full">
            Beli Sekarang
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Ini simulasi pembelian. Tidak ada pembayaran sungguhan.
          </p>
        </form>
      </div>
    </>
  );
}
