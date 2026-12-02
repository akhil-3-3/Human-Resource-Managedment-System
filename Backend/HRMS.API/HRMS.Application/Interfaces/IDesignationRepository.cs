
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface IDesignationRepository
    {
        Task<Designations?> GetDesignationByIdAsync(int designationId);

        Task<IEnumerable<Designations>> GetAllDesignationsAsync();

        Task<int> RegisterDesignationAsync(Designations designations);

        Task<bool> UpdateDesignationAsync(Designations designations);

        Task<int> DeleteDesignationAsync(int designationId);
    }
}
