import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "Builder Grid | Toronto Tech Week",
  description:
    "A living internet canvas of builders, startups, and projects from Toronto Tech Week.",
  openGraph: {
    title: "Builder Grid",
    description:
      "A living internet canvas of builders, startups, and projects from Toronto Tech Week.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
