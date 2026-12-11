"use client"

import { useState } from "react"
import { BellRing, Check, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePrefs, useT } from "@/lib/preferences"

const font = "font-[family-name:var(--font-montserrat)]"

/** "Avísame cuando vuelva": se muestra en piezas agotadas */
export function StockAlertForm({ productId }: { productId: string }) {
  const t = useT()
  const { lang } = usePrefs()
  const [email, setEmail] = useState("")
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle")
  const [error, setError] = useState("")

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState("sending")
    setError("")
    try {
      const res = await fetch("/api/stock-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, email, lang }),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error || t("alert.error"))
      setState("done")
    } catch (err: any) {
      setError(err.message)
      setState("error")
    }
  }

  return (
    <div className="rounded-lg border border-primary/30 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <BellRing className="h-5 w-5 text-primary mt-0.5 shrink-0" />
        <div className="flex-1">
          <p className="font-semibold">{t("alert.title")}</p>
          {state === "done" ? (
            <p className={`text-sm text-primary mt-1 flex items-center gap-1.5 ${font}`}>
              <Check className="h-4 w-4" /> {t("alert.done")}
            </p>
          ) : (
            <>
              <p className={`text-sm text-muted-foreground ${font}`}>{t("alert.text")}</p>
              <form onSubmit={submit} className="mt-3 flex flex-col sm:flex-row gap-2">
                <Input
                  type="email"
                  required
                  placeholder={t("alert.email")}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`bg-background ${font}`}
                />
                <Button type="submit" disabled={state === "sending"} className={`gap-2 ${font}`}>
                  {state === "sending" && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t("alert.button")}
                </Button>
              </form>
              {error && <p className={`text-sm text-destructive mt-2 ${font}`}>{error}</p>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
