using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;

namespace HRMS.Application.Services
{
    public class DashboardService
    {
        private readonly IDashboardRepository _dashboardRepository;
        public DashboardService(IDashboardRepository dashboardRepository)
        {
            _dashboardRepository = dashboardRepository;
        }
        public async Task<DashboardDetails> GetDashboardDetails()
        {
            return await _dashboardRepository.GetDashboardDetails();    
        }
    }
}
