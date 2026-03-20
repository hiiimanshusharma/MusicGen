import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0a0a0f",
};

export const metadata: Metadata = {
  title: "MusicGen - Turn Your Story Into a Song",
  description:
    "Create fully personalized AI-generated songs for life's special moments. Choose your occasion, tell your story, and receive a professional custom song.",
  keywords: [
    "AI song generator",
    "custom song",
    "personalized music",
    "wedding song",
    "birthday song",
    "romantic song",
  ],
  // Open Graph (T082)
  openGraph: {
    title: "MusicGen - Turn Your Story Into a Song",
    description:
      "Create fully personalized AI-generated songs. Choose from 70+ occasions, share your story, and get a professional custom song in minutes.",
    siteName: "MusicGen",
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "MusicGen — AI Custom Song Generator",
      },
    ],
  },
  // Twitter Card (T082)
  twitter: {
    card: "summary_large_image",
    title: "MusicGen - Turn Your Story Into a Song",
    description:
      "AI-generated personalized songs for every occasion. Wedding, birthday, friendship — create yours now.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="antialiased">{children}</body>
    </html>
  );
}

