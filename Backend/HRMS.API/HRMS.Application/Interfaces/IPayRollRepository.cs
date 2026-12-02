using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface IPayRollRepository
    {
        Task<PayRoll?> GetMonthlyPayrollAsync(int employeeId, int payrollMonth, int payrollYear);
        Task<IEnumerable<PayRoll>> GetAllSalaryAsync(int payrollMonth, int payrollYear);
        Task<IEnumerable<int>> GetPendingPayrollEmployeesAsync(int month, int year);
        Task<IEnumerable<PayRoll>> GetPaidPayrollAsync(int month, int year);
        Task<int> AddPayrollAsync(AddPayroll payroll);
    }
}
