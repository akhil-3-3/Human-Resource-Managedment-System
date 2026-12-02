namespace HRMS.Application.DTOs
{
    public class UserWithRoleName
    {
        //public int UserId { get; set; }
        //public string Username { get; set; } = string.Empty;
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string RoleName { get; set; } = string.Empty;
        //public int EmployeeId { get; set; }
    }
}
