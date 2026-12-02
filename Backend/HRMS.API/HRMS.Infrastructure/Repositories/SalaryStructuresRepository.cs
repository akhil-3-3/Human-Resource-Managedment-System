using Dapper;
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;
using System.Data.Common;

namespace HRMS.Infrastructure.Repositories
{
    public class SalaryStructuresRepository : ISalaryStructuresRepository
    {
        private readonly DbConnectionFactory _connectionFactory;
        public SalaryStructuresRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }
        public async Task<IEnumerable<EmployeeSalaryDTO>> GetAllEmployeesWithSalaryAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
    WITH LatestSalary AS
    (
        SELECT
            EmployeeId,
            Basic,
            HRA,
            Allowance,
            EffectiveFrom,
            ROW_NUMBER() OVER
            (
                PARTITION BY EmployeeId
                ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
            ) AS RowNum
        FROM SalaryStructures
    )
    SELECT
        e.EmployeeId,
        e.EmployeeCode,
        e.EmployeeName,
        d.DepartmentName,
        s.Basic,
        s.HRA,
        s.Allowance,
        s.EffectiveFrom
    FROM Employees e
    JOIN Departments d
        ON d.DepartmentId = e.DepartmentId
    JOIN LatestSalary s
        ON s.EmployeeId = e.EmployeeId
        AND s.RowNum = 1";

            return await connection.QueryAsync<EmployeeSalaryDTO>(query);
        }
        public async Task<int> AddEmployeeSalaryAsync(SalaryStructures salaryStructures)
        {
            using var connection = _connectionFactory.CreateConnection();
            connection.Open();

            using var transaction = connection.BeginTransaction();

            try
            {
                string insertQuery = @"
            INSERT INTO SalaryStructures
            (
                EmployeeId,
                Basic,
                HRA,
                Allowance,                
                EffectiveFrom
            )
            OUTPUT INSERTED.SalaryStructureId
            VALUES
            (
                @EmployeeId,
                @Basic,
                @HRA,
                @Allowance,
                @EffectiveFrom
            )";

                int salaryStructureId = await connection.ExecuteScalarAsync<int>(
                    insertQuery,
                    salaryStructures,
                    transaction
                );

                string updateQuery = @"
            UPDATE Employees
            SET Salary = @GrossSalary
            WHERE EmployeeId = @EmployeeId";

                decimal grossSalary = salaryStructures.Basic
                                    + salaryStructures.HRA
                                    + salaryStructures.Allowance;

                await connection.ExecuteAsync(
                    updateQuery,
                    new
                    {
                        EmployeeId = salaryStructures.EmployeeId,
                        GrossSalary = grossSalary
                    },
                    transaction
                );

                transaction.Commit();

                return salaryStructureId;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }

        public async Task<int> UpdateEmployeeSalaryAsync(SalaryStructures salaryStructures)
        {
            using var connection = _connectionFactory.CreateConnection();
            connection.Open();

            using var transaction = connection.BeginTransaction();

            try
            {
                string query = @"
            UPDATE SalaryStructures
            SET
                Basic = @Basic,
                HRA = @HRA,
                Allowance = @Allowance,
                EffectiveFrom = @EffectiveFrom
            WHERE EmployeeId = @EmployeeId";

                int rowsAffected = await connection.ExecuteAsync(
                    query,
                    salaryStructures,
                    transaction
                );

                decimal grossSalary = salaryStructures.Basic
                                    + salaryStructures.HRA
                                    + salaryStructures.Allowance;

                string employeeQuery = @"
            UPDATE Employees
            SET Salary = @GrossSalary
            WHERE EmployeeId = @EmployeeId";

                await connection.ExecuteAsync(
                    employeeQuery,
                    new
                    {
                        EmployeeId = salaryStructures.EmployeeId,
                        GrossSalary = grossSalary
                    },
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

        public async Task<int> DeleteEmployeeSalaryAsync(int employeeId)
        {
            using var connection = _connectionFactory.CreateConnection();
            connection.Open();

            using var transaction = connection.BeginTransaction();

            try
            {
                string query = @"
            WITH SalaryRecords AS
            (
                SELECT
                    SalaryStructureId,
                    ROW_NUMBER() OVER
                    (
                        ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
                    ) AS RowNum,
                    COUNT(*) OVER() AS TotalRecords
                FROM SalaryStructures
                WHERE EmployeeId = @EmployeeId
            )
            DELETE FROM SalaryStructures
            WHERE SalaryStructureId IN
            (
                SELECT SalaryStructureId
                FROM SalaryRecords
                WHERE RowNum = 1
                AND TotalRecords > 1
            );

            -- Update employee salary with the latest remaining salary
            UPDATE E
            SET E.Salary =
            (
                SELECT TOP 1
                    (Basic + HRA + Allowance)
                FROM SalaryStructures
                WHERE EmployeeId = @EmployeeId
                ORDER BY EffectiveFrom DESC, SalaryStructureId DESC
            )
            FROM Employees E
            WHERE E.EmployeeId = @EmployeeId
            AND EXISTS
            (
                SELECT 1
                FROM SalaryStructures
                WHERE EmployeeId = @EmployeeId
            );
        ";

                int rowsAffected = await connection.ExecuteAsync(
                    query,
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

        public async Task<IEnumerable<SalaryStructures>> GetSalaryByIdAsync(int EmployeeId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT 
            s.SalaryStructureId,
            s.EmployeeId,
            s.Basic,
            s.HRA,
            s.Allowance,
            s.EffectiveFrom,
            e.EmployeeCode,
            e.EmployeeName,
            d.DepartmentName
        FROM SalaryStructures s
        INNER JOIN Employees e 
            ON s.EmployeeId = e.EmployeeId
        INNER JOIN Departments d 
            ON e.DepartmentId = d.DepartmentId
        WHERE s.EmployeeId = @EmployeeId";

            return await connection.QueryAsync<SalaryStructures>(query, new
            {
                EmployeeId = EmployeeId
            });
        }
    }
}
