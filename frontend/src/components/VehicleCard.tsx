import type { Vehicle } from '../types/Vehicle'

interface VehicleCardProps {
  vehicle: Vehicle
}

function VehicleCard({ vehicle }: VehicleCardProps) {
  return (
    <section className="vehicle-card">
      <h2>
        {vehicle.year} {vehicle.make} {vehicle.model}
      </h2>

      <p>Mileage: {vehicle.mileage.toLocaleString()} miles</p>

      <p>Asking Price: ${vehicle.askingPrice.toLocaleString()}</p>
    </section>
  )
}

export default VehicleCard