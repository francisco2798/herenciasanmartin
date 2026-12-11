"use client"

import Link from "next/link"
import { ArrowLeft, Clock } from "lucide-react"
import { MiniMarkdown } from "@/lib/mini-markdown"
import { usePrefs, useT } from "@/lib/preferences"
import { readingMinutes, type Post } from "@/lib/posts-shared"

const font = "font-[family-name:var(--font-montserrat)]"

function useLocalizedPost() {
  const { lang } = usePrefs()
  const en = lang === "en"
  return {
    lang,
    title: (p: Post) => (en && p.title_en ? p.title_en : p.title),
    excerpt: (p: Post) => (en && p.excerpt_en ? p.excerpt_en : p.excerpt) ?? "",
    content: (p: Post) => (en && p.content_en ? p.content_en : p.content),
    date: (p: Post) =>
      new Date(p.published_at || p.created_at).toLocaleDateString(en ? "en-US" : "es-CO", { day: "numeric", month: "long", year: "numeric" }),
  }
}

export function BlogList({ posts }: { posts: Post[] }) {
  const t = useT()
  const L = useLocalizedPost()
  const [first, ...rest] = posts

  return (
    <>
      <section className="pt-28 pb-12 bg-secondary/30">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <span className={`text-sm tracking-[0.2em] text-primary mb-2 block ${font}`}>{t("blog.eyebrow")}</span>
          <h1 className="text-3xl sm:text-5xl font-semibold text-foreground">{t("blog.title")}</h1>
          <p className={`text-muted-foreground mt-4 ${font}`}>{t("blog.text")}</p>
        </div>
      </section>
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {!first ? (
            <p className={`text-center text-muted-foreground py-16 ${font}`}>{t("blog.empty")}</p>
          ) : (
            <>
              <Link href={`/blog/${first.slug}`} className="group grid grid-cols-1 lg:grid-cols-2 gap-8 items-center mb-16">
                <div className="aspect-[16/10] overflow-hidden rounded-lg bg-secondary/40">
                  {first.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={first.cover} alt={L.title(first)} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  )}
                </div>
                <div>
                  <p className={`text-xs tracking-widest text-primary mb-3 ${font}`}>{L.date(first).toUpperCase()}</p>
                  <h2 className="text-3xl sm:text-4xl font-semibold group-hover:text-primary transition-colors">{L.title(first)}</h2>
                  <p className={`text-muted-foreground mt-4 leading-relaxed ${font}`}>{L.excerpt(first)}</p>
                  <span className={`inline-block mt-5 text-primary font-semibold ${font}`}>{t("blog.read")} →</span>
                </div>
              </Link>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
                {rest.map((p) => (
                  <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                    <div className="aspect-[16/10] overflow-hidden rounded-lg bg-secondary/40">
                      {p.cover && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.cover} alt={L.title(p)} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      )}
                    </div>
                    <p className={`text-xs tracking-widest text-primary mt-4 mb-2 ${font}`}>{L.date(p).toUpperCase()}</p>
                    <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">{L.title(p)}</h3>
                    <p className={`text-sm text-muted-foreground mt-2 line-clamp-3 ${font}`}>{L.excerpt(p)}</p>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  )
}

export function PostView({ post, related }: { post: Post; related: Post[] }) {
  const t = useT()
  const L = useLocalizedPost()
  const content = L.content(post)

  return (
    <article className="pt-28 pb-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link href="/blog" className={`inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary mb-8 ${font}`}>
          <ArrowLeft className="h-4 w-4" /> {t("blog.back")}
        </Link>
        <p className={`text-xs tracking-widest text-primary mb-3 ${font}`}>
          {L.date(post).toUpperCase()} · <Clock className="inline h-3 w-3 -mt-0.5" /> {t("blog.minutes", { n: readingMinutes(content) })}
        </p>
        <h1 className="text-3xl sm:text-5xl font-semibold text-foreground leading-tight">{L.title(post)}</h1>
        {L.excerpt(post) && <p className={`text-lg text-muted-foreground mt-5 leading-relaxed ${font}`}>{L.excerpt(post)}</p>}
        {(post.tags ?? []).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5">
            {post.tags!.map((tag) => <span key={tag} className={`text-xs rounded-full bg-secondary px-3 py-1 ${font}`}>{tag}</span>)}
          </div>
        )}
      </div>
      {post.cover && (
        <div className="mx-auto max-w-5xl px-4 sm:px-6 my-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={post.cover} alt={L.title(post)} className="w-full rounded-lg aspect-[16/9] object-cover" />
        </div>
      )}
      <div className={`mx-auto max-w-3xl px-4 sm:px-6 text-foreground/85 text-[17px] ${font}`}>
        <MiniMarkdown text={content} />
        <div className="mt-14 rounded-lg bg-primary text-primary-foreground p-8 text-center">
          <p className="text-2xl font-serif font-semibold">{t("blog.ctaTitle")}</p>
          <div className="mt-5 flex flex-wrap gap-3 justify-center">
            <Link href="/catalogo" className="rounded-md bg-background text-foreground px-5 py-2.5 text-sm font-semibold">{t("blog.ctaCatalog")}</Link>
            <Link href="/agendar-cita" className="rounded-md border border-primary-foreground/60 px-5 py-2.5 text-sm font-semibold">{t("nav.appointment")}</Link>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mt-20">
          <h2 className="text-2xl font-semibold mb-8">{t("blog.more")}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {related.map((p) => (
              <Link key={p.id} href={`/blog/${p.slug}`} className="group">
                <div className="aspect-[16/10] overflow-hidden rounded-lg bg-secondary/40">
                  {p.cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.cover} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform" />
                  )}
                </div>
                <h3 className="text-lg font-semibold mt-3 group-hover:text-primary">{L.title(p)}</h3>
              </Link>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
