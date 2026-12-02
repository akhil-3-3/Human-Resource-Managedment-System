namespace HRMS.Application.DTOs
{
    public class LeaveRequestReportDTO
    {
        public int LeaveId { get; set; }
        public int EmployeeId { get; set; }
        public string EmployeeCode { get; set; } = string.Empty;
        public string DepartmentName { get; set; } = string.Empty;
        public string LeaveTypeName { get; set; } = string.Empty;
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? ApprovedBy { get; set; }
        public string? Remarks { get; set; }
    }

    public class LeaveApprovalResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; }
    }
}