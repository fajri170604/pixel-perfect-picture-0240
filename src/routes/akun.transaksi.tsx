import { createFileRoute, Link } from "@tanstack/react-router";
import { Receipt } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, PageHeader, StatusBadge } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/akun/transaksi")({
  head: () => ({
    meta: seo("Riwayat Transaksi", "Lihat kembali seluruh pembelian Anda dan statusnya."),
  }),
  component: RiwayatTransaksi,
});

function RiwayatTransaksi() {
  const { data, user, setTransactionStatus } = useApp();
  const transaksi = data.transactions.filter((t) => t.buyerId === user?.id);

  return (
    <>
      <PageHeader title="Riwayat Transaksi" description="Semua pembelian yang pernah Anda buat." />
      {transaksi.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Belum ada transaksi"
          description="Pembelian Anda akan muncul di sini."
          action={
            <Button asChild>
              <Link to="/marketplace">Belanja Sekarang</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-4">
          {transaksi.map((t) => (
            <li key={t.id} className="rounded-xl border bg-card p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">{t.id}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTanggal(t.createdAt)} · {t.payment}
                  </p>
                </div>
                <StatusBadge status={t.status} />
              </div>
              <ul className="mt-4 space-y-1 text-sm">
                {t.items.map((item) => (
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
              <p className="mt-3 text-xs text-muted-foreground">Dikirim ke: {t.address}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <p className="font-extrabold">
                  Total <span className="text-primary">{formatRupiah(t.total)}</span>
                </p>
                {t.status === "Menunggu Pembayaran" ? (
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => {
                      setTransactionStatus(t.id, "Diproses");
                      toast.success(`Pembayaran ${t.id} dikonfirmasi.`);
                    }}
                  >
                    Konfirmasi Pembayaran
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
