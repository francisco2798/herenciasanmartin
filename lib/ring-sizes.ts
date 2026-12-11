// Tallas de anillo: número de EE. UU. (el más usado en joyería en Colombia),
// diámetro interior y circunferencia en milímetros; la talla europea es la circunferencia redondeada.
export const RING_SIZES: { us: string; diameter: number; circumference: number }[] = [
  { us: "4", diameter: 14.9, circumference: 46.8 },
  { us: "4.5", diameter: 15.3, circumference: 48.0 },
  { us: "5", diameter: 15.7, circumference: 49.3 },
  { us: "5.5", diameter: 16.1, circumference: 50.6 },
  { us: "6", diameter: 16.5, circumference: 51.9 },
  { us: "6.5", diameter: 16.9, circumference: 53.1 },
  { us: "7", diameter: 17.3, circumference: 54.4 },
  { us: "7.5", diameter: 17.7, circumference: 55.7 },
  { us: "8", diameter: 18.1, circumference: 57.0 },
  { us: "8.5", diameter: 18.5, circumference: 58.3 },
  { us: "9", diameter: 18.9, circumference: 59.5 },
  { us: "9.5", diameter: 19.4, circumference: 60.8 },
  { us: "10", diameter: 19.8, circumference: 62.1 },
  { us: "10.5", diameter: 20.2, circumference: 63.4 },
  { us: "11", diameter: 20.6, circumference: 64.6 },
  { us: "11.5", diameter: 21.0, circumference: 65.9 },
  { us: "12", diameter: 21.4, circumference: 67.2 },
]

export const RING_SIZE_VALUES = RING_SIZES.map((r) => r.us)
export const needsRingSize = (category?: string) => category === "anillos"
