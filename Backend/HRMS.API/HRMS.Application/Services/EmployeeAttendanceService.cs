
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;

namespace HRMS.Application.Services
{
    public class EmployeeAttendanceService
    {
        private readonly IEmployeeAttendanceRepository _employeeAttendanceRepository;

        public EmployeeAttendanceService(IEmployeeAttendanceRepository employeeAttendanceRepository)
        {
            _employeeAttendanceRepository = employeeAttendanceRepository;
        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetAllAttendanceAsync(
    DateTime workDate,
    int pageNumber,
    int pageSize)
        {
            return await _employeeAttendanceRepository.GetAllAttendanceAsync(workDate, pageNumber, pageSize);
        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetLateAttendanceAsync(DateTime workDate, int pageNumber, int pageSize)
        {
            return await _employeeAttendanceRepository.GetLateAttendanceAsync(workDate, pageNumber, pageSize);
        }
        public async Task<int> GetTotalAttendanceCountAsync(DateTime workDate)
        {
            return await _employeeAttendanceRepository.GetTotalAttendanceCountAsync(workDate);
        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetEmployeeAttendanceAsync(int employeeId, int pageNumber, int pageSize)
        {
            return await _employeeAttendanceRepository.GetEmployeeAttendanceAsync(employeeId, pageNumber, pageSize);
        }

        public async Task<PagedResponse<EmployeeAttendanceDTO2>> GetEmployeeAttendanceAsync2(
        int employeeId,
        int pageNumber,
        int pageSize)
        {
            return await _employeeAttendanceRepository.GetEmployeeAttendanceAsync2(employeeId, pageNumber, pageSize);

        }

        public async Task<string> CheckInAsync(int employeeId)
        {
            var attendance = await _employeeAttendanceRepository.GetTodayAttendanceAsync(employeeId);

            if (attendance != null)
                return "Already checked in today.";

            int result = await _employeeAttendanceRepository.CheckInAsync(employeeId);

            if (result == 0)
                return "Check-in failed.";

            return "Check-in successful.";
        }

        public async Task<string> CheckOutAsync(int employeeId)
        {
            var attendance = await _employeeAttendanceRepository.GetTodayAttendanceAsync(employeeId);

            if (attendance == null)
                return "Please check in first.";

            if (attendance.CheckOut != null)
                return "Already checked out today.";

            int result = await _employeeAttendanceRepository.CheckOutAsync(employeeId);

            if (result == 0)
                return "Check-out failed.";

            return "Check-out successful.";
        }

        public async Task<EmployeeAttendance?> GetTodayAttendanceAsync(int employeeId)
        {
            return await _employeeAttendanceRepository.GetTodayAttendanceAsync(employeeId);
        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetEmployeesOnLeaveAsync(DateTime workDate, int pageNumber = 1, int pageSize = 10)
        {

            return await _employeeAttendanceRepository.GetEmployeesOnLeaveAsync(workDate, pageNumber, pageSize);

        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetAbsentEmployeesAsync(DateTime workDate, int pageNumber, int pageSize)
        {
            return await _employeeAttendanceRepository.GetAbsentEmployeesAsync(workDate, pageNumber, pageSize);
     
        }
        public async Task<EmployeeAttendanceOverviewDTO> GetAttendanceOverviewAsync(int employeeId)
        {
            return await _employeeAttendanceRepository.GetAttendanceOverviewAsync(employeeId);
        }

    }


}

