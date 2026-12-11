"use client"

import type React from "react"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePrefs, useT } from "@/lib/preferences"

export function NewsletterSection() {
  const [email, setEmail] = useState("")
  const [state, setState] = useState<"idle" | "sending" | "ok" | "exists" | "error">("idle")
  const t = useT()
  const { lang } = usePrefs()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setState("sending")
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "inicio", lang }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error)
      setState(j.existed ? "exists" : "ok")
      setEmail("")
    } catch {
      setState("error")
    }
  }

  return (
    <section className="py-24 bg-primary">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl sm:text-4xl font-semibold text-primary-foreground mb-4">{t("news.title")}</h2>
        <p className="text-lg text-primary-foreground/80 mb-8 font-[family-name:var(--font-montserrat)]">{t("news.text")}</p>

        {state === "ok" || state === "exists" ? (
          <p className="text-lg text-primary-foreground font-[family-name:var(--font-montserrat)]">
            {t(state === "ok" ? "news.thanks" : "news.already")}
          </p>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <Input
                type="email"
                placeholder={t("news.ph")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/50 font-[family-name:var(--font-montserrat)]"
              />
              <Button type="submit" variant="secondary" disabled={state === "sending"} className="px-8 font-[family-name:var(--font-montserrat)]">
                {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : t("news.btn")}
              </Button>
            </form>
            {state === "error" && (
              <p className="mt-4 text-sm text-primary-foreground/90 font-[family-name:var(--font-montserrat)]">{t("news.err")}</p>
            )}
          </>
        )}
      </div>
    </section>
  )
}
