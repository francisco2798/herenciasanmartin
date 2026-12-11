"use client"

import { useLocalized, usePrefs, useT } from "@/lib/preferences"
import type { Product } from "@/lib/types"

/** Datos de la pieza y su gema (página de verificación y certificado impreso) */
export function CertificateDetails({ product, forceLang }: { product: Product; forceLang?: "es" | "en" }) {
  const t = useT()
  const loc = useLocalized()
  const { lang } = usePrefs()
  const rows = [
    ["verify.piece", loc.name(product)],
    ["SKU", product.sku],
    ["product.material", loc.material(product.material)],
    ["product.mainGem", loc.gemstone(product.gemstone)],
    ["gem.carats", product.gemCarats ? `${product.gemCarats} ct` : ""],
    ["gem.color", product.gemColor],
    ["gem.clarity", product.gemClarity],
    ["gem.origin", product.gemOrigin],
    ["gem.cut", product.gemCut],
    ["gem.treatment", product.gemTreatment],
    ["gem.dimensions", product.gemDimensions],
    ["product.weight", product.weight],
    ["product.collection", product.collection],
    ["verify.issued", new Date(product.createdAt).toLocaleDateString((forceLang ?? lang) === "en" ? "en-US" : "es-CO", { dateStyle: "long" })],
  ].filter(([, v]) => v) as [string, string][]

  return (
    <dl className="divide-y divide-border text-sm font-[family-name:var(--font-montserrat)]">
      {rows.map(([k, v]) => (
        <div key={k} className="grid grid-cols-2 gap-4 py-2.5">
          <dt className="text-muted-foreground">{k === "SKU" ? "SKU" : t(k)}</dt>
          <dd className="font-medium text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  )
}
