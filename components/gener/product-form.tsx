"use client"

import type React from "react"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Plus,
  Diamond,
  DollarSign,
  Tag,
  FileText,
  ImageIcon,
  Hash,
  Scale,
  Sparkles,
  Layers,
} from "lucide-react"
import type { Product, JewelryCategory, JewelryMaterial } from "@/lib/types"
import { JEWELRY_CATEGORIES, JEWELRY_MATERIALS } from "@/lib/types"

interface ProductFormProps {
  onAddProduct: (product: Product) => void
  collections: string[]
}

export function ProductForm({ onAddProduct, collections }: ProductFormProps) {
  const [formData, setFormData] = useState({
    code: "",
    name: "",
    price: "",
    description: "",
    image: "",
    category: "" as JewelryCategory | "",
    material: "" as JewelryMaterial | "",
    availableMaterials: [] as JewelryMaterial[],
    weight: "",
    collection: "",
  })

  const handleChange = (field: string, value: string | JewelryMaterial[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleMaterialToggle = (material: JewelryMaterial, checked: boolean) => {
    if (checked) {
      handleChange("availableMaterials", [...formData.availableMaterials, material])
    } else {
      handleChange(
        "availableMaterials",
        formData.availableMaterials.filter((m) => m !== material)
      )
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        handleChange("image", reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.price || !formData.category) return

    const newProduct: Product = {
      id: crypto.randomUUID(),
      code: formData.code || `HSM-${Date.now().toString().slice(-6)}`,
      name: formData.name,
      price: Number.parseFloat(formData.price),
      description: formData.description,
      image: formData.image,
      category: formData.category as JewelryCategory,
      material: formData.material as JewelryMaterial,
      availableMaterials: formData.availableMaterials,
      weight: formData.weight,
      collection: formData.collection,
    }

    onAddProduct(newProduct)
    setFormData({
      code: "",
      name: "",
      price: "",
      description: "",
      image: "",
      category: "",
      material: "",
      availableMaterials: [],
      weight: "",
      collection: "",
    })
  }

  return (
    <Card className="border-border bg-card overflow-hidden">
      {/* Emerald accent line */}
      <div className="h-px bg-border" />
      
      <CardHeader className="border-b border-border bg-secondary/40">
        <CardTitle className="flex items-center gap-3 text-foreground font-semibold tracking-wide">
          <div className="p-2 rounded-lg bg-card border border-primary/30">
            <Plus className="h-5 w-5 text-primary" />
          </div>
          Agregar Nueva Pieza
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Primera fila: Código, Nombre, Precio */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="code" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <Hash className="h-3.5 w-3.5" />
                Código de Referencia
              </Label>
              <Input
                id="code"
                placeholder="HSM-001"
                value={formData.code}
                onChange={(e) => handleChange("code", e.target.value)}
                className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="productName" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <Diamond className="h-3.5 w-3.5" />
                Nombre de la Pieza *
              </Label>
              <Input
                id="productName"
                placeholder="Anillo Esmeralda Imperial"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
                className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <DollarSign className="h-3.5 w-3.5" />
                Precio (COP) *
              </Label>
              <Input
                id="price"
                type="number"
                step="1000"
                min="0"
                placeholder="1,500,000"
                value={formData.price}
                onChange={(e) => handleChange("price", e.target.value)}
                required
                className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
              />
            </div>
          </div>

          {/* Segunda fila: Categoría, Material, Peso */}
          <div className="grid gap-5 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="category" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <Tag className="h-3.5 w-3.5" />
                Categoría *
              </Label>
              <Select
                value={formData.category}
                onValueChange={(value) => handleChange("category", value)}
              >
                <SelectTrigger className="bg-background border-input text-foreground">
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent className="bg-background border-input">
                  {JEWELRY_CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat} className="text-foreground focus:bg-secondary focus:text-primary">
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="material" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <Sparkles className="h-3.5 w-3.5" />
                Material Principal *
              </Label>
              <Select
                value={formData.material}
                onValueChange={(value) => handleChange("material", value)}
              >
                <SelectTrigger className="bg-background border-input text-foreground">
                  <SelectValue placeholder="Seleccionar material" />
                </SelectTrigger>
                <SelectContent className="bg-background border-input">
                  {JEWELRY_MATERIALS.map((mat) => (
                    <SelectItem key={mat} value={mat} className="text-foreground focus:bg-secondary focus:text-primary">
                      {mat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="weight" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <Scale className="h-3.5 w-3.5" />
                Peso
              </Label>
              <Input
                id="weight"
                placeholder="5.2g"
                value={formData.weight}
                onChange={(e) => handleChange("weight", e.target.value)}
                className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
              />
            </div>
          </div>

          {/* Tercera fila: Colección e Imagen */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="collection" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <Layers className="h-3.5 w-3.5" />
                Colección
              </Label>
              <Input
                id="collection"
                list="collections"
                placeholder="Esmeraldas Colombianas"
                value={formData.collection}
                onChange={(e) => handleChange("collection", e.target.value)}
                className="bg-background border-input text-foreground placeholder:text-muted-foreground/50"
              />
              <datalist id="collections">
                {collections.map((col) => (
                  <option key={col} value={col} />
                ))}
              </datalist>
            </div>

            <div className="space-y-2">
              <Label htmlFor="productImage" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
                <ImageIcon className="h-3.5 w-3.5" />
                Imagen de la Pieza
              </Label>
              <Input
                id="productImage"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="bg-background border-input text-foreground file:bg-primary/10 file:text-primary file:border-primary/30 file:border file:rounded-md file:px-3 file:mr-3 file:font-medium hover:file:bg-primary/20"
              />
            </div>
          </div>

          {/* Materiales disponibles */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
              <Sparkles className="h-3.5 w-3.5" />
              Materiales Disponibles para Pedido Personalizado
            </Label>
            <div className="flex flex-wrap gap-4 rounded-lg border border-border bg-secondary/40 p-4">
              {JEWELRY_MATERIALS.map((material) => (
                <div key={material} className="flex items-center space-x-2">
                  <Checkbox
                    id={`material-${material}`}
                    checked={formData.availableMaterials.includes(material)}
                    onCheckedChange={(checked) =>
                      handleMaterialToggle(material, checked as boolean)
                    }
                    className="border-primary/50 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  />
                  <label
                    htmlFor={`material-${material}`}
                    className="text-sm font-medium leading-none text-foreground cursor-pointer hover:text-primary transition-colors"
                  >
                    {material}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Descripción */}
          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-2 text-foreground text-sm font-[family-name:var(--font-montserrat)]">
              <FileText className="h-3.5 w-3.5" />
              Descripción
            </Label>
            <Textarea
              id="description"
              placeholder="Elegante pieza elaborada artesanalmente con esmeraldas colombianas de la más alta calidad..."
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              rows={3}
              className="bg-background border-input text-foreground placeholder:text-muted-foreground/50 resize-none"
            />
          </div>

          {/* Botón de envío y preview */}
          <div className="flex items-center gap-4 pt-2">
            <Button
              type="submit"
              className="flex-1 sm:flex-none bg-primary hover:bg-primary/90 text-primary-foreground font-semibold tracking-wide shadow-lg shadow-primary/20 transition-all duration-300"
            >
              <Plus className="mr-2 h-4 w-4" />
              Agregar Pieza al Catálogo
            </Button>
            {formData.image && (
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary blur-md opacity-30" />
                  <img
                    src={formData.image || "/placeholder.svg"}
                    alt="Preview"
                    className="relative h-14 w-14 rounded-lg border-2 border-primary/50 object-cover"
                  />
                </div>
                <span className="text-xs text-muted-foreground tracking-wide">Vista previa</span>
              </div>
            )}
          </div>
        </form>
      </CardContent>
      
      {/* Bottom emerald accent */}
      <div className="h-px bg-border" />
    </Card>
  )
}
