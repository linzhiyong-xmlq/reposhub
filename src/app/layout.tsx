import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Premium Tools Collection",
  description: "A comprehensive collection of powerful online tools designed for speed correctly and efficiency.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
