import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DaftarForm from "@/app/components/DaftarForm";
import { safeNextPath, sesiSaatIni } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Daftar Akun",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DaftarPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const sp = await searchParams;
  const next = safeNextPath(sp.next);
  const sesi = await sesiSaatIni();

  if (sesi) {
    if (sesi.role === "admin") redirect("/admin");
    redirect(next && !next.startsWith("/admin") ? next : "/");
  }

  return <DaftarForm next={next} />;
}
