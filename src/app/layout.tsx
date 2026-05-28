import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Navbar } from "@/components/layout/navbar";
import { AuthProvider } from "@/context/auth-context";
import { AuthModal } from "@/components/auth/auth-modal";
import { LoginRequiredDialog } from "@/components/auth/login-required-dialog";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const viewport = {
  themeColor: "#0d0c15",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Saathi AI | AI-Powered Digital Inclusion for Bharat",
  description: "Saathi AI helps citizens discover government schemes, scholarships, jobs, and welfare opportunities through multilingual AI assistance.",
  keywords: ["Saathi AI", "Digital Inclusion", "Bharat", "Government Schemes", "Scholarships", "Welfare Assistance", "Multilingual AI", "Accessibility"],
  authors: [{ name: "Saathi AI Team" }],
  creator: "Saathi AI",
  publisher: "Saathi AI",
  metadataBase: new URL("https://saathi-ai.vercel.app"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Saathi AI — AI-Powered Public Assistance Platform",
    description: "An AI-powered accessibility and public assistance platform designed to simplify opportunities for Bharat.",
    url: "https://saathi-ai.vercel.app",
    siteName: "Saathi AI",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Saathi AI — Digital Inclusion Infrastructure for Bharat",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Saathi AI — AI-Powered Public Assistance Platform",
    description: "An AI-powered accessibility and public assistance platform designed to simplify opportunities for Bharat.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`} suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <AuthProvider>
            <Navbar />
            <main className="min-h-screen flex flex-col">
              {children}
            </main>
            <AuthModal />
            <LoginRequiredDialog />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
