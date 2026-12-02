
namespace HRMS.Domain.Entities
{
    public class Designations
    {
        public int DesignationId { get; set; }
        public int? DepartmentId { get; set; }
        public string DesignationName { get; set; } = string.Empty;
        public bool IsActive { get; set; }
    }
}
