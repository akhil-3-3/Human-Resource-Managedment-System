using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;

namespace HRMS.Application.Services
{
    public class EmployeeService
    {
        private readonly IEmployeeRepository _employeeRepository;
        private readonly IWebHostEnvironment _environment;
        public EmployeeService(IEmployeeRepository employeeRepository, IWebHostEnvironment environment)
        {
            _employeeRepository = employeeRepository;
            _environment = environment;

        }

        //public async Task GetEmployeeAsync()
        //{
        //    throw new NotImplementedException();
        //}

        public async Task<Employee?> GetEmployeeByIdAsync(int EmployeeId)
        {
            return await _employeeRepository.GetEmployeeByIdAsync(EmployeeId);
        }
        public async Task<IEnumerable<Employee>> GetAllEmployeesAsync()
        {
            return await _employeeRepository.GetAllEmployeesAsync();
        }
        public async Task<IEnumerable<Employee>> GetFilteredEmployeesAsync(
     string? search,
     int pageNumber,
     int pageSize,
     string sortOrder,
     int? departmentId)
        {
             return await _employeeRepository.GetFilteredEmployeesAsync(search, pageNumber, pageSize, sortOrder, departmentId);
        }
        public async Task<int> RegisterEmployeeAsync(EmployeeWithSalaryDetails employee)
        {
            return await _employeeRepository.RegisterEmployeeAsync(employee);
        }
        public async Task<bool> UpdateEmployeeAsync(int EmployeeId, EmployeeDTO dto)
        {
            var employee = EmployeeDTO.ToEmployee(dto);
            employee.EmployeeId = EmployeeId;

            return await _employeeRepository.UpdateEmployeeAsync(employee);
        }
        public async Task<int> DeleteEmployeeAsync(int employeeId)
        {
            return await _employeeRepository.DeleteEmployeeAsync(employeeId);
        }

        public async Task<int> UploadDocumentAsync(int employeeId, string extension, IFormFile file)
        {
            var uploadsFolder = Path.Combine(_environment.ContentRootPath, "Uploads");

            Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = $"{Guid.NewGuid()}{extension}";

            var filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var relativePath = "/Uploads/" + uniqueFileName;

            return await _employeeRepository.UploadDocumentAsync(employeeId, file.FileName, filePath, extension);
        }
        public async Task<bool> IsEmailExistsAsync(string email)
        {
            return await _employeeRepository.IsEmailExistsAsync(email);
        }

        public async Task<int?> GetEmployeeIdByEmail(string email)
        {
            return await _employeeRepository.GetEmployeeIdByEmail(email);
        }
    }
}
