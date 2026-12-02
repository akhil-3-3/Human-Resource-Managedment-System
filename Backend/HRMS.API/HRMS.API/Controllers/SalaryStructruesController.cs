using HRMS.Application.DTOs;
using HRMS.Application.Services;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SalaryStructruesController : ControllerBase
    {
        private readonly SalaryStructuresService _salaryStructuresService;
        public SalaryStructruesController(SalaryStructuresService salaryStructuresService)
        {
            _salaryStructuresService = salaryStructuresService;
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> GetAllEmployeesWithSalary()
        {
            var result = await _salaryStructuresService.GetAllEmployeesWithSalary();

            return Ok(result);
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> AddemploAddEmployeeSalaryAsync(SalaryStructuresDTO salaryDto)
        {
            var result = await _salaryStructuresService.AddEmployeeSalaryAsync(salaryDto);
                return Ok(result);
        }
        [HttpPut]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> UpdateEmployeeSalaryAsync(SalaryStructuresDTO salaryDto)
        {
            var result = await _salaryStructuresService.UpdateEmployeeSalaryAsync(salaryDto);
            return Ok(result);
        }
        [HttpDelete]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> DeleteEmployeeSalaryAsync(int employeeId)
        {
            var result = await _salaryStructuresService.DeleteEmployeeSalaryAsync(employeeId);
            return Ok(result);
        }
        [HttpGet("{EmployeeId}")]
        [Authorize(Roles = "Admin,Employee")]

        public async Task<IActionResult> GetSalaryByIdAsync(int EmployeeId)
        {
            var result = await _salaryStructuresService.GetSalaryByIdAsync(EmployeeId);
            if (result == null)
            {
                return NotFound("Employee Not Found");
            }
            return Ok(result);
        }


    }


}
