import type { Metadata } from "next";
import { Geist_Mono, Public_Sans, Oxanium } from "next/font/google";
import { cn } from "cn";
import { TooltipProvider } from "@/components/ui/tooltip";
import { commonCopy } from "@/shared/copy/copy";
import { QueryProvider } from "@/providers/query-provider";
import "./globals.css";

const publicSans = Public_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const oxaniumHeading = Oxanium({
  variable: "--font-heading",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Propuestas",
  description: "Cotizador de propuestas por horas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={cn(
        publicSans.variable,
        oxaniumHeading.variable,
        geistMono.variable,
        "h-full antialiased",
      )}
    >
      <body className="h-full min-h-svh overflow-hidden">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
        >
          {commonCopy.skipToContent}
        </a>
        <QueryProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
