import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Outfit } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/header";
import { HeaderSpacer } from "@/components/header-spacer";
import { Footer } from "@/components/footer";
import { LayoutChrome } from "@/components/layout-chrome";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Taskly — Finn håndverker eller legg ut jobb",
  description:
    "Norges markedsplass for håndverkstjenester. Legg ut en jobb og motta anbud fra kvalifiserte håndverkere.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="no">
      <body className={`${jakarta.variable} ${outfit.variable} antialiased`}>
        <NuqsAdapter>
          <LayoutChrome>
            <Header />
          </LayoutChrome>
          <HeaderSpacer />
          <main className="min-h-[calc(100vh-72px)]">{children}</main>
          <LayoutChrome>
            <Footer />
          </LayoutChrome>
          <Toaster />
        </NuqsAdapter>
      </body>
    </html>
  );
}
