
using HRMS.Application.Interfaces;
using HRMS.Infrastructure.Services;
using System.Security.Cryptography;
using System.Text;

namespace HRMS.Application.Services
{
    public class EmployeeOtpService : IEmployeeOtpService
    {
        private readonly IRedisService _redisService;
        private readonly EmailService _emailService;

        public EmployeeOtpService(
            IRedisService redisService,
            EmailService emailService)
        {
            _redisService = redisService;
            _emailService = emailService;
        }

        public async Task SendOtpAsync(string email)
        {
            string otp = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();
            Console.WriteLine(otp);
            string hashedOtp = Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(otp))
            );

            await _redisService.SetOtpAsync(email, hashedOtp);

            await _emailService.SendOtpEmailAsync(email, otp);
        }

        public async Task<bool> VerifyOtpAsync(string email, string otp)
        {
            string? storedOtp = await _redisService.GetOtpAsync(email);

            if (storedOtp == null)
                return false;

            string hashedOtp = Convert.ToHexString(
                SHA256.HashData(Encoding.UTF8.GetBytes(otp))
            );

            if (!CryptographicOperations.FixedTimeEquals(
                Convert.FromHexString(storedOtp),
                Convert.FromHexString(hashedOtp)))
            {
                return false;
            }

            await _redisService.DeleteOtpAsync(email);

            return true;
        }
    }
}
