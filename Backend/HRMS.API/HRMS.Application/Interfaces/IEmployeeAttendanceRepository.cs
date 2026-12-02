
using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface IEmployeeAttendanceRepository
    {
        Task<IEnumerable<EmployeeAttendanceDTO>> GetAllAttendanceAsync(
          DateTime workDate,
          int pageNumber,
          int pageSize);

        Task<IEnumerable<EmployeeAttendanceDTO>> GetLateAttendanceAsync(
DateTime workDate,
int pageNumber,
int pageSize);

        Task<int> GetTotalAttendanceCountAsync(DateTime workDate);
        Task<IEnumerable<EmployeeAttendanceDTO>> GetEmployeeAttendanceAsync(
    int employeeId,
    int pageNumber,
    int pageSize);


        Task<PagedResponse<EmployeeAttendanceDTO2>> GetEmployeeAttendanceAsync2(
        int employeeId,
        int pageNumber,
        int pageSize);

        Task<int> CheckInAsync(int employeeId);
        Task<int> CheckOutAsync(int employeeId);
        Task<EmployeeAttendance?> GetTodayAttendanceAsync(int employeeId);
        Task<IEnumerable<EmployeeAttendanceDTO>> GetAbsentEmployeesAsync(
    DateTime workDate,
    int pageNumber,
    int pageSize);
        Task<IEnumerable<EmployeeAttendanceDTO>> GetEmployeesOnLeaveAsync(
    DateTime workDate,
    int pageNumber,
    int pageSize);
        Task<EmployeeAttendanceOverviewDTO> GetAttendanceOverviewAsync(int employeeId);
    }
}
