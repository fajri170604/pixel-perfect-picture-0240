import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight, Check, Package, Receipt, RotateCcw, Users, X } from "lucide-react";
import { toast } from "sonner";

import { PageHeader, Panel, StatCard, StatusBadge } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { formatRupiah, formatTanggal, namaBulan } from "@/lib/format";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: seo("Dashboard Admin", "Statistik pengguna, produk, transaksi, dan permintaan tukar tambah."),
  }),
  component: DashboardAdmin,
});

function DashboardAdmin() {
  const { data, setTradeStatus, resetDemo } = useApp();
  const menunggu = data.trades.filter((t) => t.status === "Menunggu Persetujuan");

  const now = new Date();
  const bulan = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const total = data.transactions
      .filter((t) => t.status !== "Dibatalkan" && t.createdAt.slice(0, 7) === key)
      .reduce((sum, t) => sum + t.total, 0);
    return { key, label: namaBulan(d.getMonth()), total };
  });
  const tertinggi = Math.max(1, ...bulan.map((b) => b.total));

  return (
    <>
      <PageHeader
        title="Dashboard Admin"
        description="Pantau seluruh aktivitas TukarMart."
        action={
          <Button
            variant="outline"
            onClick={() => {
              resetDemo();
              toast.success("Data demo dikembalikan ke kondisi awal.");
            }}
          >
            <RotateCcw aria-hidden="true" />
            Reset Data Demo
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total pengguna" value={data.users.length} icon={Users} />
        <StatCard label="Total produk" value={data.products.length} icon={Package} />
        <StatCard label="Total transaksi" value={data.transactions.length} icon={Receipt} />
        <StatCard
          label="Permintaan tukar tambah"
          value={data.trades.length}
          icon={ArrowLeftRight}
          tone="success"
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Statistik penjualan 6 bulan terakhir">
          <div
            className="flex h-56 items-end gap-3"
            role="img"
            aria-label={`Grafik penjualan: ${bulan.map((b) => `${b.label} ${formatRupiah(b.total)}`).join(", ")}`}
          >
            {bulan.map((b) => (
              <div key={b.key} className="flex h-full min-w-0 flex-1 flex-col justify-end">
                <p className="mb-1 truncate text-center text-[11px] font-semibold text-muted-foreground">
                  {b.total > 0 ? `${(b.total / 1_000_000).toFixed(1).replace(".", ",")} jt` : "0"}
                </p>
                <div
                  className="rounded-t-md bg-primary"
                  style={{ height: `${Math.max(2, (b.total / tertinggi) * 80)}%` }}
                />
                <p className="mt-2 text-center text-xs font-semibold">{b.label}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Nilai transaksi per bulan dalam juta rupiah, tidak termasuk transaksi yang dibatalkan.
          </p>
        </Panel>

        <Panel
          title="Menunggu persetujuan"
          action={
            <Link
              to="/admin/tukar-tambah"
              className="text-sm font-semibold text-primary hover:underline"
            >
              Lihat semua
            </Link>
          }
        >
          {menunggu.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Tidak ada permintaan tukar tambah yang menunggu.
            </p>
          ) : (
            <ul className="space-y-4">
              {menunggu.map((t) => (
                <li key={t.id} className="rounded-lg border p-3">
                  <p className="text-sm font-bold">
                    {t.offerName} → {t.targetName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t.userName} · tambahan {t.topUp > 0 ? formatRupiah(t.topUp) : "tidak ada"}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="success"
                      aria-label={`Setujui ${t.id}`}
                      onClick={() => {
                        setTradeStatus(t.id, "Disetujui");
                        toast.success(`Permintaan ${t.id} disetujui.`);
                      }}
                    >
                      <Check aria-hidden="true" />
                      Setujui
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Tolak ${t.id}`}
                      onClick={() => {
                        setTradeStatus(t.id, "Ditolak");
                        toast.success(`Permintaan ${t.id} ditolak.`);
                      }}
                    >
                      <X aria-hidden="true" />
                      Tolak
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Transaksi terbaru"
        className="mt-6"
        action={
          <Link to="/admin/transaksi" className="text-sm font-semibold text-primary hover:underline">
            Kelola transaksi
          </Link>
        }
      >
        <div className="-mx-5 -my-2 overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="text-left text-xs text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-2 font-semibold">ID</th>
                <th className="px-5 py-2 font-semibold">Pembeli</th>
                <th className="px-5 py-2 font-semibold">Tanggal</th>
                <th className="px-5 py-2 font-semibold">Total</th>
                <th className="px-5 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.transactions.slice(0, 5).map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3 font-semibold">{t.id}</td>
                  <td className="px-5 py-3">{t.buyerName}</td>
                  <td className="px-5 py-3 whitespace-nowrap">{formatTanggal(t.createdAt)}</td>
                  <td className="px-5 py-3 font-semibold whitespace-nowrap">
                    {formatRupiah(t.total)}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={t.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
