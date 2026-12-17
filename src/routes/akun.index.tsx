import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight, Package, Receipt, ShoppingCart } from "lucide-react";

import { PageHeader, Panel, StatCard, StatusBadge } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import type { TradeStatus, TransactionStatus } from "@/lib/types";

export const Route = createFileRoute("/akun/")({
  head: () => ({
    meta: seo("Dashboard Client", "Ringkasan transaksi, produk, dan permintaan tukar tambah Anda."),
  }),
  component: DashboardClient,
});

interface Aktivitas {
  key: string;
  date: string;
  text: string;
  status?: TransactionStatus | TradeStatus;
}

function DashboardClient() {
  const { data, user, cartCount } = useApp();
  if (!user) return null;

  const transaksi = data.transactions.filter((t) => t.buyerId === user.id);
  const produk = data.products.filter((p) => p.sellerId === user.id);
  const tukar = data.trades.filter((t) => t.userId === user.id);
  const terbaru = transaksi[0];

  const aktivitas: Aktivitas[] = [
    ...transaksi.map((t) => ({
      key: t.id,
      date: t.createdAt,
      text: `Pembelian ${t.id} senilai ${formatRupiah(t.total)}`,
      status: t.status,
    })),
    ...tukar.map((t) => ({
      key: t.id,
      date: t.createdAt,
      text: `Tukar tambah ${t.offerName} dengan ${t.targetName}`,
      status: t.status,
    })),
    ...produk.map((p) => ({
      key: p.id,
      date: p.createdAt,
      text: `Menambahkan produk ${p.name}`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);

  return (
    <>
      <PageHeader
        title={`Halo, ${user.name.split(" ")[0] ?? user.name}`}
        description="Ini ringkasan aktivitas Anda di TukarMart."
        action={
          <Button asChild variant="success">
            <Link to="/tukar-tambah">
              <ArrowLeftRight aria-hidden="true" />
              Ajukan Tukar Tambah
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Jumlah transaksi" value={transaksi.length} icon={Receipt} />
        <StatCard label="Produk yang dijual" value={produk.length} icon={Package} />
        <StatCard
          label="Permintaan tukar tambah"
          value={tukar.length}
          icon={ArrowLeftRight}
          tone="success"
        />
        <StatCard label="Barang di keranjang" value={cartCount} icon={ShoppingCart} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <Panel
          title="Status transaksi terbaru"
          action={
            <Link to="/akun/transaksi" className="text-sm font-semibold text-primary hover:underline">
              Lihat semua
            </Link>
          }
        >
          {terbaru ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">{terbaru.id}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTanggal(terbaru.createdAt)} · {terbaru.payment}
                  </p>
                </div>
                <StatusBadge status={terbaru.status} />
              </div>
              <ul className="mt-4 space-y-1 text-sm">
                {terbaru.items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-3">
                    <span className="min-w-0 truncate">
                      {item.qty}× {item.name}
                    </span>
                    <span className="shrink-0 font-semibold">
                      {formatRupiah(item.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex justify-between border-t pt-3 font-extrabold">
                <span>Total</span>
                <span className="text-primary">{formatRupiah(terbaru.total)}</span>
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Belum ada transaksi.{" "}
              <Link to="/marketplace" className="font-semibold text-primary hover:underline">
                Mulai belanja
              </Link>
            </p>
          )}
        </Panel>

        <Panel title="Riwayat aktivitas">
          {aktivitas.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada aktivitas.</p>
          ) : (
            <ul className="space-y-4">
              {aktivitas.map((item) => (
                <li key={item.key} className="flex items-start gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{item.text}</p>
                    <p className="text-xs text-muted-foreground">{formatTanggal(item.date)}</p>
                  </div>
                  {item.status ? <StatusBadge status={item.status} /> : null}
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
