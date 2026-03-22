export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-rosa-600 to-roxo-700 text-white py-12 mt-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="font-display text-2xl mb-3">🍬 DocesFestival</h3>
            <p className="text-rosa-100 text-sm leading-relaxed">
              Doces e salgados artesanais feitos com amor pelos alunos da ETEC.
              Cada mordida é uma festa! 🎉
            </p>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">🔗 Links</h4>
            <ul className="space-y-2 text-rosa-100">
              <li><a href="/" className="hover:text-white transition-colors">Início</a></li>
              <li><a href="/catalogo" className="hover:text-white transition-colors">Catálogo</a></li>
              <li><a href="/pedidos" className="hover:text-white transition-colors">Meus Pedidos</a></li>
              <li><a href="/contato" className="hover:text-white transition-colors">Fale Conosco</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-4">📞 Contato</h4>
            <ul className="space-y-2 text-rosa-100 text-sm">
              <li>📍 ETEC - São Paulo, SP</li>
              <li>📱 WhatsApp: (11) 99999-9999</li>
              <li>📧 docesfestival@etec.sp.gov.br</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-rosa-400/50 pt-6 text-center text-rosa-200 text-sm">
          <p>© 2024 DocesFestival ETEC • Feito com 💖 pelos alunos</p>
        </div>
      </div>
    </footer>
  );
}