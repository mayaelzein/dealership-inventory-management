import type { Vehicle } from '../types/Vehicle'

interface VehicleTableProps {
  vehicles: Vehicle[]
  onEdit: (vehicle: Vehicle) => void
  onDelete: (vehicle: Vehicle) => Promise<void>
  disabled: boolean
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function VehicleTable({
  vehicles,
  onEdit,
  onDelete,
  disabled
}: VehicleTableProps) {
  return (
    <div className="table-container">
      <table className="vehicle-table">
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Mileage</th>
            <th>Purchase Price</th>
            <th>Asking Price</th>
            <th>Potential Profit</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {vehicles.map(vehicle => (
            <tr key={vehicle.id}>
              <td>
                <div className="vehicle-name">
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </div>

                <div className="vehicle-vin">
                  {vehicle.vin}
                </div>
              </td>

              <td>
                {vehicle.mileage.toLocaleString('en-US')} mi
              </td>

              <td>
                {currencyFormatter.format(vehicle.purchasePrice)}
              </td>

              <td>
                {currencyFormatter.format(vehicle.askingPrice)}
              </td>

              <td
                className={
                  vehicle.askingPrice >= vehicle.purchasePrice
                    ? 'profit-positive'
                    : 'profit-negative'
                }
              >
                {currencyFormatter.format(
                  vehicle.askingPrice - vehicle.purchasePrice
                )}
              </td>

              <td>
                <div className="vehicle-actions">
                  <button
                    type="button"
                    className="edit-button"
                    onClick={() => onEdit(vehicle)}
                    disabled={disabled}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => onDelete(vehicle)}
                    disabled={disabled}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default VehicleTable