
using Dapper;
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;

namespace HRMS.Infrastructure.Repositories
{
    public class EmployeeAttendanceRepository : IEmployeeAttendanceRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public EmployeeAttendanceRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetAllAttendanceAsync(
      DateTime workDate,
      int pageNumber,
      int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            e.EmployeeCode,
            e.EmployeeName,
            d.DepartmentName,
            a.WorkDate,
            a.CheckIn,
            a.CheckOut,
            a.WorkingMinutes,
            a.Status
        FROM EmployeeAttendance a
        JOIN Employees e ON e.EmployeeId = a.EmployeeId
        JOIN Departments d ON e.DepartmentId = d.DepartmentId
        WHERE a.WorkDate = @WorkDate
        ORDER BY a.CheckIn
        OFFSET @Offset ROWS
        FETCH NEXT @PageSize ROWS ONLY;";

            return await connection.QueryAsync<EmployeeAttendanceDTO>(query, new
            {
                WorkDate = workDate.Date,
                Offset = (pageNumber - 1) * pageSize,
                PageSize = pageSize
            });
        }

        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetLateAttendanceAsync(
    DateTime workDate,
    int pageNumber,
    int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            e.EmployeeCode,
            e.EmployeeName,
            d.DepartmentName,
            a.WorkDate,
            a.CheckIn,
            a.CheckOut,
            a.WorkingMinutes,
            a.Status
        FROM EmployeeAttendance a
        JOIN Employees e ON e.EmployeeId = a.EmployeeId
        JOIN Departments d ON e.DepartmentId = d.DepartmentId
        WHERE a.WorkDate = @WorkDate
        AND a.CheckIn > @CheckIn
        ORDER BY a.CheckIn
        OFFSET @Offset ROWS
        FETCH NEXT @PageSize ROWS ONLY;";

            return await connection.QueryAsync<EmployeeAttendanceDTO>(query, new
            {
                WorkDate = workDate.Date,
                CheckIn = new TimeSpan(9, 0, 0),
                Offset = (pageNumber - 1) * pageSize,
                PageSize = pageSize
            });
        }
        public async Task<int> GetTotalAttendanceCountAsync(DateTime workDate)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT COUNT(*)
        FROM EmployeeAttendance
        WHERE WorkDate = @WorkDate";

            return await connection.ExecuteScalarAsync<int>(query, new
            {
                WorkDate = workDate.Date
            });
        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetEmployeeAttendanceAsync(
    int employeeId,
    int pageNumber,
    int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            e.EmployeeCode,
            e.EmployeeName,
            d.DepartmentName,
            a.WorkDate,
            a.CheckIn,
            a.CheckOut,
            a.WorkingMinutes,
            a.Status
        FROM EmployeeAttendance a
        JOIN Employees e ON e.EmployeeId = a.EmployeeId
        JOIN Departments d ON e.DepartmentId = d.DepartmentId
        WHERE a.EmployeeId = @EmployeeId
        ORDER BY a.WorkDate DESC
        OFFSET @Offset ROWS
        FETCH NEXT @PageSize ROWS ONLY;";

            return await connection.QueryAsync<EmployeeAttendanceDTO>(query, new
            {
                EmployeeId = employeeId,
                Offset = (pageNumber - 1) * pageSize,
                PageSize = pageSize
            });
        }


        public async Task<PagedResponse<EmployeeAttendanceDTO2>> GetEmployeeAttendanceAsync2(
            int employeeId,
            int pageNumber,
            int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            pageNumber = Math.Max(1, pageNumber);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var sql = @"
    ;WITH EmployeeInfo AS
    (
        SELECT CAST(JoiningDate AS DATE) AS JoiningDate
        FROM Employees
        WHERE EmployeeId = @EmployeeId
    ),
    Dates AS
    (
        SELECT TOP (@PageSize)
            DATEADD(
                DAY,
                -(N.Number + ((@PageNumber - 1) * @PageSize)),
                CAST(GETDATE() AS DATE)
            ) AS WorkDate
        FROM
        (
            SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) - 1 AS Number
            FROM sys.all_objects
        ) N
        CROSS JOIN EmployeeInfo E
        WHERE DATEADD(
            DAY,
            -(N.Number + ((@PageNumber - 1) * @PageSize)),
            CAST(GETDATE() AS DATE)
        ) >= E.JoiningDate
        ORDER BY N.Number
    )
    SELECT
        D.WorkDate,
        A.CheckIn,
        A.CheckOut,
        A.WorkingMinutes,

        CASE
            WHEN EXISTS
            (
                SELECT 1
                FROM LeaveRequests L
                WHERE L.EmployeeId = @EmployeeId
                  AND L.Status = 'Approved'
                  AND D.WorkDate >= CAST(L.FromDate AS DATE)
                  AND D.WorkDate <= CAST(L.ToDate AS DATE)
            ) THEN 'Leave'

            WHEN A.AttendanceId IS NOT NULL THEN A.Status

            ELSE 'Absent'
        END AS AttendanceStatus

    FROM Dates D

    LEFT JOIN EmployeeAttendance A
        ON A.EmployeeId = @EmployeeId
        AND A.WorkDate = D.WorkDate

    ORDER BY D.WorkDate DESC;

    SELECT
        CASE
            WHEN CAST(GETDATE() AS DATE) >= CAST(E.JoiningDate AS DATE)
            THEN DATEDIFF(
                DAY,
                CAST(E.JoiningDate AS DATE),
                CAST(GETDATE() AS DATE)
            ) + 1
            ELSE 0
        END AS TotalRecords
    FROM Employees E
    WHERE E.EmployeeId = @EmployeeId;
    ";

            using var multi = await connection.QueryMultipleAsync(sql, new
            {
                EmployeeId = employeeId,
                PageNumber = pageNumber,
                PageSize = pageSize
            });

            var attendance = (await multi.ReadAsync<EmployeeAttendanceDTO2>())
                .ToList();

            var totalRecords = await multi.ReadFirstOrDefaultAsync<int>();

            return new PagedResponse<EmployeeAttendanceDTO2>
            {
                Data = attendance,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalRecords = totalRecords,
                TotalPages = (int)Math.Ceiling(totalRecords / (double)pageSize)
            };
        }


        public async Task<int> CheckInAsync(int employeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        INSERT INTO EmployeeAttendance
        (
            EmployeeId,
            WorkDate,
            CheckIn,
            CheckOut,
            Status
        )
        VALUES
        (
            @EmployeeId,
            CAST(GETDATE() AS DATE),
            CAST(GETDATE() AS TIME(0)),
            NULL,
            'Present'
        )";

            return await connection.ExecuteAsync(query, new
            {
                EmployeeId = employeeId
            });
        }

        public async Task<int> CheckOutAsync(int employeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        UPDATE EmployeeAttendance
        SET
            CheckOut = CAST(GETDATE() AS TIME(0))
        WHERE EmployeeId = @EmployeeId
        AND WorkDate = CAST(GETDATE() AS DATE)
        AND CheckIn IS NOT NULL
        AND CheckOut IS NULL";

            return await connection.ExecuteAsync(query, new
            {
                EmployeeId = employeeId
            });
        }

        public async Task<EmployeeAttendance?> GetTodayAttendanceAsync(int employeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT TOP 1 *
        FROM EmployeeAttendance
        WHERE EmployeeId = @EmployeeId
        AND WorkDate = CAST(GETDATE() AS DATE)
        ORDER BY AttendanceId DESC";

            return await connection.QueryFirstOrDefaultAsync<EmployeeAttendance>(
                query,
                new { EmployeeId = employeeId }
            );
        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetAbsentEmployeesAsync(
    DateTime workDate,
    int pageNumber,
    int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            e.EmployeeCode,
            e.EmployeeName,
            d.DepartmentName,
            @WorkDate AS WorkDate,
            NULL AS CheckIn,
            NULL AS CheckOut,
            NULL AS WorkingMinutes,
            'Absent' AS Status
        FROM Employees e
        INNER JOIN Departments d
            ON e.DepartmentId = d.DepartmentId
        LEFT JOIN EmployeeAttendance a
            ON e.EmployeeId = a.EmployeeId
            AND a.WorkDate = @WorkDate
        WHERE a.EmployeeId IS NULL
        AND e.IsActive = 1
        AND NOT EXISTS
        (
            SELECT 1
            FROM LeaveRequests l
            WHERE l.EmployeeId = e.EmployeeId
            AND l.Status = 'Approved'
            AND @WorkDate BETWEEN l.FromDate AND l.ToDate
        )
        ORDER BY e.EmployeeName
        OFFSET @Offset ROWS
        FETCH NEXT @PageSize ROWS ONLY;";

            return await connection.QueryAsync<EmployeeAttendanceDTO>(query, new
            {
                WorkDate = workDate.Date,
                Offset = (Math.Max(1, pageNumber) - 1) * pageSize,
                PageSize = pageSize
            });
        }
        public async Task<IEnumerable<EmployeeAttendanceDTO>> GetEmployeesOnLeaveAsync(
    DateTime workDate,
    int pageNumber,
    int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            e.EmployeeCode,
            e.EmployeeName,
            d.DepartmentName,
            @WorkDate AS WorkDate,
            NULL AS CheckIn,
            NULL AS CheckOut,
            NULL AS WorkingMinutes,
            'Leave' AS Status
        FROM LeaveRequests l
        INNER JOIN Employees e
            ON l.EmployeeId = e.EmployeeId
        INNER JOIN Departments d
            ON e.DepartmentId = d.DepartmentId
        INNER JOIN LeaveTypes lt
            ON l.LeaveTypeId = lt.LeaveTypeId
        WHERE @WorkDate >= CAST(l.FromDate AS DATE)
          AND @WorkDate <= CAST(l.ToDate AS DATE)
          AND l.Status = 'Approved'
          AND e.IsActive = 1
        ORDER BY e.EmployeeName
        OFFSET @Offset ROWS
        FETCH NEXT @PageSize ROWS ONLY;";

            return await connection.QueryAsync<EmployeeAttendanceDTO>(query, new
            {
                WorkDate = workDate.Date,
                Offset = (Math.Max(1, pageNumber) - 1) * pageSize,
                PageSize = pageSize
            });
        }
        public async Task<EmployeeAttendanceOverviewDTO> GetAttendanceOverviewAsync(int employeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        WITH EmployeeInfo AS
        (
            SELECT
                EmployeeId,
                CAST(JoiningDate AS DATE) AS JoiningDate
            FROM Employees
            WHERE EmployeeId = @EmployeeId
        ),
        Dates AS
        (
            SELECT
                DATEADD(DAY, -N.Number, CAST(GETDATE() AS DATE)) AS WorkDate
            FROM
            (
                SELECT ROW_NUMBER() OVER (ORDER BY (SELECT NULL)) - 1 AS Number
                FROM sys.all_objects
            ) N
            CROSS JOIN EmployeeInfo E
            WHERE DATEADD(DAY, -N.Number, CAST(GETDATE() AS DATE)) >= E.JoiningDate
        ),
        AttendanceData AS
        (
            SELECT
                D.WorkDate,
                A.AttendanceId,
                A.CheckIn,
                A.WorkingMinutes,

                CASE
                    WHEN EXISTS
                    (
                        SELECT 1
                        FROM LeaveRequests L
                        WHERE L.EmployeeId = @EmployeeId
                          AND L.Status = 'Approved'
                          AND D.WorkDate >= CAST(L.FromDate AS DATE)
                          AND D.WorkDate <= CAST(L.ToDate AS DATE)
                    )
                    THEN 'Leave'

                    WHEN A.AttendanceId IS NOT NULL
                    THEN A.Status

                    ELSE 'Absent'
                END AS AttendanceStatus

            FROM Dates D

            LEFT JOIN EmployeeAttendance A
                ON A.EmployeeId = @EmployeeId
                AND A.WorkDate = D.WorkDate
        )

        SELECT
            COALESCE(SUM(
                CASE WHEN AttendanceStatus = 'Present'
                THEN 1 ELSE 0 END
            ), 0) AS PresentRecords,

            COALESCE(SUM(
                CASE WHEN AttendanceStatus = 'Absent'
                THEN 1 ELSE 0 END
            ), 0) AS AbsentRecords,

            COALESCE(SUM(
                CASE
                    WHEN AttendanceStatus = 'Present'
                     AND CheckIn > '09:00:00'
                    THEN 1 ELSE 0
                END
            ), 0) AS LateArrivals,

            COALESCE(SUM(WorkingMinutes), 0) AS WorkingMinutes

        FROM AttendanceData;
    ";

            return await connection.QueryFirstOrDefaultAsync<EmployeeAttendanceOverviewDTO>(
                query,
                new { EmployeeId = employeeId }
            ) ?? new EmployeeAttendanceOverviewDTO();
        }   

    }
}
