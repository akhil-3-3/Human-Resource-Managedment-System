using Dapper;
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Infrastructure.Data;

namespace HRMS.Infrastructure.Repositories
{
    public class DashboardRepository : IDashboardRepository
    {
        private readonly DbConnectionFactory _connectionFactory;
        public DashboardRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }
        public async Task<DashboardDetails> GetDashboardDetails()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"

    -- 1. Dashboard Summary
    SELECT
        (SELECT COUNT(*) FROM Employees) AS TotalEmployees,

        (SELECT COUNT(*) FROM Employees
         WHERE IsActive = 1) AS ActiveEmployees,

        (SELECT COUNT(DISTINCT EmployeeId)
         FROM EmployeeAttendance
         WHERE WorkDate = CAST(GETDATE() AS DATE)
         AND Status = 'Present') AS PresentToday,

        (SELECT COUNT(DISTINCT EmployeeId)
         FROM LeaveRequests
         WHERE Status = 'Approved'
         AND FromDate <= CAST(GETDATE() AS DATE)
         AND ToDate >= CAST(GETDATE() AS DATE)) AS OnLeave;


    -- 2. Department-wise Employees
    SELECT
        D.DepartmentName,
        COUNT(E.EmployeeId) AS TotalEmployees
    FROM Departments D
    LEFT JOIN Employees E
        ON E.DepartmentId = D.DepartmentId
    GROUP BY D.DepartmentName;


    -- 3. Monthly Registrations and Percentages
    SELECT

        (SELECT COUNT(*)
         FROM Employees
         WHERE JoiningDate >= DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1)
         AND JoiningDate < DATEADD(MONTH, 1, DATEFROMPARTS(YEAR(GETDATE()), MONTH(GETDATE()), 1))
        ) AS EmployeesRegisteredThisMonth,

        CAST(
            COUNT(CASE WHEN IsActive = 1 THEN 1 END) * 100.0 /
            NULLIF(COUNT(*), 0)
            AS DECIMAL(5,2)
        ) AS ActivePercentage,

        CAST(
            (SELECT COUNT(DISTINCT EmployeeId)
             FROM EmployeeAttendance
             WHERE WorkDate = CAST(GETDATE() AS DATE)
             AND Status = 'Present') * 100.0 /
            NULLIF(COUNT(CASE WHEN IsActive = 1 THEN 1 END), 0)
            AS DECIMAL(5,2)
        ) AS PresentPercentage,

        CAST(
            (SELECT COUNT(DISTINCT LR.EmployeeId)
             FROM LeaveRequests LR
             INNER JOIN Employees E ON E.EmployeeId = LR.EmployeeId
             WHERE LR.Status = 'Approved'
             AND LR.FromDate <= CAST(GETDATE() AS DATE)
             AND LR.ToDate >= CAST(GETDATE() AS DATE)
             AND E.IsActive = 1) * 100.0 /
            NULLIF(COUNT(CASE WHEN IsActive = 1 THEN 1 END), 0)
            AS DECIMAL(5,2)
        ) AS OnLeavePercentage

    FROM Employees;


    -- 4. Last 7 Days Attendance
    ;WITH LastSevenDays AS
    (
        SELECT CAST(DATEADD(DAY, -6, GETDATE()) AS DATE) AS WorkDate

        UNION ALL

        SELECT DATEADD(DAY, 1, WorkDate)
        FROM LastSevenDays
        WHERE WorkDate < CAST(GETDATE() AS DATE)
    )

    SELECT
        L.WorkDate,
        DATEPART(WEEKDAY, L.WorkDate) AS DayNumber,
        COUNT(DISTINCT A.EmployeeId) AS TotalAttendance

    FROM LastSevenDays L

    LEFT JOIN EmployeeAttendance A
        ON A.WorkDate = L.WorkDate
        AND A.Status = 'Present'

    GROUP BY L.WorkDate
    ORDER BY L.WorkDate
    OPTION (MAXRECURSION 7);
    ";

            var multi = await connection.QueryMultipleAsync(query);

            var summary = await multi.ReadFirstOrDefaultAsync<DashboardSummary>();

            var departments = (await multi.ReadAsync<DepartmentEmployee>()).ToList();

            var statistics = await multi.ReadFirstOrDefaultAsync<DashboardStatistics>();

            var attendance = (await multi.ReadAsync<AttendanceTrend>()).ToList();

            return new DashboardDetails
            {
                Summary = summary,
                Departments = departments,
                Statistics = statistics,
                Attendance = attendance
            };
        }
    }
}