using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface ISalaryStructuresRepository
    {
        Task<IEnumerable<EmployeeSalaryDTO>> GetAllEmployeesWithSalaryAsync();
        Task<int> AddEmployeeSalaryAsync(SalaryStructures salaryStructures);
        Task<int> UpdateEmployeeSalaryAsync(SalaryStructures salaryStructures);
        Task<int> DeleteEmployeeSalaryAsync(int employeeId);
        Task<IEnumerable<SalaryStructures>> GetSalaryByIdAsync(int EmployeeId);




    }
}
