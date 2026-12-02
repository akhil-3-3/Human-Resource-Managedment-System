using HRMS.Domain.Entities;

namespace HRMS.Application.DTOs
{
    public class EmployeeDTO
    {
        public int DesignationId { get; set; }
        public string EmployeeName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public DateOnly JoiningDate { get; set; }
        public decimal Salary { get; set; }
        public bool IsActive { get; set; }

        public static Employee ToEmployee(EmployeeDTO dto)
        {
            return new Employee
            {
                DesignationId = dto.DesignationId,
                EmployeeName = dto.EmployeeName,
                Email = dto.Email,
                Phone = dto.Phone,
                JoiningDate = dto.JoiningDate,
                Salary = dto.Salary,
                IsActive = dto.IsActive
            };
        }
    }
}
