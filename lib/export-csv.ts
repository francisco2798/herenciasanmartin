/**
 * Descarga un archivo CSV que Excel abre directamente (con tildes y separador ";" de Excel en español).
 * columns: [encabezado, función que saca el valor de cada fila]
 */
export function downloadCsv<T>(fileName: string, rows: T[], columns: [string, (r: T) => unknown][]) {
  const cell = (v: unknown) => {
    if (v === null || v === undefined) return ""
    const s = typeof v === "number" ? String(v).replace(".", ",") : String(v)
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [columns.map(([h]) => cell(h)).join(";"), ...rows.map((r) => columns.map(([, f]) => cell(f(r))).join(";"))]
  const blob = new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${fileName}-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" }) : "")
