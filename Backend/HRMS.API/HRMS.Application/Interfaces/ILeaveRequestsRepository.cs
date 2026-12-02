using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface ILeaveRequestsRepository
    {
        Task<int> SubmitRequestAsync(LeaveRequests leaveRequests);
        Task<LeaveApprovalResponse> ApproveLeaveRequestAsync(
           int leaveId,
           string status,
           string approvedBy,
           string remarks);
        Task<IEnumerable<LeaveResponseEmpDto>> GetLeaveRequestsByEmployeeId(int employeeId);
        Task<IEnumerable<LeaveTypesDTO>> GetAllLeaveTypesAsync();


        //Task<bool> ApproveLeaveRequestAsync(int EmployeeID, string status, string ApprovedBy, string Remarks);
        Task<int> CancelLeaveRequestAsync(int leaveId);
        Task<PagedResponse<LeaveRequestReportDTO>> GetFilteredLeaveRequestsAsync(
      DateTime? fromDate,
      DateTime? toDate,
      int? departmentId,
      string? status,
      int pageNumber,
      int pageSize);
        Task<int> GetLeaveRequestCountByStatusAsync(string status);
    //    Task<bool> AllocateLeaveBalanceAsync(
    //int employeeId,
    //int leaveTypeId,
    //int year,
    //decimal openingBalance);

        Task<bool> AllocateLeaveBalanceAsync(
    int employeeId,
    int leaveTypeId,
    int year,
    decimal openingBalance);

        //Task<bool> ApproveLeaveRequestAsync(
        //    int LeaveId,
        //    string status,
        //    string ApprovedBy,
        //    string Remarks);

        //Task<bool> ApproveLeaveRequestAsync(
        //    int LeaveId,
        //    string status,
        //    string ApprovedBy,
        //    string Remarks);


    }
}
