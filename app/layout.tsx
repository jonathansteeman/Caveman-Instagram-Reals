import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Caveman Reels — Instagram Reels Generator",
  description: "Generate Instagram Reels from script using Claude AI + Higgsfield video models",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cave-bg text-cave-text antialiased">
        {children}
      </body>
    </html>
  );
}
