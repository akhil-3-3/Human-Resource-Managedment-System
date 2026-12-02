using HRMS.Application.DTOs;
using HRMS.Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DesignationController : ControllerBase
    {
        private readonly DesignationService _designationService;

        public DesignationController(DesignationService designationService)
        {
            _designationService = designationService;
        }

        [HttpGet("{designationId}")]
        [Authorize(Roles = "Admin,Employee")]
        public async Task<IActionResult> GetDesignationByIdAsync(int designationId)
        {
            var designation = await _designationService.GetDesignationByIdAsync(designationId);

            if (designation == null)
                return NotFound("Designation Not Found");

            return Ok(designation);
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Employee")]
        public async Task<IActionResult> GetAllDesignationsAsync()
        {
            var result = await _designationService.GetAllDesignationsAsync();

            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RegisterDesignationAsync(DesignationDTO dto)
        {
            var designationId = await _designationService.RegisterDesignationAsync(dto);

            return Ok(designationId);
        }

        [HttpPut("{designationId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateDesignationAsync(int designationId, DesignationDTO dto)
        {
            var result = await _designationService.UpdateDesignationAsync(designationId, dto);

            if (!result)
                return NotFound("Designation Not Found");

            return Ok("Designation updated successfully");
        }

        [HttpDelete("{designationId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteDesignationAsync(int designationId)
        {
            var result = await _designationService.DeleteDesignationAsync(designationId);

            if (result == 0)
                return NotFound("Designation Not Found");

            return Ok("Designation deleted successfully");
        }
    }
}