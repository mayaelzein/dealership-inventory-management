import { useEffect, useState } from 'react'
import './App.css'
import SummaryCard from './components/SummaryCard'
import VehicleCard from './components/VehicleCard'
import type { Vehicle } from './types/Vehicle'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function App() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const search = searchTerm.trim().toLowerCase()

  const filteredVehicles = vehicles.filter(vehicle =>
    vehicle.make.toLowerCase().includes(search) ||
    vehicle.model.toLowerCase().includes(search) ||
    vehicle.vin.toLowerCase().includes(search)
  )

  useEffect(() => {
    const controller = new AbortController()

    async function fetchVehicles() {
      try {
        const response = await fetch('/api/vehicles', {
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error('Failed to retrieve inventory.')
        }

        const data: Vehicle[] = await response.json()

        setVehicles(data)
      } catch {
        if (!controller.signal.aborted) {
          setError('Unable to load vehicle inventory.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    fetchVehicles()

    return () => controller.abort()
  }, [])
  const totalVehicles = vehicles.length

  const totalAcquisitionCost = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.purchasePrice, 0
  )

  const totalAskingValue = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.askingPrice, 0
  )

  const potentialGrossProfit = totalAskingValue - totalAcquisitionCost;

  return (
    <main>
      <h1>Dealership Inventory</h1>

      {loading && <p>Loading inventory...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="summary-grid">
          <SummaryCard
            title="Total Vehicles"
            value={totalVehicles.toLocaleString()}
          />

          <SummaryCard
            title="Acquisition Cost"
            value={currencyFormatter.format(totalAcquisitionCost)}
          />

          <SummaryCard
            title="Total Asking Value"
            value={currencyFormatter.format(totalAskingValue)}
          />

          <SummaryCard
            title="Potential Gross Profit"
            value={currencyFormatter.format(potentialGrossProfit)}
          />
        </div>

        <h2>Vehicle Inventory</h2>

        <input
          type="search"
          className="search-input"
          placeholder="Search by make, model, or VIN"
          aria-label="Search inventory"
          value={searchTerm}
          onChange={event => setSearchTerm(event.target.value)}
        />

        {filteredVehicles.length === 0 && (
          <p>No vehicles found.</p>
        )}
        
          <div className="vehicle-grid">
            {filteredVehicles.map(vehicle => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
              />
            ))}
          </div>
        </>
      )}
    </main>
  )
}

export default App