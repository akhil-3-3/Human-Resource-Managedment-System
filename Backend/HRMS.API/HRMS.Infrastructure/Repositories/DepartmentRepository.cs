using Dapper;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;

namespace HRMS.Infrastructure.Repositories
{
    public class DepartmentRepository : IDepartmentRepository
    {
        private readonly DbConnectionFactory _connectionFactory;
        public DepartmentRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
            
        }

        public async Task<Departments?> GetDepartmentByIdAsync(int departmentId)
        {
            using var connection = _connectionFactory.CreateConnection();
            string query = @"SELECT * FROM DEPARTMENTS WHERE DepartmentId = @DepartmentId";
            return await connection.QueryFirstOrDefaultAsync<Departments>(query, new
            {
                DepartmentId = departmentId
            });
        }
        public async Task<IEnumerable<Departments>> GetAllDepartmentsByAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT 
            D.DepartmentId,
            D.DepartmentHeadId,
            D.DepartmentName,
            D.IsActive,
            E.EmployeeName AS DepartmentHeadName,
            E.EmployeeCode AS DepartmentHeadEmployeeCode
        FROM Departments D
        LEFT JOIN Employees E
            ON D.DepartmentHeadId = E.EmployeeId
        ORDER BY D.DepartmentId ASC";

            return await connection.QueryAsync<Departments>(query);
        }
        public async Task<int> RegisterDepartmentAsync(Departments departments)
        {
            using var connection = _connectionFactory.CreateConnection();
            string query = @"INSERT INTO DEPARTMENTS (DepartmentHeadId, DepartmentName, IsActive) OUTPUT INSERTED.DepartmentId VALUES (@DepartmentHeadId, @DepartmentName, @IsActive) ";
            return await connection.ExecuteScalarAsync<int>(query, new
            {
                DepartmentHeadId = departments.DepartmentHeadId,
                DepartmentName = departments.DepartmentName,
                IsActive = departments.IsActive,
            });
        }
        public async Task<bool> UpdateDepartmentsAsync(Departments departments)
        {
            using var connection = _connectionFactory.CreateConnection();
            string query = @"UPDATE DEPARTMENTS SET
            DepartmentHeadId = @DepartmentHeadId,
            DepartmentName = @DepartmentName,
            IsActive = @IsActive
            WHERE DepartmentId = @DepartmentId";
            return await connection.ExecuteAsync(query, departments) > 0;
        }
        public async Task<int> DeleteDepartmentAsync(int departmentId)
        {
            using var connection = _connectionFactory.CreateConnection();
            string query = @"DELETE FROM DEPARTMENTS WHERE DepartmentId=@DepartmentId";
            return await  connection.ExecuteAsync(query, new
            {
                DepartmentId = departmentId
            });
        }
        public async Task<string> GetDepartmentsWithDesignationsAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT
            d.DepartmentId,
            d.DepartmentName,
            (
                SELECT
                    ds.DesignationId,
                    ds.DesignationName
                FROM Designations ds
                WHERE ds.DepartmentId = d.DepartmentId
                  AND ds.IsActive = 1
                FOR JSON PATH
            ) AS Designations
        FROM Departments d
        WHERE d.IsActive = 1
        FOR JSON PATH;
    ";

            return await connection.QuerySingleOrDefaultAsync<string>(query)
                   ?? "[]";
        }


    }
}
