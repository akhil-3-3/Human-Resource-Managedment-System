
namespace HRMS.Domain.Entities
{
    public class EmployeeAttendanceSummary
    {
        public int TotalDays { get; set; }
        public int PresentDays { get; set; }
        public int AbsentDays { get; set; }
        public int TotalWorkingMinutes { get; set; }
    }
}
