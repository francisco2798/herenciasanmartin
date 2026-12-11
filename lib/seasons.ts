import { specialDates } from "./special-dates"

export type Season = "navidad" | "amor" | "madre" | "fin" | "none"

export const SEASON_LABELS: Record<Exclude<Season, "none">, string> = {
  navidad: "Navidad (copos de nieve)",
  amor: "Amor y Amistad / San Valentín (corazones)",
  madre: "Día de la Madre (pétalos)",
  fin: "Fin de año (destellos dorados)",
}

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()

/** Temporada que corresponde a una fecha (modo automático) */
export function seasonFor(now = new Date()): Season {
  const y = now.getFullYear()
  const t = day(now)
  const between = (a: Date, b: Date) => t >= day(a) && t <= day(b)
  const sd = specialDates(y)
  const find = (name: string) => sd.find((s) => s.name === name)!.date
  const before = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - n)

  if (between(new Date(y, 11, 26), new Date(y, 11, 31)) || between(new Date(y, 0, 1), new Date(y, 0, 2))) return "fin"
  if (between(new Date(y, 11, 1), new Date(y, 11, 25)) || between(new Date(y, 0, 3), new Date(y, 0, 6))) return "navidad"
  if (between(new Date(y, 1, 1), new Date(y, 1, 14))) return "amor"
  if (between(before(find("Amor y Amistad"), 14), find("Amor y Amistad"))) return "amor"
  if (between(before(find("Día de la Madre"), 14), find("Día de la Madre"))) return "madre"
  return "none"
}
