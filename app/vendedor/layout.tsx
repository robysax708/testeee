import { VendedorSidebar } from "@/components/vendedor/VendedorSidebar";

export default function VendedorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <VendedorSidebar userName="Vendedor" />
      <main className="flex-1 md:ml-64 p-6">{children}</main>
    </div>
  );
}