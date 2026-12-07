"use client"

import { useRouter, usePathname } from "next/navigation"
import { useTransition } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { DatePicker } from "@/components/ui/date-picker"
import type { CatalogItem } from "@prisma/client"
import type { EquipmentCategory } from "@/features/catalogs/queries"
import type { PipelineFiltersParams } from "@/features/pipeline/schemas"
import { User, Phone, Package, Layers, Bell } from "lucide-react"

interface FilterBarProps {
  members: { id: string; name: string | null; email: string }[]
  channels: CatalogItem[]
  equipmentHierarchy: EquipmentCategory[]
  currentFilters: PipelineFiltersParams
  tenantSlug: string
  /** Hidden for members pinned to their own deals — the filter would do nothing. */
  showOwnerFilter?: boolean
}

const ALL = "__all__"

export function FilterBar({
  members,
  channels,
  equipmentHierarchy,
  currentFilters,
  tenantSlug,
  showOwnerFilter = true,
}: FilterBarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  function pushFilters(patch: Partial<Record<keyof PipelineFiltersParams, string | undefined>>) {
    const params = new URLSearchParams()
    const merged = { ...currentFilters, ...patch }
    const from = merged.from
    const to = merged.to && from && merged.to > from ? merged.to : undefined
    const normalized = { ...merged, from, to }
    for (const [k, v] of Object.entries(normalized)) {
      if (v) params.set(k, v)
    }
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`)
    })
  }

  function update(key: keyof PipelineFiltersParams, value: string | undefined) {
    pushFilters({ [key]: value === ALL ? undefined : value })
  }

  function clearAll() {
    startTransition(() => {
      router.replace(pathname)
    })
  }

  // Changing the categoría resets the subcategoría so the pair stays consistent.
  function updateCategory(value: string | undefined) {
    pushFilters({
      equipmentCategory: value === ALL ? undefined : value,
      equipmentSubcategory: undefined,
    })
  }

  function setFrom(value: string) {
    if (!value) {
      pushFilters({ from: undefined, to: undefined })
      return
    }
    const to = currentFilters.to && currentFilters.to > value ? currentFilters.to : undefined
    pushFilters({ from: value, to })
  }

  function setTo(value: string) {
    if (!value || !currentFilters.from || value <= currentFilters.from) {
      pushFilters({ to: undefined })
      return
    }
    pushFilters({ to: value })
  }

  const selectedCategory = equipmentHierarchy.find(
    (h) => h.category.key === currentFilters.equipmentCategory,
  )
  const subOptions = selectedCategory?.subcategories ?? []

  const hasFilters = Object.values(currentFilters).some(Boolean)
  const from = currentFilters.from ?? ""
  const to = currentFilters.to && from && currentFilters.to > from ? currentFilters.to : ""
  const triggerClasses = "w-auto h-11 board:tall:h-9 text-xs bg-slate-50 border-slate-200 rounded-full font-medium text-slate-600 shadow-sm focus:ring-0 focus:ring-offset-0"
  const dateClasses = `h-11 board:tall:h-9 w-auto bg-slate-50 border-slate-200 rounded-full text-slate-600 shadow-sm${isPending ? " opacity-50" : ""}`

  return (
    <div className="flex flex-wrap items-center gap-3">
      {showOwnerFilter && (
        <Select value={currentFilters.owner ?? ALL} onValueChange={(v) => update("owner", v)}>
          <SelectTrigger className={`${triggerClasses}${isPending ? " opacity-50" : ""}`} disabled={isPending}>
            <div className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 opacity-60" /><SelectValue placeholder="Asesor" /></div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Asesores</SelectItem>
            {members.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name ?? m.email}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <Select value={currentFilters.channel ?? ALL} onValueChange={(v) => update("channel", v)}>
        <SelectTrigger className={`${triggerClasses}${isPending ? " opacity-50" : ""}`} disabled={isPending}>
          <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 opacity-60" /><SelectValue placeholder="Origen" /></div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Orígenes</SelectItem>
          {channels.map((c) => (
            <SelectItem key={c.key} value={c.key}>
              {c.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={currentFilters.equipmentCategory ?? ALL} onValueChange={updateCategory}>
        <SelectTrigger className={`${triggerClasses}${isPending ? " opacity-50" : ""}`} disabled={isPending}>
          <div className="flex items-center gap-1.5"><Package className="w-3.5 h-3.5 opacity-60" /><SelectValue placeholder="Categoría" /></div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Categorías</SelectItem>
          {equipmentHierarchy.map((h) => (
            <SelectItem key={h.category.key} value={h.category.key}>
              {h.category.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={currentFilters.equipmentSubcategory ?? ALL}
        onValueChange={(v) => update("equipmentSubcategory", v)}
        disabled={isPending || !selectedCategory || subOptions.length === 0}
      >
        <SelectTrigger
          className={`${triggerClasses}${isPending || !selectedCategory ? " opacity-50" : ""}`}
          disabled={isPending || !selectedCategory || subOptions.length === 0}
        >
          <div className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 opacity-60" /><SelectValue placeholder="Subcategoría" /></div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Subcategorías</SelectItem>
          {subOptions.map((s) => (
            <SelectItem key={s.key} value={s.key}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={currentFilters.alerts ?? ALL} onValueChange={(v) => update("alerts", v)}>
        <SelectTrigger className={`${triggerClasses}${isPending ? " opacity-50" : ""}`} disabled={isPending}>
          <div className="flex items-center gap-1.5"><Bell className="w-3.5 h-3.5 opacity-60" /><SelectValue placeholder="Alertas" /></div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL}>Sin alertas</SelectItem>
          <SelectItem value="missingQuote">Falta Cotización</SelectItem>
          <SelectItem value="missingPayment">Falta Pago</SelectItem>
          <SelectItem value="overdueFollowUp">Seguim. Vencido</SelectItem>
        </SelectContent>
      </Select>

      <div className="flex items-center gap-1.5">
        <DatePicker
          value={from}
          onChange={setFrom}
          disabled={isPending}
          clearable
          clearLabel="Quitar fecha"
          placeholder="Seleccionar fecha"
          aria-label="Fecha"
          className={`${dateClasses} min-w-[9.75rem]`}
        />
        {from && (
          <>
            <span className="text-xs text-slate-400" aria-hidden="true">→</span>
            <DatePicker
              value={to}
              onChange={setTo}
              disabled={isPending}
              clearable
              clearLabel="Quitar fecha final"
              afterDate={from}
              placeholder="Hasta"
              aria-label="Fecha hasta"
              className={`${dateClasses} min-w-[8.5rem]`}
            />
          </>
        )}
      </div>

      {hasFilters && (
        <Button variant="ghost" size="sm" className="h-11 board:tall:h-9 text-xs rounded-full" onClick={clearAll}>
          Limpiar filtros
        </Button>
      )}
    </div>
  )
}

