"use client"

import { Printer } from "lucide-react"
import { Button } from "@/components/ui/button"

export function PrintButton() {
  return (
    <Button onClick={() => window.print()} className="gap-2 font-[family-name:var(--font-montserrat)]">
      <Printer className="h-4 w-4" /> Imprimir / Guardar PDF
    </Button>
  )
}
