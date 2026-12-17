import { describe, expect, it } from "vitest";

import { cariPengguna, halamanAwal } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import { SEED } from "@/lib/seed";
import { hitungSelisih } from "@/lib/trade";

describe("selisih harga tukar tambah", () => {
  it("meminta tambahan uang sebesar selisih bila barang pengguna lebih murah", () => {
    // iPhone 12 Rp5.000.000 ditukar dengan Samsung Galaxy Rp2.500.000
    expect(hitungSelisih(5_000_000, 2_500_000)).toEqual({
      selisih: 2_500_000,
      tambahanUang: 2_500_000,
      perluTambah: true,
      kelebihan: 0,
    });
  });

  it("tidak meminta tambahan uang bila barang pengguna setara atau lebih mahal", () => {
    expect(hitungSelisih(350_000, 350_000).perluTambah).toBe(false);
    expect(hitungSelisih(350_000, 400_000)).toMatchObject({
      tambahanUang: 0,
      perluTambah: false,
      kelebihan: 50_000,
    });
  });
});

describe("akun demo", () => {
  it("admin@tukarmart.com / admin123 masuk ke dashboard Admin", () => {
    const user = cariPengguna(SEED.users, "admin@tukarmart.com", "admin123");
    expect(user?.role).toBe("admin");
    expect(halamanAwal("admin")).toBe("/admin");
  });

  it("client@tukarmart.com / client123 masuk ke dashboard Client", () => {
    const user = cariPengguna(SEED.users, "client@tukarmart.com", "client123");
    expect(user?.role).toBe("client");
    expect(halamanAwal("client")).toBe("/akun");
  });

  it("menolak password yang salah", () => {
    expect(cariPengguna(SEED.users, "admin@tukarmart.com", "salah123")).toBeNull();
  });
});

describe("data contoh", () => {
  it("memuat harga produk sesuai brief", () => {
    const harga = Object.fromEntries(SEED.products.map((p) => [p.name, formatRupiah(p.price)]));
    expect(harga).toMatchObject({
      "Laptop ASUS VivoBook": "Rp5.500.000",
      "Smartphone Samsung Galaxy": "Rp2.500.000",
      "iPhone 12": "Rp5.000.000",
      "Keyboard Mechanical": "Rp350.000",
      "Headphone Bluetooth": "Rp250.000",
      "Sepatu Sneakers": "Rp400.000",
      "Jam Tangan Digital": "Rp200.000",
      "Sepeda Gunung": "Rp1.500.000",
    });
  });
});
