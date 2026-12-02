using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HRMS.Application.Services
{
    public class SalaryStructuresService
    {
        private readonly ISalaryStructuresRepository _salaryStructuresRepository;
        public SalaryStructuresService(ISalaryStructuresRepository salaryStructuresRepository)
        {
            _salaryStructuresRepository = salaryStructuresRepository;
        }
        public async Task<IEnumerable<EmployeeSalaryDTO>> GetAllEmployeesWithSalary()
        {
            return await _salaryStructuresRepository.GetAllEmployeesWithSalaryAsync();
        }
        public async Task<int> AddEmployeeSalaryAsync(SalaryStructuresDTO salaryDto)
        {
            var salaryStructrues = new SalaryStructures
            {
                EmployeeId = salaryDto.EmployeeId,
                Basic = salaryDto.Basic,
                HRA = salaryDto.HRA,
                Allowance = salaryDto.Allowance,
                Deductions = salaryDto.Deductions,
                EffectiveFrom = salaryDto.EffectiveFrom,
            };
            return await _salaryStructuresRepository.AddEmployeeSalaryAsync(salaryStructrues);
        }
        public async Task<int> UpdateEmployeeSalaryAsync(SalaryStructuresDTO salaryDto)
        {
            var salaryStructures = new SalaryStructures
            {
                EmployeeId = salaryDto.EmployeeId,
                Basic = salaryDto.Basic,
                HRA = salaryDto.HRA,
                Allowance = salaryDto.Allowance,
                Deductions = salaryDto.Deductions,
                EffectiveFrom = salaryDto.EffectiveFrom

            };
            return await _salaryStructuresRepository.UpdateEmployeeSalaryAsync(salaryStructures);


        }
        public async Task<int> DeleteEmployeeSalaryAsync(int employeeId)
        {
            return await _salaryStructuresRepository.DeleteEmployeeSalaryAsync(employeeId);
        }
        public async Task<IEnumerable<SalaryStructures>> GetSalaryByIdAsync(int EmployeeId)
        {
            return await _salaryStructuresRepository.GetSalaryByIdAsync(EmployeeId);
        }


    }
}
