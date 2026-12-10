import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { publicEnv } from "@/lib/env";
import "@fontsource-variable/jost/wght.css";
import "@fontsource-variable/bodoni-moda/wght.css";
import "./globals.css";

const siteDescription =
  "Brasil Orquestral: um guia de referência para performance de repertório brasileiro para orquestra";

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL ?? "https://obras.maestrothiagosantos.com.br"),
  title: "Brasil Orquestral",
  description: siteDescription,
  // Text shown when the link is shared (WhatsApp, redes sociais).
  openGraph: { title: "Brasil Orquestral", description: siteDescription, siteName: "Brasil Orquestral", locale: "pt_BR", type: "website" },
  twitter: { card: "summary", title: "Brasil Orquestral", description: siteDescription },
  // Fase de testes: o site é acessado só por link e não deve aparecer em buscadores.
  // Não bloquear no robots.txt: o buscador precisa ler esta marca para tirar as páginas já indexadas.
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 py-8 md:px-8 md:py-10">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
