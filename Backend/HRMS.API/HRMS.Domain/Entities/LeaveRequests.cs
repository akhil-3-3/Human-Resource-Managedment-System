namespace HRMS.Domain.Entities
{
    public  class LeaveRequests
    {
        public int LeaveId { get; set; }
        public int EmployeeId { get; set; }
        public int LeavetypeId { get; set; }
        public DateOnly FromDate { get; set; }
        public DateOnly ToDate { get; set; }
        public string Reason { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string ApprovedBy { get; set; } = string.Empty;
        public string Remarks { get; set; } = string.Empty;
    }
}
