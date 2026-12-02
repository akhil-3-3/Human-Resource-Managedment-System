using HRMS.Application.DTOs;

namespace HRMS.Application.Interfaces
{
    public interface IDashboardRepository
    {
        Task<DashboardDetails> GetDashboardDetails();

    }
}
