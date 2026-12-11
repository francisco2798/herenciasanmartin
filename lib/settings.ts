export interface StoreSettings {
  storeName: string
  currency: string
  storeDescription: string
  maintenanceMode: boolean
  // Decoración de temporada: "auto" (según la fecha), "off" o un tema fijo
  seasonalDecor: string
  // Mensaje y fecha estimada de reapertura mientras la tienda está cerrada
  maintenanceMessage: string
  maintenanceMessageEn: string
  maintenanceUntil: string
  // Datos para los comprobantes / facturas en PDF
  invoiceTitle: string
  legalName: string
  taxId: string
  taxRegime: string
  invoiceTaxRate: number
  invoiceFooter: string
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
  // Certificado de autenticidad: el precio de las joyas NO lo incluye; el cliente lo agrega por este valor
  certificatePrice: number
  // Grabado personalizado: valor por unidad, categorías donde se ofrece y máximo de letras
  engravingPrice: number
  engravingCategories: string[]
  engravingMaxChars: number
  // Garantía y devoluciones (texto corto para la ficha del producto + texto completo de /garantia)
  warrantySummary: string
  warrantySummaryEn: string
  warrantyText: string
  warrantyTextEn: string
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Herencia san Martin esmeraldas",
  currency: "COP",
  storeDescription: "Joyería de alta gama con esmeraldas colombianas",
  maintenanceMode: false,
  seasonalDecor: "auto",
  maintenanceMessage: "Estamos renovando nuestra tienda en línea para ofrecerte una mejor experiencia. Mientras tanto, escríbenos por WhatsApp y con gusto te atendemos.",
  maintenanceMessageEn: "We are renewing our online store to offer you a better experience. Meanwhile, write to us on WhatsApp and we will gladly help you.",
  maintenanceUntil: "",
  invoiceTitle: "Comprobante de venta",
  legalName: "",
  taxId: "",
  taxRegime: "",
  invoiceTaxRate: 0,
  invoiceFooter: "Gracias por tu compra. Conserva este documento junto con el certificado de autenticidad de tu joya.",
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
  certificatePrice: 200000,
  engravingPrice: 80000,
  engravingCategories: ["anillos", "pulseras", "cadenas"],
  engravingMaxChars: 20,
  warrantySummary:
    "Garantía de por vida en estructura y engastes y derecho de retracto en compras en línea. El certificado de autenticidad se adquiere aparte.",
  warrantySummaryEn:
    "Lifetime warranty on structure and settings and right of withdrawal on online purchases. The certificate of authenticity is purchased separately.",
  warrantyText: `GARANTÍA
• Todas nuestras joyas tienen garantía de por vida en la estructura y los engastes por defectos de fabricación.
• La garantía no cubre golpes, rayones, pérdida de piedras por accidentes, desgaste normal del uso ni joyas modificadas o reparadas por terceros.
• Los precios de las joyas no incluyen el certificado de autenticidad. Puedes agregarlo al comprar por un valor adicional; tiene un código único que se verifica en línea en la página "Verificar certificado".
• Para hacer válida la garantía escríbenos por WhatsApp o correo con tu número de pedido o el código del certificado.

CAMBIOS Y DEVOLUCIONES
• En compras por la página tienes derecho de retracto: puedes devolver la joya dentro de los 5 días hábiles siguientes a la entrega, sin usar y en su empaque original con el certificado (Ley 1480 de 2011, Estatuto del Consumidor).
• Te devolvemos el dinero por el mismo medio de pago dentro de los 30 días calendario siguientes.
• Las piezas hechas a la medida o personalizadas no tienen derecho de retracto, pero sí garantía.
• Los costos de envío de la devolución corren por cuenta del cliente, salvo que la joya llegue con un defecto.

CUIDADOS
• Guarda tu joya por separado, lejos de químicos, perfumes y cloro.
• Limpia tu esmeralda con un paño suave y agua tibia; evita ultrasonido y vapor.`,
  warrantyTextEn: `WARRANTY
• All our jewelry has a lifetime warranty on structure and settings against manufacturing defects.
• The warranty does not cover impacts, scratches, stones lost through accidents, normal wear, or jewelry modified or repaired by third parties.
• Jewelry prices do not include the certificate of authenticity. You can add it at checkout for an additional fee; it has a unique code you can verify online on the "Verify certificate" page.
• To claim the warranty, contact us by WhatsApp or email with your order number or certificate code.

EXCHANGES AND RETURNS
• For online purchases you have a right of withdrawal: you may return the piece within 5 business days after delivery, unused and in its original packaging with the certificate (Colombian Law 1480 of 2011).
• We refund the money through the same payment method within 30 calendar days.
• Made-to-measure or personalized pieces are not eligible for withdrawal, but they are covered by the warranty.
• Return shipping is paid by the customer unless the piece arrives with a defect.

CARE
• Store your jewelry separately, away from chemicals, perfume and chlorine.
• Clean your emerald with a soft cloth and warm water; avoid ultrasonic and steam cleaners.`,
}
