import { site } from "@/lib/site";

export default function TombolMarketplace() {
  return (
    <div className="flex flex-col justify-center gap-3 sm:flex-row">
      <a
        href={site.shopee}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-orange-500 px-7 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
      >
        Beli di Shopee
      </a>
      <a
        href={site.tokopedia}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-leaf-600 px-7 py-3 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-leaf-700"
      >
        Beli di Tokopedia
      </a>
    </div>
  );
}
