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
    public class DepartmentService
    {
        private readonly IDepartmentRepository _departmentRepository;
        public DepartmentService(IDepartmentRepository departmentRepository)
        {
          _departmentRepository = departmentRepository;   
        }

        public async Task<Departments?> GetDepartmentByIdAsync(int departmentId)
        {
            return await _departmentRepository.GetDepartmentByIdAsync(departmentId);
        }
        public async Task<IEnumerable<Departments>> GetAllDepartmentsByAsync()
        {
            return await _departmentRepository.GetAllDepartmentsByAsync();
        }
        public async Task<int> RegisterDepartmentAsync(DepartmentDTO dto)
        {
            var dept = new Departments
            {
                DepartmentHeadId = dto.DepartmentHeadId,
                DepartmentName = dto.DepartmentName,
                IsActive = dto.IsActive,
            };
            
            
            return await _departmentRepository.RegisterDepartmentAsync(dept);
        }
        public async Task<bool> UpdateDepartmentsAsync(int departmentId, DepartmentDTO dto)
        {
            var dept = new Departments
            {
                DepartmentId = departmentId,
                DepartmentHeadId = dto.DepartmentHeadId,
                DepartmentName = dto.DepartmentName,
                IsActive = dto.IsActive
            };

            return await _departmentRepository.UpdateDepartmentsAsync(dept);
        }
        public async Task<int> DeleteDepartmentAsync(int departmentId)
        {
            return await _departmentRepository.DeleteDepartmentAsync(departmentId);
        }

        public async Task<string> GetDepartmentsWithDesignationsAsync()
        {
            return await _departmentRepository.GetDepartmentsWithDesignationsAsync();
        }



    }
}
