using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;

namespace HRMS.Application.Services
{
    public class DesignationService 
    {
        private readonly IDesignationRepository _designationRepository;

        public DesignationService(IDesignationRepository designationRepository)
        {
            _designationRepository = designationRepository;
        }

        public async Task<Designations?> GetDesignationByIdAsync(int designationId)
        {
            return await _designationRepository.GetDesignationByIdAsync(designationId);
        }

        public async Task<IEnumerable<Designations>> GetAllDesignationsAsync()
        {
            return await _designationRepository.GetAllDesignationsAsync();
        }

        public async Task<int> RegisterDesignationAsync(DesignationDTO dto)
        {
            var designation = new Designations
            {
                DepartmentId = dto.DepartmentId,
                DesignationName = dto.DesignationName,
                IsActive = dto.IsActive
            };

            return await _designationRepository.RegisterDesignationAsync(designation);
        }

        public async Task<bool> UpdateDesignationAsync(int designationId, DesignationDTO dto)
        {
            var designation = new Designations
            {
                DesignationId = designationId,
                DepartmentId = dto.DepartmentId,
                DesignationName = dto.DesignationName,
                IsActive = dto.IsActive
            };

            return await _designationRepository.UpdateDesignationAsync(designation);
        }

        public async Task<int> DeleteDesignationAsync(int designationId)
        {
            return await _designationRepository.DeleteDesignationAsync(designationId);
        }
    }
}