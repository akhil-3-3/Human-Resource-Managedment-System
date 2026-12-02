namespace HRMS.Domain.Entities
{
    public class Departments
    {
        public int DepartmentId { get; set; }
        public int DepartmentHeadId { get; set; }
        public string DepartmentName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public string? DepartmentHeadName { get; set; }

        public string? DepartmentHeadEmployeeCode { get; set; }
    }
}
