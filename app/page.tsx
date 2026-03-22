import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroBanner } from "@/components/loja/HeroBanner";
import { ProdutosDestaque } from "@/components/loja/ProdutosDestaque";
import { CartDrawer } from "@/components/loja/CartDrawer";
import prisma from "@/lib/prisma";
import { Reviews } from "@/components/loja/Reviews";

async function getProdutosDestaque() {
  return await prisma.product.findMany({
    where: { active: true },
    orderBy: { sold: "desc" },
    take: 8,
  });
}

export default async function HomePage() {
  const produtos = await getProdutosDestaque();

  return (
    <>
      <Navbar />
      <main className="min-h-screen">
        <HeroBanner />
        <section className="py-16 bg-confetti">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-display text-rosa-600 mb-3">
               🏆 Hall da Fama
              </h2>
              <p className="text-gray-600 font-body text-lg">
                Os favoritos da galera! Corre que acaba rápido 🏃‍♀️
              </p>
            </div>
            <ProdutosDestaque produtos={JSON.parse(JSON.stringify(produtos))} />
          </div>
        </section>
      </main>
            <Reviews />
      <CartDrawer />
      <Footer />
    </>
  );
}