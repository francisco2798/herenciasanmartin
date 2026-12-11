export interface StoreSettings {
  storeName: string
  currency: string
  storeDescription: string
  maintenanceMode: boolean
  email: string
  phone: string
  whatsapp: string
  address: string
  shippingCost: number
  freeShippingMin: number
  internationalShipping: boolean
  // Redes sociales (vacío = no se muestra el ícono)
  instagram: string
  facebook: string
  tiktok: string
  youtube: string
  x: string
  pinterest: string
  linkedin: string
  // Moneda: cuántos pesos vale 1 dólar (para mostrar precios en USD)
  usdRate: number
  // Citas: días (0=domingo … 6=sábado), horario y duración de cada cita
  apptDays: number[]
  apptStart: string
  apptEnd: string
  apptSlotMinutes: number
  apptAddress: string
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Herencia san Martin esmeraldas",
  currency: "COP",
  storeDescription: "Joyería de alta gama con esmeraldas colombianas",
  maintenanceMode: false,
  email: "herenciasanmartinesmeraldas@gmail.com",
  phone: "+57 3008609538",
  whatsapp: "573135043974",
  address: "Calle 82 #11-75, Chía - Bogotá, Colombia",
  shippingCost: 150000,
  freeShippingMin: 5000000,
  internationalShipping: true,
  instagram: "",
  facebook: "",
  tiktok: "",
  youtube: "",
  x: "",
  pinterest: "",
  linkedin: "",
  usdRate: 4000,
  apptDays: [1, 2, 3, 4, 5, 6],
  apptStart: "09:00",
  apptEnd: "18:00",
  apptSlotMinutes: 60,
  apptAddress: "",
}
