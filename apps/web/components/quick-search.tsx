import { ArrowRight, Search } from "lucide-react"
import { vehicleCategories } from "./dealership-data"

const fieldClass =
  "mt-1.5 block min-h-11 w-full rounded-lg border border-[#ded5e1] bg-white px-3 text-sm font-medium text-[#171219] outline-[#c98bc9]"

/**
 * Keep the first search simple; the inventory page owns detailed filtering.
 */
export function QuickSearch() {
  return (
    <form
      action="/inventory"
      method="get"
      className="rounded-2xl border border-white/20 bg-white/95 p-4 text-[#171219] shadow-[0_20px_60px_rgba(0,0,0,.28)] backdrop-blur sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#824882]">
          <Search size={14} aria-hidden="true" /> Find your car
        </p>
        <a href="/inventory" className="text-xs font-semibold text-[#716977] underline decoration-[#c98bc9] underline-offset-4 hover:text-[#171219]">
          Advanced search
        </a>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_auto]">
        <label className="text-[11px] font-bold text-[#625b67]">
          Make or model
          <input
            type="search"
            name="q"
            placeholder="e.g. Toyota Harrier"
            className={fieldClass}
          />
        </label>
        <label className="text-[11px] font-bold text-[#625b67]">
          Body type
          <select name="category" className={fieldClass} defaultValue="">
            <option value="">Any type</option>
            {vehicleCategories.filter((category) => category.kind === "body").map((category) => (
              <option key={category.slug} value={category.slug}>{category.name}</option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="mt-1.5 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#171219] px-6 text-sm font-bold text-white transition hover:bg-[#6f3a70] lg:px-7"
        >
          Search <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
