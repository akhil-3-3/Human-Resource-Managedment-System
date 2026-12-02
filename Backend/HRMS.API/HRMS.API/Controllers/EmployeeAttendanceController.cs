
using HRMS.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]

    public class EmployeeAttendanceController : ControllerBase
    {
        private readonly EmployeeAttendanceService _employeeAttendanceService;

        public EmployeeAttendanceController(EmployeeAttendanceService employeeAttendanceService)
        {
            _employeeAttendanceService = employeeAttendanceService;
        }
        [HttpGet("all")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetAllAttendance(
            DateTime workDate,
            int pageNumber = 1,
            int pageSize = 4)
        {
            var result = await _employeeAttendanceService.GetAllAttendanceAsync(
                workDate,
                pageNumber,
                pageSize
            );

            return Ok(result);
        }

        [HttpGet("late-attendance")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetLateAttendance(
            DateTime workDate,
            int pageNumber = 1,
            int pageSize = 4)
        {
            var result = await _employeeAttendanceService.GetLateAttendanceAsync(
                workDate,
                pageNumber,
                pageSize
            );

            return Ok(result);
        }
        [HttpGet("total-count")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetTotalAttendanceCount(DateTime workDate)
        {
            var result = await _employeeAttendanceService.GetTotalAttendanceCountAsync(workDate);

            return Ok(result);
        }
        [HttpGet("employee/{employeeId}")]
        [Authorize]
        public async Task<IActionResult> GetEmployeeAttendance(
    int employeeId,
    int pageNumber = 1,
    int pageSize = 10)
        {
            var result = await _employeeAttendanceService.GetEmployeeAttendanceAsync(
                employeeId,
                pageNumber,
                pageSize
            );

            return Ok(result);
        }
    

    [HttpGet("{employeeId:int}")]
        [Authorize]
        public async Task<IActionResult> GetAttendance(
        int employeeId,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 10)
        {
            var result = await _employeeAttendanceService.GetEmployeeAttendanceAsync2(
                employeeId,
                pageNumber,
                pageSize
            );

            return Ok(result);
        }
       

            [HttpPost("check-in/{employeeId}")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> CheckIn(int employeeId)
            {
                var result = await _employeeAttendanceService.CheckInAsync(employeeId);

                if (result != "Check-in successful.")
                    return BadRequest(new { message = result });

                return Ok(new { message = result });
            }

            [HttpPost("check-out/{employeeId}")]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> CheckOut(int employeeId)
            {
                var result = await _employeeAttendanceService.CheckOutAsync(employeeId);

                if (result != "Check-out successful.")
                    return BadRequest(new { message = result });

                return Ok(new { message = result });
            }

            [HttpGet("today/{employeeId}")]
        [Authorize]
        public async Task<IActionResult> GetTodayAttendance(int employeeId)
            {
                var result = await _employeeAttendanceService.GetTodayAttendanceAsync(employeeId);

                if (result == null)
                    return NotFound(new { message = "No attendance found today." });

                return Ok(result);
            }
        [HttpGet("absent")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAbsentEmployeesAsync(
    DateTime workDate,
    int pageNumber = 1,
    int pageSize = 10)
        {
            var result = await _employeeAttendanceService.GetAbsentEmployeesAsync(
                workDate,
                pageNumber,
                pageSize
            );

            return Ok(result);
        }
        [HttpGet("on-leave")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetEmployeesOnLeaveAsync(
    DateTime workDate,
    int pageNumber = 1,
    int pageSize = 10)
        {
            var result = await _employeeAttendanceService.GetEmployeesOnLeaveAsync(
                workDate,
                pageNumber,
                pageSize
            );

            return Ok(result);
        }
        [HttpGet("overview/{employeeId}")]
        [Authorize]
        public async Task<IActionResult> GetAttendanceOverview(int employeeId)
        {
            var result = await _employeeAttendanceService.GetAttendanceOverviewAsync(employeeId);

            return Ok(result);
        }

    }
    }
