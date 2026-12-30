import type { Metadata } from "next";
import { Courier_Prime, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Footer } from "@/components/footer";
import { Nav } from "@/components/nav";
import { SessionProvider } from "@/components/session-provider";
import "./globals.css";

// adjustFontFallback: false evita que Arial se cuele antes de los fallbacks del
// tema en los símbolos que estas fuentes no tienen (▶, ◆, ▣…).
//
// Press Start 2P es local (subconjunto latino de Google Fonts para Windows):
// next/font/google descarga la versión sin hinting, que en Windows dibuja el
// texto ~1px desplazado respecto a la plantilla.
const pressStart = localFont({
  src: "./fonts/press-start-2p-latin.woff2",
  variable: "--font-press-start",
  weight: "400",
  style: "normal",
  adjustFontFallback: false,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  adjustFontFallback: false,
});

// Solo es fallback de JetBrains Mono: no se precarga.
const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
  subsets: ["latin"],
  adjustFontFallback: false,
  preload: false,
});

export const metadata: Metadata = {
  title: "Arcade Vault · Portal Retro",
  description:
    "Plataforma para jugar online y competir por la mayor cantidad de puntos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${pressStart.variable} ${jetbrainsMono.variable} ${courierPrime.variable}`}
    >
      <body>
        <div className="av-bg" />
        <div className="av-noise" />
        <div id="root">
          <SessionProvider>
            <Nav />
            <main className="av-main">{children}</main>
            <Footer />
          </SessionProvider>
        </div>
      </body>
    </html>
  );
}
