import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HR Workflow Designer - CodeAuto",
  description: "Design and manage HR workflows visually",
  viewport: "width=device-width, initial-scale=1, maximum-scale=5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="antialiased h-full overflow-hidden">
        {children}
      </body>
    </html>
  );
}
