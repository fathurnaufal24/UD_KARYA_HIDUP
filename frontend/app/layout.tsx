import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import TombolWA from "./components/TombolWA";
import Chatbot from "./components/Chatbot";
import SitusChrome from "./components/SitusChrome";
import { site } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `${site.nama} — ${site.tagline}`,
    template: `%s | ${site.nama}`,
  },
  description: site.deskripsi,
  openGraph: {
    title: `${site.nama} — ${site.tagline}`,
    description: site.deskripsi,
    locale: "id_ID",
    type: "website",
    images: ["/hero.jpeg"],
  },
};

export const viewport: Viewport = { themeColor: "#134a26" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${fraunces.variable}`}>
      <body className="antialiased flex flex-col min-h-screen">
        <SitusChrome
          atas={<Navbar />}
          bawah={
            <>
              <Footer />
              <TombolWA />
              <Chatbot />
            </>
          }
        >
          {children}
        </SitusChrome>
      </body>
    </html>
  );
}
