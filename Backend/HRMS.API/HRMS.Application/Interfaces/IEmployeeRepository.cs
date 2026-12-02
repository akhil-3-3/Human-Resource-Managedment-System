using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface IEmployeeRepository
    {
        Task<Employee?> GetEmployeeByIdAsync(int EmployeeId);
        Task<IEnumerable<Employee>> GetAllEmployeesAsync();
        Task<IEnumerable<Employee>> GetFilteredEmployeesAsync(
     string? search,
     int pageNumber,
     int pageSize,
     string sortOrder,
     int? departmentId);
        //Task<int> RegisterEmployeeAsync(Employee employee);
        Task<int> RegisterEmployeeAsync(EmployeeWithSalaryDetails employee);
        Task<bool> UpdateEmployeeAsync(Employee employee);  
        Task<int> DeleteEmployeeAsync(int employeeId);

        Task<int> UploadDocumentAsync(
           int employeeId,
           string fileName,
           string filePath,
           string contentType);
        Task<bool> IsEmailExistsAsync(string email);

        Task<int?> GetEmployeeIdByEmail(string email);

    }
}
