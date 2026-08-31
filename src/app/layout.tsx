import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "Quantitative Aptitude — Chapter-wise Reference",
  description:
    "Comprehensive chapter-wise quantitative aptitude reference with formulas, solved examples, and practice questions with answer reveals.",
  keywords: [
    "quantitative aptitude",
    "arithmetic",
    "data interpretation",
    "competitive exams",
    "formulas",
    "practice questions",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
