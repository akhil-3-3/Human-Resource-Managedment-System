using HRMS.Application.DTOs;
using HRMS.Application.Interfaces;
using HRMS.Domain.Entities;

namespace HRMS.Application.Services
{
    public class UserService
    {
        private readonly IUserRepository _userRepository;
        public UserService(IUserRepository userRepository)
        {
            _userRepository = userRepository;

        }

        public async Task<bool> CheckExistingUser(string userName)
        {
            return await _userRepository.CheckExistingUser(userName);
        }

        public async Task<int> RegisterUserAsync(RegisterRequestDTO request)
        {
            string passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

            var user = new User
            {
                RoleId = 3, 
                Username = request.Username,
                PasswordHash = passwordHash
            };

            return await _userRepository.RegisterUserAsync(user, request.Email);
        }
        public async Task<IEnumerable<User>> GetAllUsersAsync()
        {
            return await _userRepository.GetAllUsersAsync();
        }


        public async Task<User?> GetUserByIdAsync(int userId)
        {
            return await _userRepository.GetUserByIdAsync(userId);
        }

        public async Task<UserWithRoleName?> GetUserByUsernameAsync(string UserName)
        {
            return await _userRepository.GetUserByUsernameAsync(UserName);

        }
        public async Task<IEnumerable<Roles>> GetAllRolesAsync()
        {
            return await _userRepository.GetAllRolesAsync();
        }

    }
}
