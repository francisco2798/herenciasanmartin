"use client"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useT } from "@/lib/preferences"

export type SortOption = "featured" | "price-asc" | "price-desc" | "newest" | "name-asc"

interface SortDropdownProps {
  value: SortOption
  onChange: (value: SortOption) => void
}

const sortOptions: { value: SortOption; key: string }[] = [
  { value: "featured", key: "sort.featured" },
  { value: "price-asc", key: "sort.priceAsc" },
  { value: "price-desc", key: "sort.priceDesc" },
  { value: "newest", key: "sort.newest" },
  { value: "name-asc", key: "sort.nameAsc" },
]

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  const t = useT()
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-48 font-[family-name:var(--font-montserrat)]">
        <SelectValue placeholder={t("sort.placeholder")} />
      </SelectTrigger>
      <SelectContent>
        {sortOptions.map((option) => (
          <SelectItem key={option.value} value={option.value} className="font-[family-name:var(--font-montserrat)]">
            {t(option.key)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
