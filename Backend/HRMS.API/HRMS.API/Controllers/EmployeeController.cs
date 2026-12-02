
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Application.Services;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]

    public class EmployeeController : ControllerBase
    {
        private readonly EmployeeService _employeeService;
        private readonly IEmployeeOtpService _employeeOtpService;
        private readonly UserService _userService;

        public EmployeeController(
            EmployeeService employeeService,
            IEmployeeOtpService employeeOtpService, UserService userService)
        {
            _employeeService = employeeService;
            _employeeOtpService = employeeOtpService;
            _userService = userService;
        }

        [HttpGet("{userId}")]
        [Authorize]
        public async Task<IActionResult> GetUsersByIdAync(int userId)
        {
            var user = await _employeeService.GetEmployeeByIdAsync(userId);

            if (user == null)
            {
                return NotFound(new { message = "User Not Found" });
            }

            return Ok(user);
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllEmployeesAsync()
        {
            var employees = await _employeeService.GetAllEmployeesAsync();
            return Ok(employees);
        }

        //[HttpGet("search")]
        //public async Task<IActionResult> GetFilteredEmployeesAsync(
        //    string? search, int pageNumber, int pageSize, string sortOrder)
        //{
        //    var searchResult = await _employeeService.GetFilteredEmployeesAsync(
        //        search, pageNumber, pageSize, sortOrder);

        //    return Ok(searchResult);
        //}

        [HttpGet("search")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetFilteredEmployees(
    [FromQuery] string? search,
    [FromQuery] int pageNumber = 1,
    [FromQuery] int pageSize = 10,
    [FromQuery] string sortOrder = "ASC",
    [FromQuery] int? departmentId = null)
        {
            var employees = await _employeeService.GetFilteredEmployeesAsync(
                search,
                pageNumber,
                pageSize,
                sortOrder,
                departmentId
            );

            return Ok(employees);
        }


        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RegisterEmployee(EmployeeWithSalaryDetails employee)
        {
            try
            {
                int employeeId = await _employeeService.RegisterEmployeeAsync(employee);

                return Ok(new
                {
                    message = "Employee registered successfully",
                    employeeId = employeeId
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        [HttpPost("send-otp")]
        [AllowAnonymous]
        public async Task<IActionResult> SendOtp(EmailOtpDTO dto)
        {
            var employeeId = await _employeeService.GetEmployeeIdByEmail(dto.Email);

            if (employeeId is null)
            {
                return Unauthorized(new { message = "Employee not registered by admin" });
            }

            await _employeeOtpService.SendOtpAsync(dto.Email);

            return Ok(new
            {
                employeeId,
                message = "OTP sent successfully. Please check your email."
            });

        }
        [HttpPost("verify-otp")]
        [AllowAnonymous]
        public async Task<IActionResult> VerifyOtp(RegisterRequestDTO dto)
        {
            bool isValid = await _employeeOtpService.VerifyOtpAsync(dto.Email, dto.OTP);

            if (!isValid)
            {
                return BadRequest(new { message = "Invalid or expired OTP." });
            }

            var id = await _userService.RegisterUserAsync(dto);


            return Ok(new {id, message = "Email verified successfully." });
        }

        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateEmployeeAsync(int EmployeeId, EmployeeDTO dto)
        {
            var hasUpdated = await _employeeService.UpdateEmployeeAsync(EmployeeId, dto);

            if (hasUpdated)
                return Ok(EmployeeId);

            return BadRequest("updation failed");
        }

        [HttpDelete("{employeeId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteEmployeeAsync(int employeeId)
        {
            var result = await _employeeService.DeleteEmployeeAsync(employeeId);

            if (result == 0)
                return NotFound("Employee Not Found");

            return Ok(new
            {
                Message = "Employee deleted successfully",
                EmployeeId = employeeId
            });
        }

        [HttpPost("upload")]
        [Authorize] 
        public async Task<IActionResult> UploadDocument([FromForm] DocumentsDto dto)
        {
            if (dto.File == null || dto.File.Length == 0)
                return BadRequest("Please select a file.");

            var allowedExtensions = new[] { ".pdf", ".jpg", ".jpeg", ".png" };

            var extension = Path.GetExtension(dto.File.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(extension))
                return BadRequest("Invalid file type.");

            var result = await _employeeService.UploadDocumentAsync(
                dto.EmployeeId, extension, dto.File);

            return Ok(new
            {
                Message = "File uploaded successfully",
                DocumentId = result
            });
        }

        [HttpGet("me")]
        [Authorize]
        public IActionResult GetCurrentUser()
        {
            return Ok(new
            {
                IsAdmin = User.IsInRole("Admin")
            });
        }
        
    }
}
