import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeftRight, CircleCheck, Info, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Field, selectClass } from "@/components/bits";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatRupiah } from "@/lib/format";
import { gambarProduk } from "@/lib/seed";
import { seo } from "@/lib/seo";
import { useApp } from "@/lib/store";
import { hitungSelisih } from "@/lib/trade";
import type { Condition } from "@/lib/types";

export const Route = createFileRoute("/tukar-tambah")({
  validateSearch: z.object({ produk: z.string().optional() }),
  head: () => ({
    meta: seo(
      "Tukar Tambah",
      "Tukar barang Anda dengan produk di TukarMart. Bandingkan harga, lihat selisihnya, lalu kirim permintaan.",
    ),
  }),
  component: TukarTambah,
});

type Errors = Partial<Record<"target" | "name" | "description" | "price" | "setuju", string>>;

function StepTitle({ number, title }: { number: number; title: string }) {
  return (
    <h2 className="flex items-center gap-3 text-lg font-extrabold">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-sm text-primary-foreground">
        {number}
      </span>
      {title}
    </h2>
  );
}

function TukarTambah() {
  const { produk } = Route.useSearch();
  const { data, user, submitTrade } = useApp();
  const navigate = useNavigate();

  const [targetId, setTargetId] = useState(produk ?? "");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [condition, setCondition] = useState<Condition>("Bekas");
  const [price, setPrice] = useState("");
  const [setuju, setSetuju] = useState(false);
  const [errors, setErrors] = useState<Errors>({});

  const pilihan = data.products.filter((p) => p.available && p.sellerId !== user?.id);
  const target = pilihan.find((p) => p.id === targetId);
  const milikSaya = user ? data.products.filter((p) => p.sellerId === user.id) : [];

  const offerPrice = Number(price);
  const bisaDibandingkan = target !== undefined && price !== "" && offerPrice > 0;
  const hasil = bisaDibandingkan ? hitungSelisih(target.price, offerPrice) : null;
  const terbesar = target ? Math.max(target.price, offerPrice || 0) : 1;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    if (!target) next.target = "Pilih produk yang ingin Anda dapatkan.";
    if (name.trim().length < 3) next.name = "Nama barang minimal 3 karakter.";
    if (description.trim().length < 10) next.description = "Deskripsi minimal 10 karakter.";
    if (price === "" || !(offerPrice >= 1000)) next.price = "Perkiraan harga minimal Rp1.000.";
    if (hasil?.perluTambah && !setuju)
      next.setuju = "Centang persetujuan penambahan uang untuk melanjutkan.";
    setErrors(next);
    if (Object.keys(next).length > 0 || !target) {
      toast.error("Periksa kembali formulir tukar tambah.");
      return;
    }

    if (!user) {
      toast.info("Silakan login sebagai Client untuk mengirim permintaan.");
      void navigate({ to: "/login" });
      return;
    }
    if (user.role !== "client") {
      toast.error("Hanya akun Client yang dapat mengajukan tukar tambah.");
      return;
    }

    const trade = submitTrade({
      targetProductId: target.id,
      offerName: name.trim(),
      offerDescription: description.trim(),
      offerCondition: condition,
      offerPrice: Math.round(offerPrice),
    });
    if (!trade) {
      toast.error("Permintaan gagal dikirim. Coba lagi.");
      return;
    }
    toast.success(`Permintaan ${trade.id} terkirim dan menunggu persetujuan Admin.`);
    void navigate({ to: "/akun/tukar-tambah" });
  };

  return (
    <SiteLayout>
      <div className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <p className="inline-flex items-center gap-2 rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success-strong">
            <ArrowLeftRight className="size-3.5" aria-hidden="true" />
            Fitur unggulan TukarMart
          </p>
          <h1 className="mt-3 text-3xl font-extrabold">Ajukan Tukar Tambah</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Tukar barang Anda dengan produk di marketplace. Bila nilai barang Anda lebih rendah,
            cukup tambahkan selisih harganya.
          </p>
        </div>
      </div>

      <form
        onSubmit={submit}
        noValidate
        className="mx-auto grid max-w-6xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_24rem]"
      >
        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6">
            <StepTitle number={1} title="Pilih produk yang ingin didapatkan" />
            <div className="mt-4">
              <Field id="tt-target" label="Produk incaran" error={errors.target}>
                <select
                  id="tt-target"
                  className={selectClass}
                  value={target ? targetId : ""}
                  onChange={(e) => setTargetId(e.target.value)}
                >
                  <option value="">Pilih produk…</option>
                  {pilihan.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatRupiah(p.price)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            {target ? (
              <div className="mt-4 flex items-center gap-4 rounded-lg bg-info-soft p-3">
                <img
                  src={gambarProduk(target.image)}
                  alt=""
                  className="size-16 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-bold">{target.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {target.condition} · Penjual {target.sellerName}
                  </p>
                  <p className="font-extrabold text-primary">{formatRupiah(target.price)}</p>
                </div>
              </div>
            ) : null}
          </section>

          <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6">
            <StepTitle number={2} title="Barang Anda yang ingin ditukar" />
            <div className="mt-4 space-y-4">
              {milikSaya.length > 0 ? (
                <Field
                  id="tt-mine"
                  label="Pilih dari Produk Saya (opsional)"
                  hint="Data barang terisi otomatis dan tetap bisa Anda ubah."
                >
                  <select
                    id="tt-mine"
                    className={selectClass}
                    defaultValue=""
                    onChange={(e) => {
                      const mine = milikSaya.find((p) => p.id === e.target.value);
                      if (!mine) return;
                      setName(mine.name);
                      setDescription(mine.description);
                      setCondition(mine.condition);
                      setPrice(String(mine.price));
                    }}
                  >
                    <option value="">Isi manual</option>
                    {milikSaya.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatRupiah(p.price)}
                      </option>
                    ))}
                  </select>
                </Field>
              ) : null}

              <Field id="tt-name" label="Nama barang" error={errors.name}>
                <Input
                  id="tt-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Xiaomi Redmi Note 12"
                  maxLength={80}
                />
              </Field>
              <Field id="tt-description" label="Deskripsi barang" error={errors.description}>
                <Textarea
                  id="tt-description"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan lama pemakaian, kelengkapan, dan kekurangan barang."
                  maxLength={400}
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="tt-condition" label="Kondisi">
                  <select
                    id="tt-condition"
                    className={selectClass}
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as Condition)}
                  >
                    <option>Baru</option>
                    <option>Bekas</option>
                  </select>
                </Field>
                <Field id="tt-price" label="Perkiraan harga (Rp)" error={errors.price}>
                  <Input
                    id="tt-price"
                    inputMode="numeric"
                    value={price}
                    onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
                    placeholder="Contoh: 2000000"
                  />
                </Field>
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <section className="rounded-xl border bg-card p-5 shadow-card sm:p-6">
            <StepTitle number={3} title="Perbandingan harga" />

            {target && hasil ? (
              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate font-semibold">{target.name}</span>
                    <span className="shrink-0 font-extrabold">{formatRupiah(target.price)}</span>
                  </div>
                  <div className="mt-1.5 h-3 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(target.price / terbesar) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="truncate font-semibold">{name.trim() || "Barang Anda"}</span>
                    <span className="shrink-0 font-extrabold">{formatRupiah(offerPrice)}</span>
                  </div>
                  <div className="mt-1.5 h-3 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-success"
                      style={{ width: `${(offerPrice / terbesar) * 100}%` }}
                    />
                  </div>
                </div>

                {hasil.perluTambah ? (
                  <div className="rounded-lg bg-warning-soft p-4">
                    <p className="text-xs font-semibold text-warning-strong uppercase">
                      Selisih harga
                    </p>
                    <p className="text-2xl font-extrabold text-warning-strong" data-testid="selisih">
                      {formatRupiah(hasil.tambahanUang)}
                    </p>
                    <p className="mt-1 text-sm text-warning-strong">
                      Nilai barang Anda lebih rendah. Anda perlu menambah uang sebesar selisih ini.
                    </p>
                    <label className="mt-3 flex items-start gap-2.5 text-sm font-semibold text-foreground">
                      <input
                        type="checkbox"
                        checked={setuju}
                        onChange={(e) => {
                          setSetuju(e.target.checked);
                          setErrors(({ setuju: _, ...rest }) => rest);
                        }}
                        className="mt-0.5 size-4 accent-success"
                      />
                      Saya setuju menambah uang {formatRupiah(hasil.tambahanUang)}
                    </label>
                    {errors.setuju ? (
                      <p role="alert" className="mt-2 text-xs font-medium text-destructive">
                        {errors.setuju}
                      </p>
                    ) : null}
                  </div>
                ) : (
                  <div className="rounded-lg bg-success-soft p-4">
                    <p className="flex items-center gap-2 text-sm font-bold text-success-strong">
                      <CircleCheck className="size-5" aria-hidden="true" />
                      Tidak perlu menambah uang
                    </p>
                    <p className="mt-1 text-sm text-success-strong" data-testid="selisih">
                      {hasil.kelebihan > 0
                        ? `Nilai barang Anda lebih tinggi ${formatRupiah(hasil.kelebihan)} dari produk incaran.`
                        : "Nilai kedua barang setara."}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="mt-4 flex gap-2 rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Pilih produk incaran dan isi perkiraan harga barang Anda untuk melihat selisihnya.
              </p>
            )}

            <Button type="submit" variant="success" size="lg" className="mt-5 w-full">
              <Send aria-hidden="true" />
              Kirim Permintaan Tukar Tambah
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              Permintaan diperiksa Admin.{" "}
              {user?.role === "client" ? (
                <Link to="/akun/tukar-tambah" className="font-semibold text-primary hover:underline">
                  Lihat status permintaan
                </Link>
              ) : (
                <Link to="/login" className="font-semibold text-primary hover:underline">
                  Login untuk mengirim
                </Link>
              )}
            </p>
          </section>
        </aside>
      </form>
    </SiteLayout>
  );
}
