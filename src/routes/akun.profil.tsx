import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Field, PageHeader } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatTanggal, inisial } from "@/lib/format";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/akun/profil")({
  head: () => ({ meta: seo("Profil", "Lihat dan perbarui data profil akun TukarMart Anda.") }),
  component: Profil,
});

function Profil() {
  const { user, updateProfile } = useApp();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const [errors, setErrors] = useState<Partial<Record<"name" | "phone" | "city", string>>>({});
  if (!user) return null;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (name.trim().length < 3) next.name = "Nama minimal 3 karakter.";
    if (!/^[0-9+\-\s]{8,16}$/.test(phone.trim())) next.phone = "Nomor telepon 8–16 digit.";
    if (city.trim().length < 3) next.city = "Kota minimal 3 karakter.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    updateProfile({ name: name.trim(), phone: phone.trim(), city: city.trim() });
    toast.success("Profil berhasil diperbarui.");
  };

  return (
    <>
      <PageHeader title="Profil" description="Data ini tampil sebagai informasi penjual." />
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="rounded-xl border bg-card p-6 text-center shadow-card">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-primary text-2xl font-extrabold text-primary-foreground">
            {inisial(user.name)}
          </span>
          <p className="mt-4 text-lg font-extrabold">{user.name}</p>
          <p className="text-sm break-all text-muted-foreground">{user.email}</p>
          <p className="mt-3 inline-flex rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success-strong">
            Client · sejak {formatTanggal(user.joinedAt)}
          </p>
        </div>

        <form
          onSubmit={submit}
          noValidate
          className="space-y-4 rounded-xl border bg-card p-6 shadow-card"
        >
          <Field id="pr-name" label="Nama lengkap" error={errors.name}>
            <Input id="pr-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          </Field>
          <Field id="pr-email" label="Email" hint="Email tidak dapat diubah.">
            <Input id="pr-email" value={user.email} disabled readOnly />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="pr-phone" label="Nomor telepon" error={errors.phone}>
              <Input id="pr-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
            <Field id="pr-city" label="Kota" error={errors.city}>
              <Input id="pr-city" value={city} onChange={(e) => setCity(e.target.value)} maxLength={40} />
            </Field>
          </div>
          <Button type="submit">Simpan Profil</Button>
        </form>
      </div>
    </>
  );
}
