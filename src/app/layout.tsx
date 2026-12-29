import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { NgrokWarning } from "@/components/NgrokWarning";
import { brand } from "@/lib/brand";
import "./globals.css";

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${brand.name} — Scripts para FiveM`,
    template: `%s · ${brand.name}`,
  },
  description:
    "Scripts y sistemas para ESX, QBCore y Qbox. Compra segura, entrega inmediata y actualizaciones gratuitas.",
  icons: {
    icon: brand.assets.perfil,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${body.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NgrokWarning />
        <Suspense fallback={<header className="site-header" />}>
          <Header />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
