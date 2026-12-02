namespace HRMS.Application.DTOs
{
    public class RegisterRequestDTO
    {
        public string Email { get; set; } = string.Empty;

        //[Required]
        //[StringLength(6, MinimumLength = 6)]
        public string OTP { get; set; } = string.Empty;
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
}
