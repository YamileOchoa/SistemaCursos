import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "EduBlue LMS";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Aprende a tu ritmo`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Plataforma educativa para publicar cursos, inscribirte y hacer seguimiento de tu avance en cada lección.",
  keywords: ["LMS", "cursos online", "plataforma educativa", "e-learning", SITE_NAME],
  authors: [{ name: SITE_NAME }],
  openGraph: {
    title: `${SITE_NAME} — Aprende a tu ritmo`,
    description:
      "Publica cursos, inscríbete y sigue tu avance lección a lección.",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "es_PE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — Aprende a tu ritmo`,
    description:
      "Publica cursos, inscríbete y sigue tu avance lección a lección.",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="flex min-h-screen flex-col bg-cloud font-sans antialiased">
        <AuthProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
