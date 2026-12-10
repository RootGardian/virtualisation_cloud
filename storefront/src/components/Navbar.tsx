"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Search, ShoppingBag, Menu, X, Globe, User, Heart } from "lucide-react"
import { useCart } from "@/context/cart-context"
import { useWishlist } from "@/context/wishlist-context"
import { BrandLogo } from "@/components/BrandLogo"
import { SearchModal } from "@/components/SearchModal"

const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/products", label: "Catalogue" },
  { href: "/collections", label: "Collections" },
  { href: "/products?q=coffret", label: "Coffrets & Cadeaux" },
  { href: "/notre-maison", label: "Notre Maison" },
]

export function Navbar() {
  const router = useRouter()
  const { itemCount, openDrawer, regions, region, setRegionId } = useCart()
  const { wishlistIds } = useWishlist()
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <>
      {/* En-tête principal */}
      <header className="sticky top-0 z-40 border-b border-brand-gold/30 bg-brand-cream/92 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link href="/" aria-label="SHAKÛR ÉPICERIE — Accueil" className="shrink-0">
            <BrandLogo size="md" />
          </Link>

          {/* Navigation Desktop */}
          <nav className="hidden items-center gap-8 text-[15px] font-medium text-brand-ink/85 xl:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="nav-link py-1 tracking-wide transition-colors hover:text-brand-mahogany"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions droite */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Recherche */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Ouvrir la recherche"
              className="rounded-full border border-brand-gold/30 p-2.5 text-brand-taupe transition hover:border-brand-mahogany hover:text-brand-mahogany"
            >
              <Search className="h-4 w-4" />
            </button>

            {/* Sélecteur de région / devise */}
            {regions.length > 0 && (
              <div className="hidden items-center gap-1.5 rounded-full border border-brand-gold/30 bg-white/70 px-3 py-2 text-xs text-brand-taupe md:flex">
                <Globe className="h-3.5 w-3.5 text-brand-gold" />
                <select
                  aria-label="Choisir la région et la devise"
                  value={region?.id || ""}
                  onChange={(e) => {
                    setRegionId(e.target.value)
                    router.refresh()
                  }}
                  className="max-w-28 bg-transparent font-medium text-brand-ink focus:outline-none"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.currency_code?.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Favoris */}
            <Link
              href="/favoris"
              aria-label="Mes favoris"
              className="relative hidden rounded-full border border-brand-gold/30 p-2.5 text-brand-taupe transition hover:border-brand-mahogany hover:text-brand-mahogany sm:flex"
            >
              <Heart className="h-4 w-4" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-mahogany px-1 text-[10px] font-semibold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Compte client */}
            <Link
              href="/account"
              aria-label="Compte client"
              className="hidden rounded-full border border-brand-gold/30 p-2.5 text-brand-taupe transition hover:border-brand-mahogany hover:text-brand-mahogany sm:flex"
            >
              <User className="h-4 w-4" />
            </Link>

            {/* Panier */}
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Ouvrir le panier"
              className="relative flex items-center gap-2 rounded-full border border-brand-gold/40 bg-white px-4 py-2 text-xs font-medium text-brand-ink transition hover:border-brand-mahogany hover:text-brand-mahogany"
            >
              <ShoppingBag className="h-4 w-4 text-brand-mahogany" />
              <span className="hidden lg:inline">Panier</span>
              {itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1.5 text-[13px] font-semibold text-white">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Menu mobile */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menu"
              className="rounded-lg border border-brand-gold/30 p-2.5 text-brand-ink xl:hidden"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Menu Mobile */}
        {mobileMenuOpen && (
          <div className="border-t border-brand-gold/20 bg-brand-cream px-4 py-5 xl:hidden">
            <nav className="flex flex-col gap-1 text-sm font-medium text-brand-ink">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 transition hover:bg-brand-parchemin hover:text-brand-mahogany"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            {regions.length > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-lg border border-brand-gold/30 bg-white px-3 py-2.5 text-xs text-brand-taupe">
                <Globe className="h-4 w-4 text-brand-gold" />
                <select
                  aria-label="Choisir la région et la devise"
                  value={region?.id || ""}
                  onChange={(e) => {
                    setRegionId(e.target.value)
                    router.refresh()
                  }}
                  className="flex-1 bg-transparent font-medium text-brand-ink focus:outline-none"
                >
                  {regions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.currency_code?.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        )}
      </header>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
