import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/app/components/LoginForm";
import { safeNextPath, sesiSaatIni } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Masuk Akun",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function PublicLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const next = safeNextPath(sp.next);
  const sesi = await sesiSaatIni();

  if (sesi) {
    if (sesi.role === "admin") {
      redirect(next && next.startsWith("/admin") ? next : "/admin");
    }
    redirect(next && !next.startsWith("/admin") ? next : "/");
  }

  const pesanInfo =
    next && next.startsWith("/pesan")
      ? "Silakan masuk atau daftar akun terlebih dahulu untuk melanjutkan pemesanan."
      : undefined;

  return <LoginForm next={next} pesanInfo={pesanInfo} />;
}
