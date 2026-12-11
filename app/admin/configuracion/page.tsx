"use client"

import { useEffect, useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DEFAULT_SETTINGS, type StoreSettings } from "@/lib/settings"
import { SOCIAL_NETWORKS } from "@/lib/social"

const font = "font-[family-name:var(--font-montserrat)]"

export default function AdminConfiguracionPage() {
  const [s, setS] = useState<StoreSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null)

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((j) => {
        setS(j.settings ?? DEFAULT_SETTINGS)
        if (j.warning) setMsg({ type: "error", text: `No se pudo leer de Supabase: ${j.warning}` })
      })
      .finally(() => setLoading(false))
  }, [])

  const set = <K extends keyof StoreSettings>(k: K, v: StoreSettings[K]) => setS((p) => ({ ...p, [k]: v }))
  const text = (k: keyof StoreSettings) => ({
    value: String(s[k] ?? ""),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(k, e.target.value as any),
    className: font,
  })

  const handleSave = async () => {
    setIsSaving(true)
    setMsg(null)
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      })
      const j = await res.json()
      if (!res.ok) throw new Error(j.error)
      setS(j.settings)
      setMsg({ type: "ok", text: "Configuración guardada" })
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Error al guardar" })
    } finally {
      setIsSaving(false)
    }
  }

  if (loading) {
    return <div className="p-12 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-semibold text-foreground">Configuración</h1>
        <p className={`text-muted-foreground mt-1 ${font}`}>Administra la configuración de tu tienda</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general" className={font}>General</TabsTrigger>
          <TabsTrigger value="contacto" className={font}>Contacto</TabsTrigger>
          <TabsTrigger value="envios" className={font}>Envíos</TabsTrigger>
          <TabsTrigger value="redes" className={font}>Redes sociales</TabsTrigger>
          <TabsTrigger value="moneda" className={font}>Moneda</TabsTrigger>
          <TabsTrigger value="citas" className={font}>Citas</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Información de la Tienda</CardTitle>
              <CardDescription className={font}>Datos básicos de tu negocio</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="storeName" className={font}>Nombre de la tienda</Label>
                  <Input id="storeName" {...text("storeName")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency" className={font}>Moneda</Label>
                  <Input id="currency" {...text("currency")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="storeDescription" className={font}>Descripción</Label>
                <Textarea id="storeDescription" {...text("storeDescription")} />
              </div>
              <div className="flex items-center justify-between pt-4">
                <div>
                  <Label className={font}>Modo mantenimiento</Label>
                  <p className={`text-xs text-muted-foreground ${font}`}>Desactiva temporalmente la tienda</p>
                </div>
                <Switch checked={s.maintenanceMode} onCheckedChange={(v) => set("maintenanceMode", v)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contacto">
          <Card>
            <CardHeader>
              <CardTitle>Información de Contacto</CardTitle>
              <CardDescription className={font}>Datos de contacto visibles para clientes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className={font}>Correo electrónico</Label>
                  <Input id="email" type="email" {...text("email")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className={font}>Teléfono</Label>
                  <Input id="phone" {...text("phone")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp" className={font}>WhatsApp (con indicativo, sin espacios ni símbolos)</Label>
                <Input id="whatsapp" {...text("whatsapp")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address" className={font}>Dirección</Label>
                <Textarea id="address" {...text("address")} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="envios">
          <Card>
            <CardHeader>
              <CardTitle>Configuración de Envíos</CardTitle>
              <CardDescription className={font}>Políticas de envío y tarifas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shippingCost" className={font}>Costo de envío (COP)</Label>
                  <Input id="shippingCost" type="number" min="0" {...text("shippingCost")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="freeShippingMin" className={font}>Envío gratis desde (COP)</Label>
                  <Input id="freeShippingMin" type="number" min="0" {...text("freeShippingMin")} />
                </div>
              </div>
              <div className="flex items-center justify-between pt-4">
                <div>
                  <Label className={font}>Envío internacional</Label>
                  <p className={`text-xs text-muted-foreground ${font}`}>Permitir envíos fuera de Colombia</p>
                </div>
                <Switch checked={s.internationalShipping} onCheckedChange={(v) => set("internationalShipping", v)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="redes">
          <Card>
            <CardHeader>
              <CardTitle>Redes Sociales</CardTitle>
              <CardDescription className={font}>
                Los íconos aparecen en la barra superior y en el pie de página. Deja vacía una red para ocultar su ícono.
                Puedes pegar el enlace completo o escribir solo @tu_cuenta.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {SOCIAL_NETWORKS.map((n) => (
                <div key={n.key} className="space-y-2">
                  <Label htmlFor={n.key} className={font}>{n.label}</Label>
                  <Input id={n.key} placeholder={n.placeholder} {...text(n.key as keyof StoreSettings)} />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="moneda">
          <Card>
            <CardHeader>
              <CardTitle>Precios en dólares</CardTitle>
              <CardDescription className={font}>
                Los clientes pueden ver los precios en pesos (COP) o dólares (USD) con el selector de la barra superior.
                Los precios se guardan y se cobran en pesos; el valor en dólares es una referencia.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-md">
              <div className="space-y-2">
                <Label htmlFor="usdRate" className={font}>¿Cuántos pesos vale 1 dólar?</Label>
                <Input id="usdRate" type="number" min="1" step="1" {...text("usdRate")} />
                <p className={`text-xs text-muted-foreground ${font}`}>
                  Ejemplo: con 4.000, una joya de $2.000.000 COP se muestra como US$500. Actualízala cuando cambie la tasa.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="citas">
          <Card>
            <CardHeader>
              <CardTitle>Horario de citas</CardTitle>
              <CardDescription className={font}>Define cuándo los clientes pueden agendar citas desde la página.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className={font}>Días de atención</Label>
                <div className="flex flex-wrap gap-2">
                  {["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"].map((d, i) => {
                    const on = (s.apptDays ?? []).includes(i)
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => set("apptDays", on ? s.apptDays.filter((x) => x !== i) : [...(s.apptDays ?? []), i].sort())}
                        className={`h-10 w-14 rounded-md border text-sm ${font} ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
                      >
                        {d}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="apptStart" className={font}>Hora de inicio</Label>
                  <Input id="apptStart" type="time" {...text("apptStart")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apptEnd" className={font}>Hora de cierre</Label>
                  <Input id="apptEnd" type="time" {...text("apptEnd")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apptSlotMinutes" className={font}>Duración de cada cita (min)</Label>
                  <Input id="apptSlotMinutes" type="number" min="15" step="15" {...text("apptSlotMinutes")} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="apptAddress" className={font}>Dirección del showroom para citas presenciales</Label>
                <Input id="apptAddress" placeholder="Vacío = usa la dirección de Contacto" {...text("apptAddress")} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-8 flex items-center gap-4">
        <Button onClick={handleSave} disabled={isSaving} className={font}>
          {isSaving ? "Guardando..." : "Guardar Configuración"}
        </Button>
        {msg && (
          <span className={`text-sm ${font} ${msg.type === "ok" ? "text-green-600" : "text-destructive"}`}>{msg.text}</span>
        )}
      </div>
    </div>
  )
}
