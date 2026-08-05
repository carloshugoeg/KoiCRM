import { formatCurrency } from "@/lib/intl/format"
import type { IntlSettings } from "@/lib/intl/format"

interface KpiBarProps {
  totalPipeline: number
  totalWon: number
  settings: IntlSettings
}

export function KpiBar({ totalPipeline, totalWon, settings }: KpiBarProps) {
  return (
    // Short viewports (the funnel's landscape-tablet tier) tighten padding here — this and
    // the filter row are the two chrome elements that otherwise eat the most height.
    // Height matches the filter pills/buttons beside it (h-11 board:tall:h-9) so the whole
    // header row reads as one aligned band instead of this box looming over the rest.
    <div className="flex h-11 board:tall:h-9 items-center bg-white dark:bg-card rounded-full border border-slate-200 dark:border-border shadow-sm px-5 short:px-3">
      <div className="flex flex-col items-center justify-center px-3 short:px-2 leading-none">
        <p className="text-[8px] font-black uppercase tracking-wider text-slate-500 dark:text-muted-foreground leading-none mb-0.5">
          Total Embudo
        </p>
        <p className="text-[13px] font-black text-[#0ea5e9] leading-none">
          {formatCurrency(totalPipeline, settings)}
        </p>
      </div>
      <div className="w-px bg-slate-200 dark:bg-border mx-1.5 self-stretch my-1.5" />
      <div className="flex flex-col items-center justify-center px-3 short:px-2 leading-none">
        <p className="text-[8px] font-black uppercase tracking-wider text-slate-500 dark:text-muted-foreground leading-none mb-0.5">
          Ganado
        </p>
        <p className="text-[13px] font-black text-[#10b981] leading-none">
          {formatCurrency(totalWon, settings)}
        </p>
      </div>
    </div>
  )
}

