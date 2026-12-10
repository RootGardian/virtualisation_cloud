"use client"

import { useState } from "react"
import { Check, Minus, Plus, ShoppingBag, Heart } from "lucide-react"
import { formatPrice } from "@/lib/format"

interface WeightQuantitySelectorProps {
  stepGrams: number
  unitPrice: number | null | undefined
  currencyCode: string
  quantity: number
  onChangeQuantity: (q: number) => void
  onAddToCart: (preparationPreference: string) => Promise<void>
  inStock: boolean
  isUpdating: boolean
  added: boolean
  isFavorite: boolean
  onToggleFavorite: () => void
}

export function detectWeightStep(
  textSources: Array<string | null | undefined>
): { isWeightBased: boolean; stepGrams: number } {
  for (const raw of textSources) {
    if (!raw) continue
    const match = raw.match(
      /(\d+(?:[.,]\d+)?)\s*(kg|kilo|kilos|g|gr|gramme|grammes)\b/i
    )
    if (match) {
      const value = parseFloat(match[1].replace(",", "."))
      const unit = match[2].toLowerCase()
      if (!Number.isNaN(value) && value > 0) {
        const grams =
          unit.startsWith("kg") || unit.startsWith("kilo")
            ? Math.round(value * 1000)
            : Math.round(value)
        return { isWeightBased: true, stepGrams: grams }
      }
    }

    if (/\b(gramme|grammes|kilo|kilos)\b/i.test(raw)) {
      return { isWeightBased: true, stepGrams: 100 }
    }
  }

  return { isWeightBased: false, stepGrams: 100 }
}

function formatWeight(totalGrams: number): string {
  if (totalGrams >= 1000) {
    const kg = totalGrams / 1000
    const formatted = Number.isInteger(kg)
      ? String(kg)
      : kg.toFixed(2).replace(/\.?0+$/, "").replace(".", ",")
    return `${formatted} kg`
  }
  return `${totalGrams} g`
}

const TOTAL_SEGMENTS = 10

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function describeDonutSlice(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number
): string {
  const outerStart = polarToCartesian(cx, cy, outerR, startAngle)
  const outerEnd = polarToCartesian(cx, cy, outerR, endAngle)
  const innerEnd = polarToCartesian(cx, cy, innerR, endAngle)
  const innerStart = polarToCartesian(cx, cy, innerR, startAngle)
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1"

  return [
    "M",
    outerStart.x,
    outerStart.y,
    "A",
    outerR,
    outerR,
    0,
    largeArc,
    1,
    outerEnd.x,
    outerEnd.y,
    "L",
    innerEnd.x,
    innerEnd.y,
    "A",
    innerR,
    innerR,
    0,
    largeArc,
    0,
    innerStart.x,
    innerStart.y,
    "Z",
  ].join(" ")
}

export function WeightQuantitySelector({
  stepGrams,
  unitPrice,
  currencyCode,
  quantity,
  onChangeQuantity,
  onAddToCart,
  inStock,
  isUpdating,
  added,
  isFavorite,
  onToggleFavorite,
}: WeightQuantitySelectorProps) {
  const [prepChoice, setPrepChoice] = useState<string>("Une seule pièce")
  const [customNote, setCustomNote] = useState<string>("")

  const totalGrams = quantity * stepGrams
  const totalPrice =
    typeof unitPrice === "number" ? unitPrice * quantity : null
  const activeSegments = Math.min(quantity, TOTAL_SEGMENTS)

  const handleSubmit = async () => {
    const preference =
      prepChoice === "Autre demande" && customNote.trim()
        ? `Autre demande : ${customNote.trim()}`
        : prepChoice
    await onAddToCart(preference)
  }

  const prepOptions = [
    "Une seule pièce",
    `Portions de ${formatWeight(stepGrams)}`,
    "Autre demande",
  ]

  return (
    <div className="mt-6">
      <p className="mb-3 font-cinzel text-xs font-semibold tracking-[0.2em] text-brand-taupe uppercase">
        Choisissez votre quantité :
      </p>

      <div className="overflow-hidden rounded-2xl border border-brand-gold/35 bg-brand-cream shadow-sm">
        <div className="grid grid-cols-1 gap-8 p-6 sm:grid-cols-12 sm:items-center">
          {/* Colonne gauche : Roue de poids + Pilule - / + */}
          <div className="flex flex-col items-center sm:col-span-5">
            <div className="relative h-44 w-44">
              <svg viewBox="0 0 200 200" className="h-full w-full">
                {/* Anneau intérieur crème */}
                <circle
                  cx="100"
                  cy="100"
                  r="76"
                  fill="#F3ECE1"
                  stroke="#D9BC8C"
                  strokeWidth="0.75"
                />
                {/* 10 segments cliquables */}
                {Array.from({ length: TOTAL_SEGMENTS }).map((_, index) => {
                  const segmentIndex = index + 1
                  const gap = 2.6
                  const sliceSpan = 360 / TOTAL_SEGMENTS
                  const startAngle = index * sliceSpan + gap / 2
                  const endAngle = (index + 1) * sliceSpan - gap / 2
                  const isActive = segmentIndex <= activeSegments

                  return (
                    <path
                      key={segmentIndex}
                      d={describeDonutSlice(
                        100,
                        100,
                        56,
                        88,
                        startAngle,
                        endAngle
                      )}
                      fill={isActive ? "#653226" : "#D6CEC2"}
                      className="cursor-pointer transition-colors duration-200 hover:opacity-85"
                      onClick={() => onChangeQuantity(segmentIndex)}
                    >
                      <title>{formatWeight(segmentIndex * stepGrams)}</title>
                    </path>
                  )
                })}
                {/* Centre blanc */}
                <circle
                  cx="100"
                  cy="100"
                  r="42"
                  fill="#FFFFFF"
                  stroke="#E5DCCE"
                  strokeWidth="1"
                />
              </svg>

              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="font-serif text-xl font-bold text-brand-ink">
                  {formatWeight(totalGrams)}
                </span>
              </div>
            </div>

            {/* Pilule - / poids + prix / + */}
            <div className="mt-5 flex items-center gap-4 rounded-full border border-brand-gold/30 bg-white px-3 py-1.5 shadow-xs">
              <button
                type="button"
                onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
                aria-label="Diminuer la quantité"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-gold/30 text-brand-ink transition hover:border-brand-mahogany hover:text-brand-mahogany"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              <div className="min-w-20 text-center leading-tight">
                <p className="text-sm font-bold text-brand-ink">
                  {formatWeight(totalGrams)}
                </p>
                <p className="text-[11px] font-semibold text-brand-mahogany">
                  {formatPrice(totalPrice, currencyCode)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onChangeQuantity(quantity + 1)}
                aria-label="Augmenter la quantité"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-gold/30 text-brand-ink transition hover:border-brand-mahogany hover:text-brand-mahogany"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Colonne droite : Préférence de préparation */}
          <div className="sm:col-span-7">
            <p className="mb-3 text-xs font-semibold tracking-[0.15em] text-brand-taupe uppercase">
              Préférence de préparation{" "}
              <span className="font-normal lowercase text-brand-taupe/80">
                (optionnel)
              </span>
            </p>

            <div className="space-y-2.5">
              {prepOptions.map((option) => {
                const selected = prepChoice === option
                return (
                  <label
                    key={option}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      selected
                        ? "border-brand-mahogany bg-white text-brand-ink shadow-xs"
                        : "border-brand-gold/30 bg-white/70 text-brand-ink/85 hover:border-brand-gold"
                    }`}
                  >
                    <input
                      type="radio"
                      name="preparation_preference"
                      value={option}
                      checked={selected}
                      onChange={() => setPrepChoice(option)}
                      className="accent-brand-mahogany"
                    />
                    <span>{option}</span>
                  </label>
                )
              })}

              {prepChoice === "Autre demande" && (
                <input
                  type="text"
                  value={customNote}
                  onChange={(e) => setCustomNote(e.target.value)}
                  placeholder="Précisez votre demande (ex: moulu fin, sachet cadeau...)"
                  className="mt-2 w-full rounded-xl border border-brand-gold/40 bg-white px-3.5 py-2.5 text-xs text-brand-ink placeholder:text-brand-taupe/70 focus:border-brand-mahogany focus:outline-none"
                />
              )}
            </div>
          </div>
        </div>

        {/* Barre CTA bas pleine largeur + Favori */}
        <div className="flex items-stretch border-t border-brand-gold/30">
          <button
            type="button"
            disabled={!inStock || isUpdating}
            onClick={handleSubmit}
            className="flex flex-1 items-center justify-center gap-2 bg-brand-mahogany px-6 py-4 text-xs font-semibold tracking-[0.22em] text-white uppercase transition hover:bg-brand-mahogany-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {added ? (
              <>
                <Check className="h-4 w-4 text-brand-gold-light" />
                Ajouté au panier
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Ajouter au panier
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFavorite}
            aria-label={
              isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"
            }
            className={`flex items-center justify-center border-l border-brand-gold/30 px-5 transition ${
              isFavorite
                ? "bg-brand-mahogany-dark text-brand-gold-light"
                : "bg-brand-cream text-brand-mahogany hover:bg-white"
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`}
            />
          </button>
        </div>
      </div>
    </div>
  )
}

