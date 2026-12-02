using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface IDepartmentRepository
    {
        Task<Departments?> GetDepartmentByIdAsync(int departmentId);
        Task<IEnumerable<Departments>> GetAllDepartmentsByAsync();
        Task<int> RegisterDepartmentAsync(Departments departments);
        Task<bool> UpdateDepartmentsAsync(Departments departments);
       Task<int> DeleteDepartmentAsync(int departmentId);
        Task<string> GetDepartmentsWithDesignationsAsync();




    }
}
