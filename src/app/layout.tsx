import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { headers } from "next/headers";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Taskly — Finn håndverker eller legg ut jobb",
  description:
    "Norges markedsplass for håndverkstjenester. Legg ut en jobb og motta anbud fra kvalifiserte håndverkere.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html lang="no">
      <body className={`${jakarta.variable} antialiased`}>
        <NuqsAdapter>
          {!isAdmin && <Header />}
          {isAdmin ? children : <main className="min-h-[calc(100vh-72px)]">{children}</main>}
          {!isAdmin && <Footer />}
          <Toaster />
        </NuqsAdapter>
      </body>
    </html>
  );
}
