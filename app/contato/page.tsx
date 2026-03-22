import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/loja/CartDrawer";
import { ContatoForm } from "@/components/loja/ContatoForm";

export default function ContatoPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-br from-rosa-50 via-white to-roxo-50">
        <div className="bg-gradient-to-r from-rosa-500 via-rosa-700 to-roxo-700 text-white py-12 text-center">
          <h1 className="font-display text-4xl mb-2">💌 Fale Conosco</h1>
          <p className="text-white/80">Sugestões, dúvidas ou parcerias? Estamos aqui!</p>
        </div>
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <ContatoForm />
        </div>
      </main>
      <CartDrawer />
      <Footer />
    </>
  );
}