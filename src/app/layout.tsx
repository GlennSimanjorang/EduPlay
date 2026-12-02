import type { Metadata } from "next";
import { Grandstander, Lexend } from "next/font/google";
import "./globals.css";

const grandstander = Grandstander({
  variable: "--font-grandstander",
  subsets: ["latin"],
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Superlative Relay | Drag & Drop Podium Game",
  description:
    "Interactive Grade 5 English educational game for learning Comparative & Superlative Adjectives through turn-based relay competition.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${grandstander.variable} ${lexend.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
