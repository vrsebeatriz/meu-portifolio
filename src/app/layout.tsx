import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./globals.css";
import Cursor from "@/components/Cursor";
import { PreferencesProvider, themeBootScript } from "@/components/Preferences";

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Ana Beatriz — Engenheira de software",
  description:
    "Portfólio de Ana Beatriz Araújo Silva: desenvolvedora full stack, bacharela em Ciência da Computação pela UERN, com foco em segurança de aplicações e IA.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className={sans.variable}>
        <PreferencesProvider>
          {children}
          <Cursor />
        </PreferencesProvider>
      </body>
    </html>
  );
}
