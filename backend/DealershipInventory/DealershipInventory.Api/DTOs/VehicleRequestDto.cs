using System.ComponentModel.DataAnnotations;

namespace DealershipInventory.Api.DTOs
{
    public class VehicleRequestDto
    {
        [Required]
        public string Make { get; set; } = "";

        [Required]
        public string Model { get; set; } = "";

        [Required]
        [Range(1886, 2100)]
        public int? Year { get; set; }

        [Required]
        [StringLength(17, MinimumLength = 17)]
        public string Vin { get; set; } = "";

        [Required]
        [Range(0, int.MaxValue)]
        public int? Mileage { get; set; }

        [Required]
        [Range(typeof(decimal), "0", "9999999999999999.99")]
        public decimal? PurchasePrice { get; set; }

        [Required]
        [Range(typeof(decimal), "0", "9999999999999999.99")]
        public decimal? AskingPrice { get; set; }
    }
}