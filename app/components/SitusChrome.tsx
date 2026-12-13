"use client";

import { usePathname } from "next/navigation";

// Sembunyikan navbar/footer/chatbot website di area /admin.
export default function SitusChrome({
  atas,
  bawah,
  children,
}: {
  atas: React.ReactNode;
  bawah: React.ReactNode;
  children: React.ReactNode;
}) {
  const admin = usePathname().startsWith("/admin");
  if (admin) return <div className="flex-1">{children}</div>;
  return (
    <>
      {atas}
      <div className="flex-1">{children}</div>
      {bawah}
    </>
  );
}
