export type UploadResult = { url: string; filePath: string }

export const uploadToServer = async (file: File, folder = "collections"): Promise<UploadResult> => {
  const fd = new FormData()
  fd.append("file", file)
  fd.append("folder", folder)
  const res = await fetch("/api/upload", { method: "POST", body: fd })
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || "Error subiendo la imagen")
  return { url: json.url as string, filePath: json.filePath as string }
}
