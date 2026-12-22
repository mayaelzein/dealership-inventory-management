import { useEffect, useState } from 'react'
import './App.css'
import SummaryCard from './components/SummaryCard'
import VehicleForm from './components/VehicleForm'
import VehicleTable from './components/VehicleTable'
import type { Vehicle } from './types/Vehicle'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

function App() {
  // Inventory state
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Search and sorting
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('')

  // Add and edit form
  const [showForm, setShowForm] = useState(false)
  const [editingVehicle, setEditingVehicle] =
    useState<Vehicle | null>(null)

  // Delete operation
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  // Retrieve inventory from the API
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

  // Calculate inventory metrics
  const totalVehicles = vehicles.length

  const totalAcquisitionCost = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.purchasePrice, 0
  )

  const totalAskingValue = vehicles.reduce(
    (sum, vehicle) => sum + vehicle.askingPrice, 0
  )

  const potentialGrossProfit =
    totalAskingValue - totalAcquisitionCost

  // Filter inventory
  const search = searchTerm.trim().toLowerCase()

  const filteredVehicles = vehicles.filter(vehicle =>
    vehicle.make.toLowerCase().includes(search) ||
    vehicle.model.toLowerCase().includes(search) ||
    vehicle.vin.toLowerCase().includes(search)
  )

  // Sort inventory
  const sortedVehicles = [...filteredVehicles]

  switch (sortBy) {
    case 'priceAsc':
      sortedVehicles.sort((a, b) => a.askingPrice - b.askingPrice)
      break

    case 'priceDesc':
      sortedVehicles.sort((a, b) => b.askingPrice - a.askingPrice)
      break

    case 'yearDesc':
      sortedVehicles.sort((a, b) => b.year - a.year)
      break

    case 'yearAsc':
      sortedVehicles.sort((a, b) => a.year - b.year)
      break

    case 'mileageAsc':
      sortedVehicles.sort((a, b) => a.mileage - b.mileage)
      break

    case 'mileageDesc':
      sortedVehicles.sort((a, b) => b.mileage - a.mileage)
      break
  }

  // Close and reset the vehicle form
  function handleCancel() {
    setShowForm(false)
    setEditingVehicle(null)
  }

  // Open an empty vehicle form
  function handleAdd() {
    setEditingVehicle(null)
    setDeleteError('')
    setShowForm(true)
  }

  // Open the form with existing vehicle information
  function handleEdit(vehicle: Vehicle) {
    setEditingVehicle(vehicle)
    setDeleteError('')
    setShowForm(true)
  }

  // Update React state after a successful POST or PUT
  function handleSave(savedVehicle: Vehicle) {
    setVehicles(previousVehicles => {
      const exists = previousVehicles.some(
        vehicle => vehicle.id === savedVehicle.id
      )

      if (exists) {
        return previousVehicles.map(vehicle =>
          vehicle.id === savedVehicle.id
            ? savedVehicle
            : vehicle
        )
      }

      return [...previousVehicles, savedVehicle]
    })

    setSearchTerm('')
    handleCancel()
  }

  // Delete a vehicle through the API
  async function handleDelete(vehicle: Vehicle) {
    if (deleting || showForm) return

    const confirmed = window.confirm(
      `Permanently delete the ${vehicle.year} ${vehicle.make} ${vehicle.model}?\nVIN: ${vehicle.vin}`
    )

    if (!confirmed) return

    setDeleting(true)
    setDeleteError('')

    try {
      const response = await fetch(
        `/api/vehicles/${vehicle.id}`,
        {
          method: 'DELETE'
        }
      )

      if (!response.ok) {
        throw new Error('Unable to delete vehicle.')
      }

      setVehicles(previousVehicles =>
        previousVehicles.filter(v => v.id !== vehicle.id)
      )
    } catch {
      setDeleteError('Unable to delete vehicle. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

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

          <div className="inventory-toolbar">
            <input
              type="search"
              className="search-input"
              placeholder="Search by make, model, or VIN"
              aria-label="Search inventory"
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />

            <select
              className="sort-select"
              aria-label="Sort inventory"
              value={sortBy}
              onChange={event => setSortBy(event.target.value)}
            >
              <option value="">Default order</option>
              <option value="priceAsc">Price (Low to High)</option>
              <option value="priceDesc">Price (High to Low)</option>
              <option value="yearDesc">Year (Newest First)</option>
              <option value="yearAsc">Year (Oldest First)</option>
              <option value="mileageAsc">Mileage (Low to High)</option>
              <option value="mileageDesc">Mileage (High to Low)</option>
            </select>

            <button
              type="button"
              className="add-vehicle-button"
              onClick={handleAdd}
              disabled={showForm || deleting}
            >
              + Add Vehicle
            </button>
          </div>

          {deleteError && (
            <p className="form-error" role="alert">
              {deleteError}
            </p>
          )}

          {showForm && (
            <VehicleForm
              key={editingVehicle?.id ?? 'new'}
              vehicle={editingVehicle ?? undefined}
              onCancel={handleCancel}
              onSave={handleSave}
            />
          )}

          {sortedVehicles.length === 0 ? (
            <p>No vehicles found.</p>
          ) : (
            <VehicleTable
              vehicles={sortedVehicles}
              onEdit={handleEdit}
              onDelete={handleDelete}
              disabled={showForm || deleting}
            />
          )}
        </>
      )}
    </main>
  )
}

export default App