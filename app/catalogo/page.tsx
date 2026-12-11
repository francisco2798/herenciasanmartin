"use client"

import { useState, useMemo, useEffect } from "react"
import { LayoutGrid, List, Search, X } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { WhatsAppButton } from "@/components/whatsapp-button"
import { ProductCard } from "@/components/product-card"
import { FilterSidebar } from "@/components/catalog/filter-sidebar"
import { SortDropdown, type SortOption } from "@/components/catalog/sort-dropdown"
import { ActiveFilters } from "@/components/catalog/active-filters"
import { Button } from "@/components/ui/button"
import type { FilterOptions, Product } from "@/lib/types"
import { useT } from "@/lib/preferences"
import { matchesSearch } from "@/lib/search"

export default function CatalogoPage() {
  const t = useT()
  const [query, setQuery] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [collectionNames, setCollectionNames] = useState<string[]>([])
  useEffect(() => {
    fetch("/api/collections").then((r) => r.json()).then((j) => setCollectionNames((j.collections ?? []).map((c: any) => c.name))).catch(() => {})
  }, [])
  const maxPrice = useMemo(() => Math.max(0, ...products.map((p) => p.price)), [products])
  const [filters, setFilters] = useState<FilterOptions>({
    category: [],
    material: [],
    gemstone: [],
    collection: [],
    season: [],
    priceRange: [0, maxPrice],
    inStock: null,
  })
  const [sortBy, setSortBy] = useState<SortOption>("featured")

  // Cargar productos reales desde Supabase (con respaldo a los datos de ejemplo)
  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((j) => {
        const list: Product[] = j.products ?? []
        setProducts(list)
        const top = Math.max(0, ...list.map((p) => p.price)) * 10 // tope amplio: el filtro lo recorta al máximo real
        // Filtro por colección desde la URL (?collection=Nombre)
        // Filtros desde la URL: ?collection=Nombre, ?category=anillos, ?q=texto
        const sp = new URLSearchParams(window.location.search)
        const col = sp.get("collection")
        const cat = sp.get("category")
        setQuery(sp.get("q") ?? "")
        setFilters((f) => ({
          ...f,
          priceRange: [0, top],
          collection: col ? [col] : f.collection,
          category: cat ? [cat] : f.category,
        }))
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false))
  }, [])
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const filteredProducts = useMemo(() => {
    let result = [...products]

    // Búsqueda por texto (desde el buscador de la barra superior)
    if (query.trim()) {
      result = result.filter((p) => matchesSearch(p, query))
    }

    // Apply filters
    if (filters.category.length > 0) {
      result = result.filter((p) => filters.category.includes(p.category))
    }
    if (filters.material.length > 0) {
      result = result.filter((p) => filters.material.includes(p.material))
    }
    if (filters.gemstone.length > 0) {
      result = result.filter((p) => filters.gemstone.includes(p.gemstone))
    }
    if (filters.collection.length > 0) {
      result = result.filter((p) => filters.collection.includes(p.collection))
    }
    if (filters.season.length > 0) {
      result = result.filter((p) => filters.season.includes(p.season))
    }
    if (filters.inStock) {
      result = result.filter((p) => p.inStock)
    }
    result = result.filter((p) => p.price >= filters.priceRange[0] && p.price <= filters.priceRange[1])

    // Apply sorting
    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => a.price - b.price)
        break
      case "price-desc":
        result.sort((a, b) => b.price - a.price)
        break
      case "newest":
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        break
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name))
        break
      case "featured":
      default:
        result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0))
    }

    return result
  }, [products, filters, sortBy, query])

  const removeFilter = (key: keyof FilterOptions, value: string) => {
    if (Array.isArray(filters[key])) {
      setFilters({
        ...filters,
        [key]: (filters[key] as string[]).filter((v) => v !== value),
      })
    }
  }

  return (
    <main className="min-h-screen">
      <Header />

      {/* Hero */}
      <section className="pt-28 pb-12 bg-secondary/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-sm tracking-[0.2em] text-primary mb-2 block font-[family-name:var(--font-montserrat)]">
              {t("catalog.eyebrow")}
            </span>
            <h1 className="text-4xl sm:text-5xl font-semibold text-foreground mb-4">{t("catalog.title")}</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto font-[family-name:var(--font-montserrat)]">
              {t("catalog.subtitle")}
            </p>
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters */}
            <FilterSidebar filters={filters} onFiltersChange={setFilters} maxPrice={maxPrice} collections={collectionNames} />

            {/* Products */}
            <div className="flex-1">
              {/* Toolbar */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <div className="lg:hidden">
                    <FilterSidebar filters={filters} onFiltersChange={setFilters} maxPrice={maxPrice} collections={collectionNames} />
                  </div>
                  <p className="text-sm text-muted-foreground font-[family-name:var(--font-montserrat)]">
                    {t(filteredProducts.length === 1 ? "catalog.count1" : "catalog.countN", { n: filteredProducts.length })}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <SortDropdown value={sortBy} onChange={setSortBy} />

                  <div className="hidden sm:flex items-center border border-border rounded-md">
                    <Button
                      variant={viewMode === "grid" ? "secondary" : "ghost"}
                      size="icon"
                      className="h-9 w-9 rounded-none rounded-l-md"
                      onClick={() => setViewMode("grid")}
                    >
                      <LayoutGrid className="h-4 w-4" />
                    </Button>
                    <Button
                      variant={viewMode === "list" ? "secondary" : "ghost"}
                      size="icon"
                      className="h-9 w-9 rounded-none rounded-r-md"
                      onClick={() => setViewMode("list")}
                    >
                      <List className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Active Filters */}
              <div className="mb-6 flex flex-wrap items-center gap-2">
                {query && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary px-3 py-1 text-sm font-[family-name:var(--font-montserrat)]">
                    <Search className="h-3.5 w-3.5" />
                    {t("catalog.searchFor")} “{query}”
                    <button
                      onClick={() => {
                        setQuery("")
                        const u = new URL(window.location.href)
                        u.searchParams.delete("q")
                        window.history.replaceState(null, "", u)
                      }}
                      className="ml-1 rounded-full hover:bg-primary/20 p-0.5"
                      aria-label="Quitar búsqueda"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                <ActiveFilters filters={filters} onRemove={removeFilter} />
              </div>

              {/* Product Grid */}
              {loading ? (
                <p className="text-center py-16 text-muted-foreground font-[family-name:var(--font-montserrat)]">{t("catalog.loading")}</p>
              ) : filteredProducts.length > 0 ? (
                <div
                  className={
                    viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8" : "flex flex-col gap-6"
                  }
                >
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-lg text-muted-foreground mb-4">
                    {t("catalog.empty")}
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setQuery("")
                      setFilters({
                        category: [],
                        material: [],
                        gemstone: [],
                        collection: [],
                        season: [],
                        priceRange: [0, maxPrice],
                        inStock: null,
                      })
                    }}
                    className="font-[family-name:var(--font-montserrat)]"
                  >
                    {t("filters.clear")}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppButton />
    </main>
  )
}
