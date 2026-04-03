import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CatalogContent } from "@/components/loja/CatalogContent";
import { CartDrawer } from "@/components/loja/CartDrawer";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic'

async function getProdutos() {
  return await prisma.product.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
}

export default async function CatalogoPage() {
  const produtos = await getProdutos();

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-rosa-50 via-white to-roxo-50">
        <div className="bg-gradient-to-r from-rosa-500 via-rosa-700 to-roxo-700 text-white py-12 text-center">
          <h1 className="font-display text-4xl md:text-5xl mb-3">
            🍬 Nosso Catálogo
          </h1>
          <p className="text-white/90 text-lg">
            {produtos.length} delícias esperando por você!
          </p>
        </div>

        <div className="container mx-auto px-4 py-8">
          <CatalogContent produtos={JSON.parse(JSON.stringify(produtos))} />
        </div>
      </main>
      <CartDrawer />
      <Footer />
    </>
  );
}