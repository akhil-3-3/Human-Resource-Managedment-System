using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HRMS.Domain.Entities
{
    public class EmployeeWithSalaryDetails
    {
        public int EmployeeId { get; set; }
        public int DepartmentId { get; set; }
        public int DesignationId { get; set; }
        public string EmployeeCode { get; set; } = string.Empty;
        public string EmployeeName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public DateOnly JoiningDate { get; set; }
        //public decimal Salary { get; set; }
        public bool IsActive { get; set; }
        public decimal Basic { get; set; }
        public decimal HRA { get; set; }
        public decimal Allowance { get; set; }
        //public DateOnly EffectiveFrom { get; set; }
    }
}
