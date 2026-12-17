import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/app/components/LoginForm";
import { sesiAdmin } from "@/lib/admin/api";

export const metadata: Metadata = {
  title: "Login Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const sesi = await sesiAdmin();
  if (sesi.authenticated) {
    redirect("/admin");
  }
  return <LoginForm modeAdmin />;
}
