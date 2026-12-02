using Microsoft.AspNetCore.Http;

namespace HRMS.Application.DTOs
{
    public class DocumentsDto
    {
        public int EmployeeId { get; set; }
        public IFormFile? File { get; set; } 
    }
}
