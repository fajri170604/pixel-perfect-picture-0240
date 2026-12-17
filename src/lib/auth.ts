import type { Role, User } from "./types";

/** Cocokkan email (tanpa membedakan huruf besar/kecil) dan password dengan daftar pengguna. */
export function cariPengguna(users: User[], email: string, password: string): User | null {
  const target = email.trim().toLowerCase();
  return users.find((u) => u.email.toLowerCase() === target && u.password === password) ?? null;
}

/** Halaman tujuan setelah login, sesuai jenis akun. */
export function halamanAwal(role: Role): "/admin" | "/akun" {
  return role === "admin" ? "/admin" : "/akun";
}
