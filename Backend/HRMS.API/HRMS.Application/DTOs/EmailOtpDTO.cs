using System.ComponentModel.DataAnnotations;

namespace HRMS.Application.DTOs
{
    public class EmailOtpDTO
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
    }
}