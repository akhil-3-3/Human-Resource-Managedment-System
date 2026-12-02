namespace HRMS.Application.DTOs
{
    public class EmployeeAttendanceOverviewDTO
    {
        public int PresentRecords { get; set; }
        public int AbsentRecords { get; set; }
        public int LateArrivals { get; set; }
        public int WorkingMinutes { get; set; }
    }
}