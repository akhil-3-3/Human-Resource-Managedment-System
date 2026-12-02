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
    public class DepartmentController : ControllerBase
    {
        private readonly DepartmentService _departmentService;
        public DepartmentController(DepartmentService departmentService )
        {
            _departmentService = departmentService;
        }

        [HttpGet("{departmentId}")]
        [Authorize(Roles = "Admin,Employee")]

        public async Task<IActionResult> GetDepartmentByIdAsync(int departmentId)
        {
            var dept = await _departmentService.GetDepartmentByIdAsync(departmentId);
            if (dept == null)
            {
                return NotFound("Department Not Found");
            }
            return Ok(dept);
        }
        [HttpGet]
        [Authorize(Roles = "Admin,Employee")]

        public async Task<IActionResult> GetAllDepartmentsByAsync()
        {
            var result = await _departmentService.GetAllDepartmentsByAsync();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> RegisterDepartmentAsync(DepartmentDTO dto)
        {
            var deptId = await _departmentService.RegisterDepartmentAsync(dto);
            return Ok(deptId);

        }
        [HttpPut("{departmentId}")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> UpdateDepartmentsAsync(int departmentId, DepartmentDTO dto)
        {
            var result = await _departmentService.UpdateDepartmentsAsync(departmentId, dto);
            if (!result)
            {
                return NotFound("Department Not Found");
            }
            return Ok("Department updated successfully");
        }
        [HttpDelete("{departmentId}")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> DeleteDepartmentAsync(int departmentId)
        {
            var result = await _departmentService?.DeleteDepartmentAsync(departmentId);
            if (result == 0)
            {
                return NotFound("Department not found");
            }
            return Ok(result);
        }
        [HttpGet("departments-with-designations")]
        [Authorize(Roles = "Admin,Employee")]

        public async Task<IActionResult> GetDepartmentsWithDesignations()
        {
            var result = await _departmentService.GetDepartmentsWithDesignationsAsync();

            return Content(result, "application/json");
        }


    }
}
