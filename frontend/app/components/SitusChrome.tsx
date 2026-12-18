"use client";

import { usePathname } from "next/navigation";

// Sembunyikan navbar/footer/chatbot website di area /admin, /login, dan /daftar.
export default function SitusChrome({
  atas,
  bawah,
  children,
}: {
  atas: React.ReactNode;
  bawah: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const tersembunyi =
    pathname.startsWith("/admin") || pathname === "/login" || pathname === "/daftar";
  if (tersembunyi) return <div className="flex-1">{children}</div>;
  return (
    <>
      {atas}
      <div className="flex-1">{children}</div>
      {bawah}
    </>
  );
}
