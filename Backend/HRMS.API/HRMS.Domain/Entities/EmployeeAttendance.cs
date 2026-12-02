namespace HRMS.Domain.Entities
{
    public class EmployeeAttendance
    {
        public int AttendanceId { get; set; }
        public int EmployeeId { get; set; }
        public DateOnly WorkDate { get; set; }
        public TimeOnly CheckIn { get; set; }
        public TimeOnly? CheckOut { get; set; }
        public bool IsActive { get; set; }
    }
}
