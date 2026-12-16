import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Libre_Franklin, Noto_Music } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";
import { Clarity } from "@/components/clarity";

const display = Big_Shoulders({ variable: "--font-display", subsets: ["latin"], weight: ["800", "900"] });
const body = Libre_Franklin({ variable: "--font-body", subsets: ["latin"] });
const music = Noto_Music({ variable: "--font-music", weight: "400", subsets: ["music"] });

export const metadata: Metadata = {
  title: { default: "Saxofón Paso a Paso", template: "%s · Saxofón Paso a Paso" },
  description: "Aprendé a tocar el saxo con las notas Do, Re, Mi…, un saxo animado en 3D que muestra cada digitación, canciones ordenadas por dificultad y tus propias partituras.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#1B1A17" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable} ${music.variable}`}>
      <body>
        <a className="skip" href="#contenido">Saltar al contenido</a>
        <Header />
        <main id="contenido" className="wrap">{children}</main>
        <Clarity />
      </body>
    </html>
  );
}
