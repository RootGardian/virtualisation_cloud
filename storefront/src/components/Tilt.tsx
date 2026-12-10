"use client"

import { useCallback, useRef, useState } from "react"

interface TiltProps {
  children: React.ReactNode
  className?: string
  max?: number
  scale?: number
  glare?: boolean
}

/**
 * Effet 3D « carte » : incline l'élément vers le curseur (perspective) avec un
 * léger reflet lumineux. Léger et sans dépendance.
 */
export function Tilt({
  children,
  className = "",
  max = 6,
  scale = 1.02,
  glare = true,
}: TiltProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [transform, setTransform] = useState("")
  const [glareStyle, setGlareStyle] = useState("")

  const onMove = useCallback(
    (e: React.MouseEvent) => {
      const el = ref.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width
      const py = (e.clientY - rect.top) / rect.height
      const rx = (0.5 - py) * max
      const ry = (px - 0.5) * max
      setTransform(
        `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, ${scale})`
      )
      if (glare) {
        setGlareStyle(
          `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.28), transparent 60%)`
        )
      }
    },
    [max, scale, glare]
  )

  const onLeave = useCallback(() => {
    setTransform("perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)")
    setGlareStyle("")
  }, [])

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`relative ${className}`}
      style={{
        transform,
        transformStyle: "preserve-3d",
        transition: "transform 0.25s ease-out",
        willChange: "transform",
      }}
    >
      {children}
      {glare && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-2xl"
          style={{
            background: glareStyle,
            opacity: glareStyle ? 1 : 0,
            transition: "opacity 0.3s ease-out",
          }}
        />
      )}
    </div>
  )
}
