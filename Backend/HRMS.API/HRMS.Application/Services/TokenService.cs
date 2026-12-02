using HRMS.Application.DTOs;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace HRMS.Application.Services
{
    public class TokenService
    {
        private readonly IConfiguration _configuration;

        public TokenService(IConfiguration configuration)
        {
            _configuration = configuration;
        }

        public string GenerateToken(UserWithRoleName userWithRoleName)
        {
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, userWithRoleName.EmployeeId.ToString()),
                new Claim(ClaimTypes.Name, userWithRoleName.EmployeeName),
                new Claim(ClaimTypes.Role, userWithRoleName.RoleName),
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    _configuration["Jwt:Key"]!));

            var credentials = new SigningCredentials(
                key, SecurityAlgorithms.HmacSha256);

            var expiration = DateTime.UtcNow.AddMinutes(
                Convert.ToDouble(
                    _configuration["Jwt:DurationInMinutes"]));

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: expiration,
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public ClaimsPrincipal? ValidateToken(string token)
        {
            var tokenHandler = new JwtSecurityTokenHandler();

            var key = Encoding.UTF8.GetBytes(
                _configuration["Jwt:Key"]!);

            try
            {
                var principal = tokenHandler.ValidateToken(token,
                    new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ValidateIssuerSigningKey = true,

                        ValidIssuer = _configuration["Jwt:Issuer"],
                        ValidAudience = _configuration["Jwt:Audience"],

                        IssuerSigningKey = new SymmetricSecurityKey(key),

                        ClockSkew = TimeSpan.Zero
                    },
                    out SecurityToken validatedToken);

                return principal;
            }
            catch
            {
                return null;
            }
        }

        public (int EmployeeId, string EmployeeName, string RoleName)? GetLoggedInUser(HttpRequest request)
{
    var token = request.Cookies["AuthToken"];

    if (string.IsNullOrEmpty(token))
        return null;

    var principal = ValidateToken(token);

    if (principal == null)
        return null;

    var employeeId = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
    var employeeName = principal.FindFirst(ClaimTypes.Name)?.Value;
    var roleName = principal.FindFirst(ClaimTypes.Role)?.Value;

    if (!int.TryParse(employeeId, out int id))
        return null;

    return (id, employeeName ?? "", roleName ?? "");
}
    }
}
