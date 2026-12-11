import { Fragment, type ReactNode } from "react"

// Formato sencillo para los artículos del blog (sin HTML, seguro):
//   ## Título      ### Subtítulo      - punto de lista      > cita
//   **negrita**    *cursiva*          [texto](https://enlace)
//   ![descripción](https://imagen.jpg)   (en su propia línea)
//   Una línea en blanco separa párrafos.

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\))/g
  let last = 0
  let m: RegExpExecArray | null
  let i = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const k = `${keyBase}-${i++}`
    if (m[2]) out.push(<strong key={k}>{m[2]}</strong>)
    else if (m[3]) out.push(<em key={k}>{m[3]}</em>)
    else if (m[4]) {
      const href = m[5]
      const safe = /^(https?:\/\/|\/|#|mailto:)/.test(href) ? href : "#"
      const external = /^https?:\/\//.test(safe)
      out.push(
        <a key={k} href={safe} className="text-primary underline underline-offset-2" {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {m[4]}
        </a>,
      )
    }
    last = re.lastIndex
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

export function MiniMarkdown({ text, className = "" }: { text: string; className?: string }) {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/)
  return (
    <div className={`space-y-5 ${className}`}>
      {blocks.map((block, bi) => {
        const lines = block.split("\n").filter((l) => l.trim() !== "")
        if (!lines.length) return null
        const k = `b${bi}`
        const first = lines[0].trim()
        const img = first.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/)
        if (img && lines.length === 1 && /^(https?:\/\/|\/)/.test(img[2])) {
          return (
            <figure key={k}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img[2]} alt={img[1]} className="w-full rounded-lg" loading="lazy" />
              {img[1] && <figcaption className="text-sm text-muted-foreground text-center mt-2">{img[1]}</figcaption>}
            </figure>
          )
        }
        if (first.startsWith("### ")) return <h3 key={k} className="text-xl font-semibold text-foreground pt-2">{inline(first.slice(4), k)}</h3>
        if (first.startsWith("## ")) return <h2 key={k} className="text-2xl sm:text-3xl font-semibold text-foreground pt-4">{inline(first.slice(3), k)}</h2>
        if (lines.every((l) => /^\s*[-•*]\s+/.test(l)))
          return (
            <ul key={k} className="list-disc pl-6 space-y-2">
              {lines.map((l, i) => <li key={i}>{inline(l.replace(/^\s*[-•*]\s+/, ""), `${k}-${i}`)}</li>)}
            </ul>
          )
        if (lines.every((l) => l.trim().startsWith(">")))
          return (
            <blockquote key={k} className="border-l-4 border-primary pl-5 italic text-foreground/80 font-serif text-xl">
              {lines.map((l, i) => <Fragment key={i}>{inline(l.replace(/^\s*>\s?/, ""), `${k}-${i}`)}{i < lines.length - 1 && <br />}</Fragment>)}
            </blockquote>
          )
        return (
          <p key={k} className="leading-relaxed">
            {lines.map((l, i) => <Fragment key={i}>{inline(l, `${k}-${i}`)}{i < lines.length - 1 && <br />}</Fragment>)}
          </p>
        )
      })}
    </div>
  )
}
