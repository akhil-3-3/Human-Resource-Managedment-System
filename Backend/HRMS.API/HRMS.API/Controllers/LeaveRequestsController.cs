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
    public class LeaveRequestsController : ControllerBase
    {
        private readonly LeaveRequestsServices _leaveRequestsService;
        private readonly TokenService _tokenService;

        public LeaveRequestsController(LeaveRequestsServices leaveRequestsService, TokenService tokenService)
        {
            _leaveRequestsService = leaveRequestsService;
            _tokenService = tokenService;   
        }

        [HttpPost]
        [Authorize(Roles = "Employee")]

        public async Task<IActionResult> SubmitRequestAsync(LeaveRequestsDto dto)
        {
            var LeaveRequestId = await _leaveRequestsService.SubmitRequestAsync(dto);
            return Ok(LeaveRequestId);
        }

        //[HttpPut]
        //public async Task<IActionResult> ApproveLeaveRequestAsync(int LeaveId, string status,string ApprovedBy, string Remarks)
        //{
        //    var hasUpdated = await _leaveRequestsService.ApproveLeaveRequestAsync(LeaveId, status, ApprovedBy, Remarks);
        //    if (hasUpdated)
        //    {

        //        return Ok($"{status} successful");
        //    }
        //    return BadRequest($"{status} failed");
        //}
        [HttpPut("approve")]
        [Authorize(Roles = "Admin")]

        public async Task<IActionResult> ApproveLeaveRequestAsync(
            [FromQuery] int LeaveId,
            [FromQuery] string status,
            [FromQuery] string? Remarks)
        {
            if (LeaveId <= 0)
                return BadRequest("Invalid Leave ID.");

            if (string.IsNullOrWhiteSpace(status) ||
                (!status.Equals("Approved", StringComparison.OrdinalIgnoreCase) &&
                 !status.Equals("Rejected", StringComparison.OrdinalIgnoreCase)))
            {
                return BadRequest("Status must be Approved or Rejected.");
            }

            var user = _tokenService.GetLoggedInUser(Request);

            if (user == null)
                return Unauthorized("Please login first.");

            string employeeName = user.Value.EmployeeName;

            var result = await _leaveRequestsService.ApproveLeaveRequestAsync(
                LeaveId,
                status,
                employeeName,
                Remarks ?? ""
            );

            if (!result.Success)
                return BadRequest(result);

            return Ok(result);
        }
        //    [HttpPut]
        //    public async Task<IActionResult> ApproveLeaveRequestAsync(
        //int LeaveId,
        //string status,
        //string Remarks)
        //    {
        //        var user = _tokenService.GetLoggedInUser(Request);

        //        if (user == null)
        //            return Unauthorized("Please login first");

        //        //int employeeId = user.Value.EmployeeId;
        //        string employeeName = user.Value.EmployeeName;
        //        //string roleName = user.Value.RoleName;

        //        var hasUpdated =
        //            await _leaveRequestsService.ApproveLeaveRequestAsync(
        //                LeaveId,
        //                status,
        //                employeeName,
        //                Remarks
        //            );

        //        if (hasUpdated)
        //            return Ok($"{status} successful");

        //        return BadRequest($"{status} failed");
        //    }

        [HttpGet]
        [Authorize(Roles = "Admin,Employee")]

        public async Task<IActionResult> GetLeaveRequestsByEmployeeId(int employeeId)
        {
            var result = await _leaveRequestsService.GetLeaveRequestsByEmployeeId(employeeId);
            return Ok(result);
        }

        [HttpDelete]
        [Authorize(Roles = "Employee")]
        public async Task<IActionResult> CancelLeaveRequestAsync(int leaveId)
        {
            var result = await _leaveRequestsService.CancelLeaveRequestAsync(leaveId);

            if (result == 0)
                return BadRequest(new { message = "Leave request not found or cannot be cancelled." });

            return Ok(new { message = "Leave request cancelled successfully." });
        }
        [HttpGet("filter")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetFilteredLeaveRequests(
    DateTime? fromDate,
    DateTime? toDate,
    int? departmentId,
    string? status,
    int pageNumber,int pageSize)
        {
            var result = await _leaveRequestsService.GetFilteredLeaveRequestsAsync(
                fromDate,
                toDate,
                departmentId,
                status,
                pageNumber,
                pageSize
            );

            return Ok(result);
        }
        [HttpGet("status-count")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetLeaveRequestCountByStatusAsync(string status)
        {
            var result = await _leaveRequestsService.GetLeaveRequestCountByStatusAsync(status);
            return Ok(result);
        }
        [HttpPut("balance")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AllocateLeaveBalanceAsync(
    [FromBody] LeaveBalanceAllocationDto dto)
        {
            var result = await _leaveRequestsService.AllocateLeaveBalanceAsync(
                dto.EmployeeId,
                dto.LeaveTypeId,
                dto.Year,
                dto.OpeningBalance
            );

            if (!result)
            {
                return BadRequest(new
                {
                    message = "Leave balance allocation failed. Check the employee, leave type, annual allowance and existing balance."
                });
            }

            return Ok(new
            {
                message = "Leave balance allocated successfully."
            });
        }

        [HttpGet("leave-types")]
        [Authorize(Roles = "Admin,Employee")]

        public async Task<IActionResult> GetAllLeaveTypesAsync()
        {
            var result = await _leaveRequestsService.GetAllLeaveTypesAsync();

            return Ok(result);
        }
    }



}











