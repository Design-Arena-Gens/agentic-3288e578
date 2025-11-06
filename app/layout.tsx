import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseCanvas",
  description: "AR-inspired beat collage maker with remix community"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
