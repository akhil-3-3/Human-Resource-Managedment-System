using HRMS.Application.DTOs;
using HRMS.Domain.Entities;

namespace HRMS.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<int> RegisterUserAsync(User user, string email);
        Task<bool> CheckExistingUser(string userName);
        Task<IEnumerable<User>> GetAllUsersAsync();
        Task<User?> GetUserByIdAsync(int userId);
        Task<UserWithRoleName?> GetUserByUsernameAsync(string UserName);
        Task<IEnumerable<Roles>> GetAllRolesAsync();
    }
}
