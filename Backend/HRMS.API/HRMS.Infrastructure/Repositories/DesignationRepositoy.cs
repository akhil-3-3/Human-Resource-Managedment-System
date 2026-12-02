
using Dapper;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;

namespace HRMS.Infrastructure.Repositories
{
    public class DesignationRepository : IDesignationRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public DesignationRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<Designations?> GetDesignationByIdAsync(int designationId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"SELECT DesignationId, DepartmentId, DesignationName, IsActive
                             FROM Designations
                             WHERE DesignationId = @DesignationId";

            return await connection.QueryFirstOrDefaultAsync<Designations>(query, new
            {
                DesignationId = designationId
            });
        }

        public async Task<IEnumerable<Designations>> GetAllDesignationsAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"SELECT DesignationId, DepartmentId, DesignationName, IsActive
                             FROM Designations
                             ORDER BY DesignationId ASC";

            return await connection.QueryAsync<Designations>(query);
        }

        public async Task<int> RegisterDesignationAsync(Designations designations)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"INSERT INTO Designations
                             (DepartmentId, DesignationName, IsActive)
                             OUTPUT INSERTED.DesignationId
                             VALUES
                             (@DepartmentId, @DesignationName, @IsActive)";

            return await connection.ExecuteScalarAsync<int>(query, new
            {
                DepartmentId = designations.DepartmentId,
                DesignationName = designations.DesignationName,
                IsActive = designations.IsActive
            });
        }

        public async Task<bool> UpdateDesignationAsync(Designations designations)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"UPDATE Designations SET
                             DepartmentId = @DepartmentId,
                             DesignationName = @DesignationName,
                             IsActive = @IsActive
                             WHERE DesignationId = @DesignationId";

            return await connection.ExecuteAsync(query, designations) > 0;
        }

        public async Task<int> DeleteDesignationAsync(int designationId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"DELETE FROM Designations
                             WHERE DesignationId = @DesignationId";

            return await connection.ExecuteAsync(query, new
            {
                DesignationId = designationId
            });
        }
    }
}
