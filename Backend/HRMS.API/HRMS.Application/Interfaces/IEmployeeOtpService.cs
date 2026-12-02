namespace HRMS.Application.Interfaces
{
    public interface IEmployeeOtpService
    {
        Task SendOtpAsync(string email);
        Task<bool> VerifyOtpAsync(string email, string otp);
    }
}