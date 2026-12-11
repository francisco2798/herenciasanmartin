// Fechas comerciales importantes para joyería en Colombia
const nthWeekday = (year: number, month: number, weekday: number, n: number) => {
  const d = new Date(year, month, 1)
  const shift = (weekday - d.getDay() + 7) % 7
  return new Date(year, month, 1 + shift + (n - 1) * 7)
}

const lastWeekday = (year: number, month: number, weekday: number) => {
  const d = new Date(year, month + 1, 0)
  return new Date(year, month, d.getDate() - ((d.getDay() - weekday + 7) % 7))
}

export type SpecialDate = { date: Date; name: string; leadDays: number }

export function specialDates(year: number): SpecialDate[] {
  const thanksgiving = nthWeekday(year, 10, 4, 4) // 4.º jueves de noviembre (EE. UU.)
  const blackFriday = new Date(year, 10, thanksgiving.getDate() + 1)
  return [
    { date: new Date(year, 1, 14), name: "San Valentín", leadDays: 14 },
    { date: new Date(year, 2, 8), name: "Día de la Mujer", leadDays: 7 },
    { date: lastWeekday(year, 4, 0), name: "Día de la Madre", leadDays: 21 }, // en Colombia: último domingo de mayo
    { date: nthWeekday(year, 5, 0, 3), name: "Día del Padre", leadDays: 14 },
    { date: nthWeekday(year, 8, 6, 3), name: "Amor y Amistad", leadDays: 14 },
    { date: blackFriday, name: "Black Friday", leadDays: 3 },
    { date: new Date(year, 11, 7), name: "Velitas", leadDays: 5 },
    { date: new Date(year, 11, 24), name: "Navidad", leadDays: 30 },
    { date: new Date(year, 11, 31), name: "Fin de año", leadDays: 6 },
  ].sort((a, b) => a.date.getTime() - b.date.getTime())
}
