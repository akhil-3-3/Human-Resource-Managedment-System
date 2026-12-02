using HRMS.Application.DTOs;
using HRMS.Application.Services;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PayRollController : ControllerBase
    {
        private readonly PayRollService _rollService;
        public PayRollController(PayRollService rollService)
        {
            _rollService = rollService;
        }
        [HttpGet]
        [Authorize(Roles = "Admin,Employee")]

        public async Task<IActionResult?> GetMonthlyPayrollAsync(int employeeId, int payrollMonth, int payrollYear)
        {
            var result = await _rollService.GetMonthlyPayrollAsync(employeeId, payrollMonth, payrollYear);
            return Ok(result);
        }
        [HttpGet("all")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetAllSalaryAsync(int payrollMonth, int payrollYear)
        {
            var result = await _rollService.GetAllSalaryAsync(payrollMonth, payrollYear);
            return Ok(result);
        }
        [HttpGet("pending-employees")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetPendingPayrollEmployees(int month, int year)
        {
            var employees = await _rollService.GetPendingPayrollEmployeesAsync(month, year);

            return Ok(employees);
        }


        [HttpGet("paid")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetPaidPayroll(int month, int year)
        {
            var payroll = await _rollService.GetPaidPayrollAsync(month, year);

            return Ok(payroll);
        }

        [HttpPost("add")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> AddPayroll(AddPayroll payroll)
        {
            if (payroll.TotalDeduction < 0)
                return BadRequest("Deduction cannot be negative.");

            var result = await _rollService.AddPayrollAsync(payroll);

            return Ok(new
            {
                message = "Payroll generated successfully",
                payRollId = result
            });
        }
    }
}
