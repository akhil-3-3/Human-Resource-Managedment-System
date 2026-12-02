using Dapper;
using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;
using HRMS.Infrastructure.Data;
using Microsoft.Extensions.Configuration;

namespace HRMS.Infrastructure.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly DbConnectionFactory _connectionFactory;
        public UserRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<int> RegisterUserAsync(User user, string email)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        INSERT INTO Users
        (
            EmployeeId,
            RoleId,
            UserName,
            PasswordHash
        )
        OUTPUT INSERTED.UserId
        VALUES
        (
            (SELECT EmployeeId FROM Employees WHERE Email = @Email),
            @RoleId,
            @UserName,
            @PasswordHash
        );";

            return await connection.ExecuteScalarAsync<int>(
                query,
                new
                {
                    Email = email,
                    RoleId = user.RoleId,
                    UserName = user.Username,
                    PasswordHash = user.PasswordHash
                });
        }

        public async Task<bool> CheckExistingUser(string userName)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"SELECT COUNT(1) FROM USERS WHERE UserName = @UserName";
            var count = await connection.ExecuteScalarAsync<int>(
               query, new
               {
                   UserName = userName,
               });

            return count > 0;

        }

        public async Task<IEnumerable<User>> GetAllUsersAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"SELECT UserId, RoleId, EmployeeId, UserName FROM USERS";
            return await connection.QueryAsync<User>(query);

        }
        public async Task<User?> GetUserByIdAsync(int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"SELECT UserId, RoleId, EmployeeId, UserName FROM USERS WHERE UserId =@UserId";
            return await connection.QueryFirstOrDefaultAsync<User>(
                query, new
                {
                    UserId = userId,
                });
        }
        public async Task<UserWithRoleName?> GetUserByUsernameAsync(string UserName)
        {
            using var connection = _connectionFactory.CreateConnection();

            string query = @"
        SELECT 
            u.PasswordHash,
            u.EmployeeId,
            e.EmployeeName,
            r.RoleName
        FROM USERS u
        INNER JOIN Roles r ON u.RoleId = r.RoleId
        LEFT JOIN Employees e ON u.EmployeeId = e.EmployeeId
        WHERE u.UserName = @Username";

            return await connection.QueryFirstOrDefaultAsync<UserWithRoleName>(
                query,
                new { Username = UserName }
            );
        }
        public async Task<IEnumerable<Roles>> GetAllRolesAsync()
        {
            using var connection = _connectionFactory.CreateConnection();
            string query = @"SELECT RoleId,RoleName FROM Roles";
            return await connection.QueryAsync<Roles>(query);
        }



    }
}
