namespace HRMS.Application.DTOs
{
    public class SalaryStructuresDTO
    {
        public int EmployeeId { get; set; }
        public decimal Basic { get; set; }
        public decimal HRA { get; set; }
        public decimal Allowance { get; set; }
        public decimal Deductions { get; set; }
        public DateOnly EffectiveFrom { get; set; }
    }
}
