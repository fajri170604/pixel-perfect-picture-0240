import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

import { formatRupiah, formatTanggal } from "@/lib/format";
import type { TradeRequest } from "@/lib/types";

import { StatusBadge } from "./bits";

export function TradeCard({
  trade,
  showUser = false,
  actions,
}: {
  trade: TradeRequest;
  showUser?: boolean;
  actions?: ReactNode;
}) {
  return (
    <article className="rounded-xl border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-bold">{trade.id}</p>
          <p className="text-xs text-muted-foreground">
            {showUser ? `${trade.userName} · ` : ""}
            {formatTanggal(trade.createdAt)}
          </p>
        </div>
        <StatusBadge status={trade.status} />
      </div>

      <div className="mt-4 grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <div className="rounded-lg bg-muted p-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Barang ditawarkan</p>
          <p className="mt-1 truncate font-bold">{trade.offerName}</p>
          <p className="text-sm text-muted-foreground">
            {trade.offerCondition} · {formatRupiah(trade.offerPrice)}
          </p>
        </div>
        <ArrowRight
          className="mx-auto size-5 rotate-90 text-success sm:rotate-0"
          aria-hidden="true"
        />
        <div className="rounded-lg bg-info-soft p-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Barang diinginkan</p>
          <p className="mt-1 truncate font-bold">{trade.targetName}</p>
          <p className="text-sm text-muted-foreground">{formatRupiah(trade.targetPrice)}</p>
        </div>
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{trade.offerDescription}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-sm">
          Tambahan uang:{" "}
          <span className="font-extrabold text-primary">
            {trade.topUp > 0 ? formatRupiah(trade.topUp) : "Tidak ada"}
          </span>
        </p>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </article>
  );
}
