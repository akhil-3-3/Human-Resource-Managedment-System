using Dapper;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;
using System.Data;
using static HRMS.Infrastructure.Repositories.EmployeeRepository;

namespace HRMS.Infrastructure.Repositories
{
    public class EmployeeRepository : IEmployeeRepository
    {

        private readonly DbConnectionFactory _connectionFactory;
        public EmployeeRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }


        public async Task<Employee?> GetEmployeeByIdAsync(int EmployeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            E.EMPLOYEEID,
            E.DEPARTMENTID,
            E.DESIGNATIONID,
            E.EMPLOYEECODE,
            E.EMPLOYEENAME,
            E.EMAIL,
            E.PHONE,
            E.JOININGDATE,
            E.SALARY,
            E.ISACTIVE,
            S.BASIC,
            S.HRA,
            S.ALLOWANCE
        FROM Employees E
        LEFT JOIN SalaryStructures S
            ON E.EMPLOYEEID = S.EMPLOYEEID
        WHERE E.EMPLOYEEID = @EmployeeId";

            return await connection.QueryFirstOrDefaultAsync<Employee>(
                query,
                new { EmployeeId }
            );
        }


        public async Task<IEnumerable<Employee>> GetAllEmployeesAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"SELECT EmployeeId, DepartmentId, DesignationId, EmployeeCode, EmployeeName,  Email, Phone, JoiningDate, Salary, IsActive FROM EMPLOYEES";
            return await connection.QueryAsync<Employee>(query);

        }


        public async Task<IEnumerable<Employee>> GetFilteredEmployeesAsync(
         string? search,
         int pageNumber,
         int pageSize,
         string sortOrder,
         int? departmentId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string orderBy = sortOrder?.ToUpper() == "DESC" ? "DESC" : "ASC";

            string query = $@"
        SELECT E.*
        FROM Employees E
        INNER JOIN Departments D 
            ON E.DepartmentId = D.DepartmentId
        WHERE
            (
                @Search IS NULL
                OR E.EmployeeName LIKE '%' + @Search + '%'
                OR E.EmployeeCode LIKE '%' + @Search + '%'
            )
            AND
            (
                @DepartmentId IS NULL
                OR E.DepartmentId = @DepartmentId
            )
        ORDER BY E.EmployeeId {orderBy}
        OFFSET @Offset ROWS
        FETCH NEXT @PageSize ROWS ONLY";

            int offset = (pageNumber - 1) * pageSize;

            return await connection.QueryAsync<Employee>(query, new
            {
                Search = search,
                DepartmentId = departmentId,
                Offset = offset,
                PageSize = pageSize
            });
        }
        //        public async Task<int> RegisterEmployeeAsync(Employee employee)
        //        {
        //            using var connection = _connectionFactory.CreateConnection();
        //            string query = @"INSERT INTO EMPLOYEES (DepartmentId,DesignationId,EmployeeName,Email,Phone,JoiningDate,Salary,IsActive) OUTPUT 
        //INSERTED.EmployeeId VALUES( (SELECT DepartmentId FROM Designations WHERE DesignationId = @DesignationId) ,@DesignationId,@EmployeeName,@Email,@Phone,@JoiningDate,@Salary,@IsActive) ";
        //            return await connection.ExecuteScalarAsync<int>(query, employee);
        //        }

        public async Task<int> RegisterEmployeeAsync(EmployeeWithSalaryDetails employee)
        {
            using var connection = _connectionFactory.CreateConnection();
            connection.Open();

            using var transaction = connection.BeginTransaction();

            try
            {
                string employeeQuery = @"
            INSERT INTO Employees
            (
                DepartmentId,
                DesignationId,
                EmployeeName,
                Email,
                Phone,
                JoiningDate,
                Salary,
                IsActive
            )
            OUTPUT INSERTED.EmployeeId
            VALUES
            (
                (SELECT DepartmentId FROM Designations WHERE DesignationId = @DesignationId),
                @DesignationId,
                @EmployeeName,
                @Email,
                @Phone,
                @JoiningDate,
                @Salary,
                @IsActive
            )";

                int employeeId = await connection.ExecuteScalarAsync<int>(
                    employeeQuery,
                    new
                    {
                        employee.DepartmentId,
                        employee.DesignationId,
                        employee.EmployeeName,
                        employee.Email,
                        employee.Phone,
                        employee.JoiningDate,
                        Salary = employee.Basic + employee.HRA + employee.Allowance,
                        employee.IsActive
                    },
                    transaction
                );

                string salaryQuery = @"
            INSERT INTO SalaryStructures
            (
                EmployeeId,
                Basic,
                HRA,
                Allowance,
                EffectiveFrom
            )
            VALUES
            (
                @EmployeeId,
                @Basic,
                @HRA,
                @Allowance,
                @EffectiveFrom
            )";

                await connection.ExecuteAsync(
                    salaryQuery,
                    new
                    {
                        EmployeeId = employeeId,
                        employee.Basic,
                        employee.HRA,
                        employee.Allowance,
                        EffectiveFrom = employee.JoiningDate
                    },
                    transaction
                );

                transaction.Commit();

                return employeeId;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }

        public async Task<bool> UpdateEmployeeAsync(Employee employee)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"UPDATE EMPLOYEES
        SET
            DepartmentId = (SELECT DepartmentId FROM Designations WHERE DesignationId = @DesignationId),
            DesignationId = @DesignationId,
            EmployeeName = @EmployeeName,
            Email = @Email,
            Phone = @Phone,
            JoiningDate = @JoiningDate,
            Salary = @Salary,
            IsActive = @IsActive
        WHERE EmployeeId = @EmployeeId";
            return await connection.ExecuteAsync(query, employee) > 0;
        }


        public async Task<int> DeleteEmployeeAsync(int employeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            if (connection.State != System.Data.ConnectionState.Open)
                connection.Open();

            using var transaction = connection.BeginTransaction();

            try
            {
                string departmentQuery = @"
            UPDATE Departments
            SET DepartmentHeadId = NULL
            WHERE DepartmentHeadId = @EmployeeId";

                await connection.ExecuteAsync(
                    departmentQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string employeeAuditQuery = @"
            DELETE FROM EmployeeAuditLogs
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    employeeAuditQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string attendanceQuery = @"
            DELETE FROM EmployeeAttendance
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    attendanceQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string leaveRequestQuery = @"
            DELETE FROM LeaveRequests
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    leaveRequestQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string leaveBalanceQuery = @"
            DELETE FROM LeaveBalances
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    leaveBalanceQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string salaryQuery = @"
            DELETE FROM SalaryStructures
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    salaryQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string payrollQuery = @"
            DELETE FROM PayRoll
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    payrollQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string documentsQuery = @"
            DELETE FROM EmployeeDocuments
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    documentsQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string auditQuery = @"
            DELETE FROM AuditLogs
            WHERE UserId IN
            (
                SELECT UserId
                FROM Users
                WHERE EmployeeId = @EmployeeId
            )";

                await connection.ExecuteAsync(
                    auditQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string userQuery = @"
            DELETE FROM Users
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    userQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                string employeeQuery = @"
            DELETE FROM Employees
            WHERE EmployeeId = @EmployeeId";

                int rowsAffected = await connection.ExecuteAsync(
                    employeeQuery,
                    new { EmployeeId = employeeId },
                    transaction
                );

                transaction.Commit();

                return rowsAffected;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }



        public async Task<int> UploadDocumentAsync(
            int employeeId,
            string fileName,
            string filePath,
            string contentType)
        {
            using var connection = _connectionFactory.CreateConnection();
            var query = @"
        INSERT INTO EmployeeDocuments
        (EmployeeId, FileName, StoragePath, FileType)
        OUTPUT INSERTED.DocumentId VALUES
        (@EmployeeId, @FileName, @FilePath, @ContentType)";

            return await connection.ExecuteScalarAsync<int>(
                query,
                new
                {
                    EmployeeId = employeeId,
                    FileName = fileName,
                    FilePath = filePath,
                    ContentType = contentType
                });
        }

        public async Task<bool> IsEmailExistsAsync(string email)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT COUNT(1)
        FROM Employees
        WHERE Email = @Email";

            int count = await connection.ExecuteScalarAsync<int>(
                query,
                new { Email = email }
            );

            return count > 0;
        }

        public async Task<int?> GetEmployeeIdByEmail(string email)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"SELECT EmployeeId FROM Employees WHERE Email = @Email";

            return await connection.QueryFirstOrDefaultAsync<int>(
                query,
                new { Email = email }
            );
        }

    }
}
