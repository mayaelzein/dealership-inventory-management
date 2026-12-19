using DealershipInventory.Api.Data;
using DealershipInventory.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DealershipInventory.Api.DTOs;
using Microsoft.Data.SqlClient;

namespace DealershipInventory.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VehiclesController : ControllerBase
    {
        private readonly DealershipDbContext _context;

        public VehiclesController(DealershipDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<List<Vehicle>>> GetVehicles()
        {
            var vehicles = await _context.Vehicles.ToListAsync();

            return Ok(vehicles);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Vehicle>> GetVehicle(int id)
        {
            var vehicle = await _context.Vehicles.FindAsync(id);

            if (vehicle == null)
            {
                return NotFound();
            }

            return Ok(vehicle);
        }

        [HttpPost]
        public async Task<ActionResult<Vehicle>> CreateVehicle(
            VehicleRequestDto dto)
        {
            var vin = dto.Vin.Trim().ToUpperInvariant();

            bool vinExists = await _context.Vehicles
                .AnyAsync(v => v.Vin == vin);

            if (vinExists)
            {
                return Conflict(new
                {
                    message = "A vehicle with this VIN already exists."
                });
            }

            var vehicle = new Vehicle
            {
                Make = dto.Make,
                Model = dto.Model,
                Year = dto.Year!.Value,
                Vin = vin,
                Mileage = dto.Mileage!.Value,
                PurchasePrice = dto.PurchasePrice!.Value,
                AskingPrice = dto.AskingPrice!.Value
            };

            _context.Vehicles.Add(vehicle);

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
                when (ex.InnerException is SqlException sqlEx &&
                    sqlEx.Number == 2601 &&
                    sqlEx.Message.Contains("IX_Vehicles_Vin"))
            {
                return Conflict(new
                {
                    message = "A vehicle with this VIN already exists."
                });
            }

            return CreatedAtAction(
                nameof(GetVehicle),
                new { id = vehicle.Id },
                vehicle);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateVehicle(
            int id, VehicleRequestDto dto)
        {
            var vehicle = await _context.Vehicles.FindAsync(id);

            if (vehicle == null)
            {
                return NotFound();
            }

            var vin = dto.Vin.Trim().ToUpperInvariant();

            bool vinExists = await _context.Vehicles
                .AnyAsync(v => v.Vin == vin && v.Id != id);

            if (vinExists)
            {
                return Conflict(new
                {
                    message = "A vehicle with this VIN already exists."
                });
            }

            vehicle.Make = dto.Make;
            vehicle.Model = dto.Model;
            vehicle.Year = dto.Year!.Value;
            vehicle.Vin = vin;
            vehicle.Mileage = dto.Mileage!.Value;
            vehicle.PurchasePrice = dto.PurchasePrice!.Value;
            vehicle.AskingPrice = dto.AskingPrice!.Value;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
                when (ex.InnerException is SqlException sqlEx &&
                    sqlEx.Number == 2601 &&
                    sqlEx.Message.Contains("IX_Vehicles_Vin"))
            {
                return Conflict(new
                {
                    message = "A vehicle with this VIN already exists."
                });
            }

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteVehicle(int id)
        {
            var vehicle = await _context.Vehicles.FindAsync(id);

            if (vehicle == null)
            {
                return NotFound();
            }

            _context.Vehicles.Remove(vehicle);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}