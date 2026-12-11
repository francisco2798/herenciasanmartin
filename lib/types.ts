export interface Product {
  id: string
  sku: string
  name: string
  description: string
  price: number
  compareAtPrice?: number
  images: string[]
  category: "anillos" | "collares" | "aretes" | "pulseras" | "pendientes" | "topos" | "cadenas" | string
  material: "oro-18k" | "oro-24k" | "plata-925" | "platino"
  gemstone: "esmeralda" | "diamante" | "rubi" | "zafiro" | "sin-piedra"
  weight: string
  collection: string
  season: string
  inStock: boolean
  stockQuantity: number
  featured: boolean
  createdAt: string
  // Precio guardado (el campo "price" es el precio vigente, con oferta si aplica)
  basePrice?: number
  manualCompareAtPrice?: number | null
  // Oferta programada
  salePrice?: number | null
  saleStart?: string | null
  saleEnd?: string | null
  onSale?: boolean
  // Etiqueta "Nuevo"
  isNew?: boolean
  newUntil?: string | null
  showNew?: boolean
  // Ficha técnica de la gema
  gemCarats?: number | null
  gemColor?: string
  gemClarity?: string
  gemOrigin?: string
  gemCut?: string
  gemTreatment?: string
  gemDimensions?: string
  // Certificado y video
  certificateCode?: string
  videoUrl?: string
  // Versión en inglés
  nameEn?: string
  descriptionEn?: string
  // Fotos para la vista 360° (en orden, girando alrededor de la pieza)
  spinImages?: string[]
  // Imagen de la joya sin fondo (PNG/WEBP transparente) para "Pruébatela virtual"
  tryOnImage?: string
  // Campaña de temporada que puso la oferta (si aplica)
  saleCampaign?: string | null
}

// types/collection.ts
export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string ;
  season: string ;
  file_path?: string ;
}

export interface CartItem {
  product: Product
  quantity: number
  /** El cliente pidió certificado de autenticidad (se cobra aparte por cada unidad) */
  certificate?: boolean
  /** Texto a grabar (vacío = sin grabado); se cobra aparte por cada unidad */
  engraving?: string
  /** Talla de anillo elegida */
  ringSize?: string
}

export interface QuoteRequest {
  name: string
  email: string
  phone: string
  message: string
  productId?: string
  productName?: string
}

export interface FilterOptions {
  category: string[]
  material: string[]
  gemstone: string[]
  collection: string[]
  season: string[]
  priceRange: [number, number]
  inStock: boolean | null
}

export interface CompanyInfo {
  name: string
  logo: string
  email: string
  phone: string
  address: string
  catalogTitle: string
  website?: string
  slogan?: string
}

export type JewelryCategory = 
  | 'Anillos' 
  | 'Pulseras' 
  | 'Topos' 
  | 'Aretes' 
  | 'Cadenas' 
  | 'Collares' 
  | 'Pendientes'

export type JewelryMaterial = 
  | 'Oro 18K' 
  | 'Oro 24K' 
  | 'Plata 925' 
  | 'Platino'

export const JEWELRY_CATEGORIES: JewelryCategory[] = [
  'Anillos',
  'Pulseras',
  'Topos',
  'Aretes',
  'Cadenas',
  'Collares',
  'Pendientes',
]

export const JEWELRY_MATERIALS: JewelryMaterial[] = [
  'Oro 18K',
  'Oro 24K',
  'Plata 925',
  'Platino',
]
