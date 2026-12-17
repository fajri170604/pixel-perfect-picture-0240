import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/bits";
import { Input } from "@/components/ui/input";
import { formatTanggal, inisial } from "@/lib/format";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/admin/pengguna")({
  head: () => ({
    meta: seo("Manajemen Pengguna", "Daftar seluruh pengguna TukarMart beserta aktivitasnya."),
  }),
  component: ManajemenPengguna,
});

function ManajemenPengguna() {
  const { data } = useApp();
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const users = data.users.filter(
    (u) => u.name.toLowerCase().includes(keyword) || u.email.toLowerCase().includes(keyword),
  );

  return (
    <>
      <PageHeader
        title="Manajemen Pengguna"
        description={`${data.users.length} pengguna terdaftar.`}
      />
      <div className="relative mb-4 max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          aria-label="Cari pengguna"
          placeholder="Cari nama atau email…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-card pl-9"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted text-left text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">Pengguna</th>
              <th className="px-4 py-3 font-semibold">Jenis akun</th>
              <th className="px-4 py-3 font-semibold">Kota</th>
              <th className="px-4 py-3 font-semibold">Telepon</th>
              <th className="px-4 py-3 font-semibold">Bergabung</th>
              <th className="px-4 py-3 text-right font-semibold">Produk</th>
              <th className="px-4 py-3 text-right font-semibold">Transaksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                  Pengguna tidak ditemukan.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {inisial(u.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{u.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        u.role === "admin"
                          ? "rounded-full bg-info-soft px-2.5 py-1 text-xs font-semibold text-primary"
                          : "rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success-strong"
                      }
                    >
                      {u.role === "admin" ? "Admin" : "Client"}
                    </span>
                  </td>
                  <td className="px-4 py-3">{u.city}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{u.phone}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatTanggal(u.joinedAt)}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {data.products.filter((p) => p.sellerId === u.id).length}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {data.transactions.filter((t) => t.buyerId === u.id).length}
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
