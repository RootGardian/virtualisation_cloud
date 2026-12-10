import Link from "next/link"
import { OrnamentDivider } from "@/components/OrnamentDivider"

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-semibold tracking-[0.3em] text-brand-gold uppercase">
        Erreur 404
      </p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-mahogany">
        Page introuvable
      </h1>
      <OrnamentDivider className="mx-auto mt-5 max-w-xs" />
      <p className="mt-5 text-sm text-brand-taupe">
        La création ou la page que vous recherchez n&apos;est pas disponible.
      </p>
      <Link
        href="/"
        className="mt-8 inline-block rounded-full bg-brand-mahogany px-7 py-3 text-xs font-semibold tracking-widest text-white uppercase transition hover:bg-brand-mahogany-dark"
      >
        Retour à l&apos;accueil
      </Link>
    </div>
  )
}

