import { DealershipHome } from "@/components/dealership-home"
import { getPublishedVehicles } from "@/lib/vehicle-repository"

export const dynamic = "force-dynamic"

export default async function Page() {
  const vehicles = await getPublishedVehicles()
  return <DealershipHome vehicles={vehicles} />
}
