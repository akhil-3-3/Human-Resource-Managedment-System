namespace HRMS.Application.DTOs
{
    public class EmployeeSalaryDTO
    {
        public int EmployeeId { get; set; }
        public string EmployeeCode { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string DepartmentName { get; set; } = string.Empty;
        public decimal Basic { get; set; }
        public decimal HRA { get; set; }
        public decimal Allowance { get; set; }
        public decimal Deductions { get; set; }
        public DateTime EffectiveFrom { get; set; }
    }
}