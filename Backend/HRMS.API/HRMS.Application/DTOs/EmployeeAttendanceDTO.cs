public class EmployeeAttendanceDTO
{
    public string EmployeeCode { get; set; }
    public string EmployeeName { get; set; }
    public string DepartmentName { get; set; }
    public DateTime WorkDate { get; set; }
    public TimeSpan? CheckIn { get; set; }
    public TimeSpan? CheckOut { get; set; }
    public int? WorkingMinutes { get; set; }
    public string Status { get; set; }
}