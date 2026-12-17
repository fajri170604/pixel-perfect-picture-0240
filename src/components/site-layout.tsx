import { Link, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogIn, LogOut, Menu, ShoppingCart, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { halamanAwal } from "@/lib/auth";
import { useApp } from "@/lib/store";

import { Logo } from "./logo";

const NAV = [
  { to: "/", label: "Beranda", exact: true },
  { to: "/marketplace", label: "Marketplace", exact: false },
  { to: "/tukar-tambah", label: "Tukar Tambah", exact: false },
] as const;

function Header() {
  const { user, cartCount, logout } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const keluar = () => {
    logout();
    setOpen(false);
    toast.success("Anda telah keluar.");
    void navigate({ to: "/" });
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <Link to="/" aria-label="TukarMart, ke beranda" className="shrink-0">
          <Logo />
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Menu utama">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-primary data-[status=active]:bg-accent data-[status=active]:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user?.role === "client" ? (
            <Button asChild variant="ghost" size="icon" className="relative">
              <Link to="/akun/keranjang" aria-label={`Keranjang, ${cartCount} barang`}>
                <ShoppingCart aria-hidden="true" />
                {cartCount > 0 ? (
                  <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-success px-1 text-[11px] font-bold text-success-foreground">
                    {cartCount}
                  </span>
                ) : null}
              </Link>
            </Button>
          ) : null}

          {user ? (
            <div className="hidden items-center gap-2 md:flex">
              <Button asChild variant="outline" size="sm">
                <Link to={halamanAwal(user.role)}>
                  <LayoutDashboard aria-hidden="true" />
                  Dashboard
                </Link>
              </Button>
              <Button variant="ghost" size="sm" onClick={keluar}>
                <LogOut aria-hidden="true" />
                Keluar
              </Button>
            </div>
          ) : (
            <Button asChild size="sm" className="hidden md:inline-flex">
              <Link to="/login">
                <LogIn aria-hidden="true" />
                Login
              </Link>
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open ? (
        <nav className="border-t bg-card px-4 py-3 md:hidden" aria-label="Menu utama">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-semibold text-muted-foreground data-[status=active]:bg-accent data-[status=active]:text-primary"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  to={halamanAwal(user.role)}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-semibold text-muted-foreground"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={keluar}
                  className="rounded-md px-3 py-2.5 text-left text-sm font-semibold text-destructive"
                >
                  Keluar
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-semibold text-primary"
              >
                Login
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

function Footer() {
  return (
    <footer className="mt-16 bg-brand-deep text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <Logo inverted />
          <p className="mt-3 max-w-sm text-sm text-primary-foreground/70">
            Marketplace jual beli barang baru dan bekas dengan fitur tukar tambah. Tukar barang
            lama Anda, tambah selisihnya, bawa pulang barang impian.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold">Jelajahi</h2>
          <ul className="mt-3 space-y-2 text-sm text-primary-foreground/70">
            <li>
              <Link to="/marketplace" className="hover:text-primary-foreground">
                Marketplace
              </Link>
            </li>
            <li>
              <Link to="/tukar-tambah" className="hover:text-primary-foreground">
                Tukar Tambah
              </Link>
            </li>
            <li>
              <Link to="/login" className="hover:text-primary-foreground">
                Login
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">Tentang</h2>
          <p className="mt-3 text-sm text-primary-foreground/70">
            Aplikasi demo untuk tugas perkuliahan. Seluruh data adalah data contoh dan tersimpan di
            browser Anda.
          </p>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/60">
        © 2026 TukarMart – Marketplace dan Tukar Tambah
      </div>
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
