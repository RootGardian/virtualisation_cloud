/**
 * Ornements SVG sur-mesure de la maison — fleur de lys, gravure botanique,
 * coins ornementaux et médaillon de marque. Chaque composant hérite de la
 * couleur via `currentColor` : on le teinte avec les utilitaires `text-*`.
 */

export function FleurDeLis({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 32"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3c1.6 2 2.4 3.6 2.4 5.3 0 1.6-.8 2.9-2 3.8" />
      <path d="M12 3c-1.6 2-2.4 3.6-2.4 5.3 0 1.6.8 2.9 2 3.8" />
      <path d="M12 12.1c1-.9 1.9-2.3 2.2-4.1.5 2.7.6 4.8 0 7.2l-2.2 4-2.2-4c-.6-2.4-.5-4.5 0-7.2.3 1.8 1.2 3.2 2.2 4.1Z" />
      <path d="M12 19.3v2.9" />
      <path d="M12 22.2c-2.6 1.6-4.4 3.1-5.2 5.3M12 22.2c2.6 1.6 4.4 3.1 5.2 5.3" />
    </svg>
  )
}

export function BotanicalSprig({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 80"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 78V14" />
      <path d="M20 70c-7-1.5-12-6-14-13 7 .5 12 3.5 14 9" />
      <path d="M20 54c7-2 12-7 13.5-14.5-7 1-12 4.5-13.5 11" />
      <path d="M20 40c-6-1-10.5-4.5-12.5-11 6.5.8 11 3.6 12.5 8.5" />
      <path d="M20 26c6-2 10-6 11.5-12-6 1.2-10 4.3-11.5 9.5" />
      <path d="M20 14c-3-2-4.5-5-4.5-8.5 4 .6 6.5 2.8 7.5 6.5" />
      <path d="M20 14c3-2 4.5-5 4.5-8.5-4 .6-6.5 2.8-7.5 6.5" />
    </svg>
  )
}

export function CornerOrnament({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 60V12a8 8 0 0 1 8-8h48" />
      <path d="M4 44h12" />
      <path d="M20 60V44" />
      <path d="M44 4h8" />
      <path d="M52 12v8" />
      <path d="M12 8a4 4 0 0 1 4 4" />
    </svg>
  )
}

/**
 * Médaillon de marque SHAKÛR — emblème circulaire acajou & or avec
 * fleur de lys centrale, rameaux botaniques et volutes.
 */
export function BrandEmblem({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Cercles concentriques */}
      <circle cx="120" cy="120" r="116" />
      <circle cx="120" cy="120" r="106" opacity="0.55" />
      <circle cx="120" cy="120" r="96" opacity="0.3" />

      {/* Rameaux botaniques latéraux */}
      <g opacity="0.9">
        <path d="M40 120c12-2 20-7 25-16-9 2-15.5 6-19 14" />
        <path d="M34 120c6-14 14-24 26-30-6 11-8 22-6 32" />
        <path d="M200 120c-12-2-20-7-25-16 9 2 15.5 6 19 14" />
        <path d="M206 120c-6-14-14-24-26-30 6 11 8 22 6 32" />
      </g>

      {/* Fleur de lys centrale */}
      <g strokeWidth="1.3">
        <path d="M120 84c6 8 9 14 9 21 0 6-3 11-8 14" />
        <path d="M120 84c-6 8-9 14-9 21 0 6 3 11 8 14" />
        <path d="M120 119c4-3.5 7.5-9 8.5-16 2 11 2.5 19 0 28l-8.5 15-8.5-15c-2.5-9-2-17 0-28 1 7 4.5 12.5 8.5 16Z" />
        <path d="M120 146v11" />
        <path d="M120 157c-10 6-17 12-20 21M120 157c10 6 17 12 20 21" />
      </g>

      {/* Typographie */}
      <text
        x="120"
        y="66"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="20"
        fontWeight="600"
        letterSpacing="6"
      >
        SHAKÛR
      </text>
      <text
        x="120"
        y="208"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="Cinzel, Georgia, serif"
        fontSize="9"
        fontWeight="500"
        letterSpacing="4"
      >
        ÉPICERIE
      </text>

      {/* Points de séparation */}
      <circle cx="120" cy="188" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  )
}
