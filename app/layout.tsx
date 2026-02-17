import type { Metadata } from "next";
import { Inter, Lexend, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Primary typeface — geometric precision, excellent screen rendering
const inter = Inter({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

// Body typeface — high readability for descriptions and body text
const lexend = Lexend({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-body",
  weight: ["400", "500"],
});

// Monospace — product codes, technical specifications
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://bigkidstore.vn"),
  title: {
    default: "Big Kid Store | 3D Printing Studio — Art Toys & Custom Bike Parts",
    template: "%s | Big Kid Store",
  },
  description:
    "Big Kid Store — 3D Printing Studio chuyên Art Toys, Custom Bike Parts, và trang trí nội thất. Hiện thực hóa ý tưởng của bạn với công nghệ in 3D chuyên nghiệp.",
  keywords: [
    "3D Printing Studio",
    "Art Toys",
    "Custom Bike Parts",
    "custom 3D printing",
    "in 3D",
    "phụ kiện xe máy",
    "trang trí nội thất",
    "zen decor",
    "JDM accessories",
    "Big Kid Store",
    "Custom Lab",
    "Ganesha",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    title: "Big Kid Store — 3D Printing Studio",
    description:
      "Art Toys, Custom Bike Parts & Zen Decor — Hiện thực hóa ý tưởng với công nghệ in 3D chuyên nghiệp.",
    type: "website",
    siteName: "Big Kid Store",
    locale: "vi_VN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${inter.variable} ${lexend.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
