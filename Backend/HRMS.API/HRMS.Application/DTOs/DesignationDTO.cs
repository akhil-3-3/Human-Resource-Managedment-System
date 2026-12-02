namespace HRMS.Application.DTOs
{
    public class DesignationDTO
    {
        public int DepartmentId { get; set; }
        public string DesignationName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
    }
}