"use client"

import * as React from "react"
import { addDays, format, isValid, parse } from "date-fns"
import { es } from "date-fns/locale"
import { CalendarIcon, X } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

export interface DatePickerProps {
  /** ISO date string yyyy-MM-dd, or empty */
  value: string
  onChange: (value: string) => void
  className?: string
  placeholder?: string
  id?: string
  disabled?: boolean
  "aria-label"?: string
  /** Shows a clear control once a date is selected. */
  clearable?: boolean
  /** Accessible name for the clear control. */
  clearLabel?: string
  /** yyyy-MM-dd. Days on this date and earlier cannot be selected. */
  afterDate?: string
}

export function DatePicker({
  value,
  onChange,
  className,
  placeholder = "dd/mm/aaaa",
  id,
  disabled,
  "aria-label": ariaLabel,
  clearable = false,
  clearLabel = "Quitar fecha",
  afterDate,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const selected = value ? parse(value, "yyyy-MM-dd", new Date()) : undefined
  const hasDate = Boolean(selected && isValid(selected))
  const after = afterDate ? parse(afterDate, "yyyy-MM-dd", new Date()) : undefined
  const earliest = after && isValid(after) ? addDays(after, 1) : undefined
  const label = hasDate && selected ? format(selected, "dd/MM/yyyy", { locale: es }) : placeholder

  return (
    <div className="relative inline-flex">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            id={id}
            variant="outline"
            disabled={disabled}
            aria-label={ariaLabel ? (hasDate ? `${ariaLabel}: ${label}` : ariaLabel) : undefined}
            className={cn(
              "h-7 min-w-[7.5rem] justify-start whitespace-nowrap px-2 text-left text-xs font-normal",
              !hasDate && "text-muted-foreground",
              className,
              clearable && hasDate && "pr-7",
            )}
          >
            <CalendarIcon className="mr-1.5 h-3.5 w-3.5 shrink-0 opacity-60" />
            {label}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={hasDate ? selected : undefined}
            defaultMonth={hasDate ? selected : earliest}
            disabled={earliest ? { before: earliest } : undefined}
            onSelect={(day) => {
              if (!day) return
              const next = format(day, "yyyy-MM-dd")
              if (afterDate && next <= afterDate) return
              onChange(next)
              setOpen(false)
            }}
            locale={es}
            initialFocus
          />
        </PopoverContent>
      </Popover>
      {clearable && hasDate && (
        <button
          type="button"
          aria-label={clearLabel}
          disabled={disabled}
          className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full text-slate-400 hover:text-slate-700 disabled:pointer-events-none"
          onClick={() => onChange("")}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
