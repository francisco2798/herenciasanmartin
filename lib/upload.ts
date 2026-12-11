export type UploadResult = { url: string; filePath: string }

/**
 * Comprime la imagen en el navegador antes de subirla:
 * - la reduce a un tamaño máximo (por defecto 1600 px de lado; 2000 px para el carrusel)
 * - la convierte a WEBP con calidad 0.82
 * Si la imagen ya es pequeña, o algo falla, se sube la original.
 */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/") || file.type === "image/gif") return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    // Si ya pesa poco y no hay que reducirla, se deja igual
    if (scale === 1 && file.size < 300 * 1024) {
      bitmap.close()
      return file
    }
    const w = Math.round(bitmap.width * scale)
    const h = Math.round(bitmap.height * scale)
    const canvas = document.createElement("canvas")
    canvas.width = w
    canvas.height = h
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h)
    bitmap.close()
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality))
    if (!blob || blob.size >= file.size) return file
    const name = file.name.replace(/\.[^.]+$/, "") + ".webp"
    return new File([blob], name, { type: "image/webp" })
  } catch {
    return file
  }
}

export const uploadToServer = async (file: File, folder = "collections"): Promise<UploadResult> => {
  const optimized = await compressImage(file, folder === "banners" ? 2000 : 1600)
  const fd = new FormData()
  fd.append("file", optimized)
  fd.append("folder", folder)
  const res = await fetch("/api/upload", { method: "POST", body: fd })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || "Error subiendo la imagen")
  return { url: json.url as string, filePath: json.filePath as string }
}

/**
 * Sube archivos grandes (videos) directo a Supabase con una URL firmada que entrega el servidor.
 * Así no pasan por Vercel, que limita el tamaño de cada petición a ~4.5 MB.
 */
export async function uploadLargeFile(file: File, folder = "videos"): Promise<string> {
  const res = await fetch("/api/upload/signed", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fileName: file.name, contentType: file.type, folder }),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || "No se pudo preparar la subida")
  const { supabase } = await import("./supabase")
  const { error } = await supabase.storage.from("images").uploadToSignedUrl(json.path, json.token, file, {
    contentType: file.type,
  })
  if (error) throw new Error(error.message)
  return json.publicUrl as string
}
