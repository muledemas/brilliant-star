import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brilliant Stars",
  description: "Center and parent portal",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
