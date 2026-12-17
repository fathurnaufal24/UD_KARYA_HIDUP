import FormTransaksi from "./FormTransaksi";

export default function Baru() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-3xl font-bold text-leaf-800">Catat Penjualan</h1>
      <p className="mb-6 mt-1 text-gray-600">Masukkan hasil timbangan tiap karung, total kg dan harga dihitung otomatis.</p>
      <FormTransaksi />
    </div>
  );
}
