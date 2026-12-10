import Image from "next/image"

interface BrandLogoProps {
  variant?: "light" | "dark"
  size?: "sm" | "md" | "lg"
  withWordmark?: boolean
  className?: string
}

const SIZES = { sm: 38, md: 52, lg: 84 } as const

/**
 * Logo officiel SHAKÛR ÉPICERIE — médaillon (PNG transparent) + signature
 * typographique. Le médaillon est posé sur un disque crème pour rester lisible
 * sur fond sombre (footer, sections acajou).
 */
export function BrandLogo({
  variant = "light",
  size = "md",
  withWordmark = true,
  className = "",
}: BrandLogoProps) {
  const px = SIZES[size]

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full ${
          variant === "dark"
            ? "border border-brand-gold/40 bg-brand-cream"
            : "bg-transparent"
        }`}
        style={{ width: px, height: px }}
      >
        <Image
          src="/shakûr_logo_sans_background.png"
          alt="Emblème SHAKÛR ÉPICERIE"
          fill
          sizes={`${px}px`}
          className="object-contain p-1"
        />
      </span>

      {withWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-serif text-xl font-semibold tracking-[0.14em] ${
              variant === "dark" ? "text-brand-gold-light" : "text-brand-mahogany"
            }`}
          >
            SHAKÛR
          </span>
          <span
            className={`mt-1 font-cinzel text-[11px] font-medium tracking-[0.38em] uppercase ${
              variant === "dark" ? "text-brand-gold" : "text-brand-gold"
            }`}
          >
            É p i c e r i e
          </span>
        </span>
      )}
    </span>
  )
}
