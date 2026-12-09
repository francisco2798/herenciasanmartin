"use client"

import { useState, useEffect } from "react"
import { ChevronDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Slider } from "@/components/ui/slider"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { formatPrice } from "@/lib/format"
import { categoryLabels, materialLabels } from "@/lib/data"
import type { FilterOptions } from "@/lib/types"

interface FilterSidebarProps {
  filters: FilterOptions
  onFiltersChange: (filters: FilterOptions) => void
  maxPrice: number
}

const seasons = ["Primavera 2025", "Verano 2025", "Otoño 2024", "Invierno 2024"]

// Paso del deslizador según el rango de precios (≈1000 posiciones, en cifras redondas)
function niceStep(max: number) {
  if (max <= 0) return 1000
  const raw = max / 1000
  const pow = Math.pow(10, Math.floor(Math.log10(raw)))
  const n = raw / pow
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow
}

// Casilla de precio: se escribe libre y se aplica al salir o con Enter
function PriceInput({ label, value, onCommit }: { label: string; value: number; onCommit: (v: number) => void }) {
  const [text, setText] = useState(String(value))
  useEffect(() => setText(String(value)), [value])
  const commit = () => {
    const n = Number(text.replace(/[^\d]/g, ""))
    if (Number.isFinite(n)) onCommit(n)
    else setText(String(value))
  }
  return (
    <label className="flex-1 space-y-1">
      <span className="text-[11px] uppercase tracking-wide text-muted-foreground font-[family-name:var(--font-montserrat)]">{label}</span>
      <div className="relative">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
        <input
          inputMode="numeric"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className="w-full h-9 rounded-md border border-input bg-background pl-5 pr-2 text-sm font-[family-name:var(--font-montserrat)] focus:outline-none focus:ring-2 focus:ring-primary/40"
        />
      </div>
    </label>
  )
}

export function FilterSidebar({ filters, onFiltersChange, maxPrice, collections = [] }: FilterSidebarProps & { collections?: string[] }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const step = niceStep(maxPrice)
  // Tope del deslizador redondeado hacia arriba para que el máximo siempre se alcance
  const sliderMax = Math.max(step, Math.ceil(maxPrice / step) * step)
  const [lo, hi] = [Math.max(0, filters.priceRange[0]), Math.min(sliderMax, filters.priceRange[1])]
  const setRange = (a: number, b: number) => {
    const min = Math.max(0, Math.min(a, b))
    const max = Math.min(sliderMax, Math.max(a, b))
    onFiltersChange({ ...filters, priceRange: [min, max] })
  }

  const updateFilter = (key: keyof FilterOptions, value: unknown) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const toggleArrayFilter = (key: "category" | "material" | "gemstone" | "collection" | "season", value: string) => {
    const current = filters[key]
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    updateFilter(key, updated)
  }

  const clearFilters = () => {
    onFiltersChange({
      category: [],
      material: [],
      gemstone: [],
      collection: [],
      season: [],
      priceRange: [0, maxPrice],
      inStock: null,
    })
  }

  const hasActiveFilters =
    filters.category.length > 0 ||
    filters.material.length > 0 ||
    filters.gemstone.length > 0 ||
    filters.collection.length > 0 ||
    filters.season.length > 0 ||
    filters.inStock !== null ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < maxPrice

  const renderFilters = () => (
    <div className="space-y-6">
      {(
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          aria-hidden={!hasActiveFilters}
          className={`text-muted-foreground hover:text-foreground w-full justify-start font-[family-name:var(--font-montserrat)] ${hasActiveFilters ? "" : "invisible"}`}
        >
          <X className="mr-2 h-4 w-4" />
          Limpiar filtros
        </Button>
      )}

      {/* Price Range */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 text-sm font-semibold">
          Precio
          <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-4 pb-2">
          {maxPrice <= 0 ? (
            <p className="text-xs text-muted-foreground font-[family-name:var(--font-montserrat)]">Sin productos todavía</p>
          ) : (
            <>
              <Slider
                value={[lo, hi]}
                min={0}
                max={sliderMax}
                step={step}
                minStepsBetweenThumbs={0}
                onValueChange={(v) => setRange(v[0], v[1])}
                className="mb-3 py-3 [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-thumb]]:size-5 [&_[data-slot=slider-thumb]]:border-2 [&_[data-slot=slider-thumb]]:cursor-grab [&_[data-slot=slider-thumb]:active]:cursor-grabbing"
              />
              <div className="flex justify-between text-xs font-medium text-foreground mb-3 font-[family-name:var(--font-montserrat)]">
                <span>{formatPrice(lo)}</span>
                <span>{formatPrice(hi)}</span>
              </div>
              <div className="flex items-end gap-2">
                <PriceInput label="Mínimo" value={lo} onCommit={(v) => setRange(v, hi)} />
                <span className="pb-2 text-muted-foreground">–</span>
                <PriceInput label="Máximo" value={hi} onCommit={(v) => setRange(lo, v)} />
              </div>
              {(lo > 0 || hi < sliderMax) && (
                <button
                  type="button"
                  onClick={() => setRange(0, sliderMax)}
                  className="mt-3 text-xs text-primary hover:underline font-[family-name:var(--font-montserrat)]"
                >
                  Restablecer precio
                </button>
              )}
            </>
          )}
        </CollapsibleContent>
      </Collapsible>

      {/* Category */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 text-sm font-semibold">
          Categoría
          <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2 space-y-2">
          {Object.entries(categoryLabels).map(([value, label]) => (
            <label key={value} className="flex items-center gap-3 cursor-pointer py-1">
              <Checkbox
                checked={filters.category.includes(value)}
                onCheckedChange={() => toggleArrayFilter("category", value)}
              />
              <span className="text-sm font-[family-name:var(--font-montserrat)]">{label}</span>
            </label>
          ))}
        </CollapsibleContent>
      </Collapsible>

      {/* Material */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 text-sm font-semibold">
          Material
          <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2 space-y-2">
          {Object.entries(materialLabels).map(([value, label]) => (
            <label key={value} className="flex items-center gap-3 cursor-pointer py-1">
              <Checkbox
                checked={filters.material.includes(value)}
                onCheckedChange={() => toggleArrayFilter("material", value)}
              />
              <span className="text-sm font-[family-name:var(--font-montserrat)]">{label}</span>
            </label>
          ))}
        </CollapsibleContent>
      </Collapsible>

      {/* Collection */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 text-sm font-semibold">
          Colección
          <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2 space-y-2">
          {collections.length === 0 && (
            <p className="text-xs text-muted-foreground font-[family-name:var(--font-montserrat)]">Sin colecciones</p>
          )}
          {collections.map((name) => (
            <label key={name} className="flex items-center gap-3 cursor-pointer py-1">
              <Checkbox
                checked={filters.collection.includes(name)}
                onCheckedChange={() => toggleArrayFilter("collection", name)}
              />
              <span className="text-sm font-[family-name:var(--font-montserrat)]">{name}</span>
            </label>
          ))}
        </CollapsibleContent>
      </Collapsible>

      {/* Season */}
      <Collapsible>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 text-sm font-semibold">
          Temporada
          <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2 space-y-2">
          {seasons.map((season) => (
            <label key={season} className="flex items-center gap-3 cursor-pointer py-1">
              <Checkbox
                checked={filters.season.includes(season)}
                onCheckedChange={() => toggleArrayFilter("season", season)}
              />
              <span className="text-sm font-[family-name:var(--font-montserrat)]">{season}</span>
            </label>
          ))}
        </CollapsibleContent>
      </Collapsible>

      {/* Stock */}
      <Collapsible>
        <CollapsibleTrigger className="flex w-full items-center justify-between py-2 text-sm font-semibold">
          Disponibilidad
          <ChevronDown className="h-4 w-4 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent className="pt-2 space-y-2">
          <label className="flex items-center gap-3 cursor-pointer py-1">
            <Checkbox
              checked={filters.inStock === true}
              onCheckedChange={(checked) => updateFilter("inStock", checked ? true : null)}
            />
            <span className="text-sm font-[family-name:var(--font-montserrat)]">Solo disponibles</span>
          </label>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-28">
          <h2 className="text-lg font-semibold mb-6">Filtrar por</h2>
          {renderFilters()}
        </div>
      </aside>

      {/* Mobile Filter Sheet */}
      <div className="lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="font-[family-name:var(--font-montserrat)] bg-transparent">
              Filtros
              {hasActiveFilters && (
                <span className="ml-2 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-full sm:w-80 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Filtrar productos</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              {renderFilters()}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  )
}
