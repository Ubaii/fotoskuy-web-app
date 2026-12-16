import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { PreferencesProvider } from "@/features/preferences/context/PreferencesProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Fotoskuy — Photobooth online", template: "%s · Fotoskuy" },
  description:
    "Fotoskuy adalah photobooth web untuk membuat strip foto dari browser: pilih bingkai, jepret, atur efek, lalu simpan.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// Terapkan tema tersimpan sebelum React hydrate supaya tidak berkedip.
const themeScript = `(function(){try{var t=localStorage.getItem('fotoskuy.theme');var d=document.documentElement;if(t==='light'||t==='dark'){d.dataset.theme=t;}if(t==='dark'){d.classList.add('dark');}}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="font-sans antialiased">
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
