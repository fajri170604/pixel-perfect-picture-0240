const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

/** 5500000 -> "Rp5.500.000". Hand-rolled so server and browser always agree. */
export function formatRupiah(value: number): string {
  const rounded = Math.round(Math.abs(value));
  const digits = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${value < 0 ? "-" : ""}Rp${digits}`;
}

/** "2026-12-05T..." -> "5 Des 2026" (reads the date part, so no timezone drift). */
export function formatTanggal(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  const month = MONTHS[Number(m) - 1] ?? "";
  return `${Number(d)} ${month} ${y ?? ""}`;
}

export function namaBulan(index: number): string {
  return MONTHS[index] ?? "";
}

export function inisial(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
