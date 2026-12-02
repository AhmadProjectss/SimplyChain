import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "SimplyChain: crypto, made simple", template: "%s · SimplyChain" },
  description:
    "Understand what crypto projects actually do, whether they are really used, and how they compare, in plain language.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
