import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import type { Condition, TradeStatus, TransactionStatus } from "@/lib/types";

export const selectClass =
  "h-9 w-full rounded-md border border-input bg-card px-3 text-sm shadow-xs outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";

const STATUS_STYLES: Record<TransactionStatus | TradeStatus, string> = {
  "Menunggu Pembayaran": "bg-warning-soft text-warning-strong",
  "Menunggu Persetujuan": "bg-warning-soft text-warning-strong",
  Diproses: "bg-info-soft text-primary",
  Dikirim: "bg-info-soft text-primary",
  Disetujui: "bg-success-soft text-success-strong",
  Selesai: "bg-success-soft text-success-strong",
  Ditolak: "bg-danger-soft text-destructive",
  Dibatalkan: "bg-danger-soft text-destructive",
};

export function StatusBadge({ status }: { status: TransactionStatus | TradeStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        STATUS_STYLES[status],
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  );
}

export function ConditionBadge({ condition }: { condition: Condition }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-1 text-xs font-semibold",
        condition === "Baru" ? "bg-success text-success-foreground" : "bg-card text-primary",
      )}
    >
      {condition}
    </span>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold text-foreground">{title}</h1>
        {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "primary" | "success";
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card p-5 shadow-card">
      <span
        className={cn(
          "grid size-12 shrink-0 place-items-center rounded-xl",
          tone === "success" ? "bg-success-soft text-success-strong" : "bg-info-soft text-primary",
        )}
      >
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm leading-tight text-muted-foreground">{label}</p>
        <p className="text-2xl font-extrabold text-foreground">{value}</p>
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed bg-card px-6 py-12 text-center">
      <span className="grid size-14 place-items-center rounded-full bg-info-soft text-primary">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card shadow-card", className)}>
      <div className="flex items-center justify-between gap-3 border-b px-5 py-4">
        <h2 className="text-base font-bold">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
