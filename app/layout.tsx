import type { Metadata, Viewport } from "next";
import { Poppins, Sacramento } from "next/font/google";
import { Analytics } from "@vercel/analytics/next"

import "./globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

const sacramento = Sacramento({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-sacramento",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Muttakin Rahman - Full Stack MERN Developer",
  description: "A passionate Full Stack MERN Developer with expertise in MongoDB, Express.js, React, and Node.js. Building scalable web applications and solving complex engineering challenges.",
  keywords: [
    "Muttakin Rahman",
    "Software Engineer",
    "Full Stack Developer",
    "MERN Stack Developer",
    "Frontend Developer",
    "Backend Developer",
    "React Developer",
    "Next.js Developer",
    "Portfolio",
  ],
  authors: [{ name: "Muttakin Rahman" }],
  creator: "Muttakin Rahman",
  publisher: "Muttakin Rahman",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ibiimemon.com",
    title: "Muttakin Rahman - Full Stack MERN Developer",
    description: "Full Stack MERN Developer building scalable web applications.",
    siteName: "Muttakin Rahman Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muttakin Rahman - Full Stack MERN Developer",
    description: "Full Stack MERN Developer focusing on performance and scalability.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="canonical" href="https://ibiimemon.com" />
      </head>
      <body
        className={`${poppins.variable} ${sacramento.variable} font-sans antialiased`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
