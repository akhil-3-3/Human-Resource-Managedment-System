
using HRMS.Application.Interfaces;
using StackExchange.Redis;

namespace HRMS.Infrastructure.Services
{
    public class RedisService : IRedisService
    {
        private readonly IDatabase _database;

        public RedisService(IConnectionMultiplexer redis)
        {
            _database = redis.GetDatabase();
        }

        public async Task SetOtpAsync(string email, string otp)
        {
            await _database.StringSetAsync(
                $"employee-otp:{email.Trim().ToLowerInvariant()}",
                otp,
                TimeSpan.FromMinutes(5)
            );
        }

        public async Task<string?> GetOtpAsync(string email)
        {
            var otp = await _database.StringGetAsync(
                $"employee-otp:{email.Trim().ToLowerInvariant()}"
            );

            return otp.HasValue ? otp.ToString() : null;
        }

        public async Task DeleteOtpAsync(string email)
        {
            await _database.KeyDeleteAsync(
                $"employee-otp:{email.Trim().ToLowerInvariant()}"
            );
        }
    }
}
