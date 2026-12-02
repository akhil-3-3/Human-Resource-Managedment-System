namespace HRMS.Application.DTOs
{
    public class DepartmentDTO
    {
       
        public int DepartmentHeadId { get; set; }
        public string DepartmentName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
    }
}
