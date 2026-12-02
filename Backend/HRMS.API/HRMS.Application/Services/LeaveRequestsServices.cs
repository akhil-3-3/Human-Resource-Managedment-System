using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Mvc;

namespace HRMS.Application.Services
{
    public class LeaveRequestsServices
    {
        private readonly ILeaveRequestsRepository _leaveRequestsRepository;
        public LeaveRequestsServices(ILeaveRequestsRepository leaveRequestsRepository)
        {
            _leaveRequestsRepository = leaveRequestsRepository;
        }
        public async Task<int> SubmitRequestAsync(LeaveRequestsDto dto)
        {
            var leaveRequests = LeaveRequestsDto.ToLeaveRequests(dto);
            return await _leaveRequestsRepository.SubmitRequestAsync(leaveRequests);
        }
        public async Task<LeaveApprovalResponse> ApproveLeaveRequestAsync(
            int leaveId,
            string status,
            string approvedBy,
            string remarks)
        {
            return await _leaveRequestsRepository.ApproveLeaveRequestAsync(
             leaveId,
             status,
             approvedBy,
             remarks);
        }
        public async Task<IEnumerable<LeaveResponseEmpDto>> GetLeaveRequestsByEmployeeId(int employeeId)
        {
            return await _leaveRequestsRepository.GetLeaveRequestsByEmployeeId(employeeId);
        }
        public async Task<int> CancelLeaveRequestAsync(int leaveId)
        {
            return await _leaveRequestsRepository.CancelLeaveRequestAsync(leaveId);
        }
        public async Task<PagedResponse<LeaveRequestReportDTO>> GetFilteredLeaveRequestsAsync(
      DateTime? fromDate,
      DateTime? toDate,
      int? departmentId,
      string? status,
      int pageNumber,
      int pageSize)
        {
            return await _leaveRequestsRepository.GetFilteredLeaveRequestsAsync(fromDate, toDate, departmentId, status, pageNumber, pageSize);

        }
        
        public async Task<int> GetLeaveRequestCountByStatusAsync(string status)
        {
            return await _leaveRequestsRepository.GetLeaveRequestCountByStatusAsync(status);
        }
        public async Task<bool> AllocateLeaveBalanceAsync(
    int employeeId,
    int leaveTypeId,
    int year,
    decimal openingBalance)
        {
            return await _leaveRequestsRepository.AllocateLeaveBalanceAsync(
                employeeId,
                leaveTypeId,
                year,
                openingBalance
            );
        }
        public async Task<IEnumerable<LeaveTypesDTO>> GetAllLeaveTypesAsync()
        {
            return await _leaveRequestsRepository.GetAllLeaveTypesAsync();
        }


    }
}
