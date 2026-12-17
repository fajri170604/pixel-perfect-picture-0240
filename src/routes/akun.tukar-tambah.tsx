import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeftRight } from "lucide-react";

import { EmptyState, PageHeader } from "@/components/bits";
import { TradeCard } from "@/components/trade-card";
import { Button } from "@/components/ui/button";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/akun/tukar-tambah")({
  head: () => ({
    meta: seo("Tukar Tambah Saya", "Pantau status permintaan tukar tambah yang Anda ajukan."),
  }),
  component: TukarTambahSaya,
});

function TukarTambahSaya() {
  const { data, user } = useApp();
  const tukar = data.trades.filter((t) => t.userId === user?.id);
  const ajukan = (
    <Button asChild variant="success">
      <Link to="/tukar-tambah">
        <ArrowLeftRight aria-hidden="true" />
        Ajukan Tukar Tambah
      </Link>
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Tukar Tambah Saya"
        description="Status permintaan diperbarui setelah diperiksa Admin."
        action={ajukan}
      />
      {tukar.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Belum ada permintaan"
          description="Ajukan tukar tambah pertama Anda dan pantau statusnya di sini."
          action={ajukan}
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {tukar.map((t) => (
            <TradeCard key={t.id} trade={t} />
          ))}
        </div>
      )}
    </>
  );
}
