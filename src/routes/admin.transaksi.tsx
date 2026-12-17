import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, selectClass, StatusBadge } from "@/components/bits";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import { TRANSACTION_STATUSES, type TransactionStatus } from "@/lib/types";

export const Route = createFileRoute("/admin/transaksi")({
  head: () => ({
    meta: seo("Manajemen Transaksi", "Pantau transaksi jual beli dan ubah statusnya."),
  }),
  component: ManajemenTransaksi,
});

function ManajemenTransaksi() {
  const { data, setTransactionStatus } = useApp();
  const [filter, setFilter] = useState("Semua");
  const transaksi = data.transactions.filter((t) => filter === "Semua" || t.status === filter);

  return (
    <>
      <PageHeader
        title="Manajemen Transaksi"
        description="Ubah status transaksi sesuai perkembangan pesanan."
        action={
          <select
            aria-label="Filter status transaksi"
            className={`${selectClass} sm:w-56`}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option>Semua</option>
            {TRANSACTION_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        }
      />
      <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-muted text-left text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">ID</th>
              <th className="px-4 py-3 font-semibold">Pembeli</th>
              <th className="px-4 py-3 font-semibold">Barang</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Ubah status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {transaksi.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                  Tidak ada transaksi dengan status ini.
                </td>
              </tr>
            ) : (
              transaksi.map((t) => (
                <tr key={t.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{t.id}</p>
                    <p className="text-xs whitespace-nowrap text-muted-foreground">
                      {formatTanggal(t.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{t.buyerName}</p>
                    <p className="text-xs text-muted-foreground">{t.payment}</p>
                  </td>
                  <td className="px-4 py-3">
                    {t.items.map((item) => `${item.qty}× ${item.name}`).join(", ")}
                  </td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">
                    {formatRupiah(t.total)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-3">
                    <select
                      aria-label={`Ubah status ${t.id}`}
                      className={`${selectClass} w-48`}
                      value={t.status}
                      onChange={(e) => {
                        const status = e.target.value as TransactionStatus;
                        setTransactionStatus(t.id, status);
                        toast.success(`Status ${t.id} diubah menjadi ${status}.`);
                      }}
                    >
                      {TRANSACTION_STATUSES.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
