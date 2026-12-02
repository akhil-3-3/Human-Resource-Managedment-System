namespace HRMS.Application.DTOs
{
    public class DashboardSummary
    {
        public int TotalEmployees { get; set; }
        public int ActiveEmployees { get; set; }
        public int PresentToday { get; set; }
        public int OnLeave { get; set; }
    }

    public class DepartmentEmployee
    {
        public string DepartmentName { get; set; }
        public int TotalEmployees { get; set; }
    }

    public class DashboardStatistics
    {
        public int EmployeesRegisteredThisMonth { get; set; }
        public decimal ActivePercentage { get; set; }
        public decimal PresentPercentage { get; set; }
        public decimal OnLeavePercentage { get; set; }
    }

    public class AttendanceTrend
    {
        public DateTime WorkDate { get; set; }
        public int DayNumber { get; set; }
        public int TotalAttendance { get; set; }
    }

    public class DashboardDetails
    {
        public DashboardSummary Summary { get; set; }
        public List<DepartmentEmployee> Departments { get; set; }
        public DashboardStatistics Statistics { get; set; }
        public List<AttendanceTrend> Attendance { get; set; }
    }
}