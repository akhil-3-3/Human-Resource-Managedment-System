
namespace HRMS.Domain.Entities
{
    public class SalaryStructures
    {
        public int SalaryStructureId { get; set; }
        public int EmployeeId { get; set; }
        public decimal Basic { get; set; }
        public decimal HRA { get; set; }
        public decimal Allowance { get; set; }
        public decimal Deductions { get; set; }
        public DateOnly EffectiveFrom { get; set; }

        // Employee and Department Details
        public string? EmployeeCode { get; set; }
        public string? EmployeeName { get; set; }
        public string? DepartmentName { get; set; }
    }
}
