import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, Noto_Music } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["500", "700", "800"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });
const music = Noto_Music({ variable: "--font-music", weight: "400", subsets: ["music"] });

export const metadata: Metadata = {
  title: { default: "Saxofón Paso a Paso", template: "%s · Saxofón Paso a Paso" },
  description: "Learn the saxophone with Spanish note names (Do, Re, Mi…), an animated 3D saxophone that shows every fingering, songs ordered by difficulty, and your own sheet music.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${music.variable}`}>
      <body>
        <Header />
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
