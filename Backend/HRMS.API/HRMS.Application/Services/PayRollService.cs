using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;

namespace HRMS.Application.Services
{
    public class PayRollService
    {
        private readonly IPayRollRepository _rollRepository;
        public PayRollService(IPayRollRepository rollRepository)
        {
            _rollRepository = rollRepository;
        }
        public async Task<PayRoll?> GetMonthlyPayrollAsync(int employeeId, int payrollMonth, int payrollYear)
        {
            return await _rollRepository.GetMonthlyPayrollAsync(employeeId, payrollMonth, payrollYear);
        }
        public async Task<IEnumerable<PayRoll>> GetAllSalaryAsync(int payrollMonth, int payrollYear)
        {
            return await _rollRepository.GetAllSalaryAsync(payrollMonth, payrollYear);
        }
        public async Task<IEnumerable<int>> GetPendingPayrollEmployeesAsync(int month, int year)
        {

            return await _rollRepository.GetPendingPayrollEmployeesAsync(month, year);
        }

        public async Task<IEnumerable<PayRoll>> GetPaidPayrollAsync(int month, int year)
        {
            return await _rollRepository.GetPaidPayrollAsync(month, year);

        }

        public async Task<int> AddPayrollAsync(AddPayroll payroll)
        {
            return await _rollRepository.AddPayrollAsync(payroll);
        }
    }
}
