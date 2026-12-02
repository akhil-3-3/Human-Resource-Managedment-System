using HRMS.Application.DTOs;
using HRMS.Application.Services;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using System.Security.Claims;

namespace HRMS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly UserService _userService;
        private readonly TokenService _tokenService;
        public UserController(UserService userService, TokenService tokenService)
        {
            _userService = userService;
            _tokenService = tokenService;
        }

        [HttpGet("{userId}")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetUsersByIdAync(int userId)
        {
            var user = await _userService.GetUserByIdAsync(userId);

            if (user == null)
            {
                return NotFound(new { message = "User Not Found" });
            }
            return Ok(user);


        }

        //[HttpPost("register")]
        //public async Task<IActionResult> Register(RegisterRequestDTO request)
        //{
        //    var existing = await _userService.CheckExistingUser(request.Username);

        //    if (existing)
        //    {
        //        return BadRequest("Username already exist");
        //    }

        //    var userId = await _userService.RegisterUserAsync(request);
        //    return Ok(userId);
        //    //return CreatedAtAction(nameof(GetUsersByIdAync), new { userId = userId });
        //}

        [HttpGet]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userService.GetAllUsersAsync();
            return Ok(users);
        }


        [HttpPost("login")]
        [AllowAnonymous]

        [EnableRateLimiting("FixedPolicy")]
        public async Task<IActionResult> Login(LoginDTO dto)
        {
            var existing = await _userService.GetUserByUsernameAsync(dto.Username);

            if (existing == null)
            {
                return NotFound("User not found");
            }

            bool isValid = BCrypt.Net.BCrypt.Verify(dto.Password, existing.PasswordHash);

            if (!isValid)
            {
                return Unauthorized("Invalid username or password");
            }

            var token = _tokenService.GenerateToken(existing);

            Response.Cookies.Append("AuthToken", token, new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Expires = DateTime.UtcNow.AddMinutes(60)
            });

            return Ok(new
            {
                message = "Login successful",
                roleName = existing.RoleName,
                employeeId = existing.EmployeeId
            });
        }

        [HttpGet("roles")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetAllRolesAsync()
        {
            var result = await _userService.GetAllRolesAsync();
            return Ok(result);
        }


        [HttpPost("logout")]
        [Authorize]

        public IActionResult Logout()
        {
            Response.Cookies.Delete("AuthToken", new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None
            });

            return Ok(new
            {
                message = "Logout successful"
            });
        }
       
    }
}
