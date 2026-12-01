import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Estantería · Tu registro personal de lecturas", template: "%s · Estantería" },
  description:
    "Estantería es tu registro personal de lecturas: apunta lo que quieres leer, lo que estás leyendo y lo que ya has terminado, con tu valoración.",
  applicationName: "Estantería",
};

export const viewport: Viewport = {
  // Hex equivalents of the --paper token (light) and --paper (dark) from globals.css.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f3ea" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1b18" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} ${fraunces.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
