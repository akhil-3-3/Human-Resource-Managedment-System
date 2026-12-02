
using Dapper;
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;
using Microsoft.Data.SqlClient;
using System.Data;

namespace HRMS.Infrastructure.Repositories
{
    public class LeaveRequestsRepository : ILeaveRequestsRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public LeaveRequestsRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<int> SubmitRequestAsync(LeaveRequests leaveRequests)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
                INSERT INTO LeaveRequests
                (
                    EmployeeId,
                    LeaveTypeId,
                    FromDate,
                    ToDate,
                    Reason,
                    Status,
                    ApprovedBy
                )
                OUTPUT INSERTED.LeaveId
                VALUES
                (
                    @EmployeeId,
                    @LeaveTypeId,
                    @FromDate,
                    @ToDate,
                    @Reason,
                    @Status,
                    @ApprovedBy
                )";

            return await connection.ExecuteScalarAsync<int>(query, leaveRequests);
        }

        public async Task<IEnumerable<LeaveResponseEmpDto>> GetLeaveRequestsByEmployeeId(int employeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            lr.LeaveId,
            lr.FromDate,
            lr.ToDate,
            lr.Reason,
            lr.Status,
            lr.ApprovedBy,
            lr.Remarks,
            lt.LeaveTypeName,
            d.DepartmentName
        FROM LeaveRequests lr
        INNER JOIN LeaveTypes lt
            ON lr.LeaveTypeId = lt.LeaveTypeId
        INNER JOIN Employees e
            ON e.EmployeeId = lr.EmployeeId
        INNER JOIN Departments d
            ON d.DepartmentId = e.DepartmentId
        WHERE lr.EmployeeId = @EmployeeId
        ORDER BY lr.LeaveId DESC;";

            return await connection.QueryAsync<LeaveResponseEmpDto>(
                query,
                new { EmployeeId = employeeId }
            );
        }


        public async Task<int> CancelLeaveRequestAsync(int leaveId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
                DELETE FROM LeaveRequests
                WHERE LeaveId = @LeaveId
                  AND Status = 'Pending'";

            return await connection.ExecuteAsync(
                query,
                new { LeaveId = leaveId }
            );
        }


        public async Task<bool> AllocateLeaveBalanceAsync(
            int employeeId,
            int leaveTypeId,
            int year,
            decimal openingBalance)
        {
            using var connection = _connectionFactory.CreateConnection();

            if (connection.State != System.Data.ConnectionState.Open)
                connection.Open();

            using var transaction = connection.BeginTransaction();

            try
            {

                string allowanceQuery = @"
                    SELECT AnnualAllowance
                    FROM LeaveTypes
                    WHERE LeaveTypeId = @LeaveTypeId";

                int? annualAllowance = await connection.QueryFirstOrDefaultAsync<int?>(
                    allowanceQuery,
                    new { LeaveTypeId = leaveTypeId },
                    transaction
                );

                if (annualAllowance == null ||
                    openingBalance < 0 ||
                    openingBalance > annualAllowance)
                {
                    transaction.Rollback();
                    return false;
                }


                string selectQuery = @"
                    SELECT
                        [Year],
                        OpeningBalance,
                        UsedDays,
                        AvailableDays
                    FROM LeaveBalances WITH (UPDLOCK, HOLDLOCK)
                    WHERE EmployeeId = @EmployeeId
                      AND LeaveTypeId = @LeaveTypeId";

                var existingBalance =
                    await connection.QueryFirstOrDefaultAsync<ExistingLeaveBalance>(
                        selectQuery,
                        new
                        {
                            EmployeeId = employeeId,
                            LeaveTypeId = leaveTypeId
                        },
                        transaction
                    );

                if (existingBalance == null)
                {

                    string insertQuery = @"
                        INSERT INTO LeaveBalances
                        (
                            EmployeeId,
                            LeaveTypeId,
                            [Year],
                            OpeningBalance,
                            UsedDays,
                            AvailableDays
                        )
                        VALUES
                        (
                            @EmployeeId,
                            @LeaveTypeId,
                            @Year,
                            @OpeningBalance,
                            0,
                            @OpeningBalance
                        )";

                    await connection.ExecuteAsync(
                        insertQuery,
                        new
                        {
                            EmployeeId = employeeId,
                            LeaveTypeId = leaveTypeId,
                            Year = year,
                            OpeningBalance = openingBalance
                        },
                        transaction
                    );
                }
                else if (existingBalance.Year == year)
                {

                    if (openingBalance < existingBalance.UsedDays)
                    {
                        transaction.Rollback();
                        return false;
                    }

                    string updateQuery = @"
                        UPDATE LeaveBalances
                        SET
                            OpeningBalance = @OpeningBalance,
                            AvailableDays = @OpeningBalance - UsedDays
                        WHERE EmployeeId = @EmployeeId
                          AND LeaveTypeId = @LeaveTypeId
                          AND [Year] = @Year";

                    await connection.ExecuteAsync(
                        updateQuery,
                        new
                        {
                            EmployeeId = employeeId,
                            LeaveTypeId = leaveTypeId,
                            Year = year,
                            OpeningBalance = openingBalance
                        },
                        transaction
                    );
                }
                else if (year > existingBalance.Year)
                {

                    string updateQuery = @"
                        UPDATE LeaveBalances
                        SET
                            [Year] = @Year,
                            OpeningBalance = @OpeningBalance,
                            UsedDays = 0,
                            AvailableDays = @OpeningBalance
                        WHERE EmployeeId = @EmployeeId
                          AND LeaveTypeId = @LeaveTypeId";

                    await connection.ExecuteAsync(
                        updateQuery,
                        new
                        {
                            EmployeeId = employeeId,
                            LeaveTypeId = leaveTypeId,
                            Year = year,
                            OpeningBalance = openingBalance
                        },
                        transaction
                    );
                }
                else
                {

                    transaction.Rollback();
                    return false;
                }

                transaction.Commit();

                return true;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }


        //public async Task<bool> ApproveLeaveRequestAsync(
        //    int LeaveId,
        //    string status,
        //    string ApprovedBy,
        //    string Remarks,
        //    decimal? initialOpeningBalance)
        //{
        //    bool isApproved = string.Equals(
        //        status?.Trim(),
        //        "Approved",
        //        StringComparison.OrdinalIgnoreCase
        //    );

        //    bool isRejected = string.Equals(
        //        status?.Trim(),
        //        "Rejected",
        //        StringComparison.OrdinalIgnoreCase
        //    );

        //    if (!isApproved && !isRejected)
        //        return false;

        //    string finalStatus = isApproved ? "Approved" : "Rejected";

        //    using var connection = _connectionFactory.CreateConnection();

        //    if (connection.State != System.Data.ConnectionState.Open)
        //        connection.Open();

        //    using var transaction = connection.BeginTransaction();

        //    try
        //    {

        //        string selectQuery = @"
        //            SELECT
        //                lr.EmployeeId,
        //                lr.LeaveTypeId,
        //                lr.FromDate,
        //                lr.ToDate,
        //                lr.Status,
        //                lt.LeaveTypeName,
        //                lt.AnnualAllowance
        //            FROM LeaveRequests lr WITH (UPDLOCK, HOLDLOCK)
        //            INNER JOIN LeaveTypes lt
        //                ON lr.LeaveTypeId = lt.LeaveTypeId
        //            WHERE lr.LeaveId = @LeaveId";

        //        var request = await connection.QueryFirstOrDefaultAsync<LeaveApprovalData>(
        //            selectQuery,
        //            new { LeaveId },
        //            transaction
        //        );

        //        if (request == null ||
        //            !string.Equals(
        //                request.Status,
        //                "Pending",
        //                StringComparison.OrdinalIgnoreCase))
        //        {
        //            transaction.Rollback();
        //            return false;
        //        }

        //        if (isApproved)
        //        {

        //            if (request.FromDate.Date > request.ToDate.Date ||
        //                request.FromDate.Year != request.ToDate.Year)
        //            {
        //                transaction.Rollback();
        //                return false;
        //            }

        //            int leaveDays;

        //            if (string.Equals(
        //                request.LeaveTypeName,
        //                "Halfday",
        //                StringComparison.OrdinalIgnoreCase))
        //            {
        //                if (request.FromDate.Date != request.ToDate.Date)
        //                {
        //                    transaction.Rollback();
        //                    return false;
        //                }


        //                leaveDays = 1;
        //            }
        //            else
        //            {
        //                leaveDays =
        //                    (request.ToDate.Date - request.FromDate.Date).Days + 1;
        //            }


        //            string balanceSelectQuery = @"
        //                SELECT
        //                    [Year],
        //                    OpeningBalance,
        //                    UsedDays,
        //                    AvailableDays
        //                FROM LeaveBalances WITH (UPDLOCK, HOLDLOCK)
        //                WHERE EmployeeId = @EmployeeId
        //                  AND LeaveTypeId = @LeaveTypeId";

        //            var balance =
        //                await connection.QueryFirstOrDefaultAsync<ExistingLeaveBalance>(
        //                    balanceSelectQuery,
        //                    new
        //                    {
        //                        request.EmployeeId,
        //                        request.LeaveTypeId
        //                    },
        //                    transaction
        //                );


        //            if (balance == null)
        //            {
        //                if (initialOpeningBalance == null ||
        //                    initialOpeningBalance <= 0 ||
        //                    initialOpeningBalance > request.AnnualAllowance ||
        //                    initialOpeningBalance < leaveDays)
        //                {
        //                    transaction.Rollback();
        //                    return false;
        //                }

        //                string insertBalanceQuery = @"
        //                    INSERT INTO LeaveBalances
        //                    (
        //                        EmployeeId,
        //                        LeaveTypeId,
        //                        [Year],
        //                        OpeningBalance,
        //                        UsedDays,
        //                        AvailableDays
        //                    )
        //                    VALUES
        //                    (
        //                        @EmployeeId,
        //                        @LeaveTypeId,
        //                        @Year,
        //                        @OpeningBalance,
        //                        0,
        //                        @OpeningBalance
        //                    )";

        //                await connection.ExecuteAsync(
        //                    insertBalanceQuery,
        //                    new
        //                    {
        //                        request.EmployeeId,
        //                        request.LeaveTypeId,
        //                        Year = request.FromDate.Year,
        //                        OpeningBalance = initialOpeningBalance.Value
        //                    },
        //                    transaction
        //                );
        //            }
        //            else
        //            {

        //                if (balance.Year != request.FromDate.Year)
        //                {
        //                    transaction.Rollback();
        //                    return false;
        //                }
        //            }


        //            string balanceUpdateQuery = @"
        //                UPDATE LeaveBalances
        //                SET
        //                    UsedDays = UsedDays + @LeaveDays,
        //                    AvailableDays = AvailableDays - @LeaveDays
        //                WHERE EmployeeId = @EmployeeId
        //                  AND LeaveTypeId = @LeaveTypeId
        //                  AND [Year] = @Year
        //                  AND AvailableDays >= @LeaveDays
        //                  AND UsedDays + @LeaveDays <= OpeningBalance";

        //            int balanceUpdated = await connection.ExecuteAsync(
        //                balanceUpdateQuery,
        //                new
        //                {
        //                    request.EmployeeId,
        //                    request.LeaveTypeId,
        //                    Year = request.FromDate.Year,
        //                    LeaveDays = leaveDays
        //                },
        //                transaction
        //            );

        //            if (balanceUpdated == 0)
        //            {
        //                transaction.Rollback();
        //                return false;
        //            }
        //        }


        //        string updateQuery = @"
        //            UPDATE LeaveRequests
        //            SET
        //                Status = @Status,
        //                ApprovedBy = @ApprovedBy,
        //                Remarks = @Remarks
        //            WHERE LeaveId = @LeaveId
        //              AND UPPER(Status) = 'PENDING'";

        //        int updated = await connection.ExecuteAsync(
        //            updateQuery,
        //            new
        //            {
        //                LeaveId,
        //                Status = finalStatus,
        //                ApprovedBy,
        //                Remarks
        //            },
        //            transaction
        //        );

        //        if (updated == 0)
        //        {
        //            transaction.Rollback();
        //            return false;
        //        }

        //        transaction.Commit();

        //        return true;
        //    }
        //    catch
        //    {
        //        transaction.Rollback();
        //        throw;
        //    }
        //}
       

        public async Task<LeaveApprovalResponse> ApproveLeaveRequestAsync(
            int leaveId,
            string status,
            string approvedBy,
            string remarks)
        {
            using var connection = _connectionFactory.CreateConnection();

            try
            {
                return await connection.QuerySingleAsync<LeaveApprovalResponse>(
                    "dbo.ApproveLeaveRequest",
                    new
                    {
                        LeaveId = leaveId,
                        Status = status,
                        ApprovedBy = approvedBy,
                        Remarks = remarks
                    },
                    commandType: CommandType.StoredProcedure
                );
            }
            catch (SqlException ex) when (ex.Number >= 50001 && ex.Number <= 50008)
            {
                return new LeaveApprovalResponse
                {
                    Success = false,
                    Message = ex.Message
                };
            }
        }


        //       public async Task<bool> ApproveLeaveRequestAsync(
        //    int LeaveId,
        //    string status,
        //    string ApprovedBy,
        //    string Remarks)
        //{
        //    bool isApproved = string.Equals(
        //        status?.Trim(),
        //        "Approved",
        //        StringComparison.OrdinalIgnoreCase);

        //    bool isRejected = string.Equals(
        //        status?.Trim(),
        //        "Rejected",
        //        StringComparison.OrdinalIgnoreCase);

        //    if (!isApproved && !isRejected)
        //        return false;

        //    string finalStatus = isApproved ? "Approved" : "Rejected";

        //    using var connection = _connectionFactory.CreateConnection();

        //    if (connection.State != ConnectionState.Open)
        //        connection.Open();

        //    using var transaction =
        //        connection.BeginTransaction(IsolationLevel.Serializable);

        //    try
        //    {
        //        string selectQuery = @"
        //            SELECT
        //                lr.EmployeeId,
        //                lr.LeaveTypeId,
        //                lr.FromDate,
        //                lr.ToDate,
        //                lr.Status,
        //                lt.LeaveTypeName,
        //                lt.AnnualAllowance
        //            FROM LeaveRequests lr WITH (UPDLOCK, HOLDLOCK)
        //            INNER JOIN LeaveTypes lt
        //                ON lr.LeaveTypeId = lt.LeaveTypeId
        //            WHERE lr.LeaveId = @LeaveId;";

        //        var request =
        //            await connection.QueryFirstOrDefaultAsync<LeaveApprovalData>(
        //                selectQuery,
        //                new { LeaveId },
        //                transaction);

        //        if (request == null ||
        //            !string.Equals(
        //                request.Status?.Trim(),
        //                "Pending",
        //                StringComparison.OrdinalIgnoreCase))
        //        {
        //            transaction.Rollback();
        //            return false;
        //        }

        //        if (request.FromDate.Date > request.ToDate.Date)
        //        {
        //            transaction.Rollback();
        //            return false;
        //        }

        //        if (request.FromDate.Year != request.ToDate.Year)
        //        {
        //            transaction.Rollback();
        //            return false;
        //        }

        //        decimal leaveDays;

        //        if (isApproved)
        //        {
        //            if (request.AnnualAllowance <= 0)
        //            {
        //                transaction.Rollback();
        //                return false;
        //            }

        //            if (string.Equals(
        //                request.LeaveTypeName,
        //                "Halfday",
        //                StringComparison.OrdinalIgnoreCase))
        //            {
        //                if (request.FromDate.Date != request.ToDate.Date)
        //                {
        //                    transaction.Rollback();
        //                    return false;
        //                }

        //                leaveDays = 0.5m;
        //            }
        //            else
        //            {
        //                leaveDays = (
        //                    request.ToDate.Date - request.FromDate.Date
        //                ).Days + 1;
        //            }

        //            string overlapQuery = @"
        //                SELECT COUNT(1)
        //                FROM LeaveRequests WITH (UPDLOCK, HOLDLOCK)
        //                WHERE EmployeeId = @EmployeeId
        //                  AND LeaveId <> @LeaveId
        //                  AND Status = 'Approved'
        //                  AND FromDate <= @ToDate
        //                  AND ToDate >= @FromDate;";

        //            int overlappingRequests =
        //                await connection.ExecuteScalarAsync<int>(
        //                    overlapQuery,
        //                    new
        //                    {
        //                        request.EmployeeId,
        //                        LeaveId,
        //                        FromDate = request.FromDate,
        //                        ToDate = request.ToDate
        //                    },
        //                    transaction);

        //            if (overlappingRequests > 0)
        //            {
        //                transaction.Rollback();
        //                return false;
        //            }

        //            string checkBalanceQuery = @"
        //                SELECT COUNT(1)
        //                FROM LeaveBalances WITH (UPDLOCK, HOLDLOCK)
        //                WHERE EmployeeId = @EmployeeId
        //                  AND LeaveTypeId = @LeaveTypeId
        //                  AND [Year] = @Year;";

        //            int balanceExists =
        //                await connection.ExecuteScalarAsync<int>(
        //                    checkBalanceQuery,
        //                    new
        //                    {
        //                        request.EmployeeId,
        //                        request.LeaveTypeId,
        //                        Year = request.FromDate.Year
        //                    },
        //                    transaction);

        //            if (balanceExists == 0)
        //            {
        //                string insertBalanceQuery = @"
        //                    INSERT INTO LeaveBalances
        //                    (
        //                        EmployeeId,
        //                        LeaveTypeId,
        //                        [Year],
        //                        OpeningBalance,
        //                        UsedDays,
        //                        AvailableDays
        //                    )
        //                    VALUES
        //                    (
        //                        @EmployeeId,
        //                        @LeaveTypeId,
        //                        @Year,
        //                        @AnnualAllowance,
        //                        0,
        //                        @AnnualAllowance
        //                    );";

        //                await connection.ExecuteAsync(
        //                    insertBalanceQuery,
        //                    new
        //                    {
        //                        request.EmployeeId,
        //                        request.LeaveTypeId,
        //                        Year = request.FromDate.Year,
        //                        request.AnnualAllowance
        //                    },
        //                    transaction);
        //            }

        //            string updateBalanceQuery = @"
        //                UPDATE LeaveBalances
        //                SET
        //                    UsedDays = UsedDays + @LeaveDays,
        //                    AvailableDays = AvailableDays - @LeaveDays
        //                WHERE EmployeeId = @EmployeeId
        //                  AND LeaveTypeId = @LeaveTypeId
        //                  AND [Year] = @Year
        //                  AND AvailableDays >= @LeaveDays;";

        //            int balanceUpdated =
        //                await connection.ExecuteAsync(
        //                    updateBalanceQuery,
        //                    new
        //                    {
        //                        request.EmployeeId,
        //                        request.LeaveTypeId,
        //                        Year = request.FromDate.Year,
        //                        LeaveDays = leaveDays
        //                    },
        //                    transaction);

        //            if (balanceUpdated == 0)
        //            {
        //                transaction.Rollback();
        //                return false;
        //            }
        //        }

        //        string updateRequestQuery = @"
        //            UPDATE LeaveRequests
        //            SET
        //                Status = @Status,
        //                ApprovedBy = @ApprovedBy,
        //                Remarks = @Remarks
        //            WHERE LeaveId = @LeaveId
        //              AND Status = 'Pending';";

        //        int requestUpdated =
        //            await connection.ExecuteAsync(
        //                updateRequestQuery,
        //                new
        //                {
        //                    LeaveId,
        //                    Status = finalStatus,
        //                    ApprovedBy,
        //                    Remarks
        //                },
        //                transaction);

        //        if (requestUpdated == 0)
        //        {
        //            transaction.Rollback();
        //            return false;
        //        }

        //        transaction.Commit();

        //        return true;
        //    }
        //    catch
        //    {
        //        transaction.Rollback();
        //        throw;
        //    }
        //}



        public async Task<PagedResponse<LeaveRequestReportDTO>> GetFilteredLeaveRequestsAsync(
            DateTime? fromDate,
            DateTime? toDate,
            int? departmentId,
            string? status,
            int pageNumber,
            int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            pageNumber = Math.Max(1, pageNumber);
            pageSize = Math.Max(1, pageSize);

            string query = @"
                SELECT
                    lr.LeaveId,
                    e.EmployeeId,
                    e.EmployeeCode,
                    d.DepartmentName,
                    lt.LeaveTypeName,
                    lr.FromDate,
                    lr.ToDate,
                    lr.Reason,
                    lr.Status,
                    lr.ApprovedBy,
                    lr.Remarks
                FROM LeaveRequests lr
                JOIN Employees e ON lr.EmployeeId = e.EmployeeId
                JOIN LeaveTypes lt ON lr.LeaveTypeId = lt.LeaveTypeId
                JOIN Departments d ON d.DepartmentId = e.DepartmentId
                WHERE
                    (@DepartmentId IS NULL OR e.DepartmentId = @DepartmentId)
                    AND (@Status IS NULL OR lr.Status = @Status)
                    AND (@FromDate IS NULL OR lr.ToDate >= @FromDate)
                    AND (
                        @ToDate IS NULL
                        OR lr.FromDate < DATEADD(DAY, 1, @ToDate)
                    )
                ORDER BY lr.LeaveId DESC
                OFFSET @Offset ROWS
                FETCH NEXT @PageSize ROWS ONLY;

                SELECT COUNT(*)
                FROM LeaveRequests lr
                JOIN Employees e ON lr.EmployeeId = e.EmployeeId
                JOIN LeaveTypes lt ON lr.LeaveTypeId = lt.LeaveTypeId
                JOIN Departments d ON d.DepartmentId = e.DepartmentId
                WHERE
                    (@DepartmentId IS NULL OR e.DepartmentId = @DepartmentId)
                    AND (@Status IS NULL OR lr.Status = @Status)
                    AND (@FromDate IS NULL OR lr.ToDate >= @FromDate)
                    AND (
                        @ToDate IS NULL
                        OR lr.FromDate < DATEADD(DAY, 1, @ToDate)
                    );";

            var parameters = new
            {
                FromDate = fromDate?.Date,
                ToDate = toDate?.Date,
                DepartmentId = departmentId,
                Status = string.IsNullOrWhiteSpace(status) ? null : status,
                Offset = (pageNumber - 1) * pageSize,
                PageSize = pageSize
            };

            using var multi = await connection.QueryMultipleAsync(query, parameters);

            var data = await multi.ReadAsync<LeaveRequestReportDTO>();
            var totalRecords = await multi.ReadFirstAsync<int>();

            return new PagedResponse<LeaveRequestReportDTO>
            {
                Data = data,
                PageNumber = pageNumber,
                PageSize = pageSize,
                TotalRecords = totalRecords,
                TotalPages = (int)Math.Ceiling((double)totalRecords / pageSize)
            };
        }


        public async Task<int> GetLeaveRequestCountByStatusAsync(string status)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
                SELECT COUNT(*)
                FROM LeaveRequests
                WHERE Status = @Status";

            return await connection.ExecuteScalarAsync<int>(
                query,
                new { Status = status }
            );
        }
        public async Task<IEnumerable<LeaveTypesDTO>> GetAllLeaveTypesAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT 
            LeaveTypeId,
            LeaveTypeName
        FROM LeaveTypes
        ORDER BY LeaveTypeId;
    ";

            return await connection.QueryAsync<LeaveTypesDTO>(query);
        }
    }


    public class ExistingLeaveBalance
    {
        public int Year { get; set; }
        public decimal OpeningBalance { get; set; }
        public int UsedDays { get; set; }
        public decimal AvailableDays { get; set; }
    }


    public class LeaveApprovalData
    {
        public int EmployeeId { get; set; }
        public int LeaveTypeId { get; set; } 
        public DateTime FromDate { get; set; }
        public DateTime ToDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public string LeaveTypeName { get; set; } = string.Empty;
        public int AnnualAllowance { get; set; }
    }
}
