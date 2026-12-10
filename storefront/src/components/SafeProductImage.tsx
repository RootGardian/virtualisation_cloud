"use client"

import { useState } from "react"
import Image from "next/image"
import { FleurDeLis } from "@/components/Ornaments"

interface SafeProductImageProps {
  src?: string | null
  alt: string
  fill?: boolean
  width?: number
  height?: number
  sizes?: string
  priority?: boolean
  className?: string
}

/**
 * Image produit « sécurisée » : affiche un emblème botanique doré sur fond
 * crème (jamais d'icône d'image cassée) si la source est absente ou en erreur
 * réseau. À utiliser pour toutes les vignettes et galeries produit.
 */
function BrandFallback({
  className = "",
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 bg-brand-cream text-center ${className}`}
    >
      <FleurDeLis
        className={compact ? "h-6 w-6 text-brand-gold/45" : "h-10 w-10 text-brand-gold/45"}
      />
      {!compact && (
        <>
          <span className="mt-1 font-cinzel text-[12px] font-semibold tracking-[0.32em] text-brand-gold/70 uppercase">
            SHAKÛR
          </span>
          <span className="text-[11px] font-medium tracking-[0.24em] text-brand-taupe/50 uppercase">
            Épicerie fine
          </span>
        </>
      )}
    </div>
  )
}

export function SafeProductImage({
  src,
  alt,
  fill,
  width,
  height,
  sizes,
  priority,
  className = "",
}: SafeProductImageProps) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <BrandFallback
        className={fill ? `absolute inset-0 ${className}` : className}
      />
    )
  }

  const shared = {
    src,
    alt,
    sizes,
    priority,
    className,
    onError: () => setFailed(true),
  }

  if (fill) {
    return <Image {...shared} fill />
  }
  return <Image {...shared} width={width || 800} height={height || 800} />
}
