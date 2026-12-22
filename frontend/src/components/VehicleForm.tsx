import type { ChangeEvent, FormEvent } from 'react'
import { useState } from 'react'
import type { Vehicle } from '../types/Vehicle'

interface VehicleFormProps {
  onCancel: () => void
  onSave: (vehicle: Vehicle) => void
  vehicle?: Vehicle
}

function VehicleForm({
  onCancel,
  onSave,
  vehicle
}: VehicleFormProps) {

  const [formData, setFormData] = useState({
    make: vehicle?.make ?? '',
    model: vehicle?.model ?? '',
    year: vehicle?.year.toString() ?? '',
    vin: vehicle?.vin ?? '',
    mileage: vehicle?.mileage.toString() ?? '',
    purchasePrice: vehicle?.purchasePrice.toString() ?? '',
    askingPrice: vehicle?.askingPrice.toString() ?? ''
  })

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target

    setFormData(previousData => ({
      ...previousData,
      [name]: value
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (saving) return

    setSaving(true)
    setError('')

    const vehicleData = {
      make: formData.make.trim(),
      model: formData.model.trim(),
      year: Number(formData.year),
      vin: formData.vin.trim().toUpperCase(),
      mileage: Number(formData.mileage),
      purchasePrice: Number(formData.purchasePrice),
      askingPrice: Number(formData.askingPrice)
    }

    try {
      const url = vehicle
        ? `/api/vehicles/${vehicle.id}`
        : '/api/vehicles'

      const response = await fetch(url, {
        method: vehicle ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(vehicleData)
      })

      if (!response.ok) {
        const result = await response.json().catch(() => null)

        if (response.status === 409) {
          throw new Error(
            'A vehicle with this VIN already exists.'
          )
        }

        if (response.status === 400) {
          const messages = result?.errors
            ? Object.values(result.errors).flat().join(' ')
            : 'Please check your vehicle information.'

          throw new Error(messages)
        }

        if (response.status === 404) {
          throw new Error('Vehicle not found.')
        }

        throw new Error('Unable to save vehicle.')
      }

      if (vehicle) {
        onSave({ ...vehicle, ...vehicleData })
      } else {
        const createdVehicle: Vehicle = await response.json()
        onSave(createdVehicle)
      }

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong.'
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      className="vehicle-form"
      onSubmit={handleSubmit}
    >
      <h2>{vehicle ? 'Edit Vehicle' : 'Add Vehicle'}</h2>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-grid">
        <label>
          Make
          <input
            type="text"
            name="make"
            value={formData.make}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Model
          <input
            type="text"
            name="model"
            value={formData.model}
            onChange={handleChange}
            required
          />
        </label>

        <label>
          Year
          <input
            type="number"
            name="year"
            value={formData.year}
            onChange={handleChange}
            min="1886"
            max="2100"
            required
          />
        </label>

        <label>
          VIN
          <input
            type="text"
            name="vin"
            value={formData.vin}
            onChange={handleChange}
            minLength={17}
            maxLength={17}
            pattern="[A-HJ-NPR-Za-hj-npr-z0-9]{17}"
            title="Enter a 17-character VIN without I, O or Q."
            required
          />
        </label>

        <label>
          Mileage
          <input
            type="number"
            name="mileage"
            value={formData.mileage}
            onChange={handleChange}
            min="0"
            required
          />
        </label>

        <label>
          Purchase Price ($)
          <input
            type="number"
            name="purchasePrice"
            value={formData.purchasePrice}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />
        </label>

        <label>
          Asking Price ($)
          <input
            type="number"
            name="askingPrice"
            value={formData.askingPrice}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
          />
        </label>
      </div>

      <div className="form-actions">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>

        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Vehicle'}
        </button>
      </div>
    </form>
  )
}

export default VehicleForm