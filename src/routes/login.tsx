import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftRight, LogIn, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Field } from "@/components/bits";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { halamanAwal } from "@/lib/auth";
import { DEMO_ACCOUNTS } from "@/lib/seed";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: seo(
      "Login",
      "Masuk ke TukarMart sebagai Admin atau Client untuk mengelola produk, transaksi, dan tukar tambah.",
    ),
  }),
  component: Login,
});

const ROLES: { role: Role; label: string; text: string; icon: typeof UserRound }[] = [
  { role: "client", label: "Client", text: "Belanja, jual, dan tukar tambah", icon: UserRound },
  { role: "admin", label: "Admin", text: "Kelola produk dan permintaan", icon: ShieldCheck },
];

function Login() {
  const { ready, user, login } = useApp();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("client");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  useEffect(() => {
    if (ready && user) void navigate({ to: halamanAwal(user.role), replace: true });
  }, [ready, user, navigate]);

  const pilihRole = (next: Role) => {
    setRole(next);
    setEmail(DEMO_ACCOUNTS[next].email);
    setPassword(DEMO_ACCOUNTS[next].password);
    setErrors({});
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Masukkan email yang valid.";
    if (password.length < 6) next.password = "Password minimal 6 karakter.";
    if (Object.keys(next).length > 0) {
      setErrors(next);
      return;
    }
    const found = login(email, password);
    if (!found) {
      setErrors({ form: "Email atau password salah. Gunakan akun demo di bawah." });
      return;
    }
    setErrors({});
    toast.success(`Selamat datang, ${found.name}!`);
    void navigate({ to: halamanAwal(found.role) });
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-brand-banner p-12 text-primary-foreground lg:flex">
        <Link to="/" aria-label="TukarMart, ke beranda">
          <Logo inverted />
        </Link>
        <div>
          <ArrowLeftRight className="size-12 text-success" aria-hidden="true" />
          <p className="mt-6 max-w-md text-4xl leading-tight font-extrabold text-balance">
            Jual, beli, dan tukar tambah dalam satu akun.
          </p>
          <p className="mt-4 max-w-md text-primary-foreground/75">
            Masuk untuk memantau transaksi, mengelola produk, dan mengikuti status permintaan tukar
            tambah Anda.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/60">© 2026 TukarMart</p>
      </div>

      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Link to="/" aria-label="TukarMart, ke beranda" className="lg:hidden">
            <Logo />
          </Link>
          <h1 className="mt-6 text-3xl font-extrabold lg:mt-0">Masuk ke akun Anda</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih jenis akun untuk mengisi data akun demo secara otomatis.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3" role="group" aria-label="Jenis akun">
            {ROLES.map((item) => (
              <button
                key={item.role}
                type="button"
                aria-pressed={role === item.role}
                onClick={() => pilihRole(item.role)}
                className={cn(
                  "cursor-pointer rounded-xl border-2 bg-card p-4 text-left transition-colors",
                  role === item.role ? "border-success" : "border-border hover:border-input",
                )}
              >
                <item.icon
                  className={cn(
                    "size-6",
                    role === item.role ? "text-success" : "text-muted-foreground",
                  )}
                  aria-hidden="true"
                />
                <span className="mt-2 block font-bold">{item.label}</span>
                <span className="block text-xs text-muted-foreground">{item.text}</span>
              </button>
            ))}
          </div>

          <form onSubmit={submit} noValidate className="mt-6 space-y-4">
            <Field id="login-email" label="Email" error={errors.email}>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@tukarmart.com"
              />
            </Field>
            <Field id="login-password" label="Password" error={errors.password}>
              <Input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
              />
            </Field>
            {errors.form ? (
              <p
                role="alert"
                className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-destructive"
              >
                {errors.form}
              </p>
            ) : null}
            <Button type="submit" size="lg" className="w-full">
              <LogIn aria-hidden="true" />
              Login
            </Button>
          </form>

          <div className="mt-6 rounded-xl bg-muted p-4 text-sm">
            <p className="font-bold">Akun demo</p>
            <dl className="mt-2 space-y-1 text-muted-foreground">
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-foreground">Admin:</dt>
                <dd>
                  {DEMO_ACCOUNTS.admin.email} / {DEMO_ACCOUNTS.admin.password}
                </dd>
              </div>
              <div className="flex flex-wrap gap-x-2">
                <dt className="font-semibold text-foreground">Client:</dt>
                <dd>
                  {DEMO_ACCOUNTS.client.email} / {DEMO_ACCOUNTS.client.password}
                </dd>
              </div>
            </dl>
          </div>

          <p className="mt-6 text-center text-sm">
            <Link to="/" className="font-semibold text-primary hover:underline">
              Kembali ke Beranda
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
