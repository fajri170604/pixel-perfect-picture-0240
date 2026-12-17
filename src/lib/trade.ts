export interface Selisih {
  /** Harga barang yang diinginkan dikurangi perkiraan harga barang pengguna. */
  selisih: number;
  /** Uang yang harus ditambahkan pengguna; 0 bila barangnya setara atau lebih mahal. */
  tambahanUang: number;
  perluTambah: boolean;
  /** Kelebihan nilai barang pengguna; 0 bila barangnya lebih murah. */
  kelebihan: number;
}

export function hitungSelisih(hargaTarget: number, hargaBarang: number): Selisih {
  const selisih = hargaTarget - hargaBarang;
  return {
    selisih,
    tambahanUang: Math.max(0, selisih),
    perluTambah: selisih > 0,
    kelebihan: Math.max(0, -selisih),
  };
}
