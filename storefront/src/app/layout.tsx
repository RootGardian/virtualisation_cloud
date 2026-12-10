import type { Metadata } from "next"
import { Cormorant_Garamond, Cinzel, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"
import { CartProvider } from "@/context/cart-context"
import { AuthProvider } from "@/context/auth-context"
import { ToastProvider } from "@/context/toast-context"
import { WishlistProvider } from "@/context/wishlist-context"
import { Navbar } from "@/components/Navbar"
import { CartDrawer } from "@/components/CartDrawer"
import { Footer } from "@/components/Footer"
import { CookieBanner } from "@/components/CookieBanner"

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif-display",
})

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cinzel-display",
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-body",
})

export const metadata: Metadata = {
  title: "SHAKÛR ÉPICERIE — Épicerie Fine & Saveurs d'Exception",
  description:
    "Maison de haute épicerie fine : épices rares, thés de caractère, miels et douceurs d'artisans passionnés, sélectionnés avec exigence.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="fr"
      className={`${cormorant.variable} ${cinzel.variable} ${jakarta.variable}`}
    >
      <body className="flex min-h-screen flex-col antialiased">
        <ToastProvider>
          <AuthProvider>
            <WishlistProvider>
              <CartProvider>
                <Navbar />
                <CartDrawer />
                <main className="flex-1">{children}</main>
                <Footer />
                <CookieBanner />
              </CartProvider>
            </WishlistProvider>
          </AuthProvider>
        </ToastProvider>
      </body>
    </html>
  )
}
