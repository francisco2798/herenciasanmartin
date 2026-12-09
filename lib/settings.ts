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
}
