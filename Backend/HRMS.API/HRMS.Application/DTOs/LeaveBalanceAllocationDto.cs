namespace HRMS.Application.DTOs
{
    public class LeaveBalanceAllocationDto
    {
        public int EmployeeId { get; set; }
        public int LeaveTypeId { get; set; }
        public int Year { get; set; }
        public decimal OpeningBalance { get; set; }
    }
}