import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      <body className={`${inter.variable} antialiased`}>
        <Header />
        <main className="min-h-[calc(100vh-64px)]">{children}</main>
        <Footer />
        <Toaster />
      </body>
    </html>
  );
}
