import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { vehicleCategories, vehicles, type VehicleCategory } from "./dealership-data"

export function CategoryCard({ category }: { category: VehicleCategory }) {
  return (
    <Link href={`/inventory?category=${category.slug}`} className="group relative block aspect-[1.92] overflow-hidden rounded-lg bg-[#171219]">
      <img src={category.image} alt={category.name} className="absolute inset-0 size-full object-cover transition duration-700 group-hover:scale-[1.04]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#171219]/90 via-[#171219]/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4 text-white sm:p-5">
        <div>
          <h3 className="font-serif text-base min-[400px]:text-lg sm:text-xl lg:text-2xl">{category.name}</h3>
          <p className="mt-1 text-[10px] leading-4 text-white/80 min-[400px]:text-[11px] lg:text-sm">{category.description}</p>
        </div>
        <span className="ml-2 grid size-8 shrink-0 place-items-center rounded-full border border-white/45 transition group-hover:border-[#c98bc9] group-hover:bg-[#c98bc9] group-hover:text-[#171219] lg:size-10">
          <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  )
}

export function CategorySection() {
  const categoriesWithListings = vehicleCategories.filter((category) =>
    vehicles.some((vehicle) => vehicle.primaryCategory === category.slug || vehicle.categories.includes(category.slug)),
  )
  const prominent = categoriesWithListings.filter((category) => category.kind === "body").slice(0, 7)
  const additional = categoriesWithListings.filter((category) => category.kind === "body").slice(7)
  const collections = categoriesWithListings.filter((category) => category.kind === "collection")

  return (
    <section id="categories" className="bg-[#ebe4ec] py-14 sm:py-16">
      <div className="mx-auto max-w-[1400px] px-5 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-[#9e579e]">Discover</p>
            <h2 className="font-serif text-4xl leading-tight">Shop by Category</h2>
            <p className="mt-4 text-sm text-[#716977]">Browse body styles and collections represented in the current sample catalogue.</p>
          </div>
          <Link href="/inventory" className="hidden items-center gap-2 text-sm font-bold sm:flex">View all <ArrowRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {prominent.map((category) => (
            <div key={category.slug}>
              <CategoryCard category={category} />
            </div>
          ))}
          <Link href="/inventory" className="group relative flex aspect-[1.92] flex-col justify-between overflow-hidden rounded-lg bg-[#211724] p-4 text-white sm:p-6">
            <div className="absolute inset-0 opacity-70 transition duration-500 group-hover:opacity-100" style={{ backgroundImage: "radial-gradient(circle at 100% 0%, rgba(201,139,201,.42), transparent 58%)" }} />
            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e2bce2] sm:text-xs">The full collection</p>
              <h3 className="mt-2 max-w-[220px] font-serif text-lg leading-tight sm:mt-3 sm:text-2xl lg:text-3xl">Still looking? Find your next drive.</h3>
            </div>
            <span className="relative flex items-center justify-between text-xs font-semibold text-white/80 sm:text-sm">
              Browse all vehicles
              <span className="grid size-8 place-items-center rounded-full border border-white/35 transition group-hover:border-[#c98bc9] group-hover:bg-[#c98bc9] group-hover:text-[#171219] sm:size-10"><ArrowRight size={15} /></span>
            </span>
          </Link>
        </div>
        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[...additional, ...collections].map((category) => (
            <Link key={category.slug} href={`/inventory?category=${category.slug}`} className="group flex items-center gap-4 border border-[#d3c8d6] bg-[#f8f5f9] p-3 transition hover:border-[#c98bc9] hover:bg-white">
              <img src={category.image} alt="" className="size-16 shrink-0 rounded-md object-cover sm:size-[72px]" />
              <div className="min-w-0 flex-1">
                <h3 className="font-serif text-lg">{category.name}</h3>
                <p className="mt-1 text-xs text-[#716977]">{category.description}</p>
              </div>
              <ArrowRight size={16} className="shrink-0 transition group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
