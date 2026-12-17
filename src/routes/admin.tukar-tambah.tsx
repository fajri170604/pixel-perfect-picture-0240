import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeftRight, Check, CircleCheck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState, PageHeader } from "@/components/bits";
import { TradeCard } from "@/components/trade-card";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import { TRADE_STATUSES, type TradeStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/tukar-tambah")({
  head: () => ({
    meta: seo("Permintaan Tukar Tambah", "Periksa, setujui, atau tolak permintaan tukar tambah."),
  }),
  component: PermintaanTukarTambah,
});

function PermintaanTukarTambah() {
  const { data, setTradeStatus } = useApp();
  const [filter, setFilter] = useState<TradeStatus | "Semua">("Semua");
  const tukar = data.trades.filter((t) => filter === "Semua" || t.status === filter);

  const ubah = (id: string, status: TradeStatus, pesan: string) => {
    setTradeStatus(id, status);
    toast.success(pesan);
  };

  return (
    <>
      <PageHeader
        title="Permintaan Tukar Tambah"
        description="Verifikasi permintaan dari pengguna sebelum barang ditukar."
      />
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter status">
        {(["Semua", ...TRADE_STATUSES] as const).map((s) => {
          const jumlah =
            s === "Semua" ? data.trades.length : data.trades.filter((t) => t.status === s).length;
          return (
            <button
              key={s}
              type="button"
              aria-pressed={filter === s}
              onClick={() => setFilter(s)}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
                filter === s
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:border-primary hover:text-primary",
              )}
            >
              {s} ({jumlah})
            </button>
          );
        })}
      </div>

      {tukar.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Tidak ada permintaan"
          description="Belum ada permintaan tukar tambah dengan status ini."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {tukar.map((t) => (
            <TradeCard
              key={t.id}
              trade={t}
              showUser
              actions={
                t.status === "Menunggu Persetujuan" ? (
                  <>
                    <Button
                      size="sm"
                      variant="success"
                      aria-label={`Setujui ${t.id}`}
                      onClick={() => ubah(t.id, "Disetujui", `Permintaan ${t.id} disetujui.`)}
                    >
                      <Check aria-hidden="true" />
                      Setujui
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={`Tolak ${t.id}`}
                      onClick={() => ubah(t.id, "Ditolak", `Permintaan ${t.id} ditolak.`)}
                    >
                      <X aria-hidden="true" />
                      Tolak
                    </Button>
                  </>
                ) : t.status === "Disetujui" ? (
                  <Button
                    size="sm"
                    aria-label={`Tandai ${t.id} selesai`}
                    onClick={() => ubah(t.id, "Selesai", `Tukar tambah ${t.id} selesai.`)}
                  >
                    <CircleCheck aria-hidden="true" />
                    Tandai Selesai
                  </Button>
                ) : undefined
              }
            />
          ))}
        </div>
      )}
    </>
  );
}
