import { FleurDeLis } from "@/components/Ornaments"

export function OrnamentDivider({
  className = "",
  light = false,
}: {
  className?: string
  light?: boolean
}) {
  const lineColor = light ? "bg-brand-gold-light/50" : "bg-brand-gold/60"
  const markColor = light ? "text-brand-gold-light" : "text-brand-gold"

  return (
    <div className={`flex items-center justify-center gap-4 ${className}`}>
      <span className={`h-px flex-1 max-w-28 ${lineColor}`} />
      <FleurDeLis className={`h-6 w-6 shrink-0 ${markColor}`} />
      <span className={`h-px flex-1 max-w-28 ${lineColor}`} />
    </div>
  )
}
