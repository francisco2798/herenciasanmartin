"use client"

import { FileSpreadsheet } from "lucide-react"
import { Button } from "@/components/ui/button"

/** Botón "Exportar a Excel" para las secciones del admin */
export function ExportButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick} disabled={disabled} className="gap-2 bg-transparent font-[family-name:var(--font-montserrat)]">
      <FileSpreadsheet className="h-4 w-4 text-green-700" />
      Exportar a Excel
    </Button>
  )
}
