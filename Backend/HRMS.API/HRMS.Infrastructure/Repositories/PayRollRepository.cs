using Dapper;
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;
using Microsoft.AspNetCore.Connections;
using System.Collections;

namespace HRMS.Infrastructure.Repositories
{
    public  class PayRollRepository : IPayRollRepository
    {
        private readonly DbConnectionFactory _dbConnectionFactory;
        public PayRollRepository(DbConnectionFactory dbConnectionFactory)
        {
            _dbConnectionFactory = dbConnectionFactory;
        }
        public async Task<PayRoll?> GetMonthlyPayrollAsync(int employeeId,int payrollMonth, int payrollYear)
        {
            using var connection = _dbConnectionFactory.CreateConnection();
            string query = @"SELECT PayRollId, EmployeeId,PayRollMonth,PayRollYear,GrossSalary,TotalDeduction,NetSalary,Status FROM  PayRoll WHERE EmployeeId=@EmployeeId
             AND PayRollMonth=@Month
             AND PayRollYear= @Year";

            return await connection.QuerySingleOrDefaultAsync<PayRoll>(query, new
            {
                EmployeeId = employeeId,
                Month = payrollMonth,
                Year = payrollYear
            });
        }
        public async Task<IEnumerable<PayRoll>> GetAllSalaryAsync (int payrollMonth, int payrollYear)
        {
            using var connection = _dbConnectionFactory.CreateConnection();
            string query = @"SELECT PayRollId, EmployeeId,PayRollMonth,PayRollYear,GrossSalary,TotalDeduction,NetSalary,Status FROM  PayRoll WHERE PayRollMonth=@PayRollMonth AND PayRollYear=@PayRollYear";
            return await connection.QueryAsync<PayRoll>(query, new
            {
                PayRollMonth = payrollMonth,
                PayrollYear = payrollYear
            });
        }

        public async Task<IEnumerable<int>> GetPendingPayrollEmployeesAsync(int month, int year)
        {
            using var connection = _dbConnectionFactory.CreateConnection();

            string query = @"
        WITH LatestSalary AS
        (
            SELECT *,
                   ROW_NUMBER() OVER
                   (
                       PARTITION BY EmployeeId
                       ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
                   ) AS RowNum
            FROM SalaryStructures
        )
        SELECT DISTINCT ss.EmployeeId
        FROM LatestSalary ss
        LEFT JOIN Payroll p
            ON ss.EmployeeId = p.EmployeeId
            
            AND p.PayRollMonth = @Month
            AND p.PayRollYear = @Year
        WHERE ss.RowNum = 1 AND p.Status IS NULL;";

            return await connection.QueryAsync<int>(query, new
            {
                Month = month,
                Year = year
            });
        }
        public async Task<IEnumerable<PayRoll>> GetPaidPayrollAsync(int month, int year)
        {
            using var connection = _dbConnectionFactory.CreateConnection();

            string query = @"
        WITH LatestSalary AS
        (
            SELECT *,
                   ROW_NUMBER() OVER
                   (
                       PARTITION BY EmployeeId
                       ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
                   ) AS RowNum
            FROM SalaryStructures
        )
        SELECT
            ss.EmployeeId,
            p.PayRollId,
            p.GrossSalary,
            p.TotalDeduction,
            p.NetSalary,
            p.Status
        FROM LatestSalary ss
        INNER JOIN Payroll p
            ON ss.EmployeeId = p.EmployeeId
        WHERE ss.RowNum = 1
          AND p.Status = 'Paid'
          AND p.PayRollMonth = @Month
          AND p.PayRollYear = @Year;";

            return await connection.QueryAsync<PayRoll>(query, new
            {
                Month = month,
                Year = year
            });
        }

        public async Task<int> AddPayrollAsync(AddPayroll payroll)
        {
            using var connection = _dbConnectionFactory.CreateConnection();

            string query = @"
        DECLARE @GrossSalary DECIMAL(18,2);

        SELECT @GrossSalary = Salary
        FROM Employees
        WHERE EmployeeId = @EmployeeId;

        IF @GrossSalary IS NULL
            THROW 50001, 'Employee salary not found', 1;

        INSERT INTO PayRoll
        (
            EmployeeId,
            PayRollMonth,
            PayRollYear,
            GrossSalary,
            TotalDeduction,
            NetSalary,
            Status
        )
        VALUES
        (
            @EmployeeId,
            @PayRollMonth,
            @PayRollYear,
            @GrossSalary,
            @TotalDeduction,
            @GrossSalary - @TotalDeduction,
            'Paid'
        );

        SELECT CAST(SCOPE_IDENTITY() AS INT);
    ";

            return await connection.ExecuteScalarAsync<int>(query, payroll);
        }
    }
}
