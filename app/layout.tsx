import type { Metadata } from "next";
import { Nunito, Pacifico } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const pacifico = Pacifico({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "🍬 DocesFestival ETEC",
  description: "Os melhores doces e salgados para sua festa!",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${pacifico.variable} ${nunito.variable}`}>
      <body className="font-body bg-white antialiased">
        {children}
        <Toaster />
      </body>
    </html>
  );
}