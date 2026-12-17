import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Package,
  Receipt,
  ShoppingCart,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { halamanAwal } from "@/lib/auth";
import { inisial } from "@/lib/format";
import { useApp } from "@/lib/store";
import type { Role } from "@/lib/types";

import { Logo } from "./logo";

interface MenuItem {
  to:
    | "/admin"
    | "/admin/produk"
    | "/admin/pengguna"
    | "/admin/transaksi"
    | "/admin/tukar-tambah"
    | "/akun"
    | "/akun/profil"
    | "/akun/produk"
    | "/akun/keranjang"
    | "/akun/transaksi"
    | "/akun/tukar-tambah";
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const MENUS: Record<Role, MenuItem[]> = {
  admin: [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/admin/produk", label: "Manajemen Produk", icon: Package },
    { to: "/admin/pengguna", label: "Manajemen Pengguna", icon: Users },
    { to: "/admin/transaksi", label: "Manajemen Transaksi", icon: Receipt },
    { to: "/admin/tukar-tambah", label: "Permintaan Tukar Tambah", icon: ArrowLeftRight },
  ],
  client: [
    { to: "/akun", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { to: "/akun/profil", label: "Profil", icon: UserRound },
    { to: "/akun/produk", label: "Produk Saya", icon: Package },
    { to: "/akun/keranjang", label: "Keranjang", icon: ShoppingCart },
    { to: "/akun/transaksi", label: "Riwayat Transaksi", icon: Receipt },
    { to: "/akun/tukar-tambah", label: "Tukar Tambah Saya", icon: ArrowLeftRight },
  ],
};

export function DashboardShell({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, user, logout, cartCount } = useApp();
  const navigate = useNavigate();

  const allowed = ready && user?.role === role;

  // Saat pengguna menekan Keluar, penjaga di bawah tidak boleh mengalihkan ke halaman login.
  const keluarRef = useRef(false);

  useEffect(() => {
    if (!ready || keluarRef.current) return;
    if (!user) {
      toast.info("Silakan login terlebih dahulu.");
      void navigate({ to: "/login" });
    } else if (user.role !== role) {
      void navigate({ to: halamanAwal(user.role) });
    }
  }, [ready, user, role, navigate]);

  if (!allowed || !user) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <p className="text-sm text-muted-foreground">Memuat dashboard…</p>
      </div>
    );
  }

  const keluar = () => {
    keluarRef.current = true;
    logout();
    toast.success("Anda telah keluar.");
    void navigate({ to: "/" });
  };

  const menu = MENUS[role];

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="hidden bg-sidebar text-sidebar-foreground lg:flex lg:min-h-screen lg:flex-col">
        <div className="px-6 py-5">
          <Link to="/" aria-label="TukarMart, ke beranda">
            <Logo inverted />
          </Link>
          <p className="mt-3 text-xs font-semibold tracking-widest text-sidebar-foreground/60 uppercase">
            {role === "admin" ? "Panel Admin" : "Akun Client"}
          </p>
        </div>
        <nav className="flex-1 space-y-1 px-3" aria-label="Menu dashboard">
          {menu.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact ?? false }}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-primary data-[status=active]:font-semibold data-[status=active]:text-sidebar-primary-foreground"
            >
              <item.icon className="size-4.5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.to === "/akun/keranjang" && cartCount > 0 ? (
                <span className="rounded-full bg-sidebar-accent px-2 text-xs font-bold text-sidebar-accent-foreground">
                  {cartCount}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <Link
            to="/marketplace"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <Store className="size-4.5" aria-hidden="true" />
            Lihat Marketplace
          </Link>
          <button
            type="button"
            onClick={keluar}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          >
            <LogOut className="size-4.5" aria-hidden="true" />
            Keluar
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur-sm">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Link to="/" aria-label="TukarMart, ke beranda" className="lg:hidden">
              <Logo />
            </Link>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm leading-tight font-bold">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {role === "admin" ? "Admin" : "Client"} · {user.email}
                </p>
              </div>
              <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                {inisial(user.name)}
              </span>
              <Button variant="outline" size="sm" onClick={keluar} className="lg:hidden">
                <LogOut aria-hidden="true" />
                Keluar
              </Button>
            </div>
          </div>
          <nav
            className="flex gap-1 overflow-x-auto border-t px-3 py-2 lg:hidden"
            aria-label="Menu dashboard"
          >
            {menu.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact ?? false }}
                className="flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-muted-foreground data-[status=active]:bg-primary data-[status=active]:text-primary-foreground"
              >
                <item.icon className="size-4" aria-hidden="true" />
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
