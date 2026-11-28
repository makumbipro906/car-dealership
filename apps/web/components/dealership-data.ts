export type VehicleCategory = {
  name: string
  slug: string
  description: string
  image: string
  kind: "body" | "collection"
  sortOrder: number
  isActive: boolean
}

export type Brand = {
  id: number
  name: string
  slug: string
  logoUrl?: string
  description: string
  sortOrder: number
  isActive: boolean
}

export type Vehicle = {
  id: number
  title: string
  brand: string
  primaryCategory: string
  categories: string[]
  year: number
  price: number
  mileage: string
  fuel: string
  transmission: string
  category: string
  image: string
  badge?: string
  location?: string
  condition?: "New" | "Foreign used" | "Locally used"
  engineCapacityCc?: number
  seatingCapacity?: number
  exteriorColor?: string
  description?: string
}

export const ugandanLocations = [
  "Kampala",
  "Wakiso",
  "Mukono",
  "Entebbe",
  "Jinja",
  "Mbarara",
  "Gulu",
  "Mbale",
] as const

export const vehicles: Vehicle[] = [
  {
    id: 1,
    title: "Toyota Land Cruiser Prado",
    brand: "Toyota",
    primaryCategory: "suv",
    categories: ["suv", "4x4-off-road", "luxury"],
    year: 2022,
    price: 185000000,
    mileage: "52,000 km",
    engineCapacityCc: 2800,
    seatingCapacity: 7,
    exteriorColor: "Pearl white",
    description: "Demo listing. Confirm service history, import documents and exact specification with the seller.",
    fuel: "Diesel",
    transmission: "Automatic",
    category: "SUV",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85",
    badge: "Sample listing",
    condition: "Foreign used",
    location: "Kampala",
  },
  {
    id: 2,
    title: "BMW X5",
    brand: "BMW",
    primaryCategory: "suv",
    categories: ["suv", "luxury", "4x4-off-road"],
    year: 2021,
    price: 165000000,
    mileage: "48,000 km",
    engineCapacityCc: 3000,
    seatingCapacity: 5,
    exteriorColor: "Black",
    description: "Demo listing. Confirm service history, import documents and exact specification with the seller.",
    fuel: "Petrol",
    transmission: "Automatic",
    category: "Luxury",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85",
    badge: "Sample listing",
    condition: "Foreign used",
    location: "Kampala",
  },
  {
    id: 3,
    title: "Mercedes-Benz E-Class",
    brand: "Mercedes-Benz",
    primaryCategory: "sedan",
    categories: ["sedan", "luxury"],
    year: 2022,
    price: 128000000,
    mileage: "35,000 km",
    engineCapacityCc: 2000,
    seatingCapacity: 5,
    exteriorColor: "Silver",
    description: "Demo listing. Confirm service history, import documents and exact specification with the seller.",
    fuel: "Petrol",
    transmission: "Automatic",
    category: "Sedan",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85",
    condition: "Foreign used",
    location: "Wakiso",
  },
  {
    id: 4,
    title: "Toyota Harrier",
    brand: "Toyota",
    primaryCategory: "suv",
    categories: ["suv", "hybrid", "luxury"],
    year: 2021,
    price: 78000000,
    mileage: "41,000 km",
    engineCapacityCc: 2000,
    seatingCapacity: 5,
    exteriorColor: "White",
    description: "Demo listing. Confirm service history, import documents and exact specification with the seller.",
    fuel: "Petrol",
    transmission: "Automatic",
    category: "SUV",
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=85",
    badge: "Sample listing",
    condition: "Foreign used",
    location: "Entebbe",
  },
  {
    id: 5,
    title: "Suzuki Swift",
    brand: "Suzuki",
    primaryCategory: "hatchback",
    categories: ["hatchback"],
    year: 2018,
    price: 29000000,
    mileage: "68,000 km",
    engineCapacityCc: 1200,
    seatingCapacity: 5,
    exteriorColor: "Red",
    description: "Demo listing in an entry budget band. Confirm actual condition and asking price with the seller.",
    fuel: "Petrol",
    transmission: "Automatic",
    category: "Hatchback",
    image: "https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=85",
    condition: "Foreign used",
    location: "Kampala",
  },
  {
    id: 6,
    title: "Toyota Vitz",
    brand: "Toyota",
    primaryCategory: "hatchback",
    categories: ["hatchback"],
    year: 2019,
    price: 34000000,
    mileage: "57,000 km",
    engineCapacityCc: 1000,
    seatingCapacity: 5,
    exteriorColor: "Blue",
    description: "Demo listing for city driving. Confirm actual condition and asking price with the seller.",
    fuel: "Petrol",
    transmission: "Automatic",
    category: "Hatchback",
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=85",
    condition: "Foreign used",
    location: "Kampala",
  },
  {
    id: 7,
    title: "Toyota Corolla Fielder",
    brand: "Toyota",
    primaryCategory: "wagon",
    categories: ["wagon"],
    year: 2018,
    price: 47000000,
    mileage: "72,000 km",
    engineCapacityCc: 1500,
    seatingCapacity: 5,
    exteriorColor: "White",
    description: "Demo listing with practical estate-car space. Confirm exact trim and service history with the seller.",
    fuel: "Petrol",
    transmission: "Automatic",
    category: "Wagon / Estate",
    image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85",
    condition: "Foreign used",
    location: "Wakiso",
  },
  {
    id: 8,
    title: "Nissan X-Trail",
    brand: "Nissan",
    primaryCategory: "suv",
    categories: ["suv"],
    year: 2019,
    price: 76000000,
    mileage: "69,000 km",
    engineCapacityCc: 2000,
    seatingCapacity: 7,
    exteriorColor: "Grey",
    description: "Demo listing with SUV seating. Confirm actual condition and asking price with the seller.",
    fuel: "Diesel",
    transmission: "Automatic",
    category: "SUV",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85",
    condition: "Foreign used",
    location: "Jinja",
  },
  {
    id: 9,
    title: "Isuzu D-Max",
    brand: "Isuzu",
    primaryCategory: "pickup",
    categories: ["pickup", "4x4-off-road"],
    year: 2018,
    price: 98000000,
    mileage: "84,000 km",
    engineCapacityCc: 3000,
    seatingCapacity: 5,
    exteriorColor: "Silver",
    description: "Demo listing for work and mixed-road use. Confirm actual condition and asking price with the seller.",
    fuel: "Diesel",
    transmission: "Automatic",
    category: "Pickup",
    image: "https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=1200&q=85",
    condition: "Foreign used",
    location: "Mbarara",
  },
]

export const vehicleCategories: VehicleCategory[] = [
  { name: "SUVs", slug: "suv", description: "Versatile comfort for every road", image: "https://images.pexels.com/photos/29566906/pexels-photo-29566906.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 1, isActive: true },
  { name: "Sedans", slug: "sedan", description: "Refined everyday travel", image: "https://images.pexels.com/photos/18393010/pexels-photo-18393010.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 2, isActive: true },
  { name: "Hatchbacks", slug: "hatchback", description: "Smart, compact and agile", image: "https://images.pexels.com/photos/17078606/pexels-photo-17078606.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 3, isActive: true },
  { name: "Pickups", slug: "pickup", description: "Built for work and adventure", image: "https://images.pexels.com/photos/7873720/pexels-photo-7873720.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 4, isActive: true },
  { name: "Trucks", slug: "truck", description: "Heavy-duty capability", image: "https://images.pexels.com/photos/40123480/pexels-photo-40123480.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 5, isActive: true },
  { name: "Buses", slug: "bus", description: "Comfort for larger journeys", image: "https://images.pexels.com/photos/29586609/pexels-photo-29586609.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 6, isActive: true },
  { name: "Vans", slug: "van", description: "Space for people and cargo", image: "https://images.pexels.com/photos/16789398/pexels-photo-16789398.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 7, isActive: true },
  { name: "Coupes", slug: "coupe", description: "Striking performance design", image: "https://images.pexels.com/photos/4517072/pexels-photo-4517072.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 8, isActive: true },
  { name: "Convertibles", slug: "convertible", description: "Open-air motoring", image: "https://images.pexels.com/photos/40217033/pexels-photo-40217033.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 9, isActive: true },
  { name: "Wagons / Estates", slug: "wagon", description: "Versatility with elegance", image: "https://images.pexels.com/photos/16531727/pexels-photo-16531727.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 10, isActive: true },
  { name: "MPVs / Minivans", slug: "mpv", description: "Flexible family transport", image: "https://images.pexels.com/photos/24536588/pexels-photo-24536588.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "body", sortOrder: 11, isActive: true },
  { name: "Luxury", slug: "luxury", description: "Exceptional comfort and craft", image: "https://images.pexels.com/photos/19240616/pexels-photo-19240616.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "collection", sortOrder: 12, isActive: true },
  { name: "Sports Cars", slug: "sports", description: "Performance with personality", image: "https://images.pexels.com/photos/17476943/pexels-photo-17476943.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "collection", sortOrder: 13, isActive: true },
  { name: "4x4 / Off-road", slug: "4x4-off-road", description: "Capability beyond the tarmac", image: "https://images.pexels.com/photos/37764856/pexels-photo-37764856.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "collection", sortOrder: 14, isActive: true },
  { name: "Hybrid", slug: "hybrid", description: "Efficiency without compromise", image: "https://images.pexels.com/photos/17447894/pexels-photo-17447894.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "collection", sortOrder: 15, isActive: true },
  { name: "Electric Vehicles", slug: "electric", description: "The next era of driving", image: "https://images.pexels.com/photos/24376862/pexels-photo-24376862.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "collection", sortOrder: 16, isActive: true },
  { name: "Commercial Vehicles", slug: "commercial", description: "Purpose-built for business", image: "https://images.pexels.com/photos/6407553/pexels-photo-6407553.jpeg?auto=compress&cs=tinysrgb&w=1200", kind: "collection", sortOrder: 17, isActive: true },
]

const brandNames = [
  "Toyota", "Nissan", "Honda", "Mazda", "Subaru", "Mercedes-Benz", "BMW", "Suzuki",
  "Lexus", "Mini", "Mitsubishi", "Audi", "Volkswagen", "Volvo", "Jeep", "Isuzu",
  "Land Rover", "Fuso", "MAN", "Scania", "Porsche", "Peugeot", "Hino", "Daihatsu",
  "Citroen", "Fiat", "Renault",
  "Hyundai", "Kia", "Ford", "Chevrolet", "Tata",
  "Tank", "GWM", "Haval", "Jetour", "Foton", "Dongfeng", "FAW",
  "JAC", "Chery", "Geely", "MG", "JMC", "Sinotruk", "Shacman",
]

const brandDomains: Record<string, string> = {
  Toyota: "toyota.com",
  Nissan: "nissan-global.com",
  Honda: "honda.com",
  Mazda: "mazda.com",
  Subaru: "subaru.com",
  "Mercedes-Benz": "mercedes-benz.com",
  BMW: "bmw.com",
  Suzuki: "suzuki.com",
  Lexus: "lexus.com",
  Mini: "mini.com",
  Mitsubishi: "mitsubishi-motors.com",
  Audi: "audi.com",
  Volkswagen: "volkswagen.com",
  Volvo: "volvocars.com",
  Jeep: "jeep.com",
  Isuzu: "isuzu.com",
  "Land Rover": "landrover.com",
  Fuso: "mitsubishi-fuso.com",
  MAN: "man.eu",
  Scania: "scania.com",
  Porsche: "porsche.com",
  Peugeot: "peugeot.com",
  Hino: "hino.com",
  Daihatsu: "daihatsu.com",
  Citroen: "citroen.com",
  Fiat: "fiat.com",
  Renault: "renault.com",
  Hyundai: "hyundai.com",
  Kia: "kia.com",
  Ford: "ford.com",
  Chevrolet: "chevrolet.com",
  Tata: "tatamotors.com",
  BYD: "byd.com",
  Tank: "tank-global.com",
  GWM: "gwm-global.com",
  Haval: "haval-global.com",
  Chery: "cheryinternational.com",
  Geely: "global.geely.com",
  Changan: "changan.com",
  JAC: "jac.com.cn",
  Foton: "fotonglobal.com",
  Dongfeng: "dfmc.com.cn",
  SAIC: "saicmotor.com",
  MG: "mg.co.uk",
  Maxus: "saicmaxus.com",
  FAW: "faw.com",
  BAIC: "baicglobal.com",
  Jetour: "jetour.com.cn",
  Omoda: "global.chery.com",
  Jaecoo: "global.chery.com",
  Wuling: "wuling.com",
  ZNA: "zna.co",
  JMC: "jmcglobal.com",
  Sinotruk: "sinotruk.com",
  Shacman: "shacman.com",
}

const simpleIconSlugs: Record<string, string> = {
  Toyota: "toyota",
  Nissan: "nissan",
  Honda: "honda",
  Mazda: "mazda",
  Subaru: "subaru",
  BMW: "bmw",
  Suzuki: "suzuki",
  Mini: "mini",
  Mitsubishi: "mitsubishi",
  Audi: "audi",
  Volkswagen: "volkswagen",
  Volvo: "volvo",
  Jeep: "jeep",
  MAN: "man",
  Scania: "scania",
  Porsche: "porsche",
  Peugeot: "peugeot",
  Fiat: "fiat",
  Renault: "renault",
  Hyundai: "hyundai",
  Kia: "kia",
  Ford: "ford",
  Chevrolet: "chevrolet",
  Tata: "tata",
  MG: "mg",
}

const verifiedFaviconFallbacks = new Set([
  "Mercedes-Benz",
  "Lexus",
  "Land Rover",
  "Fuso",
  "Hino",
  "Citroen",
  "GWM",
  "Jetour",
  "Geely",
  "Shacman",
])

export const brands: Brand[] = brandNames.map((name, index) => ({
  id: index + 1,
  name,
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  logoUrl: simpleIconSlugs[name]
    ? `https://cdn.simpleicons.org/${simpleIconSlugs[name]}/000000`
    : verifiedFaviconFallbacks.has(name)
      ? `https://www.google.com/s2/favicons?domain=${brandDomains[name]}&sz=128`
      : undefined,
  description: `${name} vehicles`,
  sortOrder: index + 1,
  isActive: true,
}))

export const formatUGX = (value: number) =>
  `UGX ${new Intl.NumberFormat("en-US").format(value)}`
