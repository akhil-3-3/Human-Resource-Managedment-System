using HRMS.Domain.Entities;

namespace HRMS.Application.DTOs
{
    public class LeaveRequestsDto
    {
        public int EmployeeId { get; set; }
        public int LeavetypeId { get; set; }
        public DateOnly FromDate { get; set; }
        public DateOnly ToDate { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string? Status { get; set; } = "Pending";
        public string? ApprovedBy { get; set; }
        public string? Remarks { get; set; }

        public static LeaveRequests ToLeaveRequests(LeaveRequestsDto dto)
        {
            return new LeaveRequests
            {
                EmployeeId = dto.EmployeeId,
                LeavetypeId = dto.LeavetypeId,
                FromDate = dto.FromDate,
                ToDate = dto.ToDate,
                Reason = dto.Reason,
                Status = dto.Status,
                ApprovedBy = dto.ApprovedBy,
                Remarks = dto.Remarks

            };
        }
    }
}
