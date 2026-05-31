import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Google Flow - Custom UI",
  description: "Custom UI for AI Image Generation",
};
import Navigation from "@/components/Navigation";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-textMain">
        <Navigation />
        {children}
      </body>
    </html>
  );
}
