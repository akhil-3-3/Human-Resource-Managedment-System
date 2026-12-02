namespace HRMS.Application.Interfaces
{
    public interface IRedisService
    {
        Task SetOtpAsync(string email, string otp);
        Task<string?> GetOtpAsync(string email);
        Task DeleteOtpAsync(string email);
    }
}