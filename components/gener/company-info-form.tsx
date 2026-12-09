"use client"

import type React from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  FileText,
  ImageIcon,
  Quote,
  Diamond,
} from "lucide-react"
import type { CompanyInfo } from "@/lib/types"

interface CompanyInfoFormProps {
  companyInfo: CompanyInfo
  onChange: (info: CompanyInfo) => void
}

export function CompanyInfoForm({
  companyInfo,
  onChange,
}: CompanyInfoFormProps) {
  const handleChange = (field: keyof CompanyInfo, value: string) => {
    onChange({ ...companyInfo, [field]: value })
  }

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        handleChange("logo", reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <Card className="border-border bg-card overflow-hidden">
      {/* Gold accent line */}
      <div className="h-px bg-border" />
      
      <CardHeader className="border-b border-border bg-secondary/40">
        <CardTitle className="flex items-center gap-3 text-foreground font-semibold tracking-wide">
          <div className="p-2 rounded-lg bg-card border border-primary/20">
            <Building2 className="h-5 w-5 text-primary" />
          </div>
          Información de la Joyería
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="companyName"
              className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]"
            >
              <Building2 className="h-3.5 w-3.5" />
              Nombre de la Joyería
            </Label>
            <Input
              id="companyName"
              placeholder="Joyería Esmeraldas Herencia de San Martín"
              value={companyInfo.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="slogan"
              className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]"
            >
              <Quote className="h-3.5 w-3.5" />
              Slogan / Lema
            </Label>
            <Input
              id="slogan"
              placeholder="Herencia de San Martín"
              value={companyInfo.slogan || ""}
              onChange={(e) => handleChange("slogan", e.target.value)}
              className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="catalogTitle"
              className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]"
            >
              <FileText className="h-3.5 w-3.5" />
              Título del Catálogo
            </Label>
            <Input
              id="catalogTitle"
              placeholder="Catálogo Exclusivo 2026"
              value={companyInfo.catalogTitle}
              onChange={(e) => handleChange("catalogTitle", e.target.value)}
              className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]"
            >
              <Mail className="h-3.5 w-3.5" />
              Email
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="contacto@esmeraldasherencia.com"
              value={companyInfo.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="phone"
              className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]"
            >
              <Phone className="h-3.5 w-3.5" />
              Teléfono
            </Label>
            <Input
              id="phone"
              placeholder="+57 310 123 4567"
              value={companyInfo.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="address"
              className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]"
            >
              <MapPin className="h-3.5 w-3.5" />
              Dirección
            </Label>
            <Input
              id="address"
              placeholder="Carrera 7 #45-23, Bogotá, Colombia"
              value={companyInfo.address}
              onChange={(e) => handleChange("address", e.target.value)}
              className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label
              htmlFor="logo"
              className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Logo de la Joyería
            </Label>
            <div className="flex items-center gap-4">
              <Input
                id="logo"
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="flex-1 bg-background border-input text-foreground file:bg-primary/10 file:text-primary file:border-primary/30 file:border file:rounded-md file:px-3 file:mr-3 file:font-medium hover:file:bg-primary/20"
              />
              {companyInfo.logo && (
                <div className="relative">
                  <div className="absolute inset-0 bg-primary blur-md opacity-30" />
                  <img
                    src={companyInfo.logo || "/placeholder.svg"}
                    alt="Logo preview"
                    className="relative h-16 w-16 rounded-lg border-2 border-primary/50 object-contain bg-card p-1"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
      
      {/* Bottom gold accent */}
      <div className="h-px bg-border" />
    </Card>
  )
}
