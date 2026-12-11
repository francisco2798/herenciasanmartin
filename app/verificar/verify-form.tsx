"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useT } from "@/lib/preferences"

export function VerifyForm({ initial = "" }: { initial?: string }) {
  const [code, setCode] = useState(initial)
  const router = useRouter()
  const t = useT()
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (code.trim()) router.push(`/verificar/${encodeURIComponent(code.trim().toUpperCase())}`)
      }}
      className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
    >
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder={t("verify.ph")}
        className="h-12 text-center sm:text-left tracking-widest font-[family-name:var(--font-montserrat)]"
        autoFocus
      />
      <Button type="submit" size="lg" className="h-12 gap-2 font-[family-name:var(--font-montserrat)]">
        <ShieldCheck className="h-5 w-5" /> {t("verify.btn")}
      </Button>
    </form>
  )
}
