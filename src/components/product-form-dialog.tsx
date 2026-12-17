import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PRODUCT_IMAGES } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { CATEGORIES, type Category, type Condition, type Product } from "@/lib/types";
import { cn } from "@/lib/utils";

import { Field, selectClass } from "./bits";

type Errors = Partial<Record<"name" | "price" | "description", string>>;

function ProductForm({ product, onDone }: { product: Product | null; onDone: () => void }) {
  const { saveProduct } = useApp();
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<Category>(product?.category ?? "Elektronik");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [condition, setCondition] = useState<Condition>(product?.condition ?? "Bekas");
  const [description, setDescription] = useState(product?.description ?? "");
  const [image, setImage] = useState<string>(product?.image ?? PRODUCT_IMAGES[0].key);
  const [available, setAvailable] = useState(product?.available ?? true);
  const [errors, setErrors] = useState<Errors>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Errors = {};
    const priceNumber = Number(price);
    if (name.trim().length < 3) next.name = "Nama produk minimal 3 karakter.";
    if (!price.trim() || !Number.isFinite(priceNumber) || priceNumber < 1000)
      next.price = "Harga minimal Rp1.000 dan hanya berisi angka.";
    if (description.trim().length < 10) next.description = "Deskripsi minimal 10 karakter.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    saveProduct(
      {
        name: name.trim(),
        category,
        price: Math.round(priceNumber),
        condition,
        description: description.trim(),
        image,
        available,
      },
      product?.id,
    );
    toast.success(product ? "Perubahan produk disimpan." : "Produk baru ditambahkan.");
    onDone();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Field id="pf-name" label="Nama produk" error={errors.name}>
        <Input
          id="pf-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Contoh: Kamera Mirrorless"
          maxLength={80}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pf-category" label="Kategori">
          <select
            id="pf-category"
            className={selectClass}
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field id="pf-condition" label="Kondisi">
          <select
            id="pf-condition"
            className={selectClass}
            value={condition}
            onChange={(e) => setCondition(e.target.value as Condition)}
          >
            <option>Baru</option>
            <option>Bekas</option>
          </select>
        </Field>
      </div>

      <Field id="pf-price" label="Harga (Rp)" error={errors.price}>
        <Input
          id="pf-price"
          inputMode="numeric"
          value={price}
          onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))}
          placeholder="Contoh: 750000"
        />
      </Field>

      <Field id="pf-description" label="Deskripsi" error={errors.description}>
        <Textarea
          id="pf-description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan spesifikasi dan kondisi barang."
          maxLength={400}
        />
      </Field>

      <fieldset>
        <legend className="text-sm font-semibold">Gambar produk</legend>
        <div className="mt-2 grid grid-cols-5 gap-2">
          {PRODUCT_IMAGES.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setImage(item.key)}
              aria-label={`Pilih gambar ${item.label}`}
              aria-pressed={image === item.key}
              className={cn(
                "aspect-square cursor-pointer overflow-hidden rounded-lg border-2 transition-colors",
                image === item.key ? "border-success" : "border-transparent hover:border-input",
              )}
            >
              <img src={item.url} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2.5 text-sm font-medium">
        <input
          type="checkbox"
          checked={available}
          onChange={(e) => setAvailable(e.target.checked)}
          className="size-4 accent-success"
        />
        Produk tersedia untuk dibeli atau ditukar
      </label>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onDone}>
          Batal
        </Button>
        <Button type="submit">{product ? "Simpan Perubahan" : "Tambah Produk"}</Button>
      </DialogFooter>
    </form>
  );
}

export function ProductFormDialog({
  open,
  product,
  onClose,
}: {
  open: boolean;
  product: Product | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{product ? "Edit Produk" : "Tambah Produk"}</DialogTitle>
          <DialogDescription>
            {product
              ? "Perbarui informasi produk lalu simpan."
              : "Isi informasi produk yang ingin dijual atau ditukar."}
          </DialogDescription>
        </DialogHeader>
        {open ? <ProductForm key={product?.id ?? "baru"} product={product} onDone={onClose} /> : null}
      </DialogContent>
    </Dialog>
  );
}
